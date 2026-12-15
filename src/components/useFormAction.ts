"use client";

import { useState, useTransition } from "react";
import type { FormState } from "@/lib/formState";

/**
 * Runs a server action from a form and tracks its pending/result state.
 * `prepare` can adjust the FormData before it's sent (e.g. attach processed photos).
 */
export function useFormAction(
  action: (prev: FormState, formData: FormData) => Promise<FormState>,
  prepare?: (formData: FormData) => void,
) {
  const [state, setState] = useState<FormState>(undefined);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return; // a second tap while saving
    const formData = new FormData(e.currentTarget);
    prepare?.(formData);
    startTransition(async () => {
      setState(await action(state, formData));
    });
  }

  return { state, pending, onSubmit };
}
