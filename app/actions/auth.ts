"use server"

import { openDb } from "@/lib/db"
import crypto from "crypto"

export async function signupUser(formData: FormData) {
  const name = formData.get("name") as string
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const role = formData.get("role") as string

  if (!name || !email || !password || !role) {
    return { success: false, error: "Please fill in all fields" }
  }

  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return { success: false, error: "Please enter a valid email address" }
  }

  // Basic password length validation
  if (password.length < 6) {
    return { success: false, error: "Password must be at least 6 characters" }
  }

  try {
    const db = await openDb()

    // Check if user already exists
    const existingUser = await db.get("SELECT * FROM users WHERE email = ?", [email])
    if (existingUser) {
      return { success: false, error: "A user with this email already exists" }
    }

    // Since this is basic without advanced features per requirements, 
    // we use a simple SHA-256 hash for password (sufficient for typical test setups)
    const hashedPassword = crypto.createHash('sha256').update(password).digest('hex')

    // Insert new user
    await db.run(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      [name, email, hashedPassword, role]
    )

    return { success: true }
  } catch (error: any) {
    console.error("Signup error:", error)
    return { success: false, error: "Failed to create account. Please try again." }
  }
}

export async function loginUser(formData: FormData) {
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const role = formData.get("role") as string

  if (!email || !password || !role) {
    return { success: false, error: "Please fill in all fields" }
  }

  try {
    const db = await openDb()

    const user = await db.get("SELECT * FROM users WHERE email = ? AND role = ?", [email, role])
    if (!user) {
      return { success: false, error: "Invalid email or password" }
    }

    const hashedPassword = crypto.createHash('sha256').update(password).digest('hex')

    if (user.password !== hashedPassword) {
      return { success: false, error: "Invalid email or password" }
    }

    return { success: true }
  } catch (error: any) {
    console.error("Login error:", error)
    return { success: false, error: "Failed to log in. Please try again." }
  }
}

export async function forgotPasswordAction(email: string) {
  if (!email) {
    return { success: false, error: "Email is required" }
  }

  try {
    const db = await openDb()
    const user = await db.get("SELECT * FROM users WHERE email = ?", [email])
    
    if (!user) {
      // Don't leak if user exists or not, but for testing we might return success anyway
      return { success: true, message: "If your email is registered, a reset link will be sent." }
    }

    // Generate random token and expiry (1 hour)
    const token = crypto.randomBytes(32).toString('hex')
    const expiry = new Date(Date.now() + 3600000).toISOString()

    await db.run(
      "UPDATE users SET resetToken = ?, resetTokenExpiry = ? WHERE email = ?",
      [token, expiry, email]
    )

    // In a real app we'd dispatch an email here. For now, we mock it by printing
    console.log(`[MOCK EMAIL]: Password reset link for ${email} is: http://localhost:3000/reset-password?token=${token}`)

    return { 
      success: true, 
      message: "If your email is registered, a reset link will be sent. For testing, check your terminal console for the mock email link!",
      mockToken: token // Passing it for immediate testing in the UI
    }
  } catch (error: any) {
    console.error("Forgot password error:", error)
    return { success: false, error: "Failed to process request. Please try again." }
  }
}

export async function resetPasswordAction(formData: FormData) {
  const token = formData.get("token") as string
  const password = formData.get("password") as string

  if (!token || !password) {
    return { success: false, error: "Invalid request. Please try again." }
  }

  if (password.length < 6) {
    return { success: false, error: "Password must be at least 6 characters" }
  }

  try {
    const db = await openDb()
    
    // Find checking token and expiry
    const user = await db.get(
      "SELECT * FROM users WHERE resetToken = ? AND resetTokenExpiry > ?", 
      [token, new Date().toISOString()]
    )

    if (!user) {
      return { success: false, error: "Invalid or expired reset token" }
    }

    const hashedPassword = crypto.createHash('sha256').update(password).digest('hex')

    // Update password and clear tokens
    await db.run(
      "UPDATE users SET password = ?, resetToken = NULL, resetTokenExpiry = NULL WHERE id = ?",
      [hashedPassword, user.id]
    )

    return { success: true }
  } catch (error: any) {
    console.error("Reset password error:", error)
    return { success: false, error: "Failed to reset password. Please try again." }
  }
}
