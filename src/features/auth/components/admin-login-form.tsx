"use client";

import { ChartColumnIcon, LockIcon, MailIcon, PackageIcon, ReceiptTextIcon, ShieldCheckIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { MButton } from "@/components/mobile/m-button";
import { authClient } from "@/lib/auth-client";
import { useScrollToFormError } from "@/lib/use-scroll-to-form-error";
import { authErrorMessage } from "../lib";
import { fieldErrorsOf, loginSchema, type FieldErrors, type LoginInput } from "../schemas";
import { AuthField } from "./auth-field";
import { AuthBanner } from "./auth-shell";

const NOT_ADMIN = "Akun ini tidak punya akses ke panel admin.";

export function AdminLoginForm() {
  const router = useRouter();
  const [values, setValues] = useState<LoginInput>({ email: "", password: "" });
  const [errors, setErrors] = useState<FieldErrors<LoginInput>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const scrollToError = useScrollToFormError();

  function setField(field: keyof LoginInput, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function fail(message: string) {
    setPending(false);
    setFormError(message);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    const parsed = loginSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrorsOf(parsed.error));
      scrollToError();
      return;
    }

    setPending(true);
    const { data, error } = await authClient.signIn.email(parsed.data);
    if (error) return fail(authErrorMessage(error));

    if (data.user.role !== "admin") {
      await authClient.signOut();
      return fail(NOT_ADMIN);
    }

    toast.success("Berhasil masuk ke panel");
    router.replace("/admin");
    router.refresh();
  }

  return (
    <div className="flex flex-1 flex-col lg:min-h-svh lg:flex-row">
      <div className="flex flex-col gap-2.5 bg-gradient-to-b from-brand-900 to-brand-600 px-5 pt-14 pb-14 lg:flex-1 lg:justify-between lg:gap-10 lg:bg-gradient-to-br lg:from-brand-900 lg:to-brand-500 lg:p-16">
        <span className="flex size-[52px] items-center justify-center rounded-[14px] bg-white lg:hidden">
          <ShieldCheckIcon className="size-7 text-brand-600" strokeWidth={1.8} />
        </span>
        <h1 className="text-[26px] leading-[1.35] font-bold text-white lg:hidden">Panel Admin</h1>
        <p className="text-sm text-[#CFE4F6] lg:hidden">Cadas Jaya Teknik. Khusus Owner dan pengelola toko.</p>

        <div className="hidden items-center gap-3 lg:flex">
          <span className="flex size-[52px] items-center justify-center rounded-[14px] bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="" className="size-10" />
          </span>
          <span className="flex flex-col gap-0.5">
            <span className="text-2xl leading-tight font-bold text-white">Cadas Jaya</span>
            <span className="text-xs font-bold tracking-wide text-[#9ACBF5]">TEKNIK</span>
          </span>
        </div>
        <div className="hidden flex-col gap-3.5 lg:flex">
          <p className="max-w-[520px] text-[44px] leading-[1.15] font-bold text-white">
            Kelola produk, stok, dan pesanan di satu tempat
          </p>
          <p className="max-w-[480px] text-[17px] leading-normal text-[#CFE4F6]">
            Konfirmasi pembayaran, atur stok, dan lihat laporan penjualan Cadas Jaya Teknik.
          </p>
        </div>
        <div aria-hidden className="hidden items-center gap-3 lg:flex">
          {[PackageIcon, ReceiptTextIcon, ChartColumnIcon].map((Icon, i) => (
            <span
              key={i}
              className="flex h-[110px] w-[150px] items-center justify-center rounded-[14px] bg-gradient-to-br from-brand-50 to-brand-200"
            >
              <Icon className="size-12 text-brand-600" strokeWidth={1.3} />
            </span>
          ))}
        </div>
      </div>
      <div className="flex flex-col lg:w-[620px] lg:flex-none lg:items-center lg:justify-center lg:bg-white lg:py-12">
      <div className="flex flex-col lg:w-[420px] lg:gap-4">
        <span className="hidden size-14 items-center justify-center rounded-2xl bg-brand-100 lg:flex">
          <ShieldCheckIcon className="size-7 text-brand-600" strokeWidth={1.8} />
        </span>
        <h1 className="hidden text-[28px] font-bold text-ink-900 lg:block">Masuk ke panel admin</h1>
        <p className="hidden text-sm text-ink-500 lg:block">
          Khusus Owner dan pengelola toko. Halaman admin tidak bisa dibuka tanpa login.
        </p>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="relative z-10 mx-4 -mt-6 flex flex-col gap-3.5 rounded-2xl bg-white p-[18px] shadow-[0_8px_24px_rgba(10,40,70,.14)] lg:m-0 lg:mt-2 lg:gap-4 lg:rounded-none lg:p-0 lg:shadow-none"
      >
        {formError ? (
          <AuthBanner tone="error" title="Gagal masuk">
            {formError}
          </AuthBanner>
        ) : null}
        <AuthField
          id="email"
          label="Email admin"
          icon={MailIcon}
          type="email"
          autoComplete="username"
          inputMode="email"
          placeholder="owner@cadasjaya.id"
          value={values.email}
          onValueChange={(value) => setField("email", value)}
          error={errors.email}
          invalid={Boolean(formError)}
          disabled={pending}
        />
        <AuthField
          id="password"
          label="Kata sandi"
          icon={LockIcon}
          type="password"
          autoComplete="current-password"
          placeholder="Masukkan kata sandi"
          value={values.password}
          onValueChange={(value) => setField("password", value)}
          error={errors.password}
          invalid={Boolean(formError)}
          disabled={pending}
        />
        <MButton type="submit" size="lg" block loading={pending}>
          {pending ? "Memproses…" : "Masuk ke panel"}
        </MButton>
        <p className="text-center text-xs text-ink-500 lg:hidden">Halaman admin tidak bisa dibuka tanpa login.</p>
      </form>
      </div>
      </div>
    </div>
  );
}
