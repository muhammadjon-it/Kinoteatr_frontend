"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { loginAdmin } from "@/actions/admin";
import { loginSchema } from "@/schemas/forms";
import { useTranslations } from "@/components/preferences";
import { adminCopy } from "@/i18n/admin-copy";

// Форма хатои вурудро дар ҳамин саҳифа нишон медиҳад.
export function Login() {
  const router = useRouter();
  const t = useTranslations(adminCopy);
  const [error, setError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ email: string; password: string }>({ resolver: zodResolver(loginSchema) });
  return <form className="login-form" noValidate onSubmit={handleSubmit(async (values) => {
    setError("");
    const form = new FormData();
    form.set("email", values.email);
    form.set("password", values.password);
    try {
      const result = await loginAdmin(form);
      if (result.ok) router.replace("/admin");
      else setError(result.error || "Could not sign in.");
    } catch {
      setError("Could not reach the server.");
    }
  })}>
    <div className="field">
      <label htmlFor="login-email">{t("Email")}</label>
      <input id="login-email" type="email" autoComplete="username" aria-invalid={!!errors.email}
        aria-describedby={errors.email ? "login-email-error" : undefined} {...register("email")} />
      <small id="login-email-error">{errors.email?.message && t(errors.email.message)}</small>
    </div>
    <div className="field">
      <label htmlFor="login-password">{t("Password")}</label>
      <input id="login-password" type="password" autoComplete="current-password" aria-invalid={!!errors.password}
        aria-describedby={errors.password ? "login-password-error" : undefined} {...register("password")} />
      <small id="login-password-error">{errors.password?.message && t(errors.password.message)}</small>
    </div>
    {error && <p className="form-error" role="alert">{t(error)}</p>}
    <button className="primary" disabled={isSubmitting}>{t(isSubmitting ? "Signing in…" : "Sign in")}</button>
  </form>;
}
