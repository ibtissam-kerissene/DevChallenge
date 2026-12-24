import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { api } from '../../api/client'
import {
  Alert,
  Badge,
  Empty,
  Field,
  fmtDate,
  fmtDateTime,
  Modal,
  PageHeader,
  Spinner,
  useAction,
  useFetch,
} from '../../components/ui'

export default function Competitions() {
  const navigate = useNavigate()
  const { data, loading, error } = useFetch(() => Promise.all([api.get('/competitions'), api.get('/participant/equipes')]), [])
  const { run, busy } = useAction()
  const [cible, setCible] = useState(null)
  const [mode, setMode] = useState('creer')
  const [nom, setNom] = useState('')
  const [titreProjet, setTitreProjet] = useState('')
  const [descriptionProjet, setDescriptionProjet] = useState('')
  const [equipesDispo, setEquipesDispo] = useState([])
  const [loadingEquipes, setLoadingEquipes] = useState(false)
  const [messageDemande, setMessageDemande] = useState({})

  const [competitions, equipes] = data || [[], []]
  const inscrit = new Set(equipes.map((e) => e.competitionId))

  const ouvrirModal = async (c) => {
    setNom('')
    setTitreProjet('')
    setDescriptionProjet('')
    setMode('creer')
    setEquipesDispo([])
    setMessageDemande({})
    setCible(c)
    setLoadingEquipes(true)
    try {
      const dispo = await api.get(`/participant/competitions/${c.id}/equipes`)
      setEquipesDispo(dispo || [])
    } catch {
      setEquipesDispo([])
    } finally {
      setLoadingEquipes(false)
    }
  }

  const creer = (e) => {
    e.preventDefault()
    run(
      () =>
        api.post('/participant/equipes', {
          competitionId: cible.id,
          nom,
          titreProjet,
          descriptionProjet,
        }),
      {
        success: "Équipe créée : en attente de validation par l'organisateur",
        after: () => navigate('/participant/equipes'),
      },
    )
  }

  const demander = (equipeId) => {
    run(
      () =>
        api.post(`/participant/equipes/${equipeId}/demandes`, {
          message: (messageDemande[equipeId] || '').trim() || undefined,
        }),
      {
        success: "Demande d'adhésion envoyée au chef d'équipe",
        after: async () => {
          const dispo = await api.get(`/participant/competitions/${cible.id}/equipes`)
          setEquipesDispo(dispo || [])
        },
      },
    )
  }

  return (
    <>
      <PageHeader
        title="Compétitions disponibles"
        subtitle="Trouvez un hackathon ou un défi auquel participer"
      />
      {error && <Alert type="error">{error}</Alert>}
      {loading ? (
        <div className="flex justify-center py-20"><Spinner /></div>
      ) : !competitions.length ? (
        <Empty>Aucune compétition disponible pour le moment.</Empty>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {competitions.map((c) => (
            <div key={c.id} className="card-hover flex flex-col p-6">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <h3 className="text-lg font-display font-bold text-charcoal-900">{c.titre}</h3>
                  {c.statut === 'TERMINEE' ? (
                    <Badge statut="TERMINEE" />
                  ) : c.soumissionsOuvertes ? (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-100">Ouverte</span>
                  ) : (
                    <span className="rounded-full bg-charcoal-100 px-2.5 py-0.5 text-xs font-semibold text-charcoal-600 border border-charcoal-200">Clôturée</span>
                  )}
                </div>
              </div>
              <p className="mt-1 text-xs text-charcoal-400">Par {c.organisateurNom}</p>
              <p className="mt-3 flex-1 text-sm text-charcoal-600 line-clamp-2">{c.description || 'Pas de description'}</p>
              <dl className="mt-4 space-y-2 text-xs text-charcoal-400">
                <div className="flex items-center gap-2">
                  <span className="text-brand-600">📅</span>
                  <span>Du {fmtDate(c.dateDebut)} au {fmtDate(c.dateFin)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-brand-600">⏰</span>
                  <span>Date limite : {fmtDateTime(c.dateLimiteSoumission)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-brand-600">👥</span>
                  <span>Équipes de {c.tailleMaxEquipe} max. · {c.nbEquipes} inscrite(s)</span>
                </div>
              </dl>
              <div className="mt-6 flex gap-2">
                {inscrit.has(c.id) ? (
                  <>
                    <button
                      className="btn-secondary flex-1"
                      onClick={() => navigate('/participant/equipes')}
                    >
                      Voir mon équipe
                    </button>
                    {c.statut === 'TERMINEE' && (
                      <Link
                        to={`/participant/competitions/${c.id}/resultats`}
                        className="btn-primary flex-1"
                      >
                        Voir les résultats
                      </Link>
                    )}
                  </>
                ) : c.soumissionsOuvertes ? (
                  <button className="btn-primary w-full" onClick={() => ouvrirModal(c)}>
                    Participer
                  </button>
                ) : c.statut === 'TERMINEE' ? (
                  <Link
                    to={`/participant/competitions/${c.id}/resultats`}
                    className="btn-primary w-full"
                  >
                    Voir les résultats
                  </Link>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!cible} title={cible ? `Participer — ${cible.titre}` : ''} onClose={() => setCible(null)} wide>
        <div className="mb-5 flex gap-2 border-b border-charcoal-100 pb-4">
          <button
            type="button"
            className={mode === 'creer' ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
            onClick={() => setMode('creer')}
          >
            Créer une équipe
          </button>
          <button
            type="button"
            className={mode === 'rejoindre' ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
            onClick={() => setMode('rejoindre')}
          >
            Rejoindre une équipe
          </button>
        </div>

        {mode === 'creer' ? (
          <>
            <form id="equipe-form" onSubmit={creer} className="space-y-4">
              <Field label="Nom de l’équipe">
                <input className="input" required autoFocus maxLength={150} value={nom} onChange={(e) => setNom(e.target.value)} />
              </Field>
              <Field label="Nom du projet">
                <input className="input" required maxLength={200} value={titreProjet} onChange={(e) => setTitreProjet(e.target.value)} />
              </Field>
              <Field label="Description du projet">
                <textarea
                  className="input min-h-[110px]"
                  required
                  maxLength={5000}
                  value={descriptionProjet}
                  onChange={(e) => setDescriptionProjet(e.target.value)}
                  placeholder="Décrivez brièvement votre idée/projet..."
                />
              </Field>
              <p className="text-xs text-charcoal-500">
                Vous serez chef d’équipe et pourrez ajouter jusqu’à {cible?.tailleMaxEquipe} membres au total.
              </p>
            </form>
            <div className="flex justify-end gap-3 border-t border-charcoal-100 pt-6">
              <button type="button" className="btn-secondary" onClick={() => setCible(null)}>
                Annuler
              </button>
              <button type="submit" className="btn-primary" form="equipe-form" disabled={busy}>
                Créer l’équipe
              </button>
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-charcoal-500">
              Choisissez une équipe existante pour cette compétition et envoyez une demande d’adhésion au chef d’équipe.
            </p>
            {loadingEquipes ? (
              <div className="flex justify-center py-10"><Spinner /></div>
            ) : !equipesDispo.length ? (
              <Empty>Aucune équipe disponible à rejoindre pour le moment.</Empty>
            ) : (
              <div className="space-y-3">
                {equipesDispo.map((eq) => (
                  <div key={eq.id} className="rounded-xl border border-charcoal-200 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="font-semibold text-charcoal-900">{eq.nom}</div>
                        <div className="mt-1 text-xs text-charcoal-500">
                          Chef : {eq.chefNom} ({eq.chefEmail}) · {eq.nbMembres}/{eq.tailleMaxEquipe} membres
                        </div>
                      </div>
                      {eq.maDemandeStatut === 'EN_ATTENTE' ? (
                        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 border border-amber-100">
                          Demande en attente
                        </span>
                      ) : eq.complete ? (
                        <span className="rounded-full bg-charcoal-100 px-2.5 py-1 text-xs font-semibold text-charcoal-600 border border-charcoal-200">
                          Équipe complète
                        </span>
                      ) : null}
                    </div>
                    {!eq.complete && eq.maDemandeStatut !== 'EN_ATTENTE' && (
                      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                        <input
                          className="input flex-1"
                          maxLength={500}
                          placeholder="Message au chef d'équipe (optionnel)"
                          value={messageDemande[eq.id] || ''}
                          onChange={(e) => setMessageDemande((m) => ({ ...m, [eq.id]: e.target.value }))}
                        />
                        <button type="button" className="btn-primary btn-sm" disabled={busy} onClick={() => demander(eq.id)}>
                          Demander à rejoindre
                        </button>
                      </div>
                    )}
                    {eq.maDemandeStatut === 'REFUSEE' && (
                      <p className="mt-2 text-xs text-rose-600">Votre précédente demande a été refusée. Vous pouvez en renvoyer une nouvelle.</p>
                    )}
                  </div>
                ))}
              </div>
            )}
            <div className="flex justify-end border-t border-charcoal-100 pt-6">
              <button type="button" className="btn-secondary" onClick={() => setCible(null)}>
                Fermer
              </button>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
