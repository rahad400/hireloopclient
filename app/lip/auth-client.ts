import { createAuthClient } from "better-auth/react"
import { inferAdditionalFields } from "better-auth/client/plugins"
import { adminClient } from "better-auth/client/plugins"
import type { auth } from "@/app/lip/auth"

export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<typeof auth>(),adminClient()],
})

export const { signIn, signUp, signOut, useSession } = authClient
