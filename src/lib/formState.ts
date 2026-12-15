/** What a form's server action returns: an error to show, or ok (with an optional message). */
export type FormState = { error?: string; ok?: boolean; message?: string } | undefined;
