import sqlite3 from 'sqlite3'
import { open, Database } from 'sqlite'

let dbInstance: Database | null = null

export async function openDb() {
  if (dbInstance) return dbInstance

  dbInstance = await open({
    filename: './database.sqlite',
    driver: sqlite3.Database
  })

  // Ensure users table exists
  await dbInstance.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  return dbInstance
}
