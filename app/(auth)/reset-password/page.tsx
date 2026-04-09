"use client"

import { useState, Suspense } from "react"
import { motion } from "framer-motion"
import { Lock, ArrowRight, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"
import Link from "next/link"
import { useSearchParams, useRouter } from "next/navigation"
import { resetPasswordAction } from "@/app/actions/auth"

function ResetPasswordForm() {
  const searchParams = useSearchParams()
  const token = searchParams.get("token")
  const router = useRouter()
  
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  if (!token) {
    return (
      <div className="text-center space-y-6">
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl mb-4">
          <p className="text-red-400 font-medium">Invalid Link</p>
          <p className="text-sm text-red-500/80 mt-1">This password reset link is invalid or has expired.</p>
        </div>
        <Link href="/forgot-password" className="text-primary hover:underline text-sm font-medium">
          Request a new link
        </Link>
      </div>
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (password !== confirmPassword) {
      toast({ title: "Validation Error", description: "Passwords do not match.", variant: "destructive" })
      return
    }

    setLoading(true)
    try {
      const formData = new FormData()
      formData.append("token", token as string)
      formData.append("password", password)

      const res = await resetPasswordAction(formData)
      
      if (res.success) {
        toast({
          title: "Success!",
          description: "Your password has been reset successfully. You can now login.",
        })
        router.push("/(auth)")
      } else {
        toast({
          title: "Error",
          description: res.error,
          variant: "destructive",
        })
      }
    } catch (err) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="password" className="text-white">New Password</Label>
        <Input 
          id="password" 
          type="password" 
          placeholder="••••••••"
          className="bg-background/50 border-border/50 h-12 rounded-xl px-4 text-white hover:border-orange-500/50 focus:border-orange-500 transition-colors"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirmPassword" className="text-white">Confirm New Password</Label>
        <Input 
          id="confirmPassword" 
          type="password" 
          placeholder="••••••••"
          className="bg-background/50 border-border/50 h-12 rounded-xl px-4 text-white hover:border-orange-500/50 focus:border-orange-500 transition-colors"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          minLength={6}
        />
      </div>

      <Button 
        type="submit" 
        className="w-full h-12 gradient-primary text-white rounded-xl shadow-lg gradient-glow font-bold text-lg"
        disabled={loading}
      >
        {loading ? "Resetting..." : (
          <span className="flex items-center">
            Reset Password <ArrowRight className="w-5 h-5 ml-2" />
          </span>
        )}
      </Button>
    </form>
  )
}

export default function ResetPassword() {
  return (
    <div className="flex-1 flex items-center justify-center p-6 fade-in min-h-[calc(100vh-80px)]">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-6 shrink-0 shadow-[0_0_30px_rgba(255,106,0,0.2)]">
            <Lock className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-extrabold text-white mb-2">Create New Password</h1>
          <p className="text-muted-foreground">Please enter your new password below.</p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card/50 backdrop-blur-xl border border-border/50 rounded-2xl p-8 shadow-2xl"
        >
          <Suspense fallback={<div className="text-center text-muted-foreground">Loading...</div>}>
            <ResetPasswordForm />
          </Suspense>
          
          <div className="text-center mt-6 pt-6 border-t border-border/50">
            <Link href="/(auth)" className="text-muted-foreground hover:text-white transition-colors text-sm flex items-center justify-center gap-2">
              <ArrowLeft className="w-4 h-4" /> Back to Login
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
