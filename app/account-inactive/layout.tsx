import { checkInactivePage } from '@/lib/auth'

export default async function AccountInactiveLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // If user is actually active, redirect to dashboard
  await checkInactivePage()
  return <>{children}</>
}
