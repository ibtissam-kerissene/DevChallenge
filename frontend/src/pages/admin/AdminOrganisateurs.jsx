import { api } from '../../api/client'
import {
  Alert,
  Badge,
  Empty,
  PageHeader,
  Spinner,
  fmtDate,
  useAction,
  useFetch,
} from '../../components/ui'

export default function AdminOrganisateurs() {
  const { data, loading, error, reload } = useFetch(() => api.get('/admin/organisateurs'), [])
  const { run, busy } = useAction()

  return (
    <>
      <PageHeader
        title="Gestion des organisateurs"
        subtitle="Un organisateur doit être validé avant de créer une compétition"
      />
      {error && <Alert type="error">{error}</Alert>}
      {loading ? (
        <div className="flex justify-center py-20"><Spinner /></div>
      ) : !data?.length ? (
        <Empty>Aucun organisateur inscrit.</Empty>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr>
                  <th>Organisateur</th>
                  <th>E-mail</th>
                  <th>Inscription</th>
                  <th>Statut</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal-100">
                {data.map((o) => (
                  <tr key={o.id}>
                    <td className="font-medium text-charcoal-900">
                      {o.prenom} {o.nom}
                    </td>
                    <td className="text-charcoal-600">{o.email}</td>
                    <td className="text-charcoal-400">{fmtDate(o.dateCreation)}</td>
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
                        {o.statutCompte !== 'SUSPENDU' && (
                          <button
                            className="btn-danger btn-sm"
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
        </div>
      )}
    </>
  )
}
