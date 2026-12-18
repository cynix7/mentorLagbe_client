import { betterAuth } from "better-auth"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { admin } from "better-auth/plugins"

const client = new MongoClient(process.env.BETTER_AUTH_DB_URL as string)
const db = client.db("mentorlagbedb")
const signupRolePlugin = {
  id: "signup-role",
  schema: {
    user: {
      fields: {
        role: {
          type: "string" as const,
          required: false,
          input: true,
        },
      },
    },
  },
}

export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  user: {
    additionalFields: {
      role: {
        type: ["admin", "student", "tutor"],
        input: true,
        default: "student",
      },
      premium: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      // Editable from the /dashboard/profile page via /update-user
      phone: {
        type: "string",
        required: false,
        input: true,
      },
      bio: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user, ctx) => {
          const path = ctx?.path ?? ""
          const isSelfSignup =
            path.startsWith("/sign-up") || path.includes("/callback/")

          if (!isSelfSignup) return

          // Never let a public sign-up create an admin account
          return {
            data: {
              ...user,
              role: user.role === "tutor" ? "tutor" : "student",
            },
          }
        },
      },
    },
  },
  plugins: [admin({ defaultRole: "student" }), signupRolePlugin],
  database: mongodbAdapter(db, {
    client,
  }),
})
