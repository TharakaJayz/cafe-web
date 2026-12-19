"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { IconEye, IconEyeOff, IconMountain } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { ChipRow, ErrorText, Field, Switch, TextInput, focusFirstError } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import { logIn, sendPasswordReset } from "@/lib/auth/client";
import { setLocaleCookie } from "@/i18n/client";
import { localeNames, ownerLocales, type Locale } from "@/i18n/locales";
import { isFirebaseConfigured } from "@/lib/firebase/config";
import type { Role } from "@/lib/data/types";

type Errors = Partial<Record<"email" | "password", string>>;

/** O1. Demo mode takes any email and password and lets you pick Owner or Staff. */
export function LoginForm() {
  const t = useTranslations("login");
  const locale = useLocale();
  const router = useRouter();
  const toast = useToast();
  const next = useSearchParams().get("next");
  const formRef = useRef<HTMLFormElement>(null);
  const [, startTransition] = useTransition();

  const [email, setEmail] = useState(isFirebaseConfigured ? "" : "nimal@spicerock.lk");
  const [password, setPassword] = useState(isFirebaseConfigured ? "" : "demo-pass");
  const [show, setShow] = useState(false);
  const [stay, setStay] = useState(true);
  const [role, setRole] = useState<Role>("owner");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    const errs: Errors = {};
    if (!email.trim()) errs.email = t("errEmail");
    else if (!/^\S+@\S+\.\S+$/.test(email.trim())) errs.email = t("errEmailFormat");
    if (password.length < 6) errs.password = t("errPassword");
    setErrors(errs);
    if (errs.email || errs.password) return focusFirstError(formRef.current);

    setBusy(true);
    try {
      await logIn({ email: email.trim(), password, stay, demoRole: role });
      router.replace(next?.startsWith("/owner") ? next : "/owner");
      router.refresh();
    } catch (err) {
      const code = (err as { code?: string; message?: string }).code ?? (err as Error).message;
      setFormError(
        code === "no-role"
          ? t("errNoRole")
          : /invalid-credential|wrong-password|user-not-found|invalid-email/.test(code ?? "")
            ? t("errWrong")
            : t("errNetwork"),
      );
      setBusy(false);
    }
  };

  const forgot = async () => {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setErrors({ email: t("resetNeedsEmail") });
      return focusFirstError(formRef.current);
    }
    try {
      await sendPasswordReset(email.trim());
      toast(t("resetSent", { email: email.trim() }));
    } catch {
      toast(t("errNetwork"));
    }
  };

  const pickLanguage = (l: Locale) => {
    setLocaleCookie(l);
    startTransition(() => router.refresh());
  };

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      {/* Night panel: desktop only. Phones get just the form and a small logo header. */}
      <div className="hidden flex-col justify-between bg-night p-14 text-night-text lg:flex xl:p-16">
        <Link href="/" className="flex items-center gap-2.5 font-display text-[22px] text-cream">
          <span className="grid size-9 place-items-center rounded-t-full rounded-b-md bg-turmeric text-night">
            <IconMountain size={20} aria-hidden />
          </span>
          Spice Rock Café
        </Link>
        <div>
          <h2 className="max-w-[10em] text-5xl text-cream">{t("panelTitle")}</h2>
          <p className="mt-4 max-w-[28em] text-lg">{t("panelText")}</p>
        </div>
        {!isFirebaseConfigured && <p className="text-sm text-night-muted">{t("demoNote")}</p>}
      </div>

      <div className="flex flex-col">
        <header className="flex items-center justify-between px-4 pt-4 lg:hidden">
          <Link href="/" className="flex items-center gap-2.5 font-display text-lg font-semibold text-tea">
            <span className="grid size-9 place-items-center rounded-t-full rounded-b-md bg-tea text-turmeric">
              <IconMountain size={20} aria-hidden />
            </span>
            Spice Rock Café
          </Link>
        </header>

        <main className="grid flex-1 place-items-center px-4 py-8 md:p-12">
          <form ref={formRef} onSubmit={submit} noValidate className="w-full max-w-[420px]">
            <h1 className="mb-1.5 text-[40px]">{t("title")}</h1>
            <p className="mb-4 text-muted">{t("subtitle")}</p>
            {!isFirebaseConfigured && <p className="mb-2 rounded-xl bg-tea-soft px-3 py-2 text-sm text-tea lg:hidden">{t("demoNote")}</p>}

            <Field label={t("email")} error={errors.email}>
              {(p) => (
                <TextInput
                  {...p}
                  type="email"
                  inputMode="email"
                  autoComplete="username"
                  autoCapitalize="none"
                  enterKeyHint="next"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors((x) => ({ ...x, email: undefined }));
                  }}
                />
              )}
            </Field>

            <Field label={t("password")} error={errors.password}>
              {(p) => (
                <div className="relative">
                  <TextInput
                    {...p}
                    type={show ? "text" : "password"}
                    autoComplete="current-password"
                    enterKeyHint="go"
                    className="pr-14"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrors((x) => ({ ...x, password: undefined }));
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShow((s) => !s)}
                    aria-pressed={show}
                    aria-label={show ? t("hide") : t("show")}
                    className="absolute top-0.5 right-1 grid size-11 place-items-center rounded-full text-muted hover:text-tea"
                  >
                    {show ? <IconEyeOff size={20} aria-hidden /> : <IconEye size={20} aria-hidden />}
                  </button>
                </div>
              )}
            </Field>

            <div className="my-5 flex items-center justify-between gap-4">
              <span>{t("stay")}</span>
              <Switch checked={stay} onChange={setStay} label={t("stay")} />
            </div>

            {!isFirebaseConfigured && (
              <fieldset className="mb-5">
                <legend className="mb-1.5 text-[15px] font-semibold">{t("demoRole")}</legend>
                <ChipRow className="mx-0 px-0">
                  {(["owner", "staff"] as const).map((r) => (
                    <Chip key={r} active={role === r} onClick={() => setRole(r)}>
                      {t(r)}
                    </Chip>
                  ))}
                </ChipRow>
              </fieldset>
            )}

            <div aria-live="polite">
              <ErrorText>{formError}</ErrorText>
            </div>
            <Button type="submit" disabled={busy} className="mt-2 w-full">
              {busy ? t("submitting") : t("submit")}
            </Button>
            <p className="mt-3 text-center">
              <button type="button" onClick={forgot} className="min-h-11 px-2 font-semibold text-tea underline">
                {t("forgot")}
              </button>
            </p>

            <div role="group" aria-label={t("language")} className="mt-4 flex flex-wrap justify-center gap-2">
              {ownerLocales.map((l) => (
                <Chip key={l} active={locale === l} onClick={() => pickLanguage(l)} lang={l}>
                  {localeNames[l]}
                </Chip>
              ))}
            </div>
            <p className="mt-6 text-center text-sm">
              <Link href="/" className="inline-flex min-h-11 items-center text-muted underline">
                {t("backToSite")}
              </Link>
            </p>
          </form>
        </main>
      </div>
    </div>
  );
}
