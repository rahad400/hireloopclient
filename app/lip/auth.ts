import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { betterAuth } from "better-auth"
import { MongoClient } from "mongodb"
import { admin } from "better-auth/plugins"
import { ac, roles } from "@/app/lip/permissions"
const client = new MongoClient(process.env.MONGO_CIENT as string)
const db = client.db("hire-client")

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),

  emailAndPassword: {
    enabled: true,
  },

  plugins: [
    admin({
      ac,
      roles,
      defaultRole: "candidate",
    }),
  ],
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
})
