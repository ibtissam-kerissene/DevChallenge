

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ESCAPES[c])

const pad = (n) => String(n).padStart(2, '0')

export const fmtDate = (d) => {
  if (!d) return '—'
  const x = new Date(d)
  return `${pad(x.getDate())}/${pad(x.getMonth() + 1)}/${x.getFullYear()}`
}

export const fmtDateTime = (d) => {
  if (!d) return '—'
  const x = new Date(d)
  return `${fmtDate(x)} à ${pad(x.getHours())}:${pad(x.getMinutes())}`
}

const STATUTS = {
  EN_ATTENTE: 'En attente',
  EN_ATTENTE_VALIDATION: 'En attente de validation',
  VALIDEE: 'Validée',
  VALIDE: 'Validé',
  REJETEE: 'Rejetée',
  TERMINEE: 'Terminée',
  SOUMIS: 'Soumis',
  ACCEPTEE: 'Acceptée',
  REFUSEE: 'Refusée',
}

const statut = (s) => STATUTS[s] || s || '—'

const note = (n) => (n == null ? 'Non évalué' : `${Number(n).toFixed(2)} / 20`)

const cell = (value) => {
  if (value && typeof value === 'object' && 'html' in value) return value.html
  return esc(value ?? '—')
}

const table = (headers, rows, empty = 'Aucune donnée.') => {
  if (!rows.length) return `<p class="muted">${esc(empty)}</p>`
  return `<table>
    <thead><tr>${headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
    <tbody>${rows
      .map((row) => `<tr>${row.map((value) => `<td>${cell(value)}</td>`).join('')}</tr>`)
      .join('')}</tbody>
  </table>`
}

const infos = (pairs) =>
  `<dl class="info">${pairs
    .map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value ?? '—')}</dd></div>`)
    .join('')}</dl>`

const section = (title, content) => `<section><h2>${esc(title)}</h2>${content}</section>`

const STYLES = `
  @page { size: A4 portrait; margin: 16mm 14mm; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #eef2f7; font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; font-size: 12px; line-height: 1.45; }
  .viewer-bar { position: sticky; top: 0; z-index: 10; display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; padding: 10px 16px; background: #0f172a; color: #e2e8f0; font-size: 13px; }
  .viewer-bar .actions { display: flex; flex-wrap: wrap; gap: 8px; }
  .viewer-bar button { cursor: pointer; border: 1px solid #334155; background: #1e293b; color: #e2e8f0; padding: 6px 12px; border-radius: 6px; font: inherit; font-size: 12px; }
  .viewer-bar button:hover { filter: brightness(1.2); }
  .viewer-bar button.primary { background: #2563eb; border-color: #2563eb; color: #fff; }
  .page { max-width: 210mm; margin: 18px auto 40px; padding: 14mm 12mm; background: #fff; box-shadow: 0 4px 24px rgba(15, 23, 42, 0.14); }
  .doc-header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #1e40af; padding-bottom: 6px; margin-bottom: 18px; }
  .brand { font-weight: 700; color: #1e40af; font-size: 16px; letter-spacing: 0.5px; text-transform: uppercase; }
  .doc-meta { color: #64748b; font-size: 10px; }
  h1 { font-size: 22px; margin: 0 0 4px; color: #0f172a; }
  .subtitle { margin: 0 0 14px; color: #475569; font-size: 12px; }
  h2 { font-size: 14px; margin: 18px 0 8px; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; color: #1e293b; }
  .info { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 18px; margin: 0 0 10px; }
  .info div { display: flex; gap: 6px; border-bottom: 1px dotted #e2e8f0; padding: 3px 0; }
  .info dt { color: #64748b; min-width: 130px; }
  .info dd { margin: 0; font-weight: 600; word-break: break-word; }
  table { width: 100%; border-collapse: collapse; margin: 6px 0 12px; }
  th { background: #eff6ff; color: #1e3a8a; text-align: left; text-transform: uppercase; font-size: 9px; letter-spacing: 0.5px; padding: 6px 8px; border: 1px solid #bfdbfe; }
  td { padding: 6px 8px; border: 1px solid #e2e8f0; vertical-align: top; word-break: break-word; }
  tbody tr:nth-child(even) td { background: #f8fafc; }
  .muted { color: #64748b; }
  .note { font-weight: 700; white-space: nowrap; }
  .badge { display: inline-block; padding: 1px 8px; border-radius: 999px; background: #e2e8f0; font-size: 10px; font-weight: 600; }
  .summary { margin-top: 12px; padding: 10px 12px; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 6px; display: flex; justify-content: space-between; align-items: center; font-size: 13px; }
  .summary strong { font-size: 16px; color: #1e3a8a; }
  pre.desc { white-space: pre-wrap; font-family: inherit; margin: 0 0 10px; background: #f8fafc; padding: 8px; border: 1px solid #e2e8f0; border-radius: 4px; }
  footer { margin-top: 28px; border-top: 1px solid #cbd5e1; padding-top: 8px; color: #94a3b8; font-size: 9px; text-align: center; }
  @media print {
    body { background: #fff; }
    .viewer-bar { display: none !important; }
    .page { max-width: none; margin: 0; padding: 0; box-shadow: none; }
  }
`

export function openPrintWindow() {
  const win = window.open('', '_blank', 'width=900,height=760')
  if (!win) {
    window.alert('Autorisez les fenêtres pop-up pour afficher la fiche.')
    return null
  }
  win.document.write(
    '<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Préparation…</title></head>' +
      '<body style="font:14px Segoe UI,Arial,sans-serif;padding:32px;color:#475569">Préparation de la fiche…</body></html>',
  )
  return win
}

function render(win, { title, subtitle, infos: pairs = [], sections = [], footer }) {
  if (!win) return
  const genere = new Date().toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' })
  const html = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <style>${STYLES}</style>
</head>
<body>
  <div class="viewer-bar">
    <span>Fiche prête — consultez, imprimez ou téléchargez le document.</span>
    <div class="actions">
      <button class="primary" type="button" onclick="window.print()">Imprimer / Enregistrer en PDF</button>
      <button type="button" onclick="telechargerHtml()">Télécharger (HTML)</button>
      <button type="button" onclick="window.close()">Fermer</button>
    </div>
  </div>
  <main class="page">
    <header class="doc-header">
      <div class="brand">DevChallenge</div>
      <div class="doc-meta">Document généré le ${esc(genere)}</div>
    </header>
    <h1>${esc(title)}</h1>
    ${subtitle ? `<p class="subtitle">${esc(subtitle)}</p>` : ''}
    ${pairs.length ? infos(pairs) : ''}
    ${sections.join('')}
    <footer>${esc(footer || 'DevChallenge — plateforme de gestion des compétitions')}</footer>
  </main>
  <script>
    function telechargerHtml() {
      try {
        var clone = document.documentElement.cloneNode(true);
        var bar = clone.querySelector('.viewer-bar');
        if (bar) { bar.parentNode.removeChild(bar); }
        var scripts = clone.querySelectorAll('script');
        for (var i = 0; i < scripts.length; i++) { scripts[i].parentNode.removeChild(scripts[i]); }
        var html = '<!doctype html>\\n' + clone.outerHTML;
        var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = (document.title || 'fiche-devchallenge')
          .replace(/[^a-zA-Z0-9àâäéèêëîïôöùûüç _-]/g, '')
          .replace(/\\s+/g, '-')
          .trim() + '.html';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      } catch (e) {
        window.alert('Téléchargement impossible : ' + e.message);
      }
    }
  <\/script>
</body>
</html>`
  win.document.open()
  win.document.write(html)
  win.document.close()
  win.focus()
}

export function printEquipe(equipe, win = openPrintWindow()) {
  const chef = equipe.membres.find((m) => m.id === equipe.chefId)
  const membres = equipe.membres.map((m, i) => [
    i + 1,
    `${m.prenom} ${m.nom}`,
    m.email,
    m.id === equipe.chefId ? 'Chef d’équipe' : 'Membre',
  ])

  const titreProjet = equipe.projet?.titre || equipe.titreProjet
  const descriptionProjet = equipe.projet?.description || equipe.descriptionProjet
  const projectSection = equipe.projet
    ? section(
        'Projet',
        infos([
          ['Titre', equipe.projet.titre],
          ['Statut', statut(equipe.projet.statut)],
          ['Lien de dépôt', equipe.projet.lienDepot],
          ['Soumis le', fmtDateTime(equipe.projet.dateSoumission)],
          ['Modifié le', equipe.projet.dateModification ? fmtDateTime(equipe.projet.dateModification) : '—'],
          ['Note finale', note(equipe.projet.noteFinale)],
        ]) +
          (descriptionProjet
            ? `<pre class="desc">${esc(descriptionProjet)}</pre>`
            : '<p class="muted">Aucune description.</p>'),
      )
    : section(
        'Projet',
        (titreProjet ? infos([['Titre', titreProjet]]) : '') +
          (descriptionProjet ? `<pre class="desc">${esc(descriptionProjet)}</pre>` : '') +
          '<p class="muted">Aucun projet n’a encore été soumis pour cette équipe.</p>',
      )

  render(win, {
    title: `Fiche de l’équipe « ${equipe.nom} »`,
    subtitle: equipe.competitionTitre,
    infos: [
      ['Compétition', equipe.competitionTitre],
      ['Statut de l’équipe', statut(equipe.statut)],
      ['Chef d’équipe', chef ? `${chef.prenom} ${chef.nom}` : '—'],
      ['Membres', `${equipe.membres.length} / ${equipe.tailleMaxEquipe}`],
      ['Date limite de soumission', fmtDateTime(equipe.dateLimiteSoumission)],
      ['Statut de la compétition', statut(equipe.competitionStatut)],
    ],
    sections: [
      section('Membres de l’équipe', table(['#', 'Nom complet', 'E-mail', 'Rôle'], membres)),
      projectSection,
    ],
    footer: 'Fiche d’équipe — DevChallenge',
  })
}

export function printEvaluationProjet(competition, projet, win = openPrintWindow()) {
  const evaluations = (projet.evaluations || []).map((e) => [
    e.juryNom,
    { html: `<span class="note">${esc(Number(e.note).toFixed(2))} / 20</span>` },
    { html: e.commentaire ? esc(e.commentaire).replace(/\n/g, '<br>') : '<span class="muted">—</span>' },
    fmtDateTime(e.dateEvaluation),
  ])

  render(win, {
    title: `Résultats d’évaluation — ${projet.titre}`,
    subtitle: competition?.titre || projet.equipeNom,
    infos: [
      ['Compétition', competition?.titre || '—'],
      ['Équipe', projet.equipeNom],
      ['Projet', projet.titre],
      ['Statut du projet', statut(projet.statut)],
      ['Lien de dépôt', projet.lienDepot],
      ['Soumis le', fmtDateTime(projet.dateSoumission)],
    ],
    sections: [
      section(
        'Description du projet',
        projet.description ? `<pre class="desc">${esc(projet.description)}</pre>` : '<p class="muted">Aucune description.</p>',
      ),
      ...(projet.membres?.length
        ? [
            section(
              'Membres de l’équipe',
              table(
                ['#', 'Nom complet', 'E-mail', 'Rôle'],
                projet.membres.map((m, i) => [
                  i + 1,
                  `${m.prenom} ${m.nom}`,
                  m.email,
                  m.id === projet.chefId ? 'Chef d’équipe' : 'Membre',
                ]),
              ),
            ),
          ]
        : []),
      section(
        'Évaluations des jurys',
        table(['Jury', 'Note', 'Commentaire', 'Date'], evaluations, 'Aucune évaluation enregistrée pour ce projet.') +
          `<div class="summary"><span>Note finale (moyenne des jurys) — ${projet.nbEvaluations || 0} évaluation(s)</span><strong>${esc(note(projet.noteFinale))}</strong></div>`,
      ),
    ],
    footer: 'Fiche des résultats d’évaluation — DevChallenge',
  })
}

export function printResultatsCompetition(competition, classement, win = openPrintWindow(), options = {}) {
  const { hideScores = false } = options
  const evalues = (classement || []).filter((p) => p.noteFinale != null)
  const headers = hideScores
    ? ['Rang', 'Projet', 'Équipe', 'Évaluations']
    : ['Rang', 'Projet', 'Équipe', 'Note finale', 'Évaluations']
  const rows = (classement || []).map((p) => [
    p.rang ?? '—',
    p.titre,
    p.equipeNom,
    ...(hideScores
      ? []
      : [
          {
            html: p.noteFinale != null
              ? `<span class="note">${esc(Number(p.noteFinale).toFixed(2))} / 20</span>`
              : '<span class="muted">Non évalué</span>',
          },
        ]),
    p.nbEvaluations,
  ])

  render(win, {
    title: 'Résultats de la compétition',
    subtitle: competition?.titre,
    infos: [
      ['Compétition', competition?.titre || '—'],
      ['Organisateur', competition?.organisateurNom || '—'],
      ['Dates', competition ? `du ${fmtDate(competition.dateDebut)} au ${fmtDate(competition.dateFin)}` : '—'],
      ['Statut', statut(competition?.statut)],
      ['Projets classés', `${evalues.length} / ${(classement || []).length}`],
      ['Équipes inscrites', competition?.nbEquipes ?? '—'],
    ],
    sections: [
      section(
        'Classement',
        table(headers, rows, 'Aucun projet soumis pour cette compétition.'),
      ),
    ],
    footer: 'Résultats de la compétition — DevChallenge',
  })
}
