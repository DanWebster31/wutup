import type { NextAuthOptions } from "next-auth";
import { getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { db } from "./db";
import { RATE_LIMITED, clearFailedLogins, clientIp, lockedForMinutes, recordFailedLogin } from "./rateLimit";

// Only admins have accounts. They log in at /admin/login with a username (or email) and password.

// bcrypt hash of a random string nobody knows; see authorize().
const DUMMY_HASH = "$2a$10$STtZG4QE3VSz9lPhtgTUs.AtNeizclQiZQm.jJrjw0cV607h/2yg6";

export { RATE_LIMITED };

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: { signIn: "/admin/login" },
  providers: [
    CredentialsProvider({
      name: "Username",
      credentials: {
        login: { label: "Username or email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        if (!credentials?.login || !credentials.password) return null;
        const login = credentials.login.toLowerCase().trim().replace(/^@/, "");
        const ip = clientIp(req?.headers);
        const wait = await lockedForMinutes(login, ip);
        if (wait) throw new Error(`${RATE_LIMITED}:${wait}`);

        const user = await db.user.findUnique({
          where: login.includes("@") ? { email: login } : { handle: login },
        });
        // Compare against a dummy hash when there's no account, so the response time doesn't
        // reveal which usernames/emails exist.
        const ok = await bcrypt.compare(credentials.password, user?.passwordHash ?? DUMMY_HASH);
        if (!user?.passwordHash || !ok) {
          await recordFailedLogin(login, ip);
          return null;
        }
        await clearFailedLogins(login);
        return { id: user.id, email: user.email, name: user.name };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.uid = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.uid as string;
      }
      return session;
    },
  },
};

/** The signed-in admin's full record, or null. A removed admin counts as signed out. */
export async function currentUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  const user = await db.user.findUnique({ where: { id: session.user.id } });
  return user && isAdmin(user) ? user : null;
}

type WithRole = { role: string } | null | undefined;

/** Admins and the owner (primary admin) can open /admin. Roles live on the User row. */
export function isAdmin(user: WithRole) {
  return user?.role === "admin" || user?.role === "owner";
}

/** The owner is the only one who can add or remove admins. */
export function isOwner(user: WithRole) {
  return user?.role === "owner";
}
