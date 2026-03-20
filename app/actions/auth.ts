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
