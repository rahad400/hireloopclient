import { headers } from "next/headers"
import { auth } from "../auth"

export const getUser = async () => {
  const users = await auth.api.listUsers({
    query: {
      sortBy: "name", // The field to sort by.
      sortDirection: "desc", // The direction to sort by.
      // The operator to use for the filter.
    },
    // This endpoint requires session cookies.
    headers: await headers(),
  })
}
