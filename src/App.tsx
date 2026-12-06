import { useEffect, useRef, useState } from 'react'
import { HashRouter, Routes, Route, Link, useNavigate, useParams } from 'react-router-dom'
import { FileText, Plus, Copy, Trash2, Download, ArrowLeft, Printer, Search, Undo2, Redo2 } from 'lucide-react'
import { useStore, blank, blankItem, uid, type Resume, type Item } from './store'
import { Preview } from './Preview'
import { toDocx, toTxt, toJson } from './exporters'

const inp = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
const btn = 'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium border border-gray-300 bg-white hover:bg-gray-50'
const pri = 'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium bg-blue-600 text-white hover:bg-blue-700'

function Dash() {
  const { list, put, remove } = useStore(); const nav = useNavigate(); const [q, setQ] = useState('')
  const add = () => { const r = blank(); put(r); nav('/edit/' + r.id) }
  const shown = [...list].filter(r => r.name.toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.updated - a.updated)
  const imp = async (f?: File) => {
    if (!f) return
    try { const d = JSON.parse(await f.text()); (Array.isArray(d) ? d : [d]).forEach((r: Resume) => put({ ...r, id: uid() })) }
    catch { alert('Invalid backup file') }
  }
  return <div className="max-w-5xl mx-auto p-6">
    <div className="flex flex-wrap items-center gap-3 mb-6">
      <h1 className="text-2xl font-bold flex items-center gap-2 mr-auto"><FileText className="text-blue-600" />My Resumes</h1>
      <div className="relative"><Search size={16} className="absolute left-3 top-3 text-gray-400" />
        <input className={inp + ' pl-9'} placeholder="Search" value={q} onChange={e => setQ(e.target.value)} /></div>
      <label className={btn + ' cursor-pointer'}>Import backup<input type="file" accept=".json" hidden onChange={e => imp(e.target.files?.[0])} /></label>
      {list.length > 0 && <button className={btn} onClick={() => toJson(list)}>Backup all</button>}
      <button className={pri} onClick={add}><Plus size={16} />New resume</button></div>
    {shown.length === 0 && <p className="text-gray-500">No resumes yet. Create your first one, it is free and unlimited.</p>}
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{shown.map(r =>
      <div key={r.id} className="bg-white rounded-2xl shadow-sm border p-4">
        <div className="h-40 overflow-hidden rounded-lg border mb-3 bg-gray-50 pointer-events-none"><Preview r={r} zoom={0.25} /></div>
        <div className="font-semibold truncate">{r.name}</div>
        <div className="text-xs text-gray-500 mb-3">{r.template} · {new Date(r.updated).toLocaleString()}</div>
        <div className="flex gap-2">
          <Link to={'/edit/' + r.id} className={pri}>Edit</Link>
          <button className={btn} title="Duplicate" onClick={() => put({ ...r, id: uid(), name: r.name + ' (copy)' })}><Copy size={14} /></button>
          <button className={btn} title="Download DOCX" onClick={() => toDocx(r)}><Download size={14} /></button>
          <button className={btn} title="Delete" onClick={() => confirm(`Delete "${r.name}"?`) && remove(r.id)}><Trash2 size={14} /></button>
        </div></div>)}</div></div>
}

function ListEditor({ label, items, set }: { label: string; items: Item[]; set: (a: Item[]) => void }) {
  const up = (i: number, p: Partial<Item>) => set(items.map((x, j) => j === i ? { ...x, ...p } : x))
  const mv = (i: number, d: number) => { const a = [...items], j = i + d; if (j < 0 || j >= a.length) return;[a[i], a[j]] = [a[j], a[i]]; set(a) }
  return <section className="mb-6"><h3 className="font-semibold mb-2">{label}</h3>
    {items.map((it, i) => <div key={it.id} className="border rounded-xl p-3 mb-3 bg-gray-50 grid grid-cols-2 gap-2">
      <input className={inp} placeholder="Title / Degree" value={it.title} onChange={e => up(i, { title: e.target.value })} />
      <input className={inp} placeholder="Company / School" value={it.org} onChange={e => up(i, { org: e.target.value })} />
      <input className={inp} placeholder="Start" value={it.start} onChange={e => up(i, { start: e.target.value })} />
      <input className={inp} placeholder="End (or Present)" value={it.end} onChange={e => up(i, { end: e.target.value })} />
      <textarea className={inp + ' col-span-2'} rows={3} placeholder="Description / achievements (one per line)" value={it.text} onChange={e => up(i, { text: e.target.value })} />
      <div className="col-span-2 flex gap-2">
        <button className={btn} onClick={() => mv(i, -1)}>↑</button><button className={btn} onClick={() => mv(i, 1)}>↓</button>
        <button className={btn} onClick={() => set([...items.slice(0, i + 1), { ...it, id: uid() }, ...items.slice(i + 1)])}>Duplicate</button>
        <button className={btn} onClick={() => set(items.filter((_, j) => j !== i))}>Delete</button></div></div>)}
    <button className={btn} onClick={() => set([...items, blankItem()])}><Plus size={14} />Add</button></section>
}

function Editor() {
  const { id } = useParams(); const { list, put } = useStore(); const r = list.find(x => x.id === id)
  const [tab, setTab] = useState<'edit' | 'preview'>('edit'); const [zoom, setZoom] = useState(0.7)
  const past = useRef<Resume[]>([]), fut = useRef<Resume[]>([]), last = useRef(0), [, tick] = useState(0)
  const u = (p: Partial<Resume>) => {
    if (!r) return; const now = Date.now()
    if (now - last.current > 700) { past.current.push(r); fut.current = [] }
    last.current = now; put({ ...r, ...p }); tick(n => n + 1)
  }
  const undo = () => { const p = past.current.pop(); if (!p || !r) return; fut.current.push(r); last.current = 0; put(p); tick(n => n + 1) }
  const redo = () => { const n = fut.current.pop(); if (!n || !r) return; past.current.push(r); last.current = 0; put(n); tick(n => n + 1) }
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return; const key = e.key.toLowerCase()
      if (key === 'z' && !e.shiftKey) { e.preventDefault(); undo() } else if (key === 'y' || (key === 'z' && e.shiftKey)) { e.preventDefault(); redo() }
    }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  })
  if (!r) return <div className="p-6">Resume not found. <Link className="text-blue-600" to="/">Back</Link></div>
  const pickPhoto = (file?: File) => {
    if (!file) return
    const img = new Image(); img.onload = () => {
      const m = Math.min(img.width, img.height), c = document.createElement('canvas'); c.width = c.height = 400
      c.getContext('2d')!.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, 400, 400)
      u({ photo: c.toDataURL('image/jpeg', 0.85) }); URL.revokeObjectURL(img.src)
    }; img.src = URL.createObjectURL(file)
  }
  const f = (k: keyof Resume, ph: string) => <input className={inp} placeholder={ph} value={r[k] as string} onChange={e => u({ [k]: e.target.value })} />
  return <><div className="h-screen flex flex-col print:hidden">
    <div className="bg-white border-b px-4 py-2 flex flex-wrap items-center gap-2">
      <Link to="/" className={btn}><ArrowLeft size={14} />Back</Link>
      <input className={inp + ' max-w-xs'} value={r.name} onChange={e => u({ name: e.target.value })} />
      <button className={btn} title="Undo (Ctrl+Z)" disabled={!past.current.length} onClick={undo}><Undo2 size={14} /></button>
      <button className={btn} title="Redo (Ctrl+Y)" disabled={!fut.current.length} onClick={redo}><Redo2 size={14} /></button>
      <span className="text-xs text-gray-500 mr-auto">Auto-saved</span>
      <button className={pri} onClick={() => window.print()}><Printer size={14} />PDF</button>
      <button className={btn} onClick={() => toDocx(r)}>DOCX</button>
      <button className={btn} onClick={() => toTxt(r)}>TXT</button>
      <button className={btn} onClick={() => toJson(r)}>JSON</button></div>
    <div className="md:hidden flex border-b bg-white">{(['edit', 'preview'] as const).map(t =>
      <button key={t} className={`flex-1 py-2 text-sm ${tab === t ? 'border-b-2 border-blue-600 font-semibold' : ''}`} onClick={() => setTab(t)}>{t}</button>)}</div>
    <div className="flex-1 flex min-h-0">
      <div className={`${tab === 'edit' ? 'block' : 'hidden'} md:block w-full md:w-[460px] overflow-y-auto p-4 bg-white border-r`}>
        <div className="grid grid-cols-2 gap-2 mb-6">
          <select className={inp} value={r.template} onChange={e => { const t = e.target.value as Resume['template']; u(t === 'financial' ? { template: t, font: 'Georgia', accent: '#111111' } : { template: t }) }}>
            <option value="classic">Classic</option><option value="sidebar">Sidebar</option><option value="minimal">Minimal</option><option value="financial">Financial Analyst</option></select>
          <select className={inp} value={r.page} onChange={e => u({ page: e.target.value as Resume['page'] })}><option value="a4">A4</option><option value="letter">US Letter</option></select>
          <select className={inp} value={r.font} onChange={e => u({ font: e.target.value })}>{['Arial', 'Georgia', 'Times New Roman', 'Verdana', 'Courier New'].map(x => <option key={x}>{x}</option>)}</select>
          <div className="flex items-center gap-2"><input type="color" value={r.accent} onChange={e => u({ accent: e.target.value })} />
            <input type="number" className={inp} min={8} max={14} step={0.5} value={r.size} onChange={e => u({ size: +e.target.value })} /></div></div>
        <h3 className="font-semibold mb-2">Photo</h3>
        <div className="flex items-center gap-3 mb-6">
          {r.photo && <img src={r.photo} alt="" className="w-14 h-14 rounded-full object-cover" />}
          <label className={btn + ' cursor-pointer'}>{r.photo ? 'Change photo' : 'Upload photo'}
            <input type="file" accept="image/*" hidden onChange={e => { pickPhoto(e.target.files?.[0]); e.target.value = '' }} /></label>
          {r.photo && <button className={btn} onClick={() => u({ photo: '' })}>Remove</button>}</div>
        <h3 className="font-semibold mb-2">Personal info</h3>
        <div className="grid grid-cols-2 gap-2 mb-6">{f('first', 'First name')}{f('last', 'Last name')}{f('title', 'Professional title')}{f('email', 'Email')}{f('phone', 'Phone')}{f('location', 'Location')}</div>
        <h3 className="font-semibold mb-2">Summary</h3>
        <textarea className={inp + ' mb-6'} rows={4} value={r.summary} onChange={e => u({ summary: e.target.value })} />
        <ListEditor label="Work experience" items={r.exp} set={exp => u({ exp })} />
        <ListEditor label="Education" items={r.edu} set={edu => u({ edu })} />
        <h3 className="font-semibold mb-2">Skills (comma separated)</h3>
        <textarea className={inp} rows={2} value={r.skills} onChange={e => u({ skills: e.target.value })} /></div>
      <div className={`${tab === 'preview' ? 'block' : 'hidden'} md:block flex-1 overflow-auto p-4 relative`}>
        <div className="sticky top-0 z-10 flex gap-2 mb-2"><button className={btn} onClick={() => setZoom(z => Math.max(.3, z - .1))}>−</button>
          <button className={btn} onClick={() => setZoom(z => Math.min(1.5, z + .1))}>+</button></div>
        <Preview r={r} zoom={zoom} /></div></div></div>
    <div className="hidden print:block"><Preview r={r} /></div></>
}

export default function App() {
  const init = useStore(s => s.init); const ready = useStore(s => s.ready)
  useEffect(() => { init() }, [init])
  if (!ready) return null
  return <HashRouter><Routes><Route path="/" element={<Dash />} /><Route path="/edit/:id" element={<Editor />} /></Routes></HashRouter>
}
