import type React from 'react'
import type { Resume, Item } from './store'
const Items = ({ a }: { a: Item[] }) => <>{a.filter(i => i.title || i.org || i.text).map(i =>
  <div key={i.id} style={{ marginBottom: 6, breakInside: 'avoid' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
      <span>{i.title}{i.org && `, ${i.org}`}</span>
      <span style={{ fontWeight: 400, opacity: .7 }}>{[i.start, i.end].filter(Boolean).join(' – ')}</span></div>
    <div style={{ whiteSpace: 'pre-line' }}>{i.text}</div></div>)}</>
export function Preview({ r, zoom = 1 }: { r: Resume; zoom?: number }) {
  const w = r.page === 'a4' ? '210mm' : '215.9mm', h = r.page === 'a4' ? '297mm' : '279.4mm'
  const name = `${r.first} ${r.last}`.trim() || 'Your Name'
  const contact = [r.email, r.phone, r.location].filter(Boolean)
  const skills = r.skills.split(',').map(s => s.trim()).filter(Boolean)
  const H = ({ t }: { t: string }) => <h2 style={{ color: r.accent, fontSize: '1.05em', fontWeight: 700, textTransform: 'uppercase',
    letterSpacing: '.08em', margin: '14px 0 4px', borderBottom: r.template === 'minimal' ? 'none' : `1.5px solid ${r.accent}` }}>{t}</h2>
  const main = <>
    {r.summary && <><H t="Summary" /><div style={{ whiteSpace: 'pre-line' }}>{r.summary}</div></>}
    {r.exp.some(i => i.title || i.org) && <><H t="Experience" /><Items a={r.exp} /></>}
    {r.edu.some(i => i.title || i.org) && <><H t="Education" /><Items a={r.edu} /></>}
    {r.template !== 'sidebar' && skills.length > 0 && <><H t="Skills" /><div>{skills.join(' • ')}</div></>}</>
  const pic = r.photo ? <img src={r.photo} alt="" style={{ width: '28mm', height: '28mm', objectFit: 'cover', borderRadius: '50%', flexShrink: 0 }} /> : null
  const sans = 'Helvetica, Arial, sans-serif'
  const Sec = ({ t, rule = true, children }: { t: string; rule?: boolean; children: React.ReactNode }) =>
    <div style={{ borderBottom: rule ? '1px solid #ddd' : 'none', paddingBottom: 6, marginBottom: 6 }}>
      <div style={{ fontFamily: sans, fontWeight: 700, fontSize: '.95em', margin: '16px 0 10px' }}>{t}</div>{children}</div>
  const Fi = ({ a }: { a: Item[] }) => <>{a.filter(i => i.title || i.org || i.text).map(i =>
    <div key={i.id} style={{ marginBottom: 10, breakInside: 'avoid' }}>
      <div style={{ fontFamily: sans, fontWeight: 700, fontSize: '1.1em' }}>{i.title}</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: sans, fontSize: '.8em', color: '#444' }}>
        <span>{i.org}</span><span>{[i.start, i.end].filter(Boolean).join(' - ')}</span></div>
      {i.text.trim() && <ul style={{ margin: '2px 0 0', paddingLeft: '1.6em', listStyle: 'disc' }}>
        {i.text.split('\n').filter(Boolean).map((l, k) => <li key={k}>{l}</li>)}</ul>}</div>)}</>
  const fin = <>
    <div style={{ height: 5, background: r.accent, marginBottom: 14 }} />
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><div>
    <div style={{ fontFamily: sans, fontWeight: 700, fontSize: '2.4em', lineHeight: 1.1, marginBottom: 4 }}>{name}</div>
    {r.title && <div style={{ fontSize: '.9em' }}>{r.title}</div>}
    {contact.map(c => <div key={c} style={{ fontSize: '.9em' }}>{c}</div>)}
    </div>{pic}</div>
    {r.summary && <Sec t="Summary"><div style={{ whiteSpace: 'pre-line' }}>{r.summary}</div></Sec>}
    {r.exp.some(i => i.title || i.org) && <Sec t="Experience"><Fi a={r.exp} /></Sec>}
    {skills.length > 0 && <Sec t="Skills">{skills.join(', ')}</Sec>}
    {r.edu.some(i => i.title || i.org) && <Sec t="Education" rule={false}><Fi a={r.edu} /></Sec>}</>
  const side = r.template === 'sidebar'
  return <div className="zw" style={{ zoom }}>
    <style>{`@page{size:${r.page === 'a4' ? 'A4' : 'letter'};margin:0}`}</style>
    <div className="sheet" style={{ width: w, minHeight: h, background: '#fff', color: '#111', boxShadow: '0 2px 12px #0003',
      fontFamily: r.font, fontSize: `${r.size}pt`, lineHeight: 1.4, boxSizing: 'border-box',
      display: side ? 'grid' : 'block', gridTemplateColumns: side ? '32% 1fr' : undefined, padding: side ? 0 : '16mm' }}>
      {side ? <>
        <div style={{ background: r.accent, color: '#fff', padding: '16mm 8mm' }}>
          {pic && <div style={{ marginBottom: 12 }}>{pic}</div>}
          <div style={{ fontSize: '1.8em', fontWeight: 700, lineHeight: 1.1 }}>{name}</div>
          <div style={{ opacity: .9, margin: '4px 0 14px' }}>{r.title}</div>
          {contact.map(c => <div key={c} style={{ wordBreak: 'break-word' }}>{c}</div>)}
          {skills.length > 0 && <><div style={{ fontWeight: 700, margin: '16px 0 4px', textTransform: 'uppercase' }}>Skills</div>
            {skills.map(s => <div key={s}>{s}</div>)}</>}
        </div>
        <div style={{ padding: '10mm 12mm' }}>{main}</div></> : r.template === 'financial' ? fin : <>
        {r.template === 'classic' && pic && <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 6 }}>{pic}</div>}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><div style={{ textAlign: r.template === 'classic' ? 'center' : 'left', flex: 1 }}>
          <div style={{ fontSize: '2.2em', fontWeight: 700, color: r.template === 'minimal' ? r.accent : '#111' }}>{name}</div>
          <div style={{ opacity: .8 }}>{r.title}</div>
          <div style={{ opacity: .8 }}>{contact.join('  |  ')}</div></div>{r.template === 'minimal' && pic}</div>
        {main}</>}
    </div></div>
}
