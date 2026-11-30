import { createAccessControl } from "better-auth/plugins/access"
import {
  defaultStatements,
  adminAc,
} from "better-auth/plugins/admin/access"

export const ac = createAccessControl(defaultStatements)

export const roles = {
  admin: ac.newRole({
    ...adminAc.statements,
  }),

  candidate: ac.newRole({
    user: [],
    session: [],
  }),

  employer: ac.newRole({
    user: [],
    session: [],
  }),
}