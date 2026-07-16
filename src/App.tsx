import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { RequireRole } from '@/components/RequireRole'
import { Layout } from '@/components/Layout'
import { PublicLayout } from '@/components/PublicLayout'
import { LoginPage } from '@/pages/Login'
import { HomePage } from '@/pages/public/HomePage'
import { AboutPage } from '@/pages/public/AboutPage'
import { DedicationPage } from '@/pages/public/DedicationPage'
import { ServicesPublicPage } from '@/pages/public/ServicesPublicPage'
import { ContactPage } from '@/pages/public/ContactPage'
import { MembersPublicPage } from '@/pages/public/MembersPublicPage'
import { DashboardPage } from '@/pages/Dashboard'
import { LodgesListPage } from '@/pages/lodges/LodgesListPage'
import { LodgePage } from '@/pages/lodges/LodgePage'
import { LodgesMapPage } from '@/pages/lodges/LodgesMapPage'
import { MemberProfilePage } from '@/pages/members/MemberProfilePage'
import { ServicesMarketplacePage } from '@/pages/ServicesMarketplace'
import { CharityPage } from '@/pages/Charity'
import { AdminLodgesPage } from '@/pages/admin/AdminLodges'
import { AdminGrandLodgesPage } from '@/pages/admin/AdminGrandLodges'
import { AdminMembersPage } from '@/pages/admin/AdminMembers'
import { AdminSettingsPage } from '@/pages/admin/AdminSettings'

function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
      <Route path="/sobre" element={<PublicLayout><AboutPage /></PublicLayout>} />
      <Route path="/dedicatoria" element={<PublicLayout><DedicationPage /></PublicLayout>} />
      <Route path="/servicos" element={<PublicLayout><ServicesPublicPage /></PublicLayout>} />
      <Route path="/membros" element={<PublicLayout><MembersPublicPage /></PublicLayout>} />
      <Route path="/contato" element={<PublicLayout><ContactPage /></PublicLayout>} />
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <Layout>
              <Routes>
                <Route path="/painel" element={<DashboardPage />} />
                <Route path="/lodges" element={<LodgesListPage />} />
                <Route path="/lodges/:lodgeId" element={<LodgePage />} />
                <Route path="/map" element={<LodgesMapPage />} />
                <Route path="/members/:uid" element={<MemberProfilePage />} />
                <Route path="/rede" element={<ServicesMarketplacePage />} />
                <Route path="/caridade" element={<CharityPage />} />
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
                <Route path="*" element={<Navigate to="/painel" replace />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        }
      />
    </Routes>
  )
}

export default App
