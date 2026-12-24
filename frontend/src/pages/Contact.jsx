import { Section, SectionContainer, Card, CardBody } from '../components/design-system/Card'
import { SectionHeader } from '../components/design-system/Section'
import { Button } from '../components/design-system/Button'

const EMAILS = [
  'ibtissam.kerissene.75@edu.uiz.ac.ma',
  'omar.jarir.17@edu.uiz.ac.ma',
]

export default function Contact() {
  return (
    <Section>
      <SectionContainer>
          <SectionHeader
            kicker="Contact"
            title="Get in Touch"
            description="Une question sur un événement, une inscription ou une participation ? Contactez l'équipe DevChallenge."
          />

        <div className="lg:grid-cols-2 lg:gap-12 grid gap-8">
          <div>
            <Card>
              <CardBody>
                <h3 className="text-xl font-semibold text-navy-900 mb-6">Écrivez-nous directement</h3>
                <div className="space-y-6">
                  {EMAILS.map((email) => (
                    <a
                      key={email}
                      href={`mailto:${email}`}
                      className="flex items-start gap-4 p-4 rounded-xl border border-slate-200 bg-white hover:bg-brand-50 hover:border-brand-200 transition-all group"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600 shrink-0 group-hover:bg-brand-100 transition-colors">
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{email}</p>
                        <p className="text-xs text-slate-500">Cliquez pour envoyer un e-mail</p>
                      </div>
                    </a>
                  ))}
                </div>
              </CardBody>
            </Card>
          </div>

          <div>
            <Card>
              <CardBody>
                <h3 className="text-xl font-semibold text-navy-900 mb-6">Informations utiles</h3>
                <div className="space-y-6">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-600 shrink-0">
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">Plateforme DevChallenge</p>
                      <p className="text-sm text-slate-500">Hackathons • Compétitions • Innovation</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-600 shrink-0">
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">Rôle disponible</p>
                      <p className="text-sm text-slate-500">Participant, Organisateur, Jury</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-600 shrink-0">
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7l4-4m0 0l4 4m-4-4v12M16 3l4 4m0-4l-4 4m4 4v12" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">Support</p>
                      <p className="text-sm text-slate-500">Une question ? Contactez-nous par e-mail.</p>
                    </div>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>
        </div>

        <div className="mt-12">
          <Card>
            <CardBody className="text-center py-12">
              <h3 className="text-2xl font-display font-bold text-navy-900 mb-3">Prêt à commencer ?</h3>
              <p className="text-slate-600 mb-8">Créez votre compte et participez à votre premier hackathon ou compétition.</p>
              <Button asChild to="/register" variant="primary" size="lg" className="w-full md:w-auto">
                S’inscrire gratuitement
              </Button>
            </CardBody>
          </Card>
        </div>
      </SectionContainer>
    </Section>
  )
}
