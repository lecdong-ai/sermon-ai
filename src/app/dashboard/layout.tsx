import './../globals-dashboard.css'
import DashboardShell from '@/components/dashboard/DashboardShell'
import WelcomeModal from '@/components/dashboard/WelcomeModal'
import { AppProvider } from '@/lib/dashboard/store'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <DashboardShell>{children}</DashboardShell>
      <WelcomeModal />
    </AppProvider>
  )
}
