"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Field, SaveBar } from "@/components/admin/Field";
import { useFormAction } from "@/components/useFormAction";
import type { FormState } from "@/lib/formState";
import type { PageContent, PageKind } from "@/lib/pages";
import { resetPage, savePage } from "../actions";

const HELP: [string, string][] = [
  ["## Heading", "a section heading"],
  ["### Smaller heading", "a question or sub-heading"],
  ["- item", "a bulleted list (one per line)"],
  ["1. item", "a numbered list"],
  ["**bold**  *italic*", "emphasis"],
  ["[words](/shop)", "a link: a page here or a full https:// address"],
  ["{email}", "our email address, as a link"],
  ["[words](order-help)", "a link to Fourthwall's order support"],
];

export function PageForm({ slug, kind, content }: { slug: string; kind: PageKind; content: PageContent }) {
  const router = useRouter();
  const { state, pending, onSubmit } = useFormAction(savePage.bind(null, slug));
  const [reset, setReset] = useState<FormState>(undefined);
  const [resetting, startReset] = useTransition();

  return (
    // Keyed on the content so the fields show the original words again after "put back".
    <form
      key={JSON.stringify(content)}
      onSubmit={(e) => {
        setReset(undefined);
        onSubmit(e);
      }}
      className="space-y-5"
    >
      <label className="flex cursor-pointer items-center gap-2 font-semibold">
        <input type="checkbox" name="showInNav" defaultChecked={content.showInNav} className="h-5 w-5 accent-teal-700" />
        Show in nav
      </label>
      <p className="-mt-3 text-sm text-ink-soft">Untick to hide its links in the header, phone menu and footer while it&apos;s not ready. The page still opens from its address.</p>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="title" label="Page title" defaultValue={content.title} maxLength={80} required />
        <Field name="navLabel" label="Name in the nav" defaultValue={content.navLabel} maxLength={30} required />
      </div>
      <Field name="intro" label="Intro (optional)" multiline rows={2} defaultValue={content.intro} maxLength={300} hint="The larger line under the title." />
      {kind === "text" && (
        <>
          <Field name="body" label="Page text" multiline rows={22} defaultValue={content.body} maxLength={20000} className="input font-mono text-sm" />
          <details className="rounded-2xl bg-paper p-4 text-sm">
            <summary className="cursor-pointer font-semibold">How to format the text</summary>
            <p className="mt-2 text-ink-soft">Leave a blank line between paragraphs.</p>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              {HELP.map(([code, what]) => (
                <div key={code} className="contents">
                  <dt><code className="whitespace-pre">{code}</code></dt>
                  <dd className="text-ink-soft">{what}</dd>
                </div>
              ))}
            </dl>
          </details>
          <Field name="updated" label="Last updated (optional)" defaultValue={content.updated} maxLength={40} placeholder="December 2026" hint='Shown as "Last updated …" under the intro. Leave blank to hide it.' />
        </>
      )}
      <Field name="description" label="Search description (optional)" multiline rows={2} defaultValue={content.description} maxLength={200} hint="Shown by Google and in link previews. About one sentence." />

      <SaveBar pending={pending} label="Save page" state={reset ?? state}>
        <button
          type="button"
          aria-disabled={resetting}
          onClick={() => {
            if (resetting || !confirm("Put back this page's original words? Your changes to it will be lost.")) return;
            startReset(async () => {
              const result = await resetPage(slug);
              setReset(result);
              if (result?.ok) router.refresh();
            });
          }}
          className="text-sm font-semibold text-ink-soft underline underline-offset-4 hover:text-ink"
        >
          {resetting ? "Putting back…" : "Put back the original words"}
        </button>
      </SaveBar>
    </form>
  );
}
