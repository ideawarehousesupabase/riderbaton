import { BadgeCheck, Bell, LayoutDashboard, Pill, Route as RouteIcon, UsersRound } from 'lucide-react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { PageHeader } from '@/components/Panel'
import { RoutesTable } from '@/components/RoutesTable'
import { DEMO_OPERATOR_ID } from '@/data/organisations'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { operatorAlerts, operatorName, operatorRoutes } from '@/state/selectors'
import { useDemo } from '@/state/store'
import { AlertsPage } from './AlertsPage'
import { AssistantProfilePage } from './AssistantProfilePage'
import { AssistantsPage } from './AssistantsPage'
import { CompetenciesPage } from './CompetenciesPage'
import { MedicationPage } from './MedicationPage'
import { OperatorDashboard } from './OperatorDashboard'

const RoutesPage = () => (
  <>
    <PageHeader title="Routes and allocations" description="Routes your organisation runs for the council, with the vehicle, assistant and children on each." />
    <RoutesTable routes={operatorRoutes(useDemo(), DEMO_OPERATOR_ID)} assistantLink={(id) => `/operator/assistants/${id}`} />
  </>
)

export default function OperatorArea() {
  const state = useDemo()
  const urgent = operatorAlerts(state, DEMO_OPERATOR_ID).filter((a) => a.severity === 'High').length
  const nav = [
    { label: 'Overview', to: '/operator', icon: LayoutDashboard },
    { label: 'Assistants', to: '/operator/assistants', icon: UsersRound },
    { label: 'Competencies', to: '/operator/competencies', icon: BadgeCheck },
    { label: 'Medication', to: '/operator/medication', icon: Pill },
    { label: 'Routes and allocations', to: '/operator/routes', icon: RouteIcon },
    { label: 'Alerts', to: '/operator/alerts', icon: Bell, count: urgent },
  ]
  return (
    <Routes>
      <Route element={<DashboardLayout organisation={operatorName(state, DEMO_OPERATOR_ID)} area="Operator" nav={nav} />}>
        <Route index element={<OperatorDashboard />} />
        <Route path="assistants" element={<AssistantsPage />} />
        <Route path="assistants/:id" element={<AssistantProfilePage />} />
        <Route path="competencies" element={<CompetenciesPage />} />
        <Route path="medication" element={<MedicationPage />} />
        <Route path="routes" element={<RoutesPage />} />
        <Route path="alerts" element={<AlertsPage />} />
        <Route path="*" element={<Navigate to="/operator" replace />} />
      </Route>
    </Routes>
  )
}
