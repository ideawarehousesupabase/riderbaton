import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, RequireRole } from '@/auth/AuthContext'
import { ToastProvider } from '@/components/Toast'

const PublicSite = lazy(() => import('@/pages/public/PublicSite'))
const LoginPage = lazy(() => import('@/pages/account/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/account/RegisterPage'))
const CouncilArea = lazy(() => import('@/pages/council/CouncilArea'))
const OperatorArea = lazy(() => import('@/pages/operator/OperatorArea'))
const AssistantArea = lazy(() => import('@/pages/assistant/AssistantArea'))
const SchoolLink = lazy(() => import('@/pages/links/SchoolLink'))
const HandoverLink = lazy(() => import('@/pages/links/HandoverLink'))

const Loading = () => (
  <div role="status" className="grid min-h-dvh place-items-center text-ink-soft">Loading…</div>
)

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route element={<RequireRole role="Duty Officer" />}>
              <Route path="/council/*" element={<CouncilArea />} />
            </Route>
            <Route element={<RequireRole role="Operator Manager" />}>
              <Route path="/operator/*" element={<OperatorArea />} />
            </Route>
            <Route element={<RequireRole role="Passenger Assistant" />}>
              <Route path="/assistant/*" element={<AssistantArea />} />
            </Route>

            <Route path="/link/school/:token" element={<SchoolLink />} />
            <Route path="/link/handover/:token" element={<HandoverLink />} />
            <Route path="/link/*" element={<Navigate to="/login" replace />} />

            <Route path="/*" element={<PublicSite />} />
          </Routes>
        </Suspense>
      </ToastProvider>
    </AuthProvider>
  )
}
