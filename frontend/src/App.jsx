import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { Spinner } from './components/ui'
import { homeFor, useAuth } from './context/AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import AdminCompetitions from './pages/admin/AdminCompetitions'
import AdminCompetitionDetail from './pages/admin/AdminCompetitionDetail'
import AdminOrganisateurs from './pages/admin/AdminOrganisateurs'
import AdminParticipants from './pages/admin/AdminParticipants'
import OrgCompetitions from './pages/organisateur/OrgCompetitions'
import OrgCompetitionDetail from './pages/organisateur/OrgCompetitionDetail'
import Competitions from './pages/participant/Competitions'
import MesEquipes from './pages/participant/MesEquipes'
import MesDemandes from './pages/participant/MesDemandes'
import DemandesRecues from './pages/participant/DemandesRecues'
import Invitations from './pages/jury/Invitations'
import JuryCompetition from './pages/jury/JuryCompetition'
import ResultatsFinale from './pages/ResultatsFinale'
import Home from './pages/public/Home'
import About from './pages/public/About'
import HowItWorks from './pages/public/HowItWorks'
import Contact from './pages/public/Contact'
import CompetitionsList, { EventDetails } from './pages/public/Competitions'

/** Route accessible uniquement aux rôles indiqués. */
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
      {/* Public routes */}
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/how-it-works" element={<HowItWorks />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/competitions" element={<CompetitionsList />} />
      <Route path="/competitions/:id" element={<EventDetails />} />
      <Route path="/login" element={user ? <Navigate to={homeFor(user.role)} replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to={homeFor(user.role)} replace /> : <Register />} />

      {/* Authenticated routes */}
      <Route path="/admin/competitions/:id/resultats" element={guard(['ADMIN'], <ResultatsFinale />)} />
      <Route path="/admin/competitions/:id" element={guard(['ADMIN'], <AdminCompetitionDetail />)} />
      <Route path="/admin/competitions" element={guard(['ADMIN'], <AdminCompetitions />)} />
      <Route path="/admin/organisateurs" element={guard(['ADMIN'], <AdminOrganisateurs />)} />
      <Route path="/admin/participants" element={guard(['ADMIN'], <AdminParticipants />)} />

      <Route path="/organisateur/competitions/:id/resultats" element={guard(['ORGANISATEUR'], <ResultatsFinale />)} />
      <Route path="/organisateur/competitions" element={guard(['ORGANISATEUR'], <OrgCompetitions />)} />
      <Route path="/organisateur/competitions/:id" element={guard(['ORGANISATEUR'], <OrgCompetitionDetail />)} />

      <Route path="/participant/competitions" element={guard(['PARTICIPANT'], <Competitions />)} />
      <Route path="/participant/equipes" element={guard(['PARTICIPANT'], <MesEquipes />)} />
      <Route path="/participant/demandes-recues" element={guard(['PARTICIPANT'], <DemandesRecues />)} />
      <Route path="/participant/demandes" element={guard(['PARTICIPANT'], <MesDemandes />)} />
      <Route path="/participant/competitions/:id/resultats" element={guard(['PARTICIPANT'], <ResultatsFinale />)} />

      <Route path="/jury/invitations" element={guard(['JURY'], <Invitations />)} />
      <Route path="/jury/competitions/:id" element={guard(['JURY'], <JuryCompetition />)} />
      <Route path="/jury/competitions/:id/resultats" element={guard(['JURY'], <ResultatsFinale />)} />

      <Route path="*" element={<Navigate to={user ? homeFor(user.role) : '/'} replace />} />
    </Routes>
  )
}
