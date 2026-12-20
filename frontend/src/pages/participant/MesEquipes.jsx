import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import { Alert, Badge, Empty, Field, fmtDateTime, Modal, PageHeader, Spinner, useAction, useFetch } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import { openPrintWindow, printEquipe, printEvaluationProjet } from '../../utils/print'
import ProjetForm from './ProjetForm'

export default function MesEquipes() {
  const { data, loading, error, reload } = useFetch(
    () =>
      Promise.all([
        api.get('/participant/equipes'),
        api.get('/participant/demandes'),
        api.get('/participant/demandes-recues'),
      ]),
    [],
  )

  const [equipes, demandes, demandesRecues] = data || [[], [], []]

  return (
    <>
      <PageHeader title="Mes équipes" subtitle="Gérez vos équipes, vos demandes d’adhésion et vos projets" />
      {error && <Alert type="error">{error}</Alert>}
      {loading && !data ? (
        <Spinner />
      ) : (
        <>
          <DemandesRecues demandes={demandesRecues} reload={reload} />

          {!equipes.length ? (
            <Empty>
              Vous ne faites partie d’aucune équipe.{' '}
              <Link to="/participant/competitions" className="font-medium text-brand-600 hover:underline">
                Parcourir les compétitions
              </Link>
            </Empty>
          ) : (
            <div className="grid gap-6">
              {equipes.map((e) => (
                <EquipeCard key={e.id} equipe={e} reload={reload} />
              ))}
            </div>
          )}

          <DemandesEnvoyees demandes={demandes} reload={reload} />
        </>
      )}
    </>
  )
}

function DemandesRecues({ demandes, reload }) {
  const { run, busy } = useAction()
  if (!demandes.length) return null

  const enAttente = demandes.filter((d) => d.statut === 'EN_ATTENTE')
  const historique = demandes.filter((d) => d.statut !== 'EN_ATTENTE')

  const repondre = (d, accepter) =>
    run(() => api.put(`/participant/demandes/${d.id}/${accepter ? 'accepter' : 'refuser'}`), {
      success: accepter ? `${d.participantNom} rejoint l’équipe ${d.equipeNom}` : 'Demande refusée',
      after: reload,
    })

  return (
    <div className="card mb-6 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3">
        <h3 className="text-lg font-semibold text-navy-900">Demandes de recrutement</h3>
        {enAttente.length > 0 && (
          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
            {enAttente.length} en attente
          </span>
        )}
      </div>

      <div className="space-y-3 p-5">
        {!enAttente.length && <p className="text-sm text-slate-500">Aucune demande en attente de réponse.</p>}
        {enAttente.map((d) => (
          <div key={d.id} className="rounded-md border border-amber-200 bg-amber-50/40 p-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium text-slate-900">
                  {d.participantNom} <span className="text-xs font-normal text-slate-500">{d.participantEmail}</span>
                </p>
                <p className="text-xs text-slate-500">
                  souhaite rejoindre <span className="font-medium text-slate-700">{d.equipeNom}</span>
                  {d.competitionTitre && ` · ${d.competitionTitre}`} · {fmtDateTime(d.dateDemande)}
                </p>
                {d.message && <p className="mt-2 rounded bg-white/70 px-3 py-2 text-sm italic text-slate-600">« {d.message} »</p>}
              </div>
              <div className="flex gap-2">
                <button className="btn-success btn-sm" disabled={busy} onClick={() => repondre(d, true)}>
                  Accepter
                </button>
                <button className="btn-ghost-danger btn-sm" disabled={busy} onClick={() => repondre(d, false)}>
                  Refuser
                </button>
              </div>
            </div>
          </div>
        ))}

        {historique.length > 0 && (
          <details className="pt-1">
            <summary className="cursor-pointer text-xs font-medium text-slate-500 hover:text-slate-700">
              Historique des demandes ({historique.length})
            </summary>
            <ul className="mt-2 divide-y divide-slate-100 text-sm">
              {historique.map((d) => (
                <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <span>
                    {d.participantNom} → {d.equipeNom}
                    <span className="ml-2 text-xs text-slate-400">{fmtDateTime(d.dateReponse || d.dateDemande)}</span>
                  </span>
                  <Badge statut={d.statut} />
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </div>
  )
}

function DemandesEnvoyees({ demandes, reload }) {
  const { run, busy } = useAction()
  if (!demandes.length) return null

  return (
    <div className="card mt-6 overflow-hidden">
      <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
        <h3 className="text-lg font-semibold text-navy-900">Mes demandes d’adhésion</h3>
      </div>
      <ul className="divide-y divide-slate-100">
        {demandes.map((d) => (
          <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
            <div>
              <p className="font-medium text-slate-900">
                {d.equipeNom} <span className="text-xs font-normal text-slate-500">{d.competitionTitre}</span>
              </p>
              <p className="text-xs text-slate-500">
                Envoyée le {fmtDateTime(d.dateDemande)}
                {d.dateReponse && ` · réponse le ${fmtDateTime(d.dateReponse)}`}
              </p>
              {d.message && <p className="mt-1 text-xs italic text-slate-500">« {d.message} »</p>}
            </div>
            <div className="flex items-center gap-2">
              <Badge statut={d.statut} />
              {d.statut === 'EN_ATTENTE' && (
                <button
                  className="text-xs text-red-600 hover:underline"
                  disabled={busy}
                  onClick={() =>
                    run(() => api.del(`/participant/demandes/${d.id}`), {
                      confirm: `Annuler votre demande pour l’équipe « ${d.equipeNom} » ?`,
                      success: 'Demande annulée',
                      after: reload,
                    })
                  }
                >
                  Annuler
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function EquipeCard({ equipe: e, reload }) {
  const { user } = useAuth()
  const { run, busy } = useAction()
  const [email, setEmail] = useState('')
  const [renommer, setRenommer] = useState(null)
  const [titreEdit, setTitreEdit] = useState('')
  const [descriptionEdit, setDescriptionEdit] = useState('')
  const [projetForm, setProjetForm] = useState(null)
  const estChef = e.chefId === user.id
  const ouvert = e.soumissionsOuvertes
  const termine = e.competitionStatut === 'TERMINEE'

  const ajouter = (ev) => {
    ev.preventDefault()
    run(() => api.post(`/participant/equipes/${e.id}/membres`, { email }), {
      success: 'Membre ajouté',
      after: () => {
        setEmail('')
        return reload()
      },
    })
  }

  const imprimerEvaluation = () => {
    const win = openPrintWindow()
    if (!win) return
    run(async () => {
      try {
        const resultats = await api.get(`/competitions/${e.competitionId}/resultats`)
        const projet = (resultats.classement || []).find((p) => p.projetId === e.projet.id)
        if (!projet) throw new Error('Résultats d’évaluation introuvables pour ce projet')
        printEvaluationProjet(resultats.competition, projet, win)
      } catch (err) {
        win.close()
        throw err
      }
    })
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold text-navy-900">{e.nom}</h3>
            <Badge statut={e.statut} />
          </div>
          <p className="text-xs text-slate-500">
            {e.competitionTitre} · date limite {fmtDateTime(e.dateLimiteSoumission)}
            {termine && ' · compétition terminée'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-secondary btn-sm" onClick={() => printEquipe(e)}>
            Voir la fiche
          </button>
          {estChef && !termine && (
            <>
              <button
                className="btn-secondary btn-sm"
                onClick={() => {
                  setRenommer(e.nom)
                  setTitreEdit(e.titreProjet || '')
                  setDescriptionEdit(e.descriptionProjet || '')
                }}
              >
                Modifier
              </button>
              <button
                className="btn-ghost-danger btn-sm"
                disabled={busy}
                onClick={() =>
                  run(() => api.del(`/participant/equipes/${e.id}`), {
                    confirm: `Supprimer l’équipe « ${e.nom} » et son projet ?`,
                    success: 'Équipe supprimée',
                    after: reload,
                  })
                }
              >
                Supprimer
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-6 p-5 md:grid-cols-2">
        {}
        <div>
          <h4 className="text-sm font-semibold text-slate-700">
            Membres ({e.membres.length}/{e.tailleMaxEquipe})
          </h4>
          <ul className="mt-2 divide-y divide-slate-100 text-sm">
            {e.membres.map((m) => (
              <li key={m.id} className="flex items-center justify-between py-1.5">
                <span>
                  {m.prenom} {m.nom}
                  {m.id === e.chefId && <span className="ml-2 text-xs text-brand-600">(chef)</span>}
                </span>
                {!termine && ((estChef && m.id !== user.id) || (!estChef && m.id === user.id)) && (
                  <button
                    className="text-xs text-red-600 hover:underline"
                    disabled={busy}
                    onClick={() =>
                      run(() => api.del(`/participant/equipes/${e.id}/membres/${m.id}`), {
                        confirm: m.id === user.id ? 'Quitter cette équipe ?' : `Retirer ${m.prenom} ${m.nom} ?`,
                        success: m.id === user.id ? 'Vous avez quitté l’équipe' : 'Membre retiré',
                        after: reload,
                      })
                    }
                  >
                    {m.id === user.id ? 'Quitter' : 'Retirer'}
                  </button>
                )}
              </li>
            ))}
          </ul>
          {estChef && ouvert && e.membres.length < e.tailleMaxEquipe && (
            <form onSubmit={ajouter} className="mt-3 flex gap-2">
              <input
                className="input"
                type="email"
                required
                placeholder="E-mail du participant à ajouter"
                value={email}
                onChange={(ev) => setEmail(ev.target.value)}
              />
              <button className="btn-primary" disabled={busy}>
                Ajouter
              </button>
            </form>
          )}
        </div>

        {}
        <div>
          <h4 className="text-sm font-semibold text-slate-700">Projet</h4>
          {!e.projet && (e.titreProjet || e.descriptionProjet) && (
            <div className="mt-2 rounded-md border border-slate-200 bg-slate-50 p-4">
              {e.titreProjet && <p className="font-medium text-slate-900">{e.titreProjet}</p>}
              {e.descriptionProjet && (
                <p className="mt-1 whitespace-pre-line text-sm text-slate-700">{e.descriptionProjet}</p>
              )}
              <p className="mt-2 text-xs text-slate-500">Le projet n’a pas encore été soumis.</p>
            </div>
          )}
          {e.projet ? (
            <div className="mt-2 rounded-md border border-slate-200 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="font-medium text-slate-900">{e.projet.titre}</div>
                <Badge statut={e.projet.statut} />
              </div>
              {e.projet.description && <p className="mt-1 text-sm text-slate-600">{e.projet.description}</p>}
              <a href={e.projet.lienDepot} target="_blank" rel="noreferrer" className="mt-1 block break-all text-xs text-brand-600 hover:underline">
                {e.projet.lienDepot}
              </a>
              <p className="mt-2 text-xs text-slate-400">
                Soumis le {fmtDateTime(e.projet.dateSoumission)}
                {e.projet.dateModification && ` · modifié le ${fmtDateTime(e.projet.dateModification)}`}
              </p>
              {termine && (
                <div className="mt-3 rounded-md bg-brand-50 px-3 py-2 text-sm">
                  Note finale :{' '}
                  <span className="font-bold text-navy-900">
                    {e.projet.noteFinale != null ? `${e.projet.noteFinale.toFixed(2)} / 20` : 'non évalué'}
                  </span>
                </div>
              )}
              {termine && e.projet.noteFinale != null && (
                <button className="btn-secondary btn-sm mt-2" disabled={busy} onClick={imprimerEvaluation}>
                  Voir la fiche d’évaluation
                </button>
              )}
              {ouvert && (
                <div className="mt-3 flex gap-2">
                  <button className="btn-secondary btn-sm" onClick={() => setProjetForm(e.projet)}>
                    Modifier
                  </button>
                  <button
                    className="btn-ghost-danger btn-sm"
                    disabled={busy}
                    onClick={() =>
                      run(() => api.del(`/participant/projets/${e.projet.id}`), {
                        confirm: 'Supprimer ce projet ?',
                        success: 'Projet supprimé',
                        after: reload,
                      })
                    }
                  >
                    Supprimer
                  </button>
                </div>
              )}
              {ouvert && e.projet.statut === 'VALIDE' && (
                <p className="mt-2 text-xs text-slate-500">Toute modification renvoie le projet en validation.</p>
              )}
            </div>
          ) : e.statut !== 'VALIDEE' ? (
            <div className="mt-2">
              <Alert type="warning">L’équipe doit être validée par l’organisateur avant de soumettre un projet.</Alert>
            </div>
          ) : !ouvert ? (
            <p className="mt-2 text-sm text-slate-500">La date limite de soumission est dépassée.</p>
          ) : (
            <button className="btn-primary mt-2" onClick={() => setProjetForm('new')}>
              Soumettre le projet
            </button>
          )}
        </div>
      </div>

      <ProjetForm
        open={!!projetForm}
        initial={projetForm === 'new' ? null : projetForm}
        apercu={{ titre: e.titreProjet, description: e.descriptionProjet }}
        busy={busy}
        lienSeul
        onClose={() => setProjetForm(null)}
        onSubmit={(payload) =>
          run(
            () =>
              projetForm === 'new'
                ? api.post(`/participant/equipes/${e.id}/projet`, payload)
                : api.put(`/participant/projets/${e.projet.id}`, payload),
            {
              success: projetForm === 'new' ? 'Projet soumis' : 'Projet modifié',
              after: () => {
                setProjetForm(null)
                return reload()
              },
            },
          )
        }
      />

      <Modal
        open={renommer !== null}
        title="Modifier l’équipe"
        onClose={() => setRenommer(null)}
        footer={
          <>
            <button className="btn-secondary" onClick={() => setRenommer(null)}>
              Annuler
            </button>
            <button className="btn-primary" form={`rename-${e.id}`} disabled={busy}>
              Enregistrer
            </button>
          </>
        }
      >
        <form
          id={`rename-${e.id}`}
          onSubmit={(ev) => {
            ev.preventDefault()
            run(() => api.put(`/participant/equipes/${e.id}`, { nom: renommer, titreProjet: titreEdit, descriptionProjet: descriptionEdit }), {
              success: 'Équipe modifiée',
              after: () => {
                setRenommer(null)
                return reload()
              },
            })
          }}
          className="space-y-3"
        >
          <Field label="Nom de l’équipe">
            <input className="input" required maxLength={150} value={renommer || ''} onChange={(ev) => setRenommer(ev.target.value)} />
          </Field>
          <Field label="Nom du projet">
            <input className="input" required maxLength={200} value={titreEdit} onChange={(ev) => setTitreEdit(ev.target.value)} />
          </Field>
          <Field label="Description du projet" hint="Si un projet est déjà soumis, son titre et sa description seront mis à jour.">
            <textarea
              className="input"
              required
              rows={4}
              maxLength={5000}
              value={descriptionEdit}
              onChange={(ev) => setDescriptionEdit(ev.target.value)}
            />
          </Field>
        </form>
      </Modal>
    </div>
  )
}
