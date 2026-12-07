"""Generate the two proposal charts per typesetting/charts.md rules.

Chart 1: grouped horizontal bar - workflow coverage today vs after roadmap.
Chart 2: Gantt-style implementation roadmap (3 phases, weeks 1-10).

Rules applied: top/right spines deleted, no legend borders, no internal titles
(captions live in the PDF body), palette-only colors, value labels instead of
gridlines where applicable, figure background = page background for blending.
"""
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import numpy as np

# ── Cascade palette (from design_engine.py palette-cascade, intent=warmth) ──
ACCENT = '#bc5a29'
ACCENT_2 = '#c47358'
ICON = '#824f35'
HEADER_FILL = '#553f34'
BORDER = '#c5aea2'
TEXT_PRIMARY = '#211f1e'
TEXT_MUTED = '#88827e'
PAGE_BG = '#f0efef'

plt.rcParams.update({
    'font.family': 'sans-serif',
    'font.sans-serif': ['DejaVu Sans'],
    'axes.unicode_minus': False,
    'text.color': TEXT_PRIMARY,
    'axes.labelcolor': TEXT_PRIMARY,
    'xtick.color': TEXT_MUTED,
    'ytick.color': TEXT_PRIMARY,
})

BG_KW = dict(facecolor=PAGE_BG, edgecolor='none')


def strip_spines(ax):
    ax.spines['top'].set_visible(False)
    ax.spines['right'].set_visible(False)
    ax.spines['left'].set_visible(False)
    ax.spines['bottom'].set_color(BORDER)
    ax.spines['bottom'].set_linewidth(0.8)


# ─────────────────────────── Chart 1: coverage bars ───────────────────────────
areas = [
    'Quote-to-book pipeline',
    'Carrier onboarding & compliance',
    'Tendering & carrier settlements',
    'Live GPS tracking & POD',
    'Customer visibility portal',
    'Own-fleet management',
    'Customer invoicing & AR',
]
today = [90, 90, 90, 85, 85, 45, 25]
roadmap = [90, 90, 90, 90, 90, 85, 85]

y = np.arange(len(areas))
h = 0.36  # bar height -> gap ratio ~1:1.5

fig, ax = plt.subplots(figsize=(7.4, 4.1), dpi=200)
fig.patch.set_facecolor(PAGE_BG)
ax.set_facecolor(PAGE_BG)

b1 = ax.barh(y - h / 2, today, h, color=ACCENT, edgecolor='none',
             label='Platform today', zorder=3)
b2 = ax.barh(y + h / 2, roadmap, h, color=ICON, edgecolor='none',
             label='With Phase 2-3 roadmap', zorder=3)

for bars in (b1, b2):
    for rect in bars:
        w = rect.get_width()
        ax.text(w + 1.5, rect.get_y() + rect.get_height() / 2,
                f'{int(w)}%', va='center', ha='left', fontsize=8.5,
                color=TEXT_PRIMARY)

ax.set_yticks(y)
ax.set_yticklabels(areas, fontsize=9.5)
ax.invert_yaxis()
ax.set_xlim(0, 104)
ax.set_ylim(len(areas) - 0.35, -1.35)
ax.set_xticks([0, 25, 50, 75, 100])
ax.set_xticklabels(['0%', '25%', '50%', '75%', '100%'], fontsize=9)
strip_spines(ax)
ax.tick_params(axis='y', length=0)
ax.tick_params(axis='x', length=3, color=BORDER)
ax.grid(False)

leg = ax.legend(loc='lower left', bbox_to_anchor=(0.0, 1.01), frameon=False,
                fontsize=9, handlelength=1.2, handleheight=1.0,
                borderaxespad=0.0, ncol=2)
fig.tight_layout(pad=1.4)
fig.savefig('chart_fit.png', facecolor=PAGE_BG, edgecolor='none',
            bbox_inches='tight', pad_inches=0.12)
plt.close(fig)

# ─────────────────────────── Chart 2: roadmap Gantt ───────────────────────────
tasks = [
    ('Workspace setup & branding',      1, 2, 0),
    ('Quote pipeline live with ops',    1, 3, 0),
    ('Ops team onboarding',             2, 3, 0),
    ('Carrier partner onboarding',      3, 5, 1),
    ('Customer portal for key shippers', 4, 6, 1),
    ('GPS devices wired to tracking',   5, 7, 1),
    ('Fleet & driver module',           7, 9, 2),
    ('Customer invoicing & AR',         8, 10, 2),
]
phase_colors = [ACCENT, ACCENT_2, ICON]
phase_names = ['Phase 1 - Pilot', 'Phase 2 - Rollout', 'Phase 3 - Extensions']

fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=200)
fig.patch.set_facecolor(PAGE_BG)
ax.set_facecolor(PAGE_BG)

for i, (name, start, end, ph) in enumerate(tasks):
    ax.barh(i, end - start, left=start, height=0.52,
            color=phase_colors[ph], edgecolor='none', zorder=3)

ax.set_yticks(np.arange(len(tasks)))
ax.set_yticklabels([t[0] for t in tasks], fontsize=9.5)
ax.invert_yaxis()
ax.set_xlim(0.4, 10.6)
ax.set_ylim(len(tasks) - 0.35, -1.35)
ax.set_xticks(range(1, 11))
ax.set_xticklabels([f'W{i}' for i in range(1, 11)], fontsize=9)
strip_spines(ax)
ax.spines['bottom'].set_visible(False)
ax.tick_params(axis='y', length=0)
ax.tick_params(axis='x', length=0)
ax.grid(axis='x', linestyle='--', linewidth=0.5, alpha=0.2,
        color=HEADER_FILL, zorder=0)

handles = [plt.Rectangle((0, 0), 1, 1, color=phase_colors[i], ec='none')
           for i in range(3)]
ax.legend(handles, phase_names, loc='lower left', bbox_to_anchor=(0.0, 1.01),
          frameon=False, fontsize=9, handlelength=1.2, borderaxespad=0.0,
          ncol=3, columnspacing=1.6)
fig.tight_layout(pad=1.4)
fig.savefig('chart_roadmap.png', facecolor=PAGE_BG, edgecolor='none',
            bbox_inches='tight', pad_inches=0.12)
plt.close(fig)

print('charts done: chart_fit.png, chart_roadmap.png')
