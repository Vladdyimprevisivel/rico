import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'

const SECRET = new TextEncoder().encode(
  process.env.NEXTAUTH_SECRET! + '_customer'
)

const COOKIE = 'rico_customer_token'

export interface CustomerPayload {
  id: number
  email: string
  name: string
}

export async function signCustomerToken(payload: CustomerPayload): Promise<string> {
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('30d')
    .setIssuedAt()
    .sign(SECRET)
}

export async function verifyCustomerToken(token: string): Promise<CustomerPayload | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET)
    return payload as unknown as CustomerPayload
  } catch {
    return null
  }
}

export async function getCustomerFromCookie(): Promise<CustomerPayload | null> {
  const token = cookies().get(COOKIE)?.value
  if (!token) return null
  return verifyCustomerToken(token)
}

export { COOKIE as CUSTOMER_COOKIE }
