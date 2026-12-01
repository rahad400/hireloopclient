"use client"

import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  MoreHorizontal,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
  UserX,
} from "lucide-react"
import { useEffect, useState } from "react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  iconButtonClassName,
  panelClassName,
  secondaryButtonClassName,
  tableCellClassName,
  tableHeadClassName,
  toolbarInputClassName,
  toolbarSelectClassName,
} from "@/components/employer/manage-jobs/ts/manage-jobs-styles"
import { cn } from "cn"
import { getAdminUser } from "@/app/lip/api/admin"
import { handleUserStatus } from "./action"

type UserRole = "Candidate" | "Employer" | "Admin"
type UserStatus = "Active" | "Suspended"

type ManageUser = {
  id: string
  name: string
  email: string
  image: string
  role: UserRole
  status: UserStatus
  joined: string
  createdAt: string
}

/** Static rows used only to display the Figma User Management design. */

const roleOptions = ["All Roles", "Candidate", "Employer", "Admin"]
const pageSize = 5

/** First two initials for the avatar fallback. */
function initialsOf(name: string) {
  return name
    .trim()
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

function roleClassName(role: UserRole) {
  if (role === "Employer") return "bg-[#60a5fa]/[0.14] text-[#60a5fa]"
  if (role === "Admin") return "bg-[#a78bfa]/[0.14] text-[#a78bfa]"
  return "bg-white/[0.06] text-[#a0a0ab]"
}

function statusClassName(status: UserStatus) {
  if (status === "Active") return "bg-[#22c55e]/[0.14] text-[#22c55e]"
  return "bg-[#ef4444]/[0.14] text-[#ff9b93]"
}

function statusDotClassName(status: UserStatus) {
  if (status === "Active") return "bg-[#22c55e]"
  return "bg-[#ef4444]"
}

/** UI-only User Management page with local search, filter and pagination. */
const ManageUserPage = () => {
  const [search, setSearch] = useState("")
  const [role, setRole] = useState("All Roles")
  const [page, setPage] = useState(1)
  const [user, setUser] = useState<ManageUser[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null)
  const [now, setNow] = useState(0)

  const filteredUsers = user.filter((user) => {
    const text = `${user.name} ${user.email}`.toLowerCase()
    const matchesSearch = text.includes(search.trim().toLowerCase())
    const matchesRole = role === "All Roles" || user.role === role

    return matchesSearch && matchesRole
  })

  // hendale update status
  const updateUserStatus = async (selectedUser: ManageUser) => {
    // console.log("Ban button clicked:", selectedUser)
    try {
      setUpdatingUserId(selectedUser.id)

      const newStatus = await handleUserStatus(
        selectedUser.id,
        selectedUser.status
      )
      // console.log(newStatus)
      setUser((previousUsers) =>
        previousUsers.map((previousUser) =>
          previousUser.id === selectedUser.id
            ? { ...previousUser, status: newStatus }
            : previousUser
        )
      )
    } catch (error) {
      alert(error instanceof Error ? error.message : "Something went wrong")
    } finally {
      setUpdatingUserId(null)
    }
  }
  useEffect(() => {
    const fetchUser = async () => {
      try {
        setIsLoading(true)
        setError(null)
        setNow(Date.now())
        const data = await getAdminUser()
        // console.log('getAdminUser data',data)
        const formattedUser: ManageUser[] = data.map((user) => ({
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image ?? "",
          role:
            user.role === "candidate"
              ? "Candidate"
              : user.role === "employer"
                ? "Employer"
                : "Admin",

          status: user.banned ? "Suspended" : "Active",
          joined: new Date(user.createdAt).toLocaleDateString(),
          createdAt: user.createdAt,
        }))
        setUser(formattedUser)
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Something went wrong"
        )
      } finally {
        setIsLoading(false)
      }
    }
    fetchUser()
  }, [])

  // total user
  const totalUser = user.length
  // total active user
  const activeUser = user.filter((a) => a.status === "Active").length
  // totoal suspend user
  const suspendUser = user.filter((s) => s.status === "Suspended").length
  // New Signups (24h)
  const last24Hours = now - 24 * 60 * 60 * 1000
  const newSign = user.filter((item) => {
    const createdAt = new Date(item.createdAt).getTime()
    return createdAt >= last24Hours && createdAt <= now
  }).length
  const stats = [
    {
      label: "Total Users",
      value: totalUser.toLocaleString(),
      note: "vs last month",
      icon: Users,
      noteClassName: "text-[#22c55e]",
    },
    {
      label: "Total Active Users",
      value: activeUser.toLocaleString(),
      note: "of total",
      icon: UserCheck,
    },
    {
      label: "New Signups (24h)",
      value: newSign.toLocaleString(),
      note: "Recruiter Growth",
      icon: ShieldCheck,
    },
    {
      label: "Suspended Accounts",
      value: suspendUser.toLocaleString(),
      note: "High demand",
      icon: UserX,
    },
  ]

  if (isLoading) {
    return (
      <main className="-mx-2 w-full max-w-[1400px] min-w-0 py-6 sm:mx-auto sm:px-6">
        <div
          className={cn(
            panelClassName,
            "px-5 py-10 text-center text-[13px] text-[#a0a0ab]"
          )}
        >
          Loading users...
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main className="-mx-2 w-full max-w-[1400px] min-w-0 py-6 sm:mx-auto sm:px-6">
        <p
          role="alert"
          className="rounded-lg border border-[#f97066]/25 bg-[#f97066]/10 px-4 py-3 text-[13px] text-[#ff9b93]"
        >
          {error}
        </p>
      </main>
    )
  }
  const pageCount = Math.max(1, Math.ceil(filteredUsers.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const start = (currentPage - 1) * pageSize
  const visibleUsers = filteredUsers.slice(start, start + pageSize)
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1)
  // search bar
  function handleSearch(value: string) {
    setSearch(value)
    setPage(1)
  }
  // handle role
  function handleRole(value: string) {
    setRole(value)
    setPage(1)
  }
  // handle CSV dawload

  function handleExport() {
    if (filteredUsers.length === 0) return

    const csvData = filteredUsers.map((csv) => ({
      name: csv.name,
      email: csv.email,
      role: csv.role,
      status: csv.status,
      Joined: csv.joined,
    }))

    const escapeCSV = (value: string) => {
      return `"${value.replace(/"/g, '""')}"`
    }

    const headers = Object.keys(csvData[0]).map(escapeCSV).join(",")

    const rows = csvData.map((item) =>
      Object.values(item)
        .map((value) => escapeCSV(String(value)))
        .join(",")
    )

    const csvContent = [headers, ...rows].join("\n")

    const blob = new Blob(["\uFEFF", csvContent], {
      type: "text/csv;charset=utf-8;",
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")

    link.href = url
    link.download = "admin-users.csv"

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    URL.revokeObjectURL(url)
  }

  return (
    <main className="-mx-2 w-full max-w-[1400px] min-w-0 py-6 sm:mx-auto sm:px-6">
      <div className="flex min-w-0 flex-col gap-5 sm:gap-6">
        <header className="flex min-w-0 flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-[22px] leading-7 font-semibold tracking-tight text-[#ededef] sm:text-[28px] sm:leading-9">
              User Management
            </h1>
            <p className="mt-1.5 text-[12px] leading-5 text-[#a0a0ab] sm:text-[13px]">
              Review, filter, and manage platform access for all users.
            </p>
          </div>
          {/* Export List dawnload buttom  */}
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={() => handleExport()}
              className={cn(
                secondaryButtonClassName,
                "inline-flex h-10 w-full items-center justify-center sm:w-auto"
              )}
            >
              <Download aria-hidden="true" className="size-4" />
              Export List
            </button>
          </div>
        </header>

        <section
          aria-label="User summary"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
        >
          {stats.map((stat) => {
            const Icon = stat.icon

            return (
              <article
                key={stat.label}
                className="min-w-0 rounded-xl border border-white/[0.06] bg-[#141418] px-4 py-3.5 sm:px-5 sm:py-4"
              >
                <div className="flex min-w-0 items-center justify-between gap-2">
                  <p className="truncate text-[11px] leading-5 text-[#a0a0ab] sm:text-[12px]">
                    {stat.label}
                  </p>
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand-strong sm:size-8">
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                </div>
                <p className="mt-1.5 text-[22px] leading-7 font-semibold text-[#ededef] sm:mt-2 sm:text-[24px] sm:leading-8">
                  {stat.value}
                </p>
                <p
                  className={cn(
                    "mt-1 text-[11px] text-[#8b8b95]",
                    stat.noteClassName
                  )}
                >
                  {stat.note}
                </p>
              </article>
            )
          })}
        </section>

        <section className="flex min-w-0 flex-col gap-3 rounded-xl border border-white/[0.06] bg-[#141418] p-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full min-w-0 lg:max-w-[320px]">
            <label htmlFor="user-search" className="sr-only">
              Search users
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted/70"
            />
            <Input
              id="user-search"
              type="search"
              value={search}
              onChange={(event) => handleSearch(event.target.value)}
              placeholder="Search by email address..."
              autoComplete="off"
              className={toolbarInputClassName}
            />
          </div>

          <div className="relative w-full min-w-0 sm:w-[180px] sm:shrink-0">
            <label htmlFor="user-role" className="sr-only">
              Filter by role
            </label>
            <select
              id="user-role"
              value={role}
              onChange={(event) => handleRole(event.target.value)}
              className={toolbarSelectClassName}
            >
              {roleOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-muted"
            />
          </div>

          <p className="text-xs text-ink-muted lg:shrink-0">
            Showing{" "}
            <span className="font-medium text-ink">{filteredUsers.length}</span>{" "}
            of {user.length} users
          </p>
        </section>

        <div className="w-full min-w-0 overflow-x-auto rounded-xl border border-white/[0.07] bg-[#0c0c0f]">
          <table className="w-full min-w-[860px] text-[13px]">
            <thead className="bg-[#1a1a1f]">
              <tr className="h-11 border-white/[0.06] hover:bg-[#1a1a1f]">
                <th className={cn(tableHeadClassName, "w-[24%] text-left")}>
                  User Name
                </th>
                <th className={cn(tableHeadClassName, "w-[26%] text-left")}>
                  Email Address
                </th>
                <th className={cn(tableHeadClassName, "w-[14%] text-left")}>
                  Role
                </th>
                <th className={cn(tableHeadClassName, "w-[14%] text-left")}>
                  Status
                </th>
                <th className={cn(tableHeadClassName, "w-[14%] text-left")}>
                  Join Date
                </th>
                <th className={cn(tableHeadClassName, "w-[8%] text-right")}>
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {visibleUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#a0a0ab]">
                    No users found.
                  </td>
                </tr>
              ) : (
                visibleUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="h-16 border-white/[0.06] transition-colors hover:bg-white/[0.02]"
                  >
                    <td className={tableCellClassName}>
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar className="size-9 shrink-0">
                          <AvatarImage
                            src={user.image || "/profile.jpg"}
                            alt={user.name}
                          />
                          <AvatarFallback className="bg-brand/15 text-[11px] font-semibold text-brand">
                            {initialsOf(user.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="truncate font-medium text-[#ededef]">
                          {user.name}
                        </span>
                      </div>
                    </td>

                    <td className={tableCellClassName}>
                      <span className="block max-w-[260px] truncate text-[12px] text-[#a0a0ab]">
                        {user.email}
                      </span>
                    </td>

                    <td className={tableCellClassName}>
                      <span
                        className={cn(
                          "inline-flex rounded-md px-2.5 py-1 text-[11px] font-medium",
                          roleClassName(user.role)
                        )}
                      >
                        {user.role}
                      </span>
                    </td>

                    <td className={tableCellClassName}>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium",
                          statusClassName(user.status)
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "size-1.5 rounded-full",
                            statusDotClassName(user.status)
                          )}
                        />
                        {user.status}
                      </span>
                    </td>

                    <td
                      className={cn(
                        tableCellClassName,
                        "text-[12px] whitespace-nowrap text-[#a0a0ab]"
                      )}
                    >
                      {user.joined}
                    </td>

                    <td className={cn(tableCellClassName, "text-right")}>
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          className={iconButtonClassName}
                          aria-label={`Actions for ${user.name}`}
                        >
                          <MoreHorizontal
                            aria-hidden="true"
                            className="size-4"
                          />
                        </DropdownMenuTrigger>

                        <DropdownMenuContent
                          align="end"
                          className="border border-white/[0.08] bg-[#1e1e21] text-[#ededef] shadow-2xl"
                        >
                          <DropdownMenuItem
                            disabled={updatingUserId === user.id}

                            onClick={() => updateUserStatus(user)}

                            className="focus:bg-[#2a2a31] focus:text-white"
                          >
                            {updatingUserId === user.id
                              ? "Updating..."
                              : user.status === "Active"
                                ? "Suspend"
                                : "Active"}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-xl bg-[#1a1a1f] px-3 py-3 sm:gap-3 sm:px-6 sm:py-4">
          <p className="text-[11px] text-[#a0a0ab] sm:text-[12px]">
            Showing {start + 1}-
            {Math.min(start + pageSize, filteredUsers.length)} of{" "}
            {filteredUsers.length} users
          </p>

          <nav
            aria-label="User pages"
            className="flex min-w-0 items-center gap-1 sm:gap-1.5"
          >
            <button
              type="button"
              aria-label="Previous page"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
              className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-white/[0.06] text-[#a0a0ab] transition-colors hover:bg-white/[0.06] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 sm:size-8"
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
            </button>

            {pages.map((number) => (
              <button
                key={number}
                type="button"
                aria-label={`Page ${number}`}
                aria-current={number === currentPage ? "page" : undefined}
                onClick={() => setPage(number)}
                className={cn(
                  "size-7 cursor-pointer items-center justify-center rounded-lg text-[11px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:outline-none sm:size-8 sm:text-[12px]",
                  number === currentPage
                    ? "inline-flex bg-[#fafafa] text-[#0b0b0c]"
                    : "hidden text-[#a0a0ab] hover:bg-white/[0.06] sm:inline-flex"
                )}
              >
                {number}
              </button>
            ))}

            <button
              type="button"
              aria-label="Next page"
              disabled={currentPage === pageCount}
              onClick={() => setPage(currentPage + 1)}
              className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-white/[0.06] text-[#a0a0ab] transition-colors hover:bg-white/[0.06] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 sm:size-8"
            >
              <ChevronRight aria-hidden="true" className="size-4" />
            </button>
          </nav>
        </div>
      </div>
    </main>
  )
}

export default ManageUserPage
