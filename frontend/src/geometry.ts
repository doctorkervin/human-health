import type { Id } from './knowledge'
export const geometry: Record<
  Id,
  { box: string; color: string; point: [number, number]; label: number; right?: boolean }
> = {
  liver: { box: '169 130 181 118', color: '#b54d43', point: [225, 185], label: 154 },
  gallbladder: { box: '216 208 50 59', color: '#699740', point: [234, 245], label: 231 },
  duct: { box: '239 173 62 110', color: '#468249', point: [269, 256], label: 298 },
  stomach: { box: '263 96 157 179', color: '#ec8981', point: [371, 203], label: 176, right: true },
  pancreas: { box: '261 232 145 66', color: '#eeaa45', point: [352, 263], label: 268, right: true },
  small: { box: '207 239 172 198', color: '#ee9883', point: [311, 383], label: 408, right: true },
  large: { box: '165 281 264 231', color: '#be6964', point: [191, 371], label: 394 },
}
export const routes = [
  'M282 195 Q266 202 269 225 C258 214 242 236 233 249',
  'M233 249 C242 236 258 214 269 225 L269 251 Q270 267 258 275',
]
