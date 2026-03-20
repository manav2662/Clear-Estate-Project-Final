import { BuyerSidebar } from "@/components/buyer-sidebar"

export default function BuyerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex h-screen w-full bg-background overflow-hidden flex-col md:flex-row">
      <BuyerSidebar />
      <main className="flex-1 overflow-y-auto w-full">{children}</main>
    </div>
  )
}
