import { Section, SectionContainer, Card, CardBody } from '../components/design-system/Card'
import { SectionHeader, NumberedSection } from '../components/design-system/Section'

export default function About() {
  return (
    <div>
      <Section className="bg-navy-900">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjQiIGhlaWdodD0iNCIgZmlsbD0id2hpdGUiIG9wYWNpdHk9IjAuMDMiIC8+PC9zdmc+')] [mask-image:radial-gradient(circle,_#000_60%,transparent)] opacity-20 -z-10" />
        <SectionContainer>
          <div className="text-center max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-[11px] font-semibold tracking-wider text-brand-400 uppercase mb-6">
              À propos de DevChallenge
            </span>
            <h1 className="text-4xl md:text-5xl font-display font-bold tracking-tight text-white mb-6">
              L’écosystème des événements technologiques
            </h1>
            <p className="text-brand-100 text-lg leading-relaxed">
              DevChallenge rassemble étudiants, développeurs et passionnés autour des hackathons, compétitions de codage
              et défis d’innovation. Une plateforme pensée pour créer, collaborer et se dépasser.
            </p>
          </div>
        </SectionContainer>
      </Section>

      <Section>
        <SectionContainer>
          <SectionHeader
            kicker="Notre mission"
            title="Connecter les talents aux opportunités"
            description="Nous croyons que chaque idée mérite d’être réalisée. DevChallenge facilite l’accès aux événements qui font grandir."
          />

          <div className="grid lg:grid-cols-3 gap-8">
            <Card>
              <CardBody className="text-center py-8">
                <div className="w-14 h-14 rounded-2xl bg-brand-50 flex items-center justify-center text-3xl mx-auto mb-6">🚀</div>
                <h4 className="text-xl font-bold text-navy-900 mb-3">Découvrir</h4>
                <p className="text-slate-600 leading-relaxed">
                  Parcourez une sélection curatée de hackathons, compétitions et défis d’innovation adaptés à votre profil.
                </p>
              </CardBody>
            </Card>
            <Card>
              <CardBody className="text-center py-8">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center text-3xl mx-auto mb-6">👥</div>
                <h4 className="text-xl font-bold text-navy-900 mb-3">Participer</h4>
                <p className="text-slate-600 leading-relaxed">
                  Créez ou rejoignez une équipe, collaborez sur des projets concrets et relevez des défis techniques.
                </p>
              </CardBody>
            </Card>
            <Card>
              <CardBody className="text-center py-8">
                <div className="w-14 h-14 rounded-2xl bg-purple-50 flex items-center justify-center text-3xl mx-auto mb-6">🏆</div>
                <h4 className="text-xl font-bold text-navy-900 mb-3">Innover</h4>
                <p className="text-slate-600 leading-relaxed">
                  Soumettez vos projets, recevez des évaluations professionnelles et faites reconnaître votre travail.
                </p>
              </CardBody>
            </Card>
          </div>

          <div className="mt-16 lg:grid lg:grid-cols-2 lg:gap-12 items-center">
            <div>
              <h2 className="text-3xl font-display font-bold tracking-tight text-navy-900 mb-6">
                Une plateforme pour tous les rôles
              </h2>
              <div className="space-y-5">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 shrink-0">P</div>
                  <div>
                    <h4 className="font-semibold text-navy-900">Participant</h4>
                    <p className="text-sm text-slate-600">Rejoignez des équipes, soumettez des projets et suivez votre progression.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 shrink-0">O</div>
                  <div>
                    <h4 className="font-semibold text-navy-900">Organisateur</h4>
                    <p className="text-sm text-slate-600">Créez et gérez vos propres compétitions, validez les équipes et les projets.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 shrink-0">J</div>
                  <div>
                    <h4 className="font-semibold text-navy-900">Jury</h4>
                    <p className="text-sm text-slate-600">Évaluez les projets soumis et attribuez des notes pour déterminer les gagnants.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 shrink-0">A</div>
                  <div>
                    <h4 className="font-semibold text-navy-900">Administrateur</h4>
                    <p className="text-sm text-slate-600">Supervisez la plateforme, validez les comptes organisateurs et les compétitions.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="absolute -inset-2 bg-gradient-to-r from-brand-600 to-purple-600 rounded-2xl blur opacity-20" />
              <div className="relative rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-card h-[400px] flex items-center justify-center">
                <svg className="h-48 w-48 text-slate-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M12 6.253v13m0-13C10.832 8.088 8.968 7.23 7.62 8.26c-1.123.858-1.5 2.07-1.5 3.522s0.377 2.664 1.5 3.522c1.123.858 2.587 1.716 3.88 2.067zM12 18.75h.01M12 6.253v13m0-13C13.168 8.088 15.032 7.23 16.38 8.26c1.123.858 1.5 2.07 1.5 3.522s-.377 2.664-1.5 3.522c-1.123.858-2.587 1.716-3.88 2.067z" />
                </svg>
              </div>
            </div>
          </div>
        </SectionContainer>
      </Section>
    </div>
  )
}
