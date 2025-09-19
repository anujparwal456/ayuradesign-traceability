import jwt from "jsonwebtoken"
import type { NextRequest } from "next/server"
import type { User } from "./types"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

export interface JWTPayload {
  userId: string
  role: User["role"]
  orgId: string
  iat?: number
  exp?: number
}

export function generateToken(user: User): string {
  const payload: JWTPayload = {
    userId: user._id,
    role: user.role,
    orgId: user.orgId,
  }

  return jwt.sign(payload, JWT_SECRET, { expiresIn: "24h" })
}

export function verifyToken(token: string): JWTPayload {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload
  } catch (error) {
    throw new Error("Invalid token")
  }
}

export function getTokenFromRequest(request: NextRequest): string | null {
  const authHeader = request.headers.get("authorization")
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null
  }
  return authHeader.substring(7)
}

export async function authenticateRequest(request: NextRequest): Promise<JWTPayload> {
  const token = getTokenFromRequest(request)
  if (!token) {
    throw new Error("No token provided")
  }

  return verifyToken(token)
}

export function hasRole(userRole: User["role"], allowedRoles: User["role"][]): boolean {
  return allowedRoles.includes(userRole)
}
