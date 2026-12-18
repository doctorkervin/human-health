export interface Reference {
  title: string
  publisher: string
  url: string
}
interface Entry {
  id: string
  name: string
  summary: string
  sources: readonly [Reference, ...Reference[]]
}
export interface BodySystem extends Entry {
  kind: 'system'
}
export interface Organ extends Entry {
  kind: 'organ'
  systemId: string
  category: string
  english: string
  functionText: string
}
export interface Disease extends Entry {
  kind: 'disease'
  organIds: string[]
  symptomIds: string[]
  examIds: string[]
}
export interface Symptom extends Entry {
  kind: 'symptom'
  organIds: string[]
}
export interface Examination extends Entry {
  kind: 'examination'
  organIds: string[]
  purpose: string
}
export type KnowledgeEntry = BodySystem | Organ | Disease | Symptom | Examination
