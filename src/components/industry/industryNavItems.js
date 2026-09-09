import {
  BarChart3,
  Briefcase,
  Building2,
  FileSpreadsheet,
  Handshake,
  LayoutDashboard,
  LogOut,
  Search,
  Settings,
  Users,
} from 'lucide-react'

export const industryNavItems = [
  { to: '/dashboard/industry', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/dashboard/industry/profile', label: 'Company Profile', icon: Building2 },
  { to: '/dashboard/industry/opportunities', label: 'Opportunities', icon: Briefcase },
  { to: '/dashboard/industry/candidates', label: 'Candidates', icon: Search },
  { to: '/dashboard/industry/applications', label: 'Applications', icon: FileSpreadsheet },
  { to: '/dashboard/industry/collaborations', label: 'Collaborations', icon: Handshake },
  { to: '/dashboard/industry/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/dashboard/industry/settings', label: 'Settings', icon: Settings },
  { to: '/', label: 'Logout / Back', icon: LogOut },
]
