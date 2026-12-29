import {
  AlertTriangle, ClipboardList, FolderArchive, GitCompareArrows, LayoutDashboard, Route as RouteIcon,
  ShieldCheck, UsersRound,
} from 'lucide-react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { PageHeader } from '@/components/Panel'
import { RoutesTable } from '@/components/RoutesTable'
import { COUNCIL_NAME } from '@/data/organisations'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { openExceptions } from '@/state/selectors'
import { useDemo } from '@/state/store'
import { CarePlanPage } from './CarePlanPage'
import { CarePlansPage } from './CarePlansPage'
import { ChildProfilePage } from './ChildProfilePage'
import { ChildrenPage } from './ChildrenPage'
import { CouncilDashboard } from './CouncilDashboard'
import { EvidencePackPage } from './EvidencePackPage'
import { EvidencePage } from './EvidencePage'
import { ExceptionPage } from './ExceptionPage'
import { ExceptionsPage } from './ExceptionsPage'
import { PlanCurrencyPage } from './PlanCurrencyPage'
import { ReadinessPage } from './ReadinessPage'

const RoutesPage = () => (
  <>
    <PageHeader title="Routes and allocations" description="Each route has a morning and an afternoon run. An allocation needs action when the assistant is missing a competency a child's plan requires." />
    <RoutesTable routes={useDemo().routes} showOperator childLink={(id) => `/council/children/${id}`} />
  </>
)

export default function CouncilArea() {
  const state = useDemo()
  const nav = [
    { label: 'Overview', to: '/council', icon: LayoutDashboard },
    { label: 'Children', to: '/council/children', icon: UsersRound },
    { label: 'Care plans', to: '/council/care-plans', icon: ClipboardList },
    { label: 'Routes and allocations', to: '/council/routes', icon: RouteIcon },
    { label: 'Readiness', to: '/council/readiness', icon: ShieldCheck },
    { label: 'Exceptions', to: '/council/exceptions', icon: AlertTriangle, count: openExceptions(state).length },
    { label: 'Plan currency', to: '/council/plan-currency', icon: GitCompareArrows },
    { label: 'Evidence packs', to: '/council/evidence', icon: FolderArchive },
  ]
  return (
    <Routes>
      <Route element={<DashboardLayout organisation={COUNCIL_NAME} area="Council" nav={nav} />}>
        <Route index element={<CouncilDashboard />} />
        <Route path="children" element={<ChildrenPage />} />
        <Route path="children/:id" element={<ChildProfilePage />} />
        <Route path="care-plans" element={<CarePlansPage />} />
        <Route path="care-plans/:id" element={<CarePlanPage />} />
        <Route path="routes" element={<RoutesPage />} />
        <Route path="readiness" element={<ReadinessPage />} />
        <Route path="exceptions" element={<ExceptionsPage />} />
        <Route path="exceptions/:id" element={<ExceptionPage />} />
        <Route path="plan-currency" element={<PlanCurrencyPage />} />
        <Route path="evidence" element={<EvidencePage />} />
        <Route path="evidence/:id" element={<EvidencePackPage />} />
        <Route path="*" element={<Navigate to="/council" replace />} />
      </Route>
    </Routes>
  )
}
