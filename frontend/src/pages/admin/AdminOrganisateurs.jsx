import { useState } from 'react'
import { api } from '../../api/client'
import { Alert, Badge, Empty, Field, fmtDate, Modal, PageHeader, Spinner, useAction, useFetch } from '../../components/ui'

export default function AdminOrganisateurs() {
  const { data, loading, error, reload } = useFetch(() => api.get('/admin/organisateurs'), [])
  const { run, busy } = useAction()
  const [edit, setEdit] = useState(null)

  const save = (e) => {
    e.preventDefault()
    run(() => api.put(`/admin/organisateurs/${edit.id}`, { nom: edit.nom, prenom: edit.prenom, email: edit.email }), {
      success: 'Organisateur modifié',
      after: () => {
        setEdit(null)
        return reload()
      },
    })
  }

  return (
    <>
      <PageHeader title="Organisateurs" subtitle="Un organisateur doit être validé avant de créer une compétition (RG1)" />
      {error && <Alert type="error">{error}</Alert>}
      {loading ? (
        <Spinner />
      ) : !data?.length ? (
        <Empty>Aucun organisateur inscrit.</Empty>
      ) : (
        <div className="card overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Nom</th>
                <th>E-mail</th>
                <th>Inscription</th>
                <th>Statut</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((o) => (
                <tr key={o.id}>
                  <td className="font-medium text-slate-900">
                    {o.prenom} {o.nom}
                  </td>
                  <td>{o.email}</td>
                  <td>{fmtDate(o.dateCreation)}</td>
                  <td>
                    <Badge statut={o.statutCompte} />
                  </td>
                  <td>
                    <div className="flex justify-end gap-2">
                      {o.statutCompte !== 'VALIDE' && (
                        <button
                          className="btn-success btn-sm"
                          disabled={busy}
                          onClick={() =>
                            run(() => api.put(`/admin/organisateurs/${o.id}/valider`), {
                              success: o.statutCompte === 'SUSPENDU' ? 'Compte réactivé' : 'Organisateur validé',
                              after: reload,
                            })
                          }
                        >
                          {o.statutCompte === 'SUSPENDU' ? 'Réactiver' : 'Valider'}
                        </button>
                      )}
                      <button className="btn-secondary btn-sm" onClick={() => setEdit({ ...o })}>
                        Modifier
                      </button>
                      {o.statutCompte !== 'SUSPENDU' && (
                        <button
                          className="btn-ghost-danger btn-sm"
                          disabled={busy}
                          onClick={() =>
                            run(() => api.del(`/admin/organisateurs/${o.id}`), {
                              confirm: `Supprimer le compte de ${o.prenom} ${o.nom} ? (il sera conservé avec le statut SUSPENDU)`,
                              success: 'Compte suspendu',
                              after: reload,
                            })
                          }
                        >
                          Supprimer
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={!!edit}
        title="Modifier l'organisateur"
        onClose={() => setEdit(null)}
        footer={
          <>
            <button className="btn-secondary" onClick={() => setEdit(null)}>
              Annuler
            </button>
            <button className="btn-primary" form="edit-org" disabled={busy}>
              Enregistrer
            </button>
          </>
        }
      >
        {edit && (
          <form id="edit-org" onSubmit={save} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Prénom">
                <input className="input" required value={edit.prenom} onChange={(e) => setEdit({ ...edit, prenom: e.target.value })} />
              </Field>
              <Field label="Nom">
                <input className="input" required value={edit.nom} onChange={(e) => setEdit({ ...edit, nom: e.target.value })} />
              </Field>
            </div>
            <Field label="E-mail">
              <input className="input" type="email" required value={edit.email} onChange={(e) => setEdit({ ...edit, email: e.target.value })} />
            </Field>
          </form>
        )}
      </Modal>
    </>
  )
}
