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
        <linearGradient id={`${uid}cab`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e4520d" />
          <stop offset="1" stopColor="#bd440b" />
        </linearGradient>
        <radialGradient id={`${uid}cabg`} cx=".3" cy=".1" r="1.05">
          <stop offset="0" stopColor="#ff9a55" stopOpacity=".55" />
          <stop offset=".5" stopColor="#ff9a55" stopOpacity="0" />
        </radialGradient>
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

        {/* cab wheel — drawn before the body so the shell covers its top and
            the tire peeks out below, like a real axle (no tire-over-cab paint) */}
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

        {/* cab — full-scale aero sleeper per the reference: the roof fairing
            rises ABOVE the letter cap tops (peak ≈ 1.1× cap height above the
            baseline), arched layered fairing with an edge highlight, steep
            windshield rake with a big tinted glass mass + reflection streak,
            side window on the DLO, tall aero nose with LED slash, layered
            grille (chrome surround), dark bumper lip, skirt, creases, gloss */}
        <path
          d="M205 37.5L205.9 14.5Q206.4 10.4 209.5 9.9C211.8 8.2 215.2 3.6 218.5 1.9 219.3 1.55 220.8 1.45 222.3 1.7 226 2.3 229.5 3.5 232.5 5.9C236 8.6 239.5 12 243 16.2C246 19.8 248.3 22.6 249.8 25.2 250.9 27.6 251.4 30 251.3 31.8 251.1 34.2 250 35.8 247.6 36.5 246.5 36.8 245.2 37 244.2 37.2L205 37.5Z"
          fill={`url(#${uid}cab)`}
          stroke="#9b3809"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        {/* metallic gloss — soft highlight across the upper shell */}
        <path
          d="M205 37.5L205.9 14.5Q206.4 10.4 209.5 9.9C211.8 8.2 215.2 3.6 218.5 1.9 219.3 1.55 220.8 1.45 222.3 1.7 226 2.3 229.5 3.5 232.5 5.9C236 8.6 239.5 12 243 16.2C246 19.8 248.3 22.6 249.8 25.2 250.9 27.6 251.4 30 251.3 31.8 251.1 34.2 250 35.8 247.6 36.5 246.5 36.8 245.2 37 244.2 37.2L205 37.5Z"
          fill={`url(#${uid}cabg)`}
        />
        {/* layered roof fairing — second layer line under the shell edge */}
        <path
          d="M210.4 12.2C213 8.6 216.2 5.2 219.6 3.9 220.9 3.65 222.1 3.7 223.3 4 226.5 4.9 229.7 6.3 232.5 8"
          stroke="rgba(0,0,0,.3)"
          strokeWidth=".9"
          strokeLinecap="round"
          fill="none"
        />
        {/* lower skirt / chassis shadow */}
        <path d="M205 34.6H236C240 34.6 241.8 35.7 242.8 37.4H205Z" fill="#201a14" opacity=".9" />
        {/* windshield — big tinted mass sweeping down the steep rake */}
        <path
          d="M233.6 8.2 241.4 15.9C243.6 18.4 245.5 21.2 246.9 23.9L244 24.8 234.8 13.2C233.9 11.5 233.6 9.8 233.6 8.2Z"
          fill="#16181d"
        />
        {/* glass reflection streak */}
        <path
          d="M236.4 12C238.6 14 240.6 16.4 242.2 18.8"
          stroke="rgba(215,232,255,.42)"
          strokeWidth=".8"
          strokeLinecap="round"
          fill="none"
        />
        {/* side window behind the A-pillar */}
        <path
          d="M219.8 7.6C222.8 7.3 225.6 8 228 9.5 229.3 10.4 230 11.7 230.4 13.4L230.9 18H220.2C219.5 14.5 219.4 11 219.8 7.6Z"
          fill="#16181d"
        />
        {/* A-pillar highlight */}
        <path d="M233.2 8.6 234.3 13.6" stroke="rgba(255,255,255,.28)" strokeWidth=".7" strokeLinecap="round" fill="none" />
        {/* beltline crease toward the nose */}
        <path
          d="M231.4 18.6C235.8 19 240.2 20.7 244.2 23.3"
          stroke="rgba(0,0,0,.26)"
          strokeWidth=".8"
          strokeLinecap="round"
          fill="none"
        />
        {/* lower swage line */}
        <path
          d="M230.8 29.5C235.4 30.2 240 31.4 244.2 33"
          stroke="rgba(0,0,0,.22)"
          strokeWidth=".8"
          strokeLinecap="round"
          fill="none"
        />
        {/* LED headlight — sharp slash at the nose corner */}
        <path className="lblg-beam" d="M246.6 24.3 248.2 25.1 249.4 26.6 249.1 27.4 247.7 26.8 246.3 25.5Z" fill="#ffedd6" />
        {/* layered grille with chrome surround */}
        <path
          d="M244.6 25.6C247.5 26.4 249.9 28.3 251 30.8L250.7 33.3C249.7 34.4 247.7 34.85 245.6 34.55C244.5 31.9 244.2 28.7 244.6 25.6Z"
          fill="#17130f"
          stroke="rgba(255,214,190,.3)"
          strokeWidth=".7"
        />
        <path
          d="M246.2 27.5C248 28.1 249.5 29.1 250.5 30.5M246 29.4C247.6 30 249 31 250.1 32.3M246 31.3C247.4 31.8 248.7 32.7 249.7 33.9M246.2 33.1C247 33.4 247.8 33.9 248.5 34.5"
          stroke="rgba(255,238,222,.36)"
          strokeWidth=".9"
          strokeLinecap="round"
          fill="none"
        />
        {/* dark bumper lip */}
        <path
          d="M244.4 35.4C246.8 35.9 249.2 35.4 250.6 34.2"
          stroke="#1b1611"
          strokeWidth="1.6"
          strokeLinecap="round"
          fill="none"
        />
        {/* door seam */}
        <path d="M231.6 19C231.5 24.5 231.4 30.5 231.2 35.5" stroke="rgba(0,0,0,.32)" strokeWidth=".9" fill="none" />
        {/* bright edge highlight along the fairing + roof */}
        <path
          d="M210.3 9.4C212.3 7.9 215.6 3.9 218.7 2.35 219.7 2.1 221 2.05 222.2 2.25 225.6 2.85 228.9 4.1 231.7 6.3"
          stroke="rgba(255,255,255,.5)"
          strokeWidth="1"
          strokeLinecap="round"
          fill="none"
        />
        {/* mirror at the windshield header */}
        <path d="M233 6.4 235.6 3.8" stroke="#9b3809" strokeWidth="1.2" strokeLinecap="round" fill="none" />
        <circle cx="236.3" cy="3.1" r="1.2" fill="#171310" />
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
