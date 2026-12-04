import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx'
import type { Resume, Item } from './store'
export const dl = (b: Blob, n: string) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000) }
const fname = (r: Resume) => (r.name || 'resume').replace(/[^\w-]+/g, '_')
export const toJson = (r: Resume | Resume[], n = 'resumes') => dl(new Blob([JSON.stringify(r, null, 2)], { type: 'application/json' }), `${Array.isArray(r) ? n : fname(r)}.json`)
const full = (r: Resume) => `${r.first} ${r.last}`.trim()
export const toTxt = (r: Resume) => {
  const it = (a: Item[]) => a.map(i => `${i.title}${i.org ? ', ' + i.org : ''} (${[i.start, i.end].filter(Boolean).join(' - ')})\n${i.text}`).join('\n\n')
  const t = [full(r), r.title, [r.email, r.phone, r.location].filter(Boolean).join(' | '), '', 'SUMMARY', r.summary, '', 'EXPERIENCE', it(r.exp), '', 'EDUCATION', it(r.edu), '', 'SKILLS', r.skills].join('\n')
  dl(new Blob([t], { type: 'text/plain' }), fname(r) + '.txt')
}
export async function toDocx(r: Resume) {
  const p = (t: string, bold = false, size = Math.round(r.size * 2)) => new Paragraph({ children: [new TextRun({ text: t, bold, size, font: r.font })] })
  const h = (t: string) => new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 240 }, children: [new TextRun({ text: t.toUpperCase(), bold: true, color: r.accent.slice(1), font: r.font })] })
  const items = (a: Item[]) => a.flatMap(i => [p(`${i.title}${i.org ? ', ' + i.org : ''}  ${[i.start, i.end].filter(Boolean).join(' – ')}`, true), ...i.text.split('\n').filter(Boolean).map(l => p(l))])
  const doc = new Document({ sections: [{
    properties: { page: { size: r.page === 'a4' ? { width: 11906, height: 16838 } : { width: 12240, height: 15840 } } },
    children: [p(full(r) || 'Your Name', true, 44), p(r.title), p([r.email, r.phone, r.location].filter(Boolean).join(' | ')),
      ...(r.summary ? [h('Summary'), p(r.summary)] : []), h('Experience'), ...items(r.exp), h('Education'), ...items(r.edu),
      ...(r.skills ? [h('Skills'), p(r.skills)] : [])] }] })
  dl(await Packer.toBlob(doc), fname(r) + '.docx')
}
