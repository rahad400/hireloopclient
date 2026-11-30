import { createAuthClient } from "better-auth/react"
import { inferAdditionalFields, adminClient } from "better-auth/client/plugins"
import type { auth } from "@/app/lip/auth"
import { ac, roles } from "@/app/lip/permissions"

export const authClient = createAuthClient({
  plugins: [
    inferAdditionalFields<typeof auth>(),
    adminClient({
      ac,
      roles,
    }),
  ],
})

export const { signIn, signUp, signOut, useSession } = authClient
