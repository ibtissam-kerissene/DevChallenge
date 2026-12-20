import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { Spinner } from './components/ui'
import { homeFor, useAuth } from './context/AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import AdminCompetitions from './pages/admin/AdminCompetitions'
import AdminOrganisateurs from './pages/admin/AdminOrganisateurs'
import AdminParticipants from './pages/admin/AdminParticipants'
import OrgCompetitions from './pages/organisateur/OrgCompetitions'
import OrgCompetitionDetail from './pages/organisateur/OrgCompetitionDetail'
import Competitions from './pages/participant/Competitions'
import MesEquipes from './pages/participant/MesEquipes'
import Invitations from './pages/jury/Invitations'
import JuryCompetition from './pages/jury/JuryCompetition'

function RequireRole({ roles, children }) {
  const { user, loading } = useAuth()
  if (loading) return <Spinner />
  if (!user) return <Navigate to="/login" replace />
  if (!roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />
  return <Layout>{children}</Layout>
}

export default function App() {
  const { user, loading } = useAuth()
  if (loading) return <Spinner />

  const guard = (roles, el) => <RequireRole roles={roles}>{el}</RequireRole>

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={homeFor(user.role)} replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to={homeFor(user.role)} replace /> : <Register />} />

      <Route path="/admin/competitions" element={guard(['ADMIN'], <AdminCompetitions />)} />
      <Route path="/admin/organisateurs" element={guard(['ADMIN'], <AdminOrganisateurs />)} />
      <Route path="/admin/participants" element={guard(['ADMIN'], <AdminParticipants />)} />

      <Route path="/organisateur/competitions" element={guard(['ORGANISATEUR'], <OrgCompetitions />)} />
      <Route path="/organisateur/competitions/:id" element={guard(['ORGANISATEUR'], <OrgCompetitionDetail />)} />

      <Route path="/participant/competitions" element={guard(['PARTICIPANT'], <Competitions />)} />
      <Route path="/participant/equipes" element={guard(['PARTICIPANT'], <MesEquipes />)} />

      <Route path="/jury/invitations" element={guard(['JURY'], <Invitations />)} />
      <Route path="/jury/competitions/:id" element={guard(['JURY'], <JuryCompetition />)} />

      <Route path="*" element={<Navigate to={user ? homeFor(user.role) : '/login'} replace />} />
    </Routes>
  )
}
