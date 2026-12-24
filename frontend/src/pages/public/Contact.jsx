import PublicHeader from '../../components/layout/PublicHeader'
import Footer from '../../components/layout/Footer'
import { SectionTitle } from '../../components/ui'

const CONTACT_EMAILS = [
  'ibtissam.kerissene.75@edu.uiz.ac.ma',
  'omar.jarir.17@edu.uiz.ac.ma',
]

export default function Contact() {
  return (
    <div className="min-h-screen bg-charcoal-50">
      <PublicHeader />

      <section className="relative overflow-hidden">
        <div className="absolute inset-0" aria-hidden="true">
          <div className="top-0 left-1/4 w-96 h-96 rounded-full bg-brand-600/20 blur-[100px] -translate-x-1/2 -translate-y-1/2" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24">
          <SectionTitle number="01" title="Get in Touch" subtitle="Une question sur un événement, une inscription ou une participation ? Contactez l'équipe DevChallenge." />

          <div className="grid lg:grid-cols-2 gap-16">
            <div className="space-y-8">
              <div>
                <h3 className="text-2xl font-display font-bold text-charcoal-900 mb-3">Écrivez-nous directement</h3>
                <p className="text-charcoal-600 leading-relaxed">
                  Vous avez une question sur une compétition, sur votre inscription ou sur la plateforme en général ?
                  Notre équipe est là pour vous aider.
                </p>
              </div>
              <div className="space-y-6">
                {CONTACT_EMAILS.map((email) => (
                  <a
                    key={email}
                    href={`mailto:${email}`}
                    className="flex items-start gap-4 p-4 rounded-xl border border-charcoal-200 bg-white hover:bg-brand-50 hover:border-brand-200 transition-all group"
                  >
                    <div className="flex shrink-0 items-center justify-center rounded-lg bg-brand-50 p-3 text-brand-600 group-hover:bg-brand-100 transition-colors">
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-charcoal-900 break-all">{email}</p>
                      <p className="text-xs text-charcoal-500">Cliquez pour envoyer un e-mail</p>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-charcoal-100 bg-white p-8 shadow-card">
              <h3 className="text-xl font-display font-bold text-charcoal-900 mb-6">À propos de DevChallenge</h3>
              <p className="text-charcoal-600 leading-relaxed mb-6">
                DevChallenge est la plateforme dédiée aux hackathons, compétitions de codage et défis d'innovation
                technologique. Nous connectons développeurs, designers, étudiants et professionnels avec des défis
                technologiques concrets.
              </p>
              <div className="space-y-4 text-sm text-charcoal-500">
                <p>
                  <span className="font-semibold text-charcoal-900">Plateforme :</span> DevChallenge
                </p>
                <p>
                  <span className="font-semibold text-charcoal-900">Rôles :</span> Participant, Organisateur, Jury, Administrateur
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
