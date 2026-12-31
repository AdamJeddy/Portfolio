import type { CSSProperties } from 'react'

const islandOutline = 'M76 239 110 214 153 203 185 179 221 164 245 138 278 132 302 109 336 116 362 95 395 103 422 86 459 99 488 88 524 105 557 93 586 117 619 110 648 137 683 134 711 160 746 164 767 189 799 198 820 224 844 239 826 254 800 259 780 280 744 286 720 307 683 300 657 322 620 314 592 337 558 326 532 346 497 332 466 351 435 336 402 353 368 334 334 347 307 325 271 330 248 306 213 311 192 286 155 282 132 260 101 258Z'

const tiles = Array.from({ length: 198 }, (_, index) => {
  const column = index % 22
  const row = Math.floor(index / 22)
  const distance = Math.abs(column - 14) + Math.abs(row - 4) * 1.45
  const color = distance < 4 ? '#ed4038' : distance < 7 ? '#ff812f' : distance < 10 ? '#f4c44e' : distance < 14 ? '#55c6d2' : '#328be0'
  const jitter = (column * 17 + row * 31) % 7
  return { column, row, color, delay: Math.min(620, (column * 21 + row * 17) % 620), jitter }
})

function AbuDhabiHeatmap() {
  return (
    <svg className="signal-thermal-tiles" viewBox="0 0 920 500" role="img" aria-label="A tile-based heatmap shaped like Abu Dhabi Island">
      <defs>
        <clipPath id="abu-dhabi-island"><path d={islandOutline} /></clipPath>
      </defs>
      <path className="signal-thermal-island-shadow" d={islandOutline} transform="translate(0 10)" />
      <g clipPath="url(#abu-dhabi-island)">
        <rect x="0" y="0" width="920" height="500" fill="#122944" />
        {tiles.map(({ column, row, color, delay, jitter }) => (
          <rect
            key={String(column) + '-' + String(row)}
            className="signal-thermal-tile"
            x={84 + column * 35}
            y={94 + row * 37}
            width={30}
            height={31}
            rx={3}
            fill={color}
            style={{ '--tile-delay': delay + 'ms', '--tile-opacity': 0.7 + jitter * 0.025 } as CSSProperties}
          />
        ))}
        <path className="signal-thermal-roads" d="M105 239 220 235 310 190 415 198 506 153 605 180 700 176 813 224M175 278 262 246 350 255 440 216 550 240 646 216 750 245M250 154 291 201 280 287M390 111 411 179 398 280M548 117 528 189 548 287M665 145 637 199 671 281" />
      </g>
      <path className="signal-thermal-island-edge" d={islandOutline} />
    </svg>
  )
}

export default function ThermalSweep() {
  return (
    <div className="signal-thermal-map">
      <div className="signal-thermal-water" />
      <div className="signal-thermal-island"><AbuDhabiHeatmap /></div>
      <div className="signal-thermal-scan" />
      <div className="signal-thermal-caption">
        <span>Abu Dhabi</span>
        <span className="signal-thermal-scale"><span>Cool</span><i /><span>Hot</span></span>
      </div>
    </div>
  )
}
