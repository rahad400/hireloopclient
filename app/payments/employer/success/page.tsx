import Link from "next/link"
import { ArrowRight, Check, CreditCard, Plus } from "lucide-react"
import { redirect } from "next/navigation"

import { paymentVerify } from "@/app/lip/actions/payment"
import { stripe } from "@/lib/stripe"

/** Figma-style confirmation after employer Stripe checkout. */
const EmployerSuccessPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>
}) => {
  const { session_id } = await searchParams

  if (!session_id) {
    throw new Error("Please provide a valid session_id (`cs_test_...`)")
  }

  const { status, payment_status, customer_details } =
    await stripe.checkout.sessions.retrieve(session_id)

  if (status === "open" || payment_status !== "paid") {
    redirect("/payments/employer")
  }

  // Store the payment and switch the employer account to premium.
  await paymentVerify(session_id)

  const shortSessionId =
    session_id.length > 16 ? `${session_id.slice(0, 16)}...` : session_id
  const email = customer_details?.email ?? customer_details?.name ?? "your email"

  return (
    <main className="flex min-h-screen items-center justify-center bg-night px-4 py-12 text-ink">
      <div className="w-full max-w-lg">
        <section className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-night-soft p-6 text-center shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)] sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(ellipse_at_top,rgba(92,83,254,0.18),transparent_70%)]"
          />

          <div className="relative">
            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#22c55e]/15 text-[#22c55e]">
              <Check aria-hidden="true" className="size-7" />
            </span>

            <span className="mt-5 inline-flex items-center rounded-full border border-[#22c55e]/25 bg-[#22c55e]/10 px-3 py-1 text-[11px] font-semibold tracking-[0.08em] text-[#22c55e] uppercase">
              Upgrade successful
            </span>

            <h1 className="mt-4 text-[26px] leading-8 font-semibold tracking-tight text-white sm:text-[30px] sm:leading-10">
              Welcome to Hireloop Pro
            </h1>

            <p className="mx-auto mt-2 max-w-sm text-[13px] leading-5 text-ink-muted">
              Your payment of $50.00 was received perfectly.
            </p>
            <p className="mx-auto mt-2 max-w-sm text-[13px] leading-5 text-ink-muted">
              All advanced premium recruiting modules are unlocked on your
              account. A confirmation will be sent to {email}.
            </p>

            <div className="mt-7 rounded-xl border border-white/[0.06] bg-[#141418] p-5 text-left">
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand-strong">
                  <CreditCard aria-hidden="true" className="size-5" />
                </span>

                <div className="min-w-0">
                  <p className="text-[15px] font-semibold text-white">
                    Employer Premium
                  </p>
                  <p className="mt-0.5 text-[12px] text-ink-muted">
                    Unlimited job postings
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4 text-[13px]">
                <span className="text-ink-muted">Amount paid</span>
                <span className="font-semibold text-white">$50.00</span>
              </div>

              <div className="mt-3 flex items-center justify-between text-[13px]">
                <span className="text-ink-muted">Status</span>
                <span className="inline-flex items-center gap-1.5 rounded-md bg-[#22c55e]/10 px-2.5 py-1 text-[11px] font-medium text-[#22c55e]">
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-[#22c55e]"
                  />
                  Paid
                </span>
              </div>

              <div className="mt-4 border-t border-white/[0.06] pt-4">
                <p className="flex items-center gap-1.5 text-[12px] font-medium text-[#22c55e]">
                  <Check aria-hidden="true" className="size-3.5" />
                  Session ID Verified
                </p>
                <p className="mt-1.5 break-all font-mono text-[11px] text-ink-muted">
                  {shortSessionId}
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/employer/jobs/new"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand text-[14px] font-semibold text-white transition-colors hover:bg-brand-strong focus-visible:ring-2 focus-visible:ring-brand/60 focus-visible:outline-none sm:flex-1"
              >
                <Plus aria-hidden="true" className="size-4" />
                Add Jobs
              </Link>

              <Link
                href="/employer"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] text-[14px] font-medium text-ink transition-colors hover:bg-white/[0.07] focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none sm:flex-1"
              >
                Go to Workspace Dashboard
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}

export default EmployerSuccessPage
