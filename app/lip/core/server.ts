"use server"

import { auth } from "@/app/lip/auth"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

export const getSession = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  return session
}

export const requireAuth = async (role: string) => {
  const session = await getSession()
  if (!session || session?.user.role !== role) {
    redirect("unauthorized")
  }
  return session
}
