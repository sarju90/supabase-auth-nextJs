import { requireUser } from '@/lib/auth'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // This acts as a "Proxy" guard.
  // It runs on the server. If check fails, it redirects immediately.
  await requireUser()

  return <>{children}</>
}
