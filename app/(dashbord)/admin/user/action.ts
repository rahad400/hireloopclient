import { banUser, unbanUser } from "@/app/lip/api/admin"
type UserStatus = "Active" | "Suspended"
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
