import { requireAuth } from "@/app/lip/core/server"


const layout = async ({ children }: { children: React.ReactNode }) => {
    await requireAuth("admin")
  return <div>{children}</div>
}

export default layout
