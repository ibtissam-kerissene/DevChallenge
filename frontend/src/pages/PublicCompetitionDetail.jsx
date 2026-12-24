import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api/client'
import { Alert, Badge, Empty, fmtDate, fmtDateTime, PageHeader, Spinner, useAction, useFetch } from '../components/ui'
import { Button } from '../components/design-system/Button'
import { CategoryBadge } from '../components/design-system/Badge'
import { Card, CardBody, CardFooter, SectionContainer } from '../components/design-system/Card'
import { SectionHeader } from '../components/design-system/Section'

export default function PublicCompetitionDetail() {
  const { id } = useParams()
  const { data, loading, error, reload } = useFetch(() => api.get(`/competitions/${id}`), [id])
  const { run, busy } = useAction()

  if (loading && !data) return <Spinner />
  if (error && !data) return <Alert type="error">{error}</Alert>

  const c = data
  const termine = c.statut === 'TERMINEE'
  const ouverte = c.soumissionsOuvertes
  const date = c.dateDebut ? new Date(c.dateDebut).toLocaleDateString('fr-FR') : '—'
  const dateFin = c.dateFin ? new Date(c.dateFin).toLocaleDateString('fr-FR') : '—'

  if (error) {
    return (
      <div className="py-12">
        <SectionContainer>
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-8 text-center">
            <h3 className="text-lg font-semibold text-amber-900 mb-2">Connexion requise</h3>
            <p className="text-amber-800 mb-6">
              Cette page nécessite une connexion pour afficher les détails de l’événement.
            </p>
            <div className="flex gap-3 justify-center">
              <Link to="/login" className="btn-primary">
                Se connecter
              </Link>
              <Link to="/register" className="btn-outline">
                S’inscrire
              </Link>
            </div>
          </div>
        </SectionContainer>
      </div>
    )
  }

  return (
    <div className="py-12">
      <SectionContainer>
        <nav className="mb-8 flex items-center gap-2 text-sm">
          <Link to="/competitions" className="text-slate-500 hover:text-brand-600">
            Événements
          </Link>
          <span className="text-slate-400">/</span>
          <span className="font-medium text-slate-900">{c.titre}</span>
        </nav>

        <article>
          <div className="relative h-64 md:h-80 rounded-2xl overflow-hidden border border-slate-200 mb-8">
            <div className="absolute inset-0 bg-slate-100 flex items-center justify-center">
              <svg className="h-24 w-24 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <CategoryBadge category={c.categorie} className="absolute top-6 left-6" />
            {termine && (
              <span className="absolute top-6 right-6 bg-emerald-600 text-white px-3 py-1 rounded-full text-xs font-semibold">Terminé</span>
            )}
          </div>

          <div className="flex flex-wrap items-start justify-between gap-6 mb-8">
            <div className="flex-1">
              <div className="flex items-start gap-2 mb-3">
                <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight text-navy-900">{c.titre}</h1>
                {termine ? <Badge statut="TERMINEE" /> : ouverte ? (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">Inscriptions ouvertes</span>
                ) : (
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">Clôturé</span>
                )}
              </div>
              {c.description && (
                <p className="text-lg text-slate-600 leading-relaxed mb-6">{c.description}</p>
              )}
              <dl className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-slate-500">
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Date de début</p>
                  <p className="text-slate-900">{date}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Date de fin</p>
                  <p className="text-slate-900">{dateFin}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Date limite</p>
                  <p className="text-slate-900">{fmtDateTime(c.dateLimiteSoumission)}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Taille équipe</p>
                  <p className="text-slate-900">{c.tailleMaxEquipe} max.</p>
                </div>
              </dl>
            </div>
            <div className="w-full md:w-72 space-y-3">
              <div className="rounded-xl border border-brand-200 bg-brand-50 p-5">
                <h4 className="text-sm font-semibold text-brand-900 mb-2">Organisateur</h4>
                <p className="text-sm text-brand-800">{c.organisateurNom}</p>
              </div>
              <div className="flex flex-col gap-2">
                <Button asChild to="/login" variant="primary" disabled={termine || !ouverte} className="w-full py-3">
                  {termine ? 'Événement terminé' : !ouverte ? 'Inscriptions closes' : "Je m'inscris"}
                </Button>
                <Link to="/login" className="btn-secondary w-full py-3 text-center text-sm">
                  Se connecter pour participer
                </Link>
              </div>
            </div>
          </div>

          <section className="mb-12">
            <h2 className="text-2xl font-display font-bold text-navy-900 mb-6">Détails de l’événement</h2>
            <div className="grid lg:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-100 bg-white p-6">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-3">Dates importantes</h3>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <span className="shrink-0 text-sm text-brand-600">📅</span>
                      <div>
                        <p className="text-sm font-medium text-slate-900">Début de l’événement</p>
                        <p className="text-sm text-slate-500">{date}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="shrink-0 text-sm text-brand-600">📅</span>
                      <div>
                        <p className="text-sm font-medium text-slate-900">Fin de l’événement</p>
                        <p className="text-sm text-slate-500">{dateFin}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="shrink-0 text-sm text-brand-600">⏰</span>
                      <div>
                        <p className="text-sm font-medium text-slate-900">Date limite d’inscription</p>
                        <p className="text-sm text-slate-500">{fmtDateTime(c.dateLimiteSoumission)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-100 bg-white p-6">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-3">Informations complémentaires</h3>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <span className="shrink-0 text-sm text-brand-600">👥</span>
                      <div>
                        <p className="text-sm font-medium text-slate-900">Taille maximale d’équipe</p>
                        <p className="text-sm text-slate-500">{c.tailleMaxEquipe} personnes</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="shrink-0 text-sm text-brand-600">📂</span>
                      <div>
                        <p className="text-sm font-medium text-slate-900">Catégorie</p>
                        <p className="text-sm text-slate-500">{c.categorie || 'Non spécifiée'}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="shrink-0 text-sm text-brand-600">📊</span>
                      <div>
                        <p className="text-sm font-medium text-slate-900">Statut</p>
                        <Badge statut={c.statut} className="text-xs" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-display font-bold text-navy-900 mb-6">Organisateur</h2>
            <div className="rounded-xl border border-slate-100 bg-white p-6 flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600 font-bold shrink-0">
                {c.organisateurNom?.charAt(0) || 'O'}
              </div>
              <div>
                <p className="font-semibold text-slate-900">{c.organisateurNom}</p>
                <p className="text-sm text-slate-500">Organisateur de cet événement</p>
              </div>
            </div>
          </section>
        </article>
      </SectionContainer>
    </div>
  )
}
