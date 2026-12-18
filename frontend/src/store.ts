import { create } from 'zustand'
import { visibleOrgans, type Category, type Id } from './knowledge'
type Atlas = {
  category: Category
  selected: Id
  zoom: number
  phase: 0 | 1 | null
  select: (id: Id) => void
  filter: (category: Category) => void
  scale: (zoom: number) => void
  play: (phase: 0 | 1 | null) => void
}
export const useAtlas = create<Atlas>((set) => ({
  category: 'all',
  selected: 'liver',
  zoom: 1,
  phase: null,
  select: (selected) => set({ selected, phase: null }),
  filter: (category) =>
    set(({ selected }) => {
      const options = visibleOrgans(category)
      return {
        category,
        selected: options.some((o) => o.id === selected) ? selected : options[0].id,
        phase: null,
        zoom: 1,
      }
    }),
  scale: (zoom) => set({ zoom: Math.min(3, Math.max(1, zoom)) }),
  play: (phase) =>
    set(phase === null ? { phase } : { phase, category: 'all', selected: 'duct', zoom: 2 }),
}))
