import { requireAuth } from "@/app/lip/core/server"

const layout = async ({ children }: { children: React.ReactNode }) => {
  await requireAuth("candidate")
  return children
}

export default layout
