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
