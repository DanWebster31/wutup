import { Logo } from "@/components/Logo";

/** The box around the login, forgot-password and set-password forms. */
export function AuthCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-md rounded-4xl border-2 border-ink/10 bg-white p-8">
      <div className="flex justify-center">
        <Logo variant="stacked" className="h-24" />
      </div>
      <h1 className="mt-4 text-center text-3xl">{title}</h1>
      {children}
    </div>
  );
}
