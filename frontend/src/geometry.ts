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

const duodenum = 'M291 250 C248 234 239 280 270 288'
const absorb =
  'M270 288 C301 296 370 269 362 325 C358 345 318 336 323 355 S380 349 361 376 S312 385 325 401 S371 391 359 416 C344 437 290 423 298 400 S316 366 292 365 S286 421 265 422 S219 426 232 407 S269 401 257 383 S219 397 225 367 S282 327 304 340 Q315 355 281 351 Q240 352 248 366 L195 404'
const largeBowel =
  'M191 408 C180 377 201 363 190 325 S218 301 244 311 S303 326 348 309 S411 288 401 328 S409 388 394 418 S330 429 313 450'
const rectum = 'M313 450 Q299 459 303 492'
export const coils = duodenum + ' ' + absorb
export const colon = largeBowel + ' ' + rectum
export const foodPaths = {
  mouth: 'M275 -33 Q295 -13 317 -34 Q290 -46 285 -31 Q286 -20 300 -23',
  esophagus: 'M300 -23 Q306 -14 306 14 V102 Q307 144 335 172',
  stomach:
    'M335 172 C380 129 409 211 365 229 C327 249 336 190 361 182 C395 177 375 250 320 237 Q292 230 291 250',
  duodenum,
  absorb,
  colon: largeBowel,
  rectum: rectum + ' L303 516',
}
