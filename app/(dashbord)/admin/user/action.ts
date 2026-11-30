import { banUser, unbanUser, updateUserRole } from "@/app/lip/api/admin"
type UserStatus = "Active" | "Suspended"
type UserRole = "Candidate" | "Employer"

export const handleUserStatus = async (
  userId: string,
  status: UserStatus
): Promise<UserStatus> => {
  if (status === "Active") {
    await banUser(userId, "Banned by admin")
    return "Suspended"
  }

  await unbanUser(userId)
  return "Active"
}

export const handleUserRole = async (
  userId: string,
  role: UserRole
): Promise<UserRole> => {
  const newRole = role === "Candidate" ? "employer" : "candidate"

  await updateUserRole(userId, newRole)

  return newRole === "employer" ? "Employer" : "Candidate"
}
