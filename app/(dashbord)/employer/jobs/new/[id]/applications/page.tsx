"use client"

import { ArrowLeft, Users } from "lucide-react"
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
import { cn } from "cn"

/** Employer sees one job's applicants in a table and changes each status. */
const JobApplicationsPage = () => {
  const params = useParams<{ id: string }>()
  const jobId = params.id

  const [applications, setApplications] = useState<CandidateApplication[]>([])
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
      <div className="flex flex-col gap-5">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-2">
            <Link
              href={`/employer/jobs`}
              className="inline-flex w-fit items-center gap-2 text-[13px] text-[#a0a0ab] transition-colors hover:text-white"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              Manage Jobs
            </Link>

            <div>
              <h1 className="text-[26px] leading-8 font-semibold tracking-tight text-[#ededef] sm:text-[28px]">
                Applications
              </h1>
              <p className="mt-1 text-[13px] text-[#a0a0ab]">
                Review candidates for {jobTitle} and update their status.
              </p>
            </div>
          </div>

          <span className="w-fit rounded-lg border border-white/[0.07] bg-[#141418] px-3 py-2 text-[12px] text-[#a0a0ab]">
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
          <div className="overflow-x-auto rounded-xl border border-white/[0.07] bg-[#0c0c0f]">
            <table className="w-full min-w-[720px] text-[13px]">
              <thead className="bg-[#1a1a1f]">
                <tr className="h-11 border-white/[0.06] hover:bg-[#1a1a1f]">
                  <th className={cn(tableHeadClassName, "w-[24%]")}>
                    Applicant
                  </th>
                  <th className={cn(tableHeadClassName, "w-[26%]")}>Email</th>
                  <th className={cn(tableHeadClassName, "w-[16%]")}>Applied</th>
                  <th className={cn(tableHeadClassName, "w-[16%]")}>Status</th>
                  <th className={cn(tableHeadClassName, "w-[18%]")}>
                    Change Status
                  </th>
                </tr>
              </thead>

              <tbody>
                {applications.map((application) => {
                  const status = application.status ?? "Applied"

                  return (
                    <tr
                      key={application._id}
                      className="h-16 border-white/[0.06] hover:bg-white/[0.02]"
                    >
                      <td
                        className={cn(
                          tableCellClassName,
                          "font-medium text-[#ededef]"
                        )}
                      >
                        {application.name}
                      </td>

                      <td className={cn(tableCellClassName, "text-[#a0a0ab]")}>
                        {application.email}
                      </td>

                      <td
                        className={cn(
                          tableCellClassName,
                          "whitespace-nowrap text-[#a0a0ab]"
                        )}
                      >
                        {application.appliedAt?.slice(0, 10) ?? "Recently"}
                      </td>

                      <td className={tableCellClassName}>
                        <ApplicationStatusBadge status={status} />
                      </td>

                      <td className={tableCellClassName}>
                        <select
                          aria-label={`Change status for ${application.name}`}
                          value={status}
                          onChange={(event) =>
                            handleStatusChange(
                              application._id,
                              event.target.value as ApplicationStatus
                            )
                          }
                          className="h-9 w-full cursor-pointer rounded-lg border border-white/[0.08] bg-[#141417] px-3 text-[12px] text-[#ededef] outline-none focus-visible:border-brand/60"
                        >
                          {applicationStatuses.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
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
