import { cn } from "cn"

/**
 * Status pill colors for the application statuses used by the dashboard.
 * Old labels stay supported, and the new dropdown labels get clear colors.
 */
const statusStyles: Record<string, { background: string; text: string; dot: string }> = {
  Applied: {
    background: "bg-[#a1a4aa]/[0.14]",
    text: "text-[#a0a0ab]",
    dot: "bg-[#a0a0ab]",
  },
  applied: {
    background: "bg-[#a1a4aa]/[0.14]",
    text: "text-[#a0a0ab]",
    dot: "bg-[#a0a0ab]",
  },
  Review: {
    background: "bg-[#f59e0b]/[0.14]",
    text: "text-[#f59e0b]",
    dot: "bg-[#f59e0b]",
  },
  "Under Review": {
    background: "bg-[#f59e0b]/[0.14]",
    text: "text-[#f59e0b]",
    dot: "bg-[#f59e0b]",
  },
  Reviewing: {
    background: "bg-[#f59e0b]/[0.14]",
    text: "text-[#f59e0b]",
    dot: "bg-[#f59e0b]",
  },
  Interview: {
    background: "bg-[#60a5fa]/[0.14]",
    text: "text-[#60a5fa]",
    dot: "bg-[#60a5fa]",
  },
  Shortlisted: {
    background: "bg-[#60a5fa]/[0.14]",
    text: "text-[#60a5fa]",
    dot: "bg-[#60a5fa]",
  },
  Rejected: {
    background: "bg-[#ef4444]/[0.14]",
    text: "text-[#ef4444]",
    dot: "bg-[#ef4444]",
  },
  Offered: {
    background: "bg-[#22c55e]/[0.14]",
    text: "text-[#22c55e]",
    dot: "bg-[#22c55e]",
  },
  Selected: {
    background: "bg-[#a78bfa]/[0.14]",
    text: "text-[#a78bfa]",
    dot: "bg-[#a78bfa]",
  },
  Archived: {
    background: "bg-white/[0.06]",
    text: "text-[#8b8b95]",
    dot: "bg-[#8b8b95]",
  },
}

/** Small status pill used in both the table and the mobile cards. */
export function ApplicationStatusBadge({
  status = "applied",
}: {
  status?: string
}) {
  const tone = statusStyles[status] ?? statusStyles.applied

  return (
    <span
      className={cn(
        "inline-flex h-[22px] w-fit items-center gap-1.5 rounded-md px-2.5 text-[11px] leading-4 font-medium whitespace-nowrap",
        tone.background,
        tone.text
      )}
    >
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", tone.dot)} />
      {status}
    </span>
  )
}
