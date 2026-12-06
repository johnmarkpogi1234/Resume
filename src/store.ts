import { create } from 'zustand'
import { get as dbGet, set as dbSet } from 'idb-keyval'
export type Item = { id: string; title: string; org: string; start: string; end: string; text: string }
export type Resume = {
  id: string; name: string; updated: number
  template: 'classic' | 'sidebar' | 'minimal' | 'financial'; accent: string; font: string; size: number; page: 'a4' | 'letter'
  first: string; last: string; title: string; email: string; phone: string; location: string
  photo: string; summary: string; exp: Item[]; edu: Item[]; skills: string
}
export const uid = () => Math.random().toString(36).slice(2, 10)
export const blankItem = (): Item => ({ id: uid(), title: '', org: '', start: '', end: '', text: '' })
export const blank = (): Resume => ({
  id: uid(), name: 'Untitled resume', updated: Date.now(), template: 'classic', accent: '#2563eb',
  font: 'Arial', size: 10.5, page: 'a4', first: '', last: '', title: '', email: '', phone: '',
  location: '', photo: '', summary: '', exp: [blankItem()], edu: [blankItem()], skills: ''
})
type S = { list: Resume[]; ready: boolean; init: () => Promise<void>; put: (r: Resume) => void; remove: (id: string) => void }
export const useStore = create<S>((set, get) => {
  const save = (list: Resume[]) => { set({ list }); dbSet('resumes', list) }
  return {
    list: [], ready: false,
    init: async () => set({ list: (await dbGet<Resume[]>('resumes')) || [], ready: true }),
    put: (r) => save([...get().list.filter(x => x.id !== r.id), { ...r, updated: Date.now() }]),
    remove: (id) => save(get().list.filter(x => x.id !== id))
  }
})
