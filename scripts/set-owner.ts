// Makes an account the site owner (primary admin) and sets its username and password.
//
//   npm run admin:owner -- <username> <email>
//
// The username is what you log in with at /admin.
// The email is only used for password-reset links.
//
// The password is typed at a hidden prompt: it never appears on screen, in shell history,
// in code or in .env, and only its bcrypt hash is stored. Creates the account if it doesn't
// exist yet. There is one owner; a previous owner becomes a regular admin.
//
// Uses DATABASE_URL from .env (your local/dev database). For production, run it with the
// production connection string in front:  DATABASE_URL="postgres://…" npm run admin:owner -- <username> <email>

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import readline from "node:readline";

const MIN_LENGTH = 12;

/** Reads a line without echoing it (shows nothing, not even dots). */
function askHidden(question: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    // Mute everything readline would echo after the question.
    const write = (rl as unknown as { _writeToOutput: (s: string) => void })._writeToOutput;
    (rl as unknown as { _writeToOutput: (s: string) => void })._writeToOutput = (s: string) => {
      if (s.includes(question)) write.call(rl, s);
    };
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write("\n");
      resolve(answer);
    });
  });
}

function ask(question: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function main() {
  const username = (process.argv[2] ?? "").trim().toLowerCase().replace(/^@/, "");
  const email = (process.argv[3] ?? "").trim().toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(username) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    console.error("Usage: npm run admin:owner -- <username> <email>");
    console.error("Username: 3–20 letters, numbers or underscores (stored lowercase). Email: for password-reset links.");
    process.exit(1);
  }
  if (!process.stdin.isTTY) {
    console.error("Run this in a terminal so the password can be typed at a hidden prompt.");
    process.exit(1);
  }

  const host = (() => {
    try {
      return new URL(process.env.DATABASE_URL ?? "").hostname;
    } catch {
      return "(DATABASE_URL not set)";
    }
  })();
  console.log(`\nDatabase: ${host}`);
  const db = new PrismaClient();
  const [byEmail, byHandle] = await Promise.all([
    db.user.findUnique({ where: { email } }),
    db.user.findUnique({ where: { handle: username } }),
  ]);
  if (byHandle && byHandle.id !== byEmail?.id) {
    console.error(`The username "${username}" already belongs to another account. Nothing was changed.`);
    await db.$disconnect();
    process.exit(1);
  }
  const what = byEmail ? `the existing account for ${email}` : `a new account (${email})`;
  if ((await ask(`Make ${what} the owner, logging in as "${username}"? (y/N) `)).toLowerCase() !== "y") {
    await db.$disconnect();
    process.exit(0);
  }

  const password = await askHidden(`New password (at least ${MIN_LENGTH} characters, hidden): `);
  if (password.length < MIN_LENGTH) {
    console.error(`Too short — use at least ${MIN_LENGTH} characters. Nothing was changed.`);
    process.exit(1);
  }
  if ((await askHidden("Type it again: ")) !== password) {
    console.error("The passwords didn't match. Nothing was changed.");
    process.exit(1);
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    await db.$transaction([
      db.user.updateMany({ where: { role: "owner", email: { not: email } }, data: { role: "admin" } }),
      byEmail
        ? db.user.update({
            where: { email },
            data: { handle: username, passwordHash, role: "owner" },
          })
        : db.user.create({ data: { email, name: username, handle: username, passwordHash, role: "owner" } }),
    ]);
    console.log(`\n✓ "${username}" is the owner${byEmail ? "" : " (new account created)"}. Log in at /admin.`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
