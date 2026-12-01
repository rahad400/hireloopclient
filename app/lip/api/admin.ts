const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000"

export type AdminUser = {
  id: string
  name: string
  email: string
  role: string
  image: string
  createdAt: string
  banned: boolean
  banReason: string | null
  banExpires: string | null
}

export const getAdminUser = async (): Promise<AdminUser[]> => {
  const res = await fetch(`${BASE_URL}/admin/users`, {
    method: "GET",
    cache: "no-store",
    credentials: "include",
  })
  if (!res.ok) {
    throw new Error("Could not load user")
  }

  return res.json()
}

export const banUser = async (userId: string, banReason: string) => {
  const res = await fetch(`${BASE_URL}/admin/users/${userId}/ban`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ banReason }),
  })

  const data = await res.json()

  if (!res.ok) {
    throw new Error(data.error || "Could not suspend user")
  }

  return data
}

export const unbanUser = async (userId: string) => {
  const res = await fetch(`${BASE_URL}/admin/users/${userId}/unban`, {
    method: "POST",
    credentials: "include",
  })

  const data = await res.json()

  if (!res.ok) {
    throw new Error(data.error || "Could not unban user")
  }

  return data
}

// role change
export const updateUserRole = async (
  userId: string,
  role: "candidate" | "employer"
) => {
  const res = await fetch(`${BASE_URL}/admin/users/${userId}/role`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ role }),
  })
  const data = await res.json()

  if (!res.ok) {
    throw new Error(data.error || "Could not update user role")
  }

  return data
}
