import { requireGuest } from '@/lib/auth'

export default async function LoginLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Enforce Guest-only access (redirects to dashboard if logged in)
  await requireGuest()
  
  return <>{children}</>
}
