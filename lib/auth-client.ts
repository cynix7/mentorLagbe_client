import { createAuthClient } from "better-auth/react"
import { auth } from "./auth"
import { inferAdditionalFields } from "better-auth/client/plugins"
export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<typeof auth>()],
  baseURL: process.env.BETTER_AUTH_URL as string,
})
