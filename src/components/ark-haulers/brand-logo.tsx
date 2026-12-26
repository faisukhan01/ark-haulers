'use client'

/*
 * Ark Haulers brand mark — a semi rig whose body IS its own name.
 *
 * One row, big and bold: ARK (orange gradient) HAULERS (white/ink) in heavy
 * italic-leaning display type. No box, no floor, no roof line — the wheels are
 * bolted straight to the letterforms (under the A, the K, the H and the S),
 * so the whole rig reads as a trailer made of type hauling itself down the road.
 *
 * The viewBox is cropped tight to the artwork (252×47) so the type is the
 * hero: the cap height fills over half the mark, which reads far bigger at
 * nav sizes than the old 66-tall box with its dead space.
 *
 * Pure SVG + CSS keyframes (zero JS per frame, GPU-composited):
 *  - rotating wheel rims + road dashes running under the rig (it drives)
 *  - a sheen sweep through the letterforms (the "video" moment)
 *  - speed streaks trailing the rig
 *  - subtle suspension bob, ground shadow and headlight pulse
 *
 * tone="ink"    → for light backgrounds
 * tone="bright" → for dark backgrounds (navbar, footer, portal chrome)
 * animated={false} → static mark
 * word → legacy wordmark option (brand now ships mark-only)
 */

import { memo, useId } from 'react'

export interface ArkHaulersLogoProps {
  /** fixed pixel height of the vehicle mark (default 40) */
  height?: number
  /** stretch the mark to 100% of the parent width (height follows) */
  fill?: boolean
  /** ink = on light backgrounds, bright = on dark backgrounds */
  tone?: 'ink' | 'bright'
  /** ambient driving loop; set false for static app chrome */
  animated?: boolean
  /** render the ARK HAULERS wordmark next to the mark */
  word?: boolean
  wordFont?: 'anton' | 'sans'
  className?: string
}

const MARK_RATIO = 252 / 47

/*
 * The head/cabin raster, extracted 1:1 from the reference ARK HAULERS logo
 * artwork (same cab: shape, roof fairing, windshield, grille, LED light,
 * bumper, paint). 307x263 px with feathered alpha; placed at a uniform
 * 0.15 SVG-unit-per-source-pixel scale so nothing is stretched: the nose
 * lands on the viewBox edge (x≈251.4), the roof peak sits just above the
 * letter cap tops (y≈1.75) and the source wheel centre maps exactly onto
 * the logo wheel (cy 34), so the animated tire fills the cab's own wheel
 * arch and stays fully visible on top of the bodywork.
 */
const CABIN_SRC = 'data:image/png;base64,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'
const CABIN_X = 205.45
const CABIN_Y = 1.6
const CABIN_W = 46.05
const CABIN_H = 39.45

const LOGO_CSS = `
.lblg{display:inline-flex;align-items:center;line-height:1}
.lblg svg{display:block}
.lblg-word{white-space:nowrap;text-transform:uppercase;transform:translateY(.03em)}
.lblg[data-tone="bright"] .lblg-word{color:#ffffff}
.lblg[data-tone="ink"] .lblg-word{color:currentColor}
.lblg[data-font="anton"] .lblg-word{font-family:var(--font-display),Impact,'Arial Narrow',sans-serif;font-weight:600;letter-spacing:.06em}
.lblg[data-font="sans"] .lblg-word{font-family:var(--font-body),system-ui,sans-serif;font-weight:800;letter-spacing:.035em}
.lblg-word .lblg-w2{color:var(--lblg-accent,#f26522)}
.lblg-marktxt{font-family:var(--font-display),'Arial Narrow',Impact,sans-serif;font-weight:800}
.lblg-rim{transform-box:fill-box;transform-origin:center;animation:lblg-spin .8s linear infinite}
.lblg-road{animation:lblg-road .58s linear infinite}
.lblg-streak{animation:lblg-streak 1.15s cubic-bezier(.3,.6,.4,1) infinite}
.lblg-streak.s2{animation-delay:.26s}
.lblg-streak.s3{animation-delay:.52s}
.lblg-sweep{animation:lblg-sweep 4.4s cubic-bezier(.45,0,.25,1) infinite}
.lblg-truck{animation:lblg-bob 1.7s ease-in-out infinite}
.lblg-shadow{transform-box:fill-box;transform-origin:center;animation:lblg-shadow 1.7s ease-in-out infinite}
.lblg-beam{animation:lblg-beam 1.7s ease-in-out infinite}
@keyframes lblg-spin{to{transform:rotate(360deg)}}
@keyframes lblg-road{to{stroke-dashoffset:52}}
@keyframes lblg-streak{0%{opacity:0;transform:translateX(9px)}28%{opacity:.85}100%{opacity:0;transform:translateX(-16px)}}
@keyframes lblg-sweep{0%{transform:translateX(-70px) skewX(-12deg)}52%,100%{transform:translateX(214px) skewX(-12deg)}}
@keyframes lblg-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-.9px)}}
@keyframes lblg-shadow{0%,100%{transform:scaleX(1);opacity:.5}50%{transform:scaleX(.965);opacity:.34}}
@keyframes lblg-beam{0%,100%{opacity:.3}50%{opacity:.95}}
.lblg[data-static="true"] *{animation:none!important}
@media (prefers-reduced-motion:reduce){.lblg *{animation:none!important}}
/* small screens: shrink the mark via the --lblg-h var (inline styles keep the
   desktop height; the var override scales both dimensions proportionally) */
@media (max-width:640px){.lblg{--lblg-h:29px}}
`

function Mark({ uid, tone, fillMode }: { uid: string; tone: 'ink' | 'bright'; fillMode?: boolean }) {
  const roadLine = tone === 'ink' ? 'rgba(17,17,17,.22)' : 'rgba(255,255,255,.22)'
  const dash = tone === 'ink' ? '#f26522' : '#f4824c'
  const streak = tone === 'ink' ? '#111111' : '#ffffff'
  const haulers = tone === 'ink' ? '#1c1917' : '#f7f2ec'
  // one-row name riding on its own wheels — slight skew gives the italic,
  // forward-leaning energy of a rig at speed
  return (
    <svg
      viewBox="0 0 252 47"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
      style={fillMode ? { width: '100%', height: 'auto', display: 'block' } : { width: '100%', height: '100%', display: 'block' }}
    >
      <defs>
        <linearGradient id={`${uid}tr`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4824c" />
          <stop offset=".55" stopColor="#f26522" />
          <stop offset="1" stopColor="#e4520d" />
        </linearGradient>
        <linearGradient id={`${uid}sheen`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset=".5" stopColor="#ffffff" stopOpacity=".5" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${uid}glow`}>
          <stop offset="0" stopColor="#f26522" stopOpacity=".3" />
          <stop offset="1" stopColor="#f26522" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${uid}txt`}>
          <g transform="skewX(-6)">
            <text className="lblg-marktxt" x="26" y="29" fontSize="35" letterSpacing=".6">
              ARK HAULERS
            </text>
          </g>
        </clipPath>
      </defs>

      {/* speed streaks */}
      <line className="lblg-streak" x1="3" y1="12" x2="24" y2="12" stroke={dash} strokeWidth="3.2" strokeLinecap="round" opacity="0" />
      <line className="lblg-streak s2" x1="1" y1="19" x2="15" y2="19" stroke={streak} strokeWidth="2.8" strokeLinecap="round" opacity="0" />
      <line className="lblg-streak s3" x1="3" y1="26" x2="24" y2="26" stroke={dash} strokeWidth="3.2" strokeLinecap="round" opacity="0" />

      {/* glow + shadow under the rig */}
      <ellipse cx="126" cy="40" rx="90" ry="5.5" fill={`url(#${uid}glow)`} />
      <ellipse className="lblg-shadow" cx="126" cy="41.5" rx="80" ry="2.4" fill="#1c1917" opacity=".4" />

      <g className="lblg-truck">
        {/* the name IS the trailer: one row, ARK orange + HAULERS white/ink,
            wheels bolted straight to the letters, sheen through the glyphs */}
        <g transform="skewX(-6)">
          <text className="lblg-marktxt" x="26" y="29" fill={`url(#${uid}tr)`} fontSize="35" letterSpacing=".6">
            ARK
            <tspan fill={haulers}>{' HAULERS'}</tspan>
          </text>
        </g>
        {/* sheen sweep through the letterforms */}
        <g clipPath={`url(#${uid}txt)`}>
          <rect className="lblg-sweep" x="28" y="2" width="28" height="36" fill={`url(#${uid}sheen)`} />
        </g>

        {/* cab — the actual head/cabin extracted 1:1 from the reference
            logo artwork (same roof fairing, windshield, grille, LED light,
            bumper and paint; uniform scale, nothing redrawn). The wheel is
            painted after the raster so every tire stays fully visible. */}
        <image
          href={CABIN_SRC}
          x={CABIN_X}
          y={CABIN_Y}
          width={CABIN_W}
          height={CABIN_H}
        />

        {/* wheel arch/fender — the black mudguard arc from the reference
            artwork: hugs the tire's top half (source outer edge ≈ 46px on a
            39px tire ⇒ 1.2× the radius here), drawn under the tire so the
            tire stays fully visible; the right end blends into the cab's
            dark fascia exactly like the reference */}
        <path
          d="M218.3 34.3A10.7 10.7 0 0 1 239.7 34.3L237.8 34.3A8.8 8.8 0 0 0 220.2 34.3Z"
          fill="#0b0502"
        />

        {/* cab wheel — same anchored geometry as before, now painted over
            the cabin's wheel-arch so the tire is fully visible */}
        <g>
          <circle cx="229" cy="34" r="9" fill="#1c1917" />
          <circle cx="229" cy="34" r="8.1" fill="none" stroke="#0c0a09" strokeWidth="1.2" />
          <g className="lblg-rim">
            <circle cx="229" cy="34" r="5.2" fill="#f26522" />
            <path
              d="M225.6 34H232.4M229 30.6v6.8M226.6 31.6l4.8 4.8M226.6 36.4l4.8-4.8"
              stroke="#832f08"
              strokeWidth="1.4"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="229" cy="34" r="1.5" fill="#832f08" />
          </g>
        </g>
      </g>

      {/* wheels — bolted straight to the letterforms (under the A, the K, the
          H and the S of ARK HAULERS); the cab wheel lives with the cab above.
          cx values measured from the live glyphs (getStartPositionOfChar),
          skew-compensated at the baseline contact height */}
      {[32, 66, 92, 192].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="34" r="9" fill="#1c1917" />
          <circle cx={cx} cy="34" r="8.1" fill="none" stroke="#0c0a09" strokeWidth="1.2" />
          <g className="lblg-rim">
            <circle cx={cx} cy="34" r="5.2" fill="#f26522" />
            <path
              d={`M${cx - 3.4} 34H${cx + 3.4}M${cx} 30.6v6.8M${cx - 2.4} 31.6l4.8 4.8M${cx - 2.4} 36.4l4.8-4.8`}
              stroke="#832f08"
              strokeWidth="1.4"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx={cx} cy="34" r="1.5" fill="#832f08" />
          </g>
        </g>
      ))}

      {/* road */}
      <line x1="0" y1="43" x2="252" y2="43" stroke={roadLine} strokeWidth="1.3" />
      <line
        className="lblg-road"
        x1="0"
        y1="43"
        x2="252"
        y2="43"
        stroke={dash}
        strokeWidth="2.6"
        strokeDasharray="9 14"
        strokeLinecap="round"
        opacity=".85"
      />
    </svg>
  )
}

export const ArkHaulersLogo = memo(function ArkHaulersLogo({
  height = 40,
  fill = false,
  tone = 'ink',
  animated = true,
  word = false,
  wordFont = 'anton',
  className,
}: ArkHaulersLogoProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const wordSize = height * 0.56

  if (fill) {
    return (
      <span
        className={className ? `lblg ${className}` : 'lblg'}
        data-static={animated ? undefined : 'true'}
        data-font={wordFont}
        data-tone={tone}
        role="img"
        aria-label="Ark Haulers"
        style={{ display: 'block', width: '100%' }}
      >
        <style dangerouslySetInnerHTML={{ __html: LOGO_CSS }} />
        <Mark uid={uid} tone={tone} fillMode />
      </span>
    )
  }

  return (
    <span
      className={className ? `lblg ${className}` : 'lblg'}
      data-static={animated ? undefined : 'true'}
      data-font={wordFont}
      data-tone={tone}
      role="img"
      aria-label="Ark Haulers"
      style={{ gap: height * 0.16, ['--lblg-accent' as string]: '#f26522' }}
    >
      <style dangerouslySetInnerHTML={{ __html: LOGO_CSS }} />
      <span
        style={{ display: 'block', height: `var(--lblg-h, ${height}px)`, width: `calc(var(--lblg-h, ${height}px) * ${252 / 47})` }}
        aria-hidden="true"
      >
        <Mark uid={uid} tone={tone} />
      </span>
      {word && (
        <span className="lblg-word" style={{ fontSize: wordSize }} aria-hidden="true">
          ARK<span className="lblg-w2"> HAULERS</span>
        </span>
      )}
    </span>
  )
})
