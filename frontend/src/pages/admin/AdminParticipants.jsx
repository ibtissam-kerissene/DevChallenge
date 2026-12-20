import { useState } from 'react'
import { api } from '../../api/client'
import { Alert, Badge, Empty, fmtDate, PageHeader, Spinner, useAction, useFetch } from '../../components/ui'

export default function AdminParticipants() {
  const { data, loading, error, reload } = useFetch(() => api.get('/admin/participants'), [])
  const { run, busy } = useAction()
  const [q, setQ] = useState('')

  const filtres = (data || []).filter((p) =>
    `${p.prenom} ${p.nom} ${p.email}`.toLowerCase().includes(q.toLowerCase()),
  )

  return (
    <>
      <PageHeader
        title="Participants"
        subtitle="Un compte supprimé est conservé avec le statut SUSPENDU (RG8)"
        actions={<input className="input w-64" placeholder="Rechercher…" value={q} onChange={(e) => setQ(e.target.value)} />}
      />
      {error && <Alert type="error">{error}</Alert>}
      {loading ? (
        <Spinner />
      ) : !filtres.length ? (
        <Empty>Aucun participant.</Empty>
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
              {filtres.map((p) => (
                <tr key={p.id}>
                  <td className="font-medium text-slate-900">
                    {p.prenom} {p.nom}
                  </td>
                  <td>{p.email}</td>
                  <td>{fmtDate(p.dateCreation)}</td>
                  <td>
                    <Badge statut={p.statutCompte} />
                  </td>
                  <td className="text-right">
                    {p.statutCompte === 'SUSPENDU' ? (
                      <button
                        className="btn-secondary btn-sm"
                        disabled={busy}
                        onClick={() => run(() => api.put(`/admin/participants/${p.id}/reactiver`), { success: 'Compte réactivé', after: reload })}
                      >
                        Réactiver
                      </button>
                    ) : (
                      <button
                        className="btn-ghost-danger btn-sm"
                        disabled={busy}
                        onClick={() =>
                          run(() => api.del(`/admin/participants/${p.id}`), {
                            confirm: `Supprimer le participant ${p.prenom} ${p.nom} ?`,
                            success: 'Participant supprimé (compte suspendu)',
                            after: reload,
                          })
                        }
                      >
                        Supprimer
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
