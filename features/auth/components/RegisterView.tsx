import { UserPlus } from "lucide-react";
import { RegisterForm } from "./RegisterForm";

export function RegisterView() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <UserPlus className="size-5" />
        </span>
        <h1 className="text-xl font-extrabold text-foreground sm:text-2xl">
          ایجاد حساب کاربری
        </h1>
        <p className="text-xs leading-6 text-muted-foreground sm:text-sm">
          برای رزرو نوبت مشاوره و دسترسی به پنل مراجعین اطلاعات خود را وارد
          کنید.
        </p>
      </div>

      <RegisterForm />
    </div>
  );
}
