"use client"

import { ArrowLeft, LayoutDashboard, LockKeyhole, ShieldAlert } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { useSession } from "@/app/lip/auth-client"
import { HireloopLogo } from "@/components/navigation/hireloop-logo"
import { getDashboardHome } from "@/lib/dashboard-navigation"

/** UI shown when a user opens a route outside their permitted role. */
const UnathorizedPage = () => {
  const router = useRouter()
  const { data: session } = useSession()
  const dashboardHref = getDashboardHome(session?.user?.role)

  function handleGoBack() {
    if (window.history.length > 1) {
      router.back()
    } else {
      router.push("/")
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-night px-4 py-12 text-ink">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute top-[-14rem] left-1/2 size-[34rem] -translate-x-1/2 rounded-full bg-brand/10 blur-[120px]" />
        <div className="right-[-8rem] bottom-[-12rem] size-[28rem] rounded-full bg-[#f59e0b]/[0.07] blur-[120px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(92,83,254,0.12),transparent_55%)]" />
      </div>

      <div className="relative w-full max-w-lg animate-in fade-in-0 slide-in-from-bottom-4 zoom-in-95 duration-500">
        <div className="mb-6 flex justify-center">
          <HireloopLogo />
        </div>

        <section className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-night-soft/90 p-6 text-center shadow-[0_40px_120px_-50px_rgba(0,0,0,0.95)] ring-1 ring-white/[0.06] backdrop-blur-xl sm:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[radial-gradient(ellipse_at_top,rgba(245,158,11,0.14),transparent_70%)]"
          />

          <div className="relative">
            <span className="relative mx-auto flex size-24 items-center justify-center rounded-full border border-[#f59e0b]/20 bg-[#f59e0b]/10 text-[#f59e0b] shadow-[0_0_60px_-20px_rgba(245,158,11,0.5)]">
              <ShieldAlert aria-hidden="true" className="size-12" />
              <span className="absolute -right-1 bottom-1 flex size-9 items-center justify-center rounded-full border border-white/10 bg-night-raised text-[#f59e0b]">
                <LockKeyhole aria-hidden="true" className="size-4" />
              </span>
            </span>

            <span className="mt-7 inline-flex items-center rounded-full border border-[#f59e0b]/25 bg-[#f59e0b]/10 px-3 py-1 text-[11px] font-semibold tracking-[0.1em] text-[#f59e0b] uppercase">
              403 — Forbidden
            </span>

            <h1 className="mt-4 text-[28px] leading-9 font-semibold tracking-tight text-white sm:text-[34px] sm:leading-11">
              Access Denied
            </h1>

            <p className="mt-2 text-[14px] leading-6 font-medium text-[#ededef]">
              You are not authorized to access this page.
            </p>
            <p className="mx-auto mt-2 max-w-sm text-[13px] leading-5 text-ink-muted">
              Your current account role does not have permission to view this
              content.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleGoBack}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] text-[14px] font-medium text-ink transition-all hover:-translate-y-px hover:bg-white/[0.07] focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none sm:flex-1"
              >
                <ArrowLeft aria-hidden="true" className="size-4" />
                Go Back
              </button>

              <Link
                href={dashboardHref}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand text-[14px] font-semibold text-white shadow-[0_16px_40px_-18px_rgba(92,83,254,0.9)] transition-all hover:-translate-y-px hover:bg-brand-strong focus-visible:ring-2 focus-visible:ring-brand/60 focus-visible:outline-none sm:flex-1"
              >
                <LayoutDashboard aria-hidden="true" className="size-4" />
                Go to Dashboard
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}

export default UnathorizedPage
