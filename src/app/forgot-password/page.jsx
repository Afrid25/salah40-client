import { ForgotPassword } from "@/components/password-forms";
import { AuthStage } from "@/components/auth";
import { Shell } from "@/components/shell";

export default function Page() {
  return (
    <Shell>
      <AuthStage><ForgotPassword /></AuthStage>
    </Shell>
  );
}
