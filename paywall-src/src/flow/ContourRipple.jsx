/**
 * The contour lines (1C1-0), set moving: the design's own wavy ring, drawn
 * four times, each one born small at the card's centre and drifting outward
 * — growing, brightening for a moment, then fading out before it reaches
 * the edge. Staggered a quarter-cycle apart, so there is always one ring
 * leaving the card while the outer one dissolves: the lines look like they
 * radiate from the card rather than sit behind it.
 *
 * The ring is the node's third contour (it spans most of the frame), centred
 * on the card (206, 267 on the page). `vector-effect` keeps the 1.2px stroke
 * the same weight at every size.
 */
const RING = 'M407.9 200.0 L401.9 213.8 L392.7 226.5 L383.0 238.1 L375.1 249.4 L369.9 261.4 L367.0 274.7 L364.5 289.2 L360.2 304.0 L352.3 317.6 L340.1 328.5 L324.4 335.9 L306.6 340.1 L288.6 342.4 L271.5 344.5 L255.3 347.9 L239.6 353.0 L223.3 359.0 L206.0 364.2 L187.9 366.6 L169.8 364.8 L153.1 358.5 L138.6 348.9 L126.1 337.7 L114.7 327.1 L102.9 318.3 L89.5 311.6 L74.1 306.0 L57.7 300.0 L42.3 292.1 L29.8 281.8 L21.7 269.0 L18.3 254.9 L18.1 240.5 L18.9 226.5 L18.6 213.2 L15.9 200.0 L11.4 186.3 L6.7 171.8 L4.4 156.6 L6.7 141.7 L14.6 128.3 L27.5 117.2 L43.4 108.5 L59.9 101.5 L75.1 94.8 L88.2 87.2 L99.5 77.8 L110.6 67.3 L123.0 56.9 L137.4 48.5 L153.9 43.6 L171.5 42.8 L189.1 45.2 L206.0 49.2 L222.0 52.8 L237.9 54.6 L254.6 54.2 L272.6 52.9 L291.8 52.2 L310.7 54.3 L327.7 60.3 L341.4 70.3 L351.3 83.2 L358.0 97.5 L363.4 111.5 L369.3 124.3 L377.0 135.9 L386.7 147.2 L396.7 158.9 L405.0 171.8 L409.1 185.7Z'
const RINGS = 4

export default function ContourRipple() {
  return (
    <svg className="ripple" width="412" height="400" viewBox="0 0 412 400" fill="none"
         style={{ position: 'absolute', left: 0, top: 67, overflow: 'visible', pointerEvents: 'none' }}>
      {Array.from({ length: RINGS }, (_, i) => (
        <g key={i} className="ripple-ring" style={{ animationDelay: `${-i * 1.5}s` }}>
          <path d={RING} stroke="white" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        </g>
      ))}
    </svg>
  )
}
