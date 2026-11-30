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
  X,
} from "lucide-react"
import { useEffect, useState } from "react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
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
  primaryButtonClassName,
  secondaryButtonClassName,
  tableCellClassName,
  tableHeadClassName,
  toolbarInputClassName,
  toolbarSelectClassName,
} from "@/components/employer/manage-jobs/ts/manage-jobs-styles"
import { cn } from "cn"
import { getAdminUser } from "@/app/lip/api/admin"
import { handleUserRole, handleUserStatus } from "./action"

type UserRole = "Candidate" | "Employer" | "Admin"
type UserStatus = "Active" | "Suspended"

type ManageUser = {
  id: string
  name: string
  email: string
  role: UserRole
  status: UserStatus
  joined: string
  createdAt: string
}

/** Static rows used only to display the Figma User Management design. */

const roleOptions = ["All Roles", "Candidate", "Employer", "Admin"]
const modalRoles: UserRole[] = ["Candidate", "Employer", "Admin"]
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
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedRole, setSelectedRole] = useState<UserRole>("Candidate")
  const [user, setUser] = useState<ManageUser[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null)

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
      console.log(newStatus)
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
  //  handle update role
  const changeUserRole = async (selectedUser: ManageUser) => {
    if (selectedUser.role === "Admin") return

    try {
      setUpdatingUserId(selectedUser.id)

      const newRole = await handleUserRole(selectedUser.id, selectedUser.role)

      setUser((previousUsers) =>
        previousUsers.map((previousUser) =>
          previousUser.id === selectedUser.id
            ? { ...previousUser, role: newRole }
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
        const data = await getAdminUser()
        // console.log('getAdminUser data',data)
        const formattedUser: ManageUser[] = data.map((user) => ({
          id: user.id,
          name: user.name,
          email: user.email,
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
  const now = Date.now()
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
    return <p>Loading users...</p>
  }

  if (error) {
    return <p>{error}</p>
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
    const csvData = filteredUsers.map((csv) => ({
      name: csv.name,
      email: csv.email,
      role: csv.role,
      status: csv.status,
      Joined: csv.joined,
    }))
    const headers = Object.keys(csvData[0]).join(",")
    const rows = csvData.map((item) => Object.values(item).join(","))
    const csvContent = [headers, ...rows].join("\n")
    const blob = new Blob([csvContent], {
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

    if (user.length === 0) {
      return
    }
  }

  return (
    <main className="mx-auto w-full max-w-[1400px]">
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-[26px] leading-8 font-semibold tracking-tight text-[#ededef] sm:text-[28px]">
              User Management
            </h1>
            <p className="mt-1.5 text-[13px] leading-5 text-[#a0a0ab]">
              Review, filter, and manage platform access for all users.
            </p>
          </div>
          {/* Export List dawnload buttom  */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleExport()}
              className={cn(
                secondaryButtonClassName,
                "inline-flex h-10 items-center justify-center"
              )}
            >
              <Download aria-hidden="true" className="size-4" />
              Export List
            </button>

            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className={cn(
                primaryButtonClassName,
                "inline-flex h-10 items-center justify-center"
              )}
            >
              <ShieldCheck aria-hidden="true" className="size-4" />
              Manage Roles
            </button>
          </div>
        </header>

        <section
          aria-label="User summary"
          className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
        >
          {stats.map((stat) => {
            const Icon = stat.icon

            return (
              <article
                key={stat.label}
                className="rounded-xl border border-white/[0.06] bg-[#141418] px-5 py-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[12px] leading-5 text-[#a0a0ab]">
                    {stat.label}
                  </p>
                  <span className="flex size-8 items-center justify-center rounded-lg bg-brand/10 text-brand-strong">
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                </div>
                <p className="mt-2 text-[24px] leading-8 font-semibold text-[#ededef]">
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

        <section className="flex flex-col gap-3 rounded-xl border border-white/[0.06] bg-[#141418] p-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-[320px]">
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

          <div className="relative w-full sm:w-[180px] sm:shrink-0">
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

        <div className={cn(panelClassName, "overflow-x-auto")}>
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
                            disabled={
                              updatingUserId === user.id ||
                              user.role === "Admin"
                            }
                            onClick={() => changeUserRole(user)}
                            className="focus:bg-[#2a2a31] focus:text-white"
                          >
                            {updatingUserId === user.id
                              ? "Updating..."
                              : user.role === "Candidate"
                                ? "Make Employer"
                                : user.role === "Employer"
                                  ? "Make Candidate"
                                  : "Admin"}
                          </DropdownMenuItem>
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

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#1a1a1f] px-6 py-4">
          <p className="text-[12px] text-[#a0a0ab]">
            Showing {start + 1}-
            {Math.min(start + pageSize, filteredUsers.length)} of{" "}
            {filteredUsers.length} users
          </p>

          <nav aria-label="User pages" className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Previous page"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-white/[0.06] text-[#a0a0ab] transition-colors hover:bg-white/[0.06] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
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
                  "inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-[12px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:outline-none",
                  number === currentPage
                    ? "bg-[#fafafa] text-[#0b0b0c]"
                    : "text-[#a0a0ab] hover:bg-white/[0.06]"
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
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-white/[0.06] text-[#a0a0ab] transition-colors hover:bg-white/[0.06] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight aria-hidden="true" className="size-4" />
            </button>
          </nav>
        </div>
      </div>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Manage Roles"
            className="w-full max-w-md rounded-2xl border border-white/[0.08] bg-[#17171a] p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-[18px] font-semibold text-[#ededef]">
                  Manage Roles
                </h2>
                <p className="mt-1 text-[12px] leading-5 text-[#a0a0ab]">
                  Choose a role to preview the assignment UI.
                </p>
              </div>

              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => setIsModalOpen(false)}
                className="inline-flex size-8 items-center justify-center rounded-lg text-[#a0a0ab] transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>

            <div className="mt-5 flex flex-col gap-2">
              {modalRoles.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setSelectedRole(option)}
                  className={cn(
                    "flex h-11 cursor-pointer items-center justify-between rounded-xl border px-4 text-[13px] transition-colors",
                    selectedRole === option
                      ? "border-brand/60 bg-brand/10 text-[#ededef]"
                      : "border-white/[0.07] bg-white/[0.02] text-[#a0a0ab] hover:bg-white/[0.06]"
                  )}
                >
                  {option}
                  {selectedRole === option && (
                    <ShieldCheck
                      aria-hidden="true"
                      className="size-4 text-brand-strong"
                    />
                  )}
                </button>
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className={cn(
                  secondaryButtonClassName,
                  "inline-flex h-10 items-center justify-center"
                )}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className={cn(
                  primaryButtonClassName,
                  "inline-flex h-10 items-center justify-center"
                )}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

export default ManageUserPage
