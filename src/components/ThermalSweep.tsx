const waterfront = 'M-40 285C78 290 134 264 191 220S271 140 343 143 468 222 543 199 623 89 708 83 806 128 960 65'
const avenues = 'M-40 344C82 357 157 324 225 266S311 190 363 195 466 260 536 249 632 145 711 138 807 180 960 122 M-20 459L179 429 321 335 457 329 582 362 748 258 960 231 M117 540L195 430 208 282 M367 540L381 426 364 330 363 195 M573 540L582 362 536 249 M845 540L752 410 748 258 711 138'
const streets = 'M-20 398L109 397 190 371 295 295 349 257 411 267 502 298 591 285 700 206 786 204 960 172 M-20 495L206 475 321 399 449 384 563 422 674 391 790 317 960 283 M72 540L123 420 126 332 M267 540L261 442 273 371 257 242 M319 540L309 416 321 335 310 216 M493 540L470 443 457 329 466 238 M646 540L619 445 662 358 670 316 638 189 M702 540L703 463 666 413 712 338 703 208 674 156 M789 540L775 465 724 415 780 381 789 318 812 250 795 153 M909 540L873 424 866 332 877 245 855 134 M960 366L873 386 779 381 704 427 627 487 528 487 417 472 329 473'

function StreetMap({ thermal = false }: { thermal?: boolean }) {
  return (
    <svg viewBox="0 0 920 500" preserveAspectRatio="xMidYMid slice" fill="none">
      {thermal ? (
        <>
          <path className="signal-thermal-contours" d="M20 88C100 28 220 46 260 115S330 247 426 192 518 72 608 122 742 232 900 110M-20 165C72 93 178 112 208 178S287 293 384 241 484 124 557 168 696 289 815 178 915 129 968 164M-20 267C74 184 156 203 198 268S279 365 362 317 465 212 535 255 662 373 764 277 900 228 968 255M-10 375C97 287 189 303 230 370S312 455 395 410 488 307 570 350 681 456 785 378 920 332 975 368" />
          <path className="signal-thermal-lanes" d={streets} />
          <path className="signal-thermal-main-roads" d={avenues} />
          <path className="signal-thermal-shore" d={waterfront} />
        </>
      ) : (
        <>
          <path className="signal-thermal-land" d={`${waterfront}L960 540H-40Z`} />
          <path className="signal-thermal-lanes" d={streets} />
          <path className="signal-thermal-main-roads" d={avenues} />
          <path className="signal-thermal-shore" d={waterfront} />
        </>
      )}
    </svg>
  )
}

export default function ThermalSweep() {
  return (
    <div className="signal-thermal-map">
      <StreetMap />
      <div className="signal-thermal-field"><StreetMap thermal /></div>
      <div className="signal-thermal-front" />
      <div className="signal-thermal-caption">
        <span>FortyGuard</span>
          <div className="signal-thermal-scale"><span>Cool</span><i /><span>Hot</span></div>
      </div>
    </div>
  )
}
