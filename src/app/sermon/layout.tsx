import DashboardShell from '@/components/dashboard/DashboardShell'
import { AppProvider } from '@/lib/dashboard/store'

export default function SermonLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <DashboardShell>{children}</DashboardShell>
    </AppProvider>
  )
}
