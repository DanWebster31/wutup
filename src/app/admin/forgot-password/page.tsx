import { AuthCard } from "../AuthCard";
import { ForgotForm } from "./ForgotForm";

export const metadata = { title: { absolute: "Forgot password · WutUp?" } };

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Forgot password?">
      <ForgotForm />
    </AuthCard>
  );
}
