"use client"

import { ArrowLeft, ChevronDown, Users } from "lucide-react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { useEffect, useState } from "react"

import {
  applicationStatuses,
  getEmployerApplications,
  updateApplicationStatus,
  type ApplicationStatus,
} from "@/app/lip/actions/aplication"
import { ApplicationStatusBadge } from "@/components/candidate/applications/application-status-badge"
import type { CandidateApplication } from "@/components/candidate/applications/ts/candidate-application"
import {
  tableCellClassName,
  tableHeadClassName,
} from "@/components/employer/manage-jobs/ts/manage-jobs-styles"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "cn"

/** Application row plus an optional image if the API ever provides one. */
type ApplicantRow = CandidateApplication & {
  image?: string | null
}

/** First two initials shown inside the applicant avatar. */
function initialsOf(name: string) {
  if (!name.trim()) return "?"

  return name
    .trim()
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

/** Employer sees one job's applicants in a table and changes each status. */
const JobApplicationsPage = () => {
  const params = useParams<{ id: string }>()
  const jobId = params.id

  const [applications, setApplications] = useState<ApplicantRow[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    async function loadApplications() {
      try {
        const data = await getEmployerApplications(jobId)
        setApplications(data)
      } catch {
        setError("Could not load applications.")
      } finally {
        setIsLoading(false)
      }
    }

    loadApplications()
  }, [jobId])

  async function handleStatusChange(id: string, status: ApplicationStatus) {
    try {
      const updated = await updateApplicationStatus(id, status)

      setApplications(
        applications.map((item) => (item._id === id ? updated : item))
      )
      setError("")
    } catch (cause) {
      if (cause instanceof Error) {
        setError(cause.message)
      } else {
        setError("Could not update status.")
      }
    }
  }

  if (!jobId) {
    return (
      <main className="mx-auto w-full max-w-[1400px]">
        <p className="text-[13px] text-[#a0a0ab]">Job not found.</p>
      </main>
    )
  }

  const jobTitle = applications[0]?.jobTitle ?? "this job"

  return (
    <main className="mx-auto w-full max-w-[1400px]">
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 flex-col gap-2">
            <Link
              href="/employer/jobs"
              className="inline-flex w-fit items-center gap-2 rounded-lg px-2 py-1 text-[13px] text-[#a0a0ab] transition-colors hover:bg-white/[0.04] hover:text-white focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              Manage Jobs
            </Link>

            <div>
              <h1 className="text-[28px] leading-9 font-semibold tracking-tight text-[#ededef] sm:text-[30px] sm:leading-10">
                Applications
              </h1>
              <p className="mt-1.5 max-w-2xl text-[13px] leading-5 text-[#9b9ba6]">
                Review candidates for {jobTitle} and update their status.
              </p>
            </div>
          </div>

          <span className="inline-flex w-fit shrink-0 items-center gap-2 rounded-lg border border-white/[0.07] bg-[#141418] px-3 py-2 text-[12px] text-[#a0a0ab] sm:mt-2">
            <Users aria-hidden="true" className="size-3.5" />
            {applications.length} applicant
            {applications.length === 1 ? "" : "s"}
          </span>
        </header>

        {error !== "" && (
          <p
            role="alert"
            className="rounded-lg border border-[#f97066]/25 bg-[#f97066]/10 px-4 py-3 text-[13px] text-[#ff9b93]"
          >
            {error}
          </p>
        )}

        {isLoading ? (
          <div className="rounded-xl border border-white/[0.07] bg-[#0c0c0f] px-5 py-10 text-center text-[13px] text-[#a0a0ab]">
            Loading applications...
          </div>
        ) : applications.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-white/[0.07] bg-[#0c0c0f] px-6 py-16 text-center">
            <span className="flex size-12 items-center justify-center rounded-xl bg-white/[0.04] text-ink-muted">
              <Users aria-hidden="true" className="size-5" />
            </span>
            <h2 className="text-[16px] font-semibold text-[#ededef]">
              No applications yet
            </h2>
            <p className="text-[13px] text-[#a0a0ab]">
              When candidates apply to this job, they will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-white/[0.07] bg-[#0c0c0f] shadow-[0_20px_60px_-40px_rgba(0,0,0,0.9)]">
            <table className="w-full min-w-[780px] text-[13px]">
              <thead className="bg-[#141418]">
                <tr className="h-12 border-white/[0.06] hover:bg-[#141418]">
                  <th className={cn(tableHeadClassName, "w-[26%] text-left")}>
                    Applicant
                  </th>
                  <th className={cn(tableHeadClassName, "w-[26%] text-left")}>
                    Email
                  </th>
                  <th className={cn(tableHeadClassName, "w-[14%] text-left")}>
                    Applied
                  </th>
                  <th className={cn(tableHeadClassName, "w-[16%] text-left")}>
                    Status
                  </th>
                  <th className={cn(tableHeadClassName, "w-[18%] text-left")}>
                    Change Status
                  </th>
                </tr>
              </thead>

              <tbody>
                {applications.map((application) => {
                  const status = application.status ?? "applied"

                  return (
                    <tr
                      key={application._id}
                      className="h-[68px] border-white/[0.06] transition-colors hover:bg-white/[0.025]"
                    >
                      <td className={cn(tableCellClassName, "align-middle")}>
                        <div className="flex min-w-0 items-center gap-3">
                          <Avatar className="size-9 shrink-0">
                            {application.image ? (
                              <AvatarImage
                                src={application.image}
                                alt={application.name}
                              />
                            ) : null}
                            <AvatarFallback className="bg-brand/15 text-[11px] font-semibold tracking-wide text-brand uppercase">
                              {initialsOf(application.name)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="truncate text-[13px] font-medium text-[#ededef]">
                            {application.name}
                          </span>
                        </div>
                      </td>

                      <td className={tableCellClassName}>
                        <span className="block max-w-[260px] truncate text-[12px] text-[#a0a0ab]">
                          {application.email}
                        </span>
                      </td>

                      <td
                        className={cn(
                          tableCellClassName,
                          "text-[12px] whitespace-nowrap text-[#b4b4bd]"
                        )}
                      >
                        {application.appliedAt?.slice(0, 10) ?? "Recently"}
                      </td>

                      <td className={tableCellClassName}>
                        <ApplicationStatusBadge status={status} />
                      </td>

                      <td className={tableCellClassName}>
                        <div className="relative w-full">
                          <select
                            aria-label={`Change status for ${application.name}`}
                            value={status}
                            onChange={(event) =>
                              handleStatusChange(
                                application._id,
                                event.target.value as ApplicationStatus
                              )
                            }
                            className="h-10 w-full cursor-pointer appearance-none rounded-lg border border-white/[0.08] bg-[#141417] pr-9 pl-3 text-[12px] text-[#ededef] outline-none transition-colors hover:border-white/15 focus-visible:border-brand/60"
                          >
                            {applicationStatuses.map((option) => (
                              <option key={option} value={option}>
                                {option}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-[#8b8b95]"
                          />
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  )
}

export default JobApplicationsPage
