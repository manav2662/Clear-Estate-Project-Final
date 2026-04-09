"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { KeyRound, ArrowRight, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"
import Link from "next/link"
import { forgotPasswordAction } from "@/app/actions/auth"

export default function ForgotPassword() {
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [mockToken, setMockToken] = useState("") // Just for testing
  const { toast } = useToast()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await forgotPasswordAction(email)
      
      if (res.success) {
        setSuccess(true)
        if (res.mockToken) setMockToken(res.mockToken)
        toast({
          title: "Reset link sent",
          description: "Check your email for the password reset link.",
        })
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
    <div className="flex-1 flex items-center justify-center p-6 fade-in min-h-[calc(100vh-80px)]">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-6 shrink-0 shadow-[0_0_30px_rgba(255,106,0,0.2)]">
            <KeyRound className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-extrabold text-white mb-2">Forgot Password</h1>
          <p className="text-muted-foreground">Enter your email and we'll send you a link to reset your password.</p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card/50 backdrop-blur-xl border border-border/50 rounded-2xl p-8 shadow-2xl"
        >
          {!success ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-white">Email</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="john@example.com"
                  className="bg-background/50 border-border/50 h-12 rounded-xl px-4 text-white hover:border-orange-500/50 focus:border-orange-500 transition-colors"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <Button 
                type="submit" 
                className="w-full h-12 gradient-primary text-white rounded-xl shadow-lg gradient-glow font-bold text-lg"
                disabled={loading}
              >
                {loading ? "Sending..." : (
                  <span className="flex items-center">
                    Send Reset Link <ArrowRight className="w-5 h-5 ml-2" />
                  </span>
                )}
              </Button>
              
              <div className="text-center mt-6">
                <Link href="/(auth)" className="text-muted-foreground hover:text-white transition-colors text-sm flex items-center justify-center gap-2">
                  <ArrowLeft className="w-4 h-4" /> Back to Login
                </Link>
              </div>
            </form>
          ) : (
            <div className="text-center space-y-6">
              <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl mb-6">
                <p className="text-green-400 font-medium">Link Sent!</p>
                <p className="text-sm text-green-400/80 mt-1">If your email is registered, you will receive a reset link shortly.</p>
              </div>

              {mockToken && (
                <div className="p-4 bg-primary/10 border border-primary/20 rounded-xl text-left">
                  <p className="text-xs text-muted-foreground mb-2 font-bold uppercase tracking-wider">Dev Testing Only</p>
                  <p className="text-sm text-primary mb-3">Copy this link or click it to reset password:</p>
                  <Link href={`/reset-password?token=${mockToken}`} className="text-blue-400 hover:underline break-all text-sm font-mono">
                    http://localhost:3000/reset-password?token={mockToken}
                  </Link>
                </div>
              )}

              <Button 
                variant="outline" 
                onClick={() => setSuccess(false)}
                className="w-full"
              >
                Send Another Link
              </Button>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
