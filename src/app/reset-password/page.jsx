import { ResetPassword } from "@/components/password-forms";
import { Shell } from "@/components/shell";

export default function Page() {
  return (
    <Shell>
      <div className="mx-auto w-full max-w-md py-4"><ResetPassword /></div>
    </Shell>
  );
}
