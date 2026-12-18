import type { Id } from './knowledge'
import { geometry, routes } from './geometry'
const coils =
  'M291 250 C248 234 239 280 270 288 S370 269 362 325 C358 345 318 336 323 355 S380 349 361 376 S312 385 325 401 S371 391 359 416 C344 437 290 423 298 400 S316 366 292 365 S286 421 265 422 S219 426 232 407 S269 401 257 383 S219 397 225 367 S282 327 304 340 Q315 355 281 351 Q240 352 248 366 L195 404'
const colon =
  'M191 408 C180 377 201 363 190 325 S218 301 244 311 S303 326 348 309 S411 288 401 328 S409 388 394 418 S330 429 313 450 Q299 459 303 492'
function Tube({
  d,
  width,
  color,
  texture = false,
}: {
  d: string
  width: number
  color: string
  texture?: boolean
}) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="#984945" strokeWidth={width + 3} />
      <path d={d} stroke={color} strokeWidth={width} />
      {texture && <path d={d} stroke="#d8847a" strokeDasharray="1 16" strokeWidth={width + 3} />}
      <path
        d={d}
        transform="translate(-2 -3)"
        stroke="#ffdfbd"
        opacity=".42"
        strokeWidth={width * 0.45}
      />
      <path
        d={d}
        transform="translate(-3 -5)"
        stroke="#fff1dc"
        opacity=".5"
        strokeWidth="2.5"
        strokeDasharray={texture ? '9 8' : '29 12'}
      />
    </g>
  )
}
export function Shape({ id }: { id: Id }) {
  switch (id) {
    case 'liver':
      return (
        <g>
          <path
            fill="url(#liver)"
            stroke="#893f37"
            strokeWidth="2"
            d="M180 231 C172 205 183 155 212 145 Q243 134 279 148 C302 154 330 147 343 158 Q348 166 325 179 C301 191 309 203 277 207 Q263 208 257 217 C246 224 232 213 211 228 Q183 247 180 231Z"
          />
          <path
            d="M271 148 Q283 167 270 208 Q294 168 271 148M181 225 Q211 202 256 213 Q222 212 181 232"
            fill="#702d2a"
            opacity=".5"
          />
          <path d="M191 179 Q209 134 264 148 Q215 143 191 179" fill="#ffc1a4" opacity=".65" />
        </g>
      )
    case 'stomach':
      return (
        <g>
          <path
            fill="url(#stomach)"
            stroke="#aa554e"
            strokeWidth="2"
            d="M296 102 C299 157 325 158 322 182 C319 206 338 209 315 225 Q300 233 280 225 L273 249 C308 245 330 275 371 247 C406 225 418 156 377 149 Q354 144 342 160 Q319 153 317 102Z"
          />
          <path
            d="M349 164 Q385 138 393 185 Q379 153 349 164 M322 235 Q350 226 338 197 Q360 231 322 235"
            fill="#ffdbc0"
            opacity=".72"
          />
        </g>
      )
    case 'pancreas':
      return (
        <g fill="url(#pancreas)" stroke="#bf7931" strokeWidth="1.6">
          <path d="M268 276 Q262 255 277 254 Q280 244 295 251 Q300 242 312 249 Q322 242 336 248 Q345 240 355 245 Q365 236 374 242 Q404 229 396 249 Q399 261 384 261 Q380 271 365 266 Q356 276 341 270 Q332 281 320 274 Q310 286 300 278 Q285 300 268 276Z" />
          {[281, 298, 315, 332, 349, 366, 383].map((x, i) => (
            <path
              key={x}
              d={`M${x} ${257 - i * 1.7} q-8 9 1 14 m5 -8 q6 -4 5 -10`}
              fill="none"
              opacity=".65"
            />
          ))}
        </g>
      )
    case 'gallbladder':
      return (
        <path
          fill="url(#gallbladder)"
          stroke="#476925"
          strokeWidth="2"
          d="M256 219 C245 235 249 251 236 257 C217 264 219 239 232 231 Q248 224 251 217Z"
        />
      )
    case 'duct':
      return (
        <g strokeLinecap="round" fill="none">
          <path
            d={routes.join(' ') + ' M269 211 L250 194 M269 205 L271 184'}
            stroke="transparent"
            strokeWidth="17"
          />
          <path
            d="M249 193 L269 210 L269 251 Q270 267 258 275 M282 195 Q266 202 269 225 C258 214 249 226 245 231 M269 205 L271 184"
            stroke="#427b38"
            strokeWidth="7"
          />
          <path d="M269 210 V251" stroke="#a8cd6d" strokeWidth="3" />
        </g>
      )
    case 'small':
      return <Tube d={coils} width={21} color="#ed9881" />
    case 'large':
      return (
        <>
          <path d="M189 414 q0 23 13 26" fill="none" stroke="#ae6054" strokeWidth="7" />
          <Tube d={colon} width={31} color="#c97369" texture />
        </>
      )
  }
}
export function Definitions() {
  return (
    <defs>
      {Object.entries(geometry).map(([id, { color }]) => (
        <radialGradient id={id} key={id} cx="38%" cy="24%" r="82%">
          <stop stopColor={color} />
          <stop offset=".65" stopColor={color} stopOpacity=".9" />
          <stop offset="1" stopColor="#592321" />
        </radialGradient>
      ))}
      <linearGradient id="skin">
        <stop stopColor="#e6d4c8" />
        <stop offset=".3" stopColor="#fff6ee" />
        <stop offset=".68" stopColor="#fff6ee" />
        <stop offset="1" stopColor="#e6d4c8" />
      </linearGradient>
    </defs>
  )
}
export function Torso() {
  return (
    <g stroke="#c9afa0" strokeWidth="1.15" fill="url(#skin)" opacity=".72">
      {[0, 1].map((i) => (
        <g key={i} transform={i ? 'translate(600) scale(-1 1)' : undefined}>
          <path
            d="M300 -15 H246 Q253 25 227 37 C185 58 115 48 99 111 C83 177 84 235 66 297 Q41 380 23 554 L79 570 Q103 470 121 396 Q131 349 139 297 L163 195 Q172 249 163 296 C150 353 133 428 143 555 H300"
            stroke="none"
          />
          <path
            fill="none"
            d="M246 -15 Q253 25 227 37 C185 58 115 48 99 111 C83 177 84 235 66 297 Q41 380 23 554 M79 570 Q103 470 121 396 Q131 349 139 297 L163 195 Q172 249 163 296 C150 353 133 428 143 555 M163 195 Q158 156 140 129 M150 76 C212 55 266 104 296 88 M246 18 Q265 62 284 77 M155 388 Q160 439 272 499"
          />
          {Array.from({ length: 7 }, (_, j) => (
            <path
              key={j}
              d={`M295 ${108 + j * 13} Q179 ${72 + j * 17} 172 ${153 + j * 17}`}
              fill="none"
              stroke="#d9c1b0"
              strokeWidth="8"
              opacity=".32"
            />
          ))}
        </g>
      ))}
    </g>
  )
}
