import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { RequireRole } from '@/components/RequireRole'
import { Layout } from '@/components/Layout'
import { LoginPage } from '@/pages/Login'
import { DashboardPage } from '@/pages/Dashboard'
import { LodgesListPage } from '@/pages/lodges/LodgesListPage'
import { LodgePage } from '@/pages/lodges/LodgePage'
import { LodgesMapPage } from '@/pages/lodges/LodgesMapPage'
import { MemberProfilePage } from '@/pages/members/MemberProfilePage'
import { AdminLodgesPage } from '@/pages/admin/AdminLodges'
import { AdminGrandLodgesPage } from '@/pages/admin/AdminGrandLodges'
import { AdminMembersPage } from '@/pages/admin/AdminMembers'
import { AdminSettingsPage } from '@/pages/admin/AdminSettings'

function App() {
  const { loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-lodge-950 text-gold-400">
        <p className="font-serif text-lg">Carregando…</p>
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <Layout>
              <Routes>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/lodges" element={<LodgesListPage />} />
                <Route path="/lodges/:lodgeId" element={<LodgePage />} />
                <Route path="/map" element={<LodgesMapPage />} />
                <Route path="/members/:uid" element={<MemberProfilePage />} />
                <Route
                  path="/admin/lodges"
                  element={
                    <RequireRole roles={['admin']}>
                      <AdminLodgesPage />
                    </RequireRole>
                  }
                />
                <Route
                  path="/admin/grand-lodges"
                  element={
                    <RequireRole roles={['admin']}>
                      <AdminGrandLodgesPage />
                    </RequireRole>
                  }
                />
                <Route
                  path="/admin/members"
                  element={
                    <RequireRole roles={['admin']}>
                      <AdminMembersPage />
                    </RequireRole>
                  }
                />
                <Route
                  path="/admin/settings"
                  element={
                    <RequireRole roles={['admin']}>
                      <AdminSettingsPage />
                    </RequireRole>
                  }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        }
      />
    </Routes>
  )
}

export default App
