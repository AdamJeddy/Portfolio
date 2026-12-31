const landmarks = [
  [48, 72], [40, 58], [25, 46], [39, 37], [37, 17], [48, 34],
  [51, 10], [59, 37], [64, 17], [69, 43], [78, 29], [79, 53], [67, 72],
]

export default function SynaeraSweep() {
  return (
    <div className="signal-synaera">
      <span className="signal-synaera-title">Synaera</span>
      <div className="signal-synaera-frame">
        <span className="signal-synaera-input">Live ASL</span>
        <svg viewBox="0 0 104 84" fill="none">
          <path className="signal-synaera-corners" d="M5 21V5H21M83 5H99V21M99 63V79H83M21 79H5V63" />
          <path className="signal-synaera-hand" d="M48 72 40 58 25 46 28 41 39 47 39 37 37 17 42 16 48 34 51 10 56 11 59 37 64 17 69 20 69 43 78 29 82 33 79 53 67 72Z" />
          <g className="signal-synaera-keypoints">
            <path d="M25 46 40 58 48 72 67 72 79 53 78 29M48 72 39 37 37 17M48 72 48 34 51 10M48 72 59 37 64 17M67 72 69 43 78 29" />
            {landmarks.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2" />)}
          </g>
        </svg>
      </div>
      <div className="signal-synaera-caption">
        <span>English</span>
        <strong>Hello, how are you?</strong>
      </div>
    </div>
  )
}
