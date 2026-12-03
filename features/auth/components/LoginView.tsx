import { LogIn } from "lucide-react";
import { LoginForm } from "./LoginForm";

export function LoginView() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <LogIn className="size-5" />
        </span>
        <h1 className="text-xl font-extrabold text-foreground sm:text-2xl">
          ورود به حساب کاربری
        </h1>
        <p className="text-xs leading-6 text-muted-foreground sm:text-sm">
          شماره موبایل خود را وارد کنید تا کد تایید یک‌بارمصرف برایتان ارسال
          شود.
        </p>
      </div>

      <LoginForm />
    </div>
  );
}
