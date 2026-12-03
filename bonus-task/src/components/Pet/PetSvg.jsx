import { paletteFor } from '../../lib/constants'

/**
 * The pet, drawn entirely in SVG. Pure & presentational:
 *   stage      'egg' | 'baby' | 'teen' | 'adult'
 *   form       'owl' | 'sprinter' | 'steady' (adult only)
 *   expression 'happy' | 'neutral' | 'sad' | 'crying' | 'excited' | 'sleeping' |
 *              'tired' | 'dizzy' | 'purring' | 'eating' | 'yawning' | 'celebrating'
 *   back       draw the pet from behind (used when it is offended)
 *
 * All paint is set via attributes (not CSS), so the SVG can be serialized
 * into a PNG card. Looping animations (bounce, blink, tears, Zzz) are CSS
 * keyframes, which keep running even inside the Picture-in-Picture window.
 */

export const GEOM = {
  egg: { faceY: 124, eyeDx: 17, eyeR: 6, mouthDy: 19 },
  baby: { faceY: 126, eyeDx: 20, eyeR: 7, mouthDy: 19 },
  teen: { faceY: 116, eyeDx: 22, eyeR: 7.5, mouthDy: 21 },
  adult: { faceY: 110, eyeDx: 24, eyeR: 8, mouthDy: 23 },
}

const EXPRESSIONS = {
  happy: { eyes: 'open', mouth: 'smile', blush: 0.55 },
  neutral: { eyes: 'open', mouth: 'flat', blush: 0.25 },
  sad: { eyes: 'sad', mouth: 'frown', brows: 'sad', blush: 0.15 },
  crying: { eyes: 'squeeze', mouth: 'wail', brows: 'sad', blush: 0.45, tears: true },
  excited: { eyes: 'star', mouth: 'grin', brows: 'up', blush: 0.9 },
  sleeping: { eyes: 'closed', mouth: 'small', blush: 0.35, zzz: true },
  tired: { eyes: 'half', mouth: 'flat', blush: 0.2 },
  dizzy: { eyes: 'dizzy', mouth: 'wobble', blush: 0.3 },
  purring: { eyes: 'happy', mouth: 'cat', blush: 1 },
  eating: { eyes: 'happy', mouth: 'chomp', blush: 0.6 },
  yawning: { eyes: 'closed', mouth: 'yawn', blush: 0.3 },
  celebrating: { eyes: 'happy', mouth: 'grin', brows: 'up', blush: 0.9 },
}

function starPath(r) {
  let d = ''
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2
    const rr = i % 2 ? r * 0.45 : r
    d += `${i ? 'L' : 'M'}${(Math.cos(a) * rr).toFixed(2)} ${(Math.sin(a) * rr).toFixed(2)}`
  }
  return d + 'Z'
}

function Eye({ type, r, ink, pal, flip }) {
  const s = { stroke: ink, strokeWidth: 3.2, strokeLinecap: 'round', fill: 'none' }
  switch (type) {
    case 'happy':
      return <path d={`M${-r} 2 Q0 ${-r * 1.3} ${r} 2`} {...s} />
    case 'closed':
      return <path d={`M${-r} -1 Q0 ${r * 0.9} ${r} -1`} {...s} />
    case 'squeeze':
      return <path d={flip ? `M${r} ${-r * 0.7} L${-r * 0.6} 0 L${r} ${r * 0.7}` : `M${-r} ${-r * 0.7} L${r * 0.6} 0 L${-r} ${r * 0.7}`} {...s} />
    case 'star':
      return <path d={starPath(r * 1.35)} fill={pal.accent === '#ffd35c' ? '#ffb703' : '#ffc94d'} stroke={ink} strokeWidth="2" strokeLinejoin="round" className="pet-star" />
    case 'dizzy':
      return (
        <g className="pet-spiral">
          <path d="M0 0 m-1 0 a1 1 0 1 1 2 0 a2.6 2.6 0 1 1 -5.2 0 a4.2 4.2 0 1 1 8.4 0 a5.8 5.8 0 1 1 -11.6 0" {...s} strokeWidth="2.4" />
        </g>
      )
    case 'half':
      return (
        <g>
          <path d={`M${-r} 0 A${r} ${r} 0 0 0 ${r} 0 Z`} fill={ink} />
          <path d={`M${-r - 1} 0 L${r + 1} 0`} {...s} />
        </g>
      )
    case 'sad':
      return (
        <g className="pet-blink">
          <ellipse rx={r * 0.85} ry={r} cy="2" fill={ink} />
          <circle cx={-r * 0.25} cy={-r * 0.2} r={r * 0.42} fill="#fff" />
          <circle cx={r * 0.3} cy={r * 0.5} r={r * 0.18} fill="#fff" />
        </g>
      )
    default:
      return (
        <g className="pet-blink">
          <ellipse rx={r} ry={r * 1.15} fill={ink} />
          <circle cx={-r * 0.3} cy={-r * 0.38} r={r * 0.36} fill="#fff" />
          <circle cx={r * 0.35} cy={r * 0.4} r={r * 0.15} fill="#fff" />
        </g>
      )
  }
}

function Mouth({ type, ink }) {
  const s = { stroke: ink, strokeWidth: 3.2, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' }
  switch (type) {
    case 'smile':
      return <path d="M-10 0 Q0 10 10 0" {...s} />
    case 'grin':
      return (
        <g>
          <path d="M-13 -2 Q0 20 13 -2 Z" fill="#8c3d55" stroke={ink} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M-6 7 Q0 3 6 7 Q0 12 -6 7 Z" fill="#ff8fa3" />
        </g>
      )
    case 'flat':
      return <path d="M-8 3 L8 3" {...s} />
    case 'frown':
      return <path d="M-10 7 Q0 -3 10 7" {...s} />
    case 'wail':
      return <path d="M-11 8 Q0 -8 11 8 Q0 15 -11 8 Z" fill="#8c3d55" stroke={ink} strokeWidth="2.6" strokeLinejoin="round" />
    case 'small':
      return <ellipse cy="3" rx="3.5" ry="4" fill="#8c3d55" stroke={ink} strokeWidth="2" />
    case 'yawn':
      return <ellipse cy="5" rx="9" ry="12" fill="#8c3d55" stroke={ink} strokeWidth="2.6" className="pet-yawn" />
    case 'chomp':
      return <ellipse cy="3" rx="7" ry="6" fill="#8c3d55" stroke={ink} strokeWidth="2.6" className="pet-chomp" />
    case 'cat':
      return <path d="M-10 0 Q-5 7 0 0 Q5 7 10 0" {...s} />
    case 'wobble':
      return <path d="M-11 3 Q-5.5 -3 0 3 Q5.5 9 11 3" {...s} />
    default:
      return null
  }
}

function Face({ stage, expression, pal }) {
  const g = GEOM[stage]
  const ex = EXPRESSIONS[expression] ?? EXPRESSIONS.happy
  const ink = pal.ink
  const { faceY, eyeDx, eyeR, mouthDy } = g
  return (
    <g className="pet-face">
      {/* blush */}
      <g opacity={ex.blush} className="pet-blush">
        <ellipse cx={100 - eyeDx - 13} cy={faceY + 11} rx="8.5" ry="5" fill={pal.cheek} />
        <ellipse cx={100 + eyeDx + 13} cy={faceY + 11} rx="8.5" ry="5" fill={pal.cheek} />
      </g>
      {/* eyes */}
      <g transform={`translate(${100 - eyeDx} ${faceY})`}>
        <Eye type={ex.eyes} r={eyeR} ink={ink} pal={pal} />
      </g>
      <g transform={`translate(${100 + eyeDx} ${faceY})`}>
        <Eye type={ex.eyes} r={eyeR} ink={ink} pal={pal} flip />
      </g>
      {/* brows */}
      {ex.brows === 'sad' && (
        <g stroke={ink} strokeWidth="2.8" strokeLinecap="round">
          <path d={`M${100 - eyeDx - 9} ${faceY - 11} L${100 - eyeDx + 6} ${faceY - 17}`} />
          <path d={`M${100 + eyeDx + 9} ${faceY - 11} L${100 + eyeDx - 6} ${faceY - 17}`} />
        </g>
      )}
      {ex.brows === 'up' && (
        <g stroke={ink} strokeWidth="2.8" strokeLinecap="round" fill="none">
          <path d={`M${100 - eyeDx - 8} ${faceY - 16} Q${100 - eyeDx} ${faceY - 22} ${100 - eyeDx + 8} ${faceY - 16}`} />
          <path d={`M${100 + eyeDx - 8} ${faceY - 16} Q${100 + eyeDx} ${faceY - 22} ${100 + eyeDx + 8} ${faceY - 16}`} />
        </g>
      )}
      {/* mouth */}
      <g transform={`translate(100 ${faceY + mouthDy})`}>
        <Mouth type={ex.mouth} ink={ink} />
      </g>
      {/* tears */}
      {ex.tears && (
        <g fill="#7cc8ff" stroke="#4aa3e0" strokeWidth="1">
          <path className="pet-tear" d={`M${100 - eyeDx - 4} ${faceY + 8} q5 9 0 12 q-5 -3 0 -12z`} />
          <path className="pet-tear pet-tear--late" d={`M${100 + eyeDx + 4} ${faceY + 8} q5 9 0 12 q-5 -3 0 -12z`} />
        </g>
      )}
      {/* Zzz */}
      {ex.zzz && (
        <g fill={ink} fontFamily="Fredoka, Nunito, sans-serif" fontWeight="700">
          <text className="pet-z" x="140" y="70" fontSize="16">Z</text>
          <text className="pet-z pet-z--2" x="150" y="56" fontSize="20">Z</text>
          <text className="pet-z pet-z--3" x="162" y="40" fontSize="24">Z</text>
        </g>
      )}
    </g>
  )
}

// ---------- bodies ----------
const EGG_PATH = 'M100 48 C140 48 156 108 153 136 C150 167 128 184 100 184 C72 184 50 167 47 136 C44 108 60 48 100 48 Z'
const TEEN_PATH = 'M100 64 C144 64 160 102 160 136 C160 170 136 184 100 184 C64 184 40 170 40 136 C40 102 56 64 100 64 Z'
const ADULT_PATH = 'M100 52 C152 52 168 96 168 134 C168 172 140 188 100 188 C60 188 32 172 32 134 C32 96 48 52 100 52 Z'

function Body({ stage, form, pal, back, cracks }) {
  const ink = pal.ink
  const outline = { stroke: ink, strokeWidth: 3.5, strokeLinejoin: 'round' }

  if (stage === 'egg') {
    const crackLines = [
      'M60 104 L72 96 L82 106 L94 94',
      'M94 94 L106 104 L118 95 L130 105',
      'M130 105 L140 98',
    ]
    return (
      <g>
        <path d={EGG_PATH} fill={pal.body} {...outline} />
        <ellipse cx="74" cy="78" rx="9" ry="6" fill={pal.accent} opacity="0.55" transform="rotate(-25 74 78)" />
        <circle cx="132" cy="148" r="8" fill={pal.accent} opacity="0.55" />
        <circle cx="66" cy="152" r="5" fill={pal.accent2} opacity="0.55" />
        <circle cx="128" cy="72" r="4.5" fill={pal.accent2} opacity="0.55" />
        <path d="M70 66 Q78 56 88 54" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.8" />
        {!back &&
          crackLines.slice(0, cracks).map((d) => (
            <path key={d} d={d} stroke={ink} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          ))}
      </g>
    )
  }

  if (stage === 'baby') {
    return (
      <g>
        <circle cx="64" cy="90" r="14" fill={pal.body} {...outline} />
        <circle cx="136" cy="90" r="14" fill={pal.body} {...outline} />
        <circle cx="64" cy="90" r="6" fill={pal.accent} />
        <circle cx="136" cy="90" r="6" fill={pal.accent} />
        <ellipse cx="80" cy="176" rx="13" ry="8" fill={pal.body} {...outline} />
        <ellipse cx="120" cy="176" rx="13" ry="8" fill={pal.body} {...outline} />
        <ellipse cx="100" cy="130" rx="58" ry="50" fill={pal.body} {...outline} />
        {!back && <ellipse cx="100" cy="152" rx="32" ry="22" fill={pal.belly} />}
        <path d="M95 82 Q97 66 108 70" stroke={ink} strokeWidth="3.2" strokeLinecap="round" fill="none" />
        {back && <circle cx="100" cy="164" r="10" fill={pal.accent2} {...outline} />}
      </g>
    )
  }

  if (stage === 'teen') {
    return (
      <g>
        <path className={back ? 'pet-tail pet-tail--fast' : 'pet-tail'} d="M146 160 C186 162 188 116 168 104" stroke={ink} strokeWidth="17" strokeLinecap="round" fill="none" />
        <path className={back ? 'pet-tail pet-tail--fast' : 'pet-tail'} d="M146 160 C186 162 188 116 168 104" stroke={pal.body} strokeWidth="10" strokeLinecap="round" fill="none" />
        <path d="M58 98 L64 46 L96 76 Z" fill={pal.body} {...outline} />
        <path d="M142 98 L136 46 L104 76 Z" fill={pal.body} {...outline} />
        {!back && <path d="M66 86 L68 60 L84 76 Z" fill={pal.accent2} />}
        {!back && <path d="M134 86 L132 60 L116 76 Z" fill={pal.accent2} />}
        <ellipse cx="78" cy="181" rx="15" ry="8" fill={pal.body} {...outline} />
        <ellipse cx="122" cy="181" rx="15" ry="8" fill={pal.body} {...outline} />
        <path d={TEEN_PATH} fill={pal.body} {...outline} />
        {!back && <ellipse cx="100" cy="154" rx="34" ry="24" fill={pal.belly} />}
        {!back && (
          <g stroke={ink} strokeWidth="3.2" strokeLinecap="round" fill="none">
            <path d="M46 142 Q36 150 44 160" />
            <path d="M154 142 Q164 150 156 160" />
          </g>
        )}
        {back && (
          <g stroke={pal.accent} strokeWidth="5" strokeLinecap="round" opacity="0.7">
            <path d="M80 92 Q100 100 120 92" fill="none" />
            <path d="M76 112 Q100 120 124 112" fill="none" />
          </g>
        )}
      </g>
    )
  }

  // ----- adult forms -----
  return (
    <g>
      {form === 'owl' && (
        <g>
          <path d="M52 92 L40 40 L84 70 Z" fill={pal.accent2} {...outline} />
          <path d="M148 92 L160 40 L116 70 Z" fill={pal.accent2} {...outline} />
          <ellipse cx="38" cy="140" rx="16" ry="34" fill={pal.accent2} {...outline} transform="rotate(14 38 140)" className="pet-wing" />
          <ellipse cx="162" cy="140" rx="16" ry="34" fill={pal.accent2} {...outline} transform="rotate(-14 162 140)" className="pet-wing pet-wing--r" />
        </g>
      )}
      {form === 'sprinter' && (
        <g>
          <path d="M92 58 L104 26 L102 46 L118 38 L104 66 Z" fill={pal.accent} {...outline} strokeWidth="3" />
          {!back && (
            <g stroke={pal.accent2} strokeWidth="4" strokeLinecap="round" opacity="0.6" className="pet-speed">
              <path d="M8 110 L26 110" />
              <path d="M2 132 L24 132" />
              <path d="M10 154 L26 154" />
            </g>
          )}
        </g>
      )}
      {form === 'steady' && (
        <g>
          <circle cx="58" cy="78" r="16" fill={pal.body} {...outline} />
          <circle cx="142" cy="78" r="16" fill={pal.body} {...outline} />
          <path d="M100 54 Q98 40 102 30" stroke={pal.accent} strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M102 34 Q120 18 132 30 Q118 42 102 34 Z" fill={pal.accent} stroke={ink} strokeWidth="2.6" className="pet-leaf" />
          <path d="M101 40 Q84 28 74 38 Q86 48 101 40 Z" fill="#7fd1a0" stroke={ink} strokeWidth="2.6" className="pet-leaf pet-leaf--l" />
        </g>
      )}

      <ellipse cx="76" cy="185" rx="17" ry="8" fill={form === 'sprinter' ? pal.accent2 : pal.body} {...outline} />
      <ellipse cx="124" cy="185" rx="17" ry="8" fill={form === 'sprinter' ? pal.accent2 : pal.body} {...outline} />
      <path d={ADULT_PATH} fill={pal.body} {...outline} />
      {!back && <ellipse cx="100" cy="156" rx="40" ry="26" fill={pal.belly} />}
      {back && <circle cx="100" cy="172" r="12" fill={pal.belly} {...outline} />}

      {form === 'owl' && !back && (
        <g>
          <circle cx={100 - GEOM.adult.eyeDx} cy={GEOM.adult.faceY} r="17" fill={pal.accent} opacity="0.9" />
          <circle cx={100 + GEOM.adult.eyeDx} cy={GEOM.adult.faceY} r="17" fill={pal.accent} opacity="0.9" />
          <g stroke={pal.accent2} strokeWidth="2.6" strokeLinecap="round" fill="none" opacity="0.7">
            <path d="M84 150 L90 156 L96 150" />
            <path d="M104 150 L110 156 L116 150" />
            <path d="M94 164 L100 170 L106 164" />
          </g>
          <path d="M150 64 a10 10 0 1 0 8 14 a8 8 0 1 1 -8 -14z" fill={pal.accent} stroke={ink} strokeWidth="2" />
        </g>
      )}
      {form === 'sprinter' && (
        <g>
          <path d="M36 92 Q100 70 164 92 L163 104 Q100 82 37 104 Z" fill={pal.accent2} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <path className="pet-band" d="M160 96 Q178 90 186 102 M160 100 Q176 106 182 118" stroke={pal.accent2} strokeWidth="6" strokeLinecap="round" fill="none" />
        </g>
      )}
      {form === 'steady' && (
        <g>
          <path d="M44 150 Q100 172 156 150 L154 164 Q100 186 46 164 Z" fill={pal.accent2} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <path d="M128 164 L136 186 L124 186 L118 166 Z" fill={pal.accent2} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          {!back && (
            <g stroke={ink} strokeWidth="3.2" strokeLinecap="round" fill="none">
              <path d="M38 130 Q28 140 38 150" />
              <path d="M162 130 Q172 140 162 150" />
            </g>
          )}
        </g>
      )}
    </g>
  )
}

export default function PetSvg({
  stage = 'baby',
  form = null,
  expression = 'happy',
  back = false,
  cracks = 3,
  size = '100%',
  svgRef,
  className = '',
}) {
  const pal = paletteFor(stage, form)
  const safeStage = GEOM[stage] ? stage : 'baby'
  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={`pet pet--${expression} pet--${safeStage} ${back ? 'pet--back' : ''} ${className}`}
      role="img"
      aria-label={`Your pet looks ${expression}`}
    >
      <ellipse className="pet-shadow" cx="100" cy="192" rx="52" ry="6" fill={pal.ink} opacity="0.12" />
      <g className="pet-body">
        <Body stage={safeStage} form={form} pal={pal} back={back} cracks={cracks} />
        {!back && <Face stage={safeStage} expression={expression} pal={pal} />}
      </g>
    </svg>
  )
}
