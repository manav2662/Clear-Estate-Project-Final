"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import {
  Building2,
  LayoutDashboard,
  List,
  PlusCircle,
  Users,
  User,
  LogOut,
  MessageSquare,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Sidebar, SidebarBody, SidebarLink } from "@/components/ui/sidebar"
import { motion } from "framer-motion"

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/seller" },
  { icon: List, label: "My Listings", href: "/seller/listings" },
  { icon: PlusCircle, label: "Add Property", href: "/seller/add" },
  { icon: Users, label: "Buyer Requests", href: "/seller/requests" },
  { icon: MessageSquare, label: "Negotiations", href: "/seller/negotiations" },
  { icon: User, label: "Profile", href: "/seller/profile" },
]

export function SellerSidebar() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  const links = navItems.map((item) => {
    const isActive = pathname === item.href
    return {
      label: item.label,
      href: item.href,
      icon: (
        <item.icon className={cn("w-5 h-5 flex-shrink-0", isActive ? "text-white" : "text-gray-400 group-hover/sidebar:text-white")} />
      )
    }
  })

  return (
    <Sidebar open={open} setOpen={setOpen}>
      <SidebarBody className="justify-between gap-10">
        <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
          {/* Logo */}
          <Link href="/seller" className="flex items-center gap-3 py-4">
            <div className="p-1.5 rounded-lg gradient-primary orange-glow flex-shrink-0">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <motion.span 
              initial={{ opacity: 0, x: -10 }}
              animate={{
                display: open ? "inline-block" : "none",
                opacity: open ? 1 : 0,
                x: open ? 0 : -10,
              }}
              transition={{
                duration: 0.2,
                ease: [0.25, 0.8, 0.25, 1]
              }}
              className="text-xl font-bold text-white whitespace-pre inline-block"
            >
              ClearEstate
            </motion.span>
          </Link>

          {/* Navigation */}
          <div className="mt-8 flex flex-col gap-2">
            {links.map((link, idx) => {
              const isActive = pathname === link.href
              return (
                <SidebarLink 
                  key={idx} 
                  link={link} 
                  className={cn(
                    "transition-all duration-200",
                    isActive
                      ? "gradient-primary text-white gradient-glow"
                      : "text-gray-400 hover:bg-sidebar-accent hover:text-white"
                  )} 
                />
              )
            })}
          </div>
        </div>

        {/* Logout */}
        <div>
          <SidebarLink
            link={{
              label: "Logout",
              href: "/",
              icon: <LogOut className="w-5 h-5 flex-shrink-0 text-gray-400 group-hover/sidebar:text-destructive" />,
            }}
            className="text-gray-400 hover:bg-destructive/10 hover:text-destructive transition-all duration-200"
          />
        </div>
      </SidebarBody>
    </Sidebar>
  )
}
