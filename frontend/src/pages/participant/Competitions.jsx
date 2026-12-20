import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../api/client'
import { Alert, Badge, Empty, Field, fmtDate, fmtDateTime, Modal, PageHeader, Spinner, useAction, useFetch } from '../../components/ui'
import { openPrintWindow, printResultatsCompetition } from '../../utils/print'

export default function Competitions() {
  const navigate = useNavigate()
  const { data, loading, error, reload } = useFetch(
    () =>
      Promise.all([
        api.get('/competitions'),
        api.get('/participant/equipes'),
        api.get('/participant/demandes'),
      ]),
    [],
  )
  const { run, busy } = useAction()

  const [cible, setCible] = useState(null)
  const [nom, setNom] = useState('')
  const [titreProjet, setTitreProjet] = useState('')
  const [descriptionProjet, setDescriptionProjet] = useState('')

  const [rejoindre, setRejoindre] = useState(null)
  const [equipesJoin, setEquipesJoin] = useState([])
  const [joinLoading, setJoinLoading] = useState(false)
  const [joinError, setJoinError] = useState(null)
  const [message, setMessage] = useState('')

  const [competitions, equipes, demandes] = data || [[], [], []]
  const inscrit = new Set(equipes.map((e) => e.competitionId))
  const demandesEnAttente = demandes.filter((d) => d.statut === 'EN_ATTENTE')
  const demandeParCompetition = new Map(demandesEnAttente.map((d) => [d.competitionId, d]))

  const creer = (e) => {
    e.preventDefault()
    run(() => api.post('/participant/equipes', { competitionId: cible.id, nom, titreProjet, descriptionProjet }), {
      success: 'Équipe créée : en attente de validation par l’organisateur',
      after: () => navigate('/participant/equipes'),
    })
  }

  const ouvrirRejoindre = async (c) => {
    setRejoindre(c)
    setEquipesJoin([])
    setJoinError(null)
    setMessage('')
    setJoinLoading(true)
    try {
      setEquipesJoin(await api.get(`/participant/competitions/${c.id}/equipes`))
    } catch (e) {
      setJoinError(e.message)
    } finally {
      setJoinLoading(false)
    }
  }

  const demanderAdhesion = (equipe) => {
    run(() => api.post(`/participant/equipes/${equipe.id}/demandes`, { message }), {
      success: 'Demande d’adhésion envoyée au chef d’équipe',
      after: async () => {
        setRejoindre(null)
        setMessage('')
        await reload()
      },
    })
  }

  const annulerDemande = (d) =>
    run(() => api.del(`/participant/demandes/${d.id}`), {
      confirm: `Annuler votre demande pour l’équipe « ${d.equipeNom} » ?`,
      success: 'Demande annulée',
      after: reload,
    })

  const imprimerResultats = (c) => {
    const win = openPrintWindow()
    if (!win) return
    run(async () => {
      try {
        const r = await api.get(`/competitions/${c.id}/resultats`)
        printResultatsCompetition(r.competition, r.classement, win)
      } catch (e) {
        win.close()
        throw e
      }
    })
  }

  return (
    <>
      <PageHeader title="Compétitions" subtitle="Compétitions validées ouvertes à l’inscription" />
      {error && <Alert type="error">{error}</Alert>}
      {loading ? (
        <Spinner />
      ) : !competitions.length ? (
        <Empty>Aucune compétition disponible pour le moment.</Empty>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {competitions.map((c) => {
            const termine = c.statut === 'TERMINEE'
            const demande = demandeParCompetition.get(c.id)
            return (
              <div key={c.id} className="card flex flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg font-semibold text-navy-900">{c.titre}</h3>
                  {termine ? (
                    <Badge statut="TERMINEE" />
                  ) : c.soumissionsOuvertes ? (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">Ouverte</span>
                  ) : (
                    <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700">Clôturée</span>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-500">Par {c.organisateurNom}</p>
                <p className="mt-2 flex-1 text-sm text-slate-600">{c.description || 'Pas de description'}</p>
                <dl className="mt-4 space-y-1 text-xs text-slate-500">
                  <div>
                    📅 Du {fmtDate(c.dateDebut)} au {fmtDate(c.dateFin)}
                  </div>
                  <div>⏰ Date limite : {fmtDateTime(c.dateLimiteSoumission)}</div>
                  <div>
                    👥 Équipes de {c.tailleMaxEquipe} max. · {c.nbEquipes} inscrite(s)
                  </div>
                </dl>

                <div className="mt-4 space-y-2">
                  {inscrit.has(c.id) ? (
                    <button className="btn-secondary w-full" onClick={() => navigate('/participant/equipes')}>
                      Voir mon équipe
                    </button>
                  ) : demande ? (
                    <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                      Demande en attente pour l’équipe <span className="font-semibold">« {demande.equipeNom} »</span>
                      <button className="ml-2 font-medium underline disabled:opacity-50" disabled={busy} onClick={() => annulerDemande(demande)}>
                        Annuler
                      </button>
                    </div>
                  ) : c.soumissionsOuvertes ? (
                    <>
                      <button
                        className="btn-primary w-full"
                        onClick={() => {
                          setNom('')
                          setTitreProjet('')
                          setDescriptionProjet('')
                          setCible(c)
                        }}
                      >
                        Créer une équipe
                      </button>
                      <button className="btn-secondary w-full" onClick={() => ouvrirRejoindre(c)}>
                        Rejoindre une équipe
                      </button>
                    </>
                  ) : null}

                  {termine && (
                    <button className="btn-secondary w-full" disabled={busy} onClick={() => imprimerResultats(c)}>
                      Voir les résultats
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal
        open={!!cible}
        title={cible ? `Créer une équipe — ${cible.titre}` : ''}
        onClose={() => setCible(null)}
        footer={
          <>
            <button className="btn-secondary" onClick={() => setCible(null)}>
              Annuler
            </button>
            <button className="btn-primary" form="equipe-form" disabled={busy}>
              Créer
            </button>
          </>
        }
      >
        <form id="equipe-form" onSubmit={creer} className="space-y-3">
          <Field label="Nom de l’équipe">
            <input className="input" required autoFocus maxLength={150} value={nom} onChange={(e) => setNom(e.target.value)} />
          </Field>
          <Field label="Nom du projet">
            <input className="input" required maxLength={200} value={titreProjet} onChange={(e) => setTitreProjet(e.target.value)} />
          </Field>
          <Field label="Description du projet" hint="Présentez le projet que votre équipe souhaite réaliser.">
            <textarea
              className="input"
              required
              rows={4}
              maxLength={5000}
              value={descriptionProjet}
              onChange={(e) => setDescriptionProjet(e.target.value)}
            />
          </Field>
          <p className="text-xs text-slate-500">
            Vous serez chef d’équipe et pourrez ajouter jusqu’à {cible?.tailleMaxEquipe} membres au total. Le lien du dépôt
            sera demandé lors de la soumission du projet.
          </p>
        </form>
      </Modal>

      <Modal
        open={!!rejoindre}
        title={rejoindre ? `Rejoindre une équipe — ${rejoindre.titre}` : ''}
        onClose={() => setRejoindre(null)}
        wide
        footer={
          <button className="btn-secondary" onClick={() => setRejoindre(null)}>
            Fermer
          </button>
        }
      >
        {joinLoading && <Spinner />}
        {joinError && <Alert type="error">{joinError}</Alert>}
        {!joinLoading && !joinError && (
          <div className="space-y-4">
            <Field label="Message de motivation (facultatif)">
              <textarea
                className="input"
                rows={3}
                maxLength={500}
                placeholder="Présentez-vous au chef d’équipe…"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </Field>

            {!equipesJoin.length ? (
              <p className="text-sm text-slate-500">Aucune équipe disponible pour le moment.</p>
            ) : (
              <ul className="space-y-2">
                {equipesJoin.map((t) => {
                  const dejaEnAttente = t.maDemandeStatut === 'EN_ATTENTE'
                  const refusee = t.maDemandeStatut === 'REFUSEE'
                  return (
                    <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 p-3">
                      <div>
                        <p className="font-medium text-slate-900">{t.nom}</p>
                        <p className="text-xs text-slate-500">
                          Chef : {t.chefNom} · {t.nbMembres}/{t.tailleMaxEquipe} membre(s)
                        </p>
                      </div>
                      {dejaEnAttente ? (
                        <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">Demande envoyée</span>
                      ) : (
                        <button
                          className="btn-primary btn-sm"
                          disabled={busy || t.complete}
                          onClick={() => demanderAdhesion(t)}
                        >
                          {t.complete ? 'Équipe complète' : refusee ? 'Redemander' : 'Demander à rejoindre'}
                        </button>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}

            <p className="text-xs text-slate-500">
              Le chef d’équipe recevra votre demande et pourra l’accepter ou la refuser depuis son espace « Mes équipes ».
            </p>
          </div>
        )}
      </Modal>
    </>
  )
}
