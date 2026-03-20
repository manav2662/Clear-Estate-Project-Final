import { SellerSidebar } from "@/components/seller-sidebar"

export default function SellerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex h-screen w-full bg-background overflow-hidden flex-col md:flex-row">
      <SellerSidebar />
      <main className="flex-1 overflow-y-auto w-full">{children}</main>
    </div>
  )
}
