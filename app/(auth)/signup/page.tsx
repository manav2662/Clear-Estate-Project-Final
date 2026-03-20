"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Building2, Mail, Lock, Eye, EyeOff, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Field, FieldLabel, FieldGroup } from "@/components/ui/field"
import { signupUser } from "@/app/actions/auth"

function LoadingSpinner() {
  return (
    <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  )
}

function SuccessCheckmark() {
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
      <circle
        className="checkmark-circle"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
      />
      <path
        className="checkmark-check"
        d="M8 12l3 3 5-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  )
}

export default function SignupPage() {
  const router = useRouter()
  const [role, setRole] = useState<"buyer" | "seller" | null>(null)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [isTransitioning, setIsTransitioning] = useState(false)

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!role) {
      setError("Please select a role to continue")
      return
    }

    if (!name || !email || !password) {
      setError("Please fill in all fields")
      return
    }

    setIsLoading(true)
    
    const formData = new FormData()
    formData.append("name", name)
    formData.append("email", email)
    formData.append("password", password)
    formData.append("role", role)

    const result = await signupUser(formData)

    if (!result.success) {
      setError(result.error || "Failed to create account")
      setIsLoading(false)
      return
    }
    
    // Show success state
    setIsLoading(false)
    setIsSuccess(true)
    
    // Wait for success animation
    await new Promise(resolve => setTimeout(resolve, 800))
    
    // Start transition animation
    setIsTransitioning(true)
    
    // Wait for fade-out animation before navigating
    await new Promise(resolve => setTimeout(resolve, 500))

    router.push("/")
  }

  return (
        <Card className={`w-full max-w-md glass-card border-border/50 relative z-10 ${isTransitioning ? "slide-up-fade-out" : ""} ${isSuccess ? "pulse-glow" : ""}`}>
        <CardHeader className="text-center pb-2">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 rounded-xl gradient-primary gradient-glow">
              <Building2 className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white">
            ClearEstate
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Transparent Real Estate Platform
          </p>
        </CardHeader>
        
        <CardContent className="pt-6">
          <h2 className="text-xl font-semibold text-center mb-6 text-white">
            Create an account
          </h2>

          {/* Role Selection */}
          <div className="mb-6">
            <p className="text-sm text-muted-foreground text-center mb-3">
              Select your role
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("buyer")}
                disabled={isLoading}
                className={`p-4 rounded-xl border transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${
                  role === "buyer"
                    ? "gradient-primary gradient-glow border-transparent text-white"
                    : "border-border/50 hover:border-primary/50 bg-secondary/30 text-white hover:orange-glow-sm"
                }`}
              >
                <span className="font-medium">Buyer</span>
              </button>
              <button
                type="button"
                onClick={() => setRole("seller")}
                disabled={isLoading}
                className={`p-4 rounded-xl border transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${
                  role === "seller"
                    ? "gradient-primary gradient-glow border-transparent text-white"
                    : "border-border/50 hover:border-primary/50 bg-secondary/30 text-white hover:orange-glow-sm"
                }`}
              >
                <span className="font-medium">Seller</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSignup} className="space-y-4">
            <FieldGroup>
              <Field>
                <FieldLabel className="text-white">Full Name</FieldLabel>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={isLoading}
                    className="pl-10 bg-input border-border/50 focus:border-primary focus:ring-primary/20 text-white placeholder:text-muted-foreground disabled:opacity-50"
                  />
                </div>
              </Field>

              <Field>
                <FieldLabel className="text-white">Email</FieldLabel>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isLoading}
                    className="pl-10 bg-input border-border/50 focus:border-primary focus:ring-primary/20 text-white placeholder:text-muted-foreground disabled:opacity-50"
                  />
                </div>
              </Field>

              <Field>
                <FieldLabel className="text-white">Password</FieldLabel>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                    className="pl-10 pr-10 bg-input border-border/50 focus:border-primary focus:ring-primary/20 text-white placeholder:text-muted-foreground disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </Field>
            </FieldGroup>

            {error && (
              <p className="text-destructive text-sm text-center">{error}</p>
            )}

            <Button
              type="submit"
              disabled={isLoading || isSuccess}
              className={`w-full transition-all duration-300 text-white font-semibold py-6 disabled:cursor-not-allowed ${
                isSuccess 
                  ? "bg-green-600 hover:bg-green-600" 
                  : "gradient-primary hover:opacity-90 gradient-glow disabled:opacity-70"
              }`}
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <LoadingSpinner />
                  <span>Creating Account...</span>
                </span>
              ) : isSuccess ? (
                <span className="flex items-center justify-center gap-2">
                  <SuccessCheckmark />
                  <span>Success!</span>
                </span>
              ) : (
                "Create Account"
              )}
            </Button>
          </form>

          <div className="mt-6 text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link href="/" className="text-primary hover:text-accent transition-all">
                Login
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
  )
}
