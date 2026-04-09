"use client"

const STORAGE_KEY = "clearestate.negotiationThreads"

export type NegotiationThread = {
  id: string
  propertyId: string
  property: {
    title: string
    price: string
    image: string
  }
  buyerId: string
  buyer: {
    name: string
    avatar: string
  }
  sellerId: string
  seller: {
    name: string
    avatar: string
  }
  status: "active" | "locked" | "rejected"
  history: any[]
  lockedPrice?: number | null
  lockedAt?: string | null
}

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined"
}

export function getNegotiationThreads(): NegotiationThread[] {
  if (!canUseStorage()) return []

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveNegotiationThreads(threads: NegotiationThread[]) {
  if (!canUseStorage()) return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(threads))
  window.dispatchEvent(new Event("negotiationThreadsUpdated"))
}

export function upsertNegotiationThread(thread: NegotiationThread) {
  const existing = getNegotiationThreads()
  const index = existing.findIndex((item) => item.id === thread.id)

  if (index >= 0) {
    existing[index] = thread
  } else {
    existing.unshift(thread)
  }

  saveNegotiationThreads(existing)
  return thread
}

export function createNegotiationThread(params: {
  propertyId: string
  propertyTitle: string
  propertyPrice: string
  propertyImage: string
  buyerId: string
  buyerName: string
  sellerId: string
  sellerName: string
}) {
  const existing = getNegotiationThreads().find(
    (thread) =>
      thread.propertyId === params.propertyId &&
      thread.buyerId === params.buyerId &&
      thread.sellerId === params.sellerId
  )

  if (existing) {
    return upsertNegotiationThread(existing)
  }

  const thread: NegotiationThread = {
    id: `neg-${Date.now()}`,
    propertyId: params.propertyId,
    property: {
      title: params.propertyTitle,
      price: params.propertyPrice,
      image: params.propertyImage,
    },
    buyerId: params.buyerId,
    buyer: {
      name: params.buyerName,
      avatar: params.buyerName.slice(0, 2).toUpperCase(),
    },
    sellerId: params.sellerId,
    seller: {
      name: params.sellerName,
      avatar: params.sellerName.slice(0, 2).toUpperCase(),
    },
    status: "active",
    history: [],
    lockedPrice: null,
    lockedAt: null,
  }

  return upsertNegotiationThread(thread)
}
