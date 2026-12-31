# 15 — Player Rating System (approved specification)

**Status:** Approved by the owner on 2026-12-30, with conditions recorded in `DECISIONS.md`. Implemented on branch `feature/rating-player-card` and merged to `main` via PR #9 (`3a6c84f`).
**Scope:** The mathematics for the four card attributes (BAT, POW, TEMPO, BOWL) and the overall rating (OVR). This document does not cover visual design or implementation. Visual concepts are a separate step that needs owner approval.

## 1. Principles

- Spreadsheet statistics are authoritative. The sheet's Average, Strike rate, Economy and Runs are used as recorded. They are never recalculated or replaced, except in the one case set out in §4.1 (D = 0 uses Runs).
- No reward for matches played.
- Every card shows all four attributes and an OVR. Missing data is set to 40 (baseline). A genuine zero is evidence, not missing data.
- Card type is chosen manually (All-Rounder by default, Batter or Bowler). It changes only the OVR weights. All four attributes stay visible.
- Bowling is 10-over cricket. No T20 assumption is used.
- Benchmarks come only from the club's own data. No external population is used.
- No qualification threshold. Small samples are handled by shrinkage toward the club median.
- A bowling cap is not assumed. Calculations use the observed balls and sample sizes only. The competition-rule question is separate.

## 2. Frozen club scale (v1)

Medians of the 17 real records map to 40. σ = IQR ÷ 1.349. These constants are frozen for this model version.

| Input | Median → 40 | σ | Shrinkage k | Better when |
|---|---|---|---|---|
| BAT input (average, see §4.1) | 7.00 | 8.06 | 10 dismissals | higher |
| TEMPO input (strike rate) | 78.57 | 32.43 | 60 balls | higher |
| POW input (sixes per 100 balls) | 3.57 | 2.20 | 120 balls | higher |
| WRATE input (wickets per 100 balls) | 10.00 | 2.77 | 120 balls | higher |
| ECON input (runs per over) | 6.53 | 2.19 | 20 overs | lower |

## 3. Curve and shrinkage

- **Curve (z-logistic):** `rating = 1 + 98 ÷ (1 + exp(−(−0.4142 + 1.3530 × z)))`
- **z:** `(x − median) ÷ σ`. For ECON, `z = (median − x) ÷ σ`.
- **Anchors:** exactly 40 at the median; 90 at +2σ. Output is always between 1 and 99.
- **Shrinkage:** `x_shrunk = (n × x + k × median) ÷ (n + k)`, where n is the sample size for that input. Shrinkage is applied before the curve.

## 4. Attributes

### 4.1 BAT
Let D = Innings − NO (dismissals).

| Condition | Input value | Result |
|---|---|---|
| D ≥ 1, Average present | `(D × Average + 70) ÷ (D + 10)` | curve |
| D ≥ 1, Average blank | — | BAT = 40 (flagged internally) |
| D = 0 (all innings not out) | `(Runs + 70) ÷ 10` | curve |

The sheet's Average is used directly and is not reconstructed from Runs. The Runs-based formula applies only when D = 0. Not-outs therefore count: a 50 not out rates above a 40 baseline.

### 4.2 TEMPO
`x = (Balls × S/R + 60 × 78.57) ÷ (Balls + 60)`, using the sheet's S/R. Then curve. Balls = 0 → TEMPO = 40.

### 4.3 POW
`x = (Balls × Sixes ÷ Balls × 100 + 120 × 3.57) ÷ (Balls + 120)`, i.e. sixes per 100 balls faced, shrunk. Then curve.
- Sixes blank → POW = 40.
- Sixes = 0 is evidence.
- Balls = 0 → POW = 40.

### 4.4 BOWL
Two independent components:

- **WRATE:** `x = (Balls × Wickets ÷ Balls × 100 + 120 × 10.00) ÷ (Balls + 120)`, then curve.
- **ECON:** `x = (Overs × Economy + 20 × 6.53) ÷ (Overs + 20)`, Overs = Balls ÷ 6, using the sheet's Economy, then curve (lower is better).

**BOWL = √(WRATE × ECON)** (geometric, equal weights).

Component rules:
- Wickets missing (blank, with Balls > 0) → WRATE = 40 (flagged). BOWL uses √(40 × ECON).
- Economy missing → ECON = 40 (flagged). BOWL uses √(WRATE × 40).
- Both missing → BOWL = 40.
- Genuine zero wickets is evidence. A zero-wicket spell with economy still counts.

Bowling average is shown on the card for information only. It is not part of BOWL.

## 5. OVR

1. Round each attribute half-up to an integer. The maximum rounding error per attribute is 0.5.
2. `OVR = floor((Σ weight × attribute + 50) ÷ 100)` using integer weights summing to 100.

| Card type | BAT | POW | TEMPO | BOWL |
|---|---|---|---|---|
| All-Rounder (default) | 30 | 15 | 20 | 35 |
| Batter | 40 | 25 | 25 | 10 |
| Bowler | 10 | 10 | 10 | 70 |

Card type changes only OVR. The four attributes do not change with card type.

## 6. Edge cases and validation

Each validation failure sets the affected attribute to its baseline (40) and records an **internal flag**. Flags are never shown on the website and never explained to visitors.

| Case | Result | Flag |
|---|---|---|
| BAT: D ≥ 1, Average blank | BAT = 40 | yes |
| BAT: NO < 0 or NO > Innings | BAT = 40 | yes |
| BAT: negative Runs or Average | BAT = 40 | yes |
| TEMPO: S/R differs from Runs ÷ Balls × 100 by more than 0.6 | TEMPO = 40 | yes |
| POW: Sixes × 6 > Runs | POW = 40 | yes |
| POW: Sixes blank | POW = 40 | no |
| WRATE: Wickets blank, Balls > 0 | WRATE = 40 | yes |
| WRATE: Wickets > 0, Balls = 0 | WRATE = 40 | yes |
| WRATE: Balls = 0, Wickets = 0 or blank | WRATE = 40 | no |
| WRATE: negative Wickets or Balls | WRATE = 40 | yes |
| ECON: Economy blank | ECON = 40 | yes |
| ECON: Economy differs from Runs ÷ Overs by more than 0.02 | ECON = 40 | yes |
| Genuine zero wickets, 26 balls, 34 runs | WRATE is evidence; BOWL = 28.6 | no |
| Genuine zero, 0 runs, 0 dismissals | BAT = 40.0 (curve of 7) | no |

Real data: no record triggered any flag.

## 7. Recalculated records (17)

| Season | Player | BAT | POW | TEMPO | BOWL | All-Rounder | Batter | Bowler |
|---|---|---|---|---|---|---|---|---|
| 2025-26 | Aakif | 42 | 51 | 50 | 32 | 41 | 45 | 37 |
| 2025-26 | Abdul Rahman | 36 | 46 | 42 | 44 | 42 | 41 | 43 |
| 2025-26 | Anas | 41 | 40 | 35 | 40 | 39 | 39 | 40 |
| 2025-26 | Eshan | 36 | 40 | 29 | 40 | 37 | 36 | 39 |
| 2025-26 | Jonah | 39 | 40 | 40 | 45 | 41 | 40 | 43 |
| 2025-26 | Kris | 40 | 40 | 38 | 40 | 40 | 40 | 40 |
| 2025-26 | Moosa | 40 | 40 | 39 | 40 | 40 | 40 | 40 |
| 2025-26 | Murtuza | 39 | 40 | 41 | 40 | 40 | 40 | 40 |
| 2025-26 | Rishi | 50 | 40 | 40 | 40 | 43 | 44 | 41 |
| 2025-26 | Sameer | 40 | 31 | 35 | 32 | 35 | 36 | 33 |
| 2025-26 | Zaid | 52 | 33 | 47 | 33 | 42 | 44 | 36 |
| 2025-26 | Zain | 36 | 40 | 31 | 44 | 38 | 37 | 42 |
| 2025-26 | Zayed | 40 | 40 | 35 | 29 | 35 | 38 | 32 |
| 2026-27 | Anas | 47 | 38 | 49 | 32 | 41 | 44 | 36 |
| 2026-27 | Sameer | 44 | 39 | 50 | 37 | 42 | 44 | 39 |
| 2026-27 | Zaiduddin | 47 | 48 | 62 | 39 | 47 | 50 | 43 |
| 2026-27 | Zain | 62 | 44 | 71 | 62 | 61 | 60 | 61 |

Values are the integer attributes after §5 rounding.

## 8. Constant choice (k = 120 for POW and WRATE)

Provisionally accepted by the owner.

- **Real-data sensitivity:** mean (max) rating change from one extra six or one extra wicket across the 17 records:

| k | POW | WRATE |
|---|---|---|
| 60 | 14.8 (19.4) | 9.9 (15.6) |
| 120 | 9.3 (11.3) | 6.7 (9.0) |
| 240 | 5.3 (5.9) | 4.0 (4.7) |

- **Weight of real data at k = 120:** about 34% (POW) and 36% (WRATE) at the largest observed sample. At k = 240 it stays near 20%.

## 9. Simulation methodology (synthetic; not club evidence)

Purpose: compare how precisely k = 60, 120, and 240 recover a known rate. This is a test on synthetic players, not on club data.

1. Draw a true rate for each of 6,000 simulated players. POW: lognormal, median 3.57, sd_log 0.6. WRATE: lognormal, median 10, sd_log 0.28. These spreads were chosen to roughly match the observed σ, so the test is partly circular.
2. Assign each simulated player a balls count drawn from the real club balls list.
3. Simulate events as Poisson(true rate × balls ÷ 100).
4. Estimate the rating from the simulated counts, shrunk with the tested k.
5. Truth = curve(true rate), with no shrinkage.
6. MAE = mean |estimate − truth| in rating points. Seed 101.

| k | POW MAE | WRATE MAE |
|---|---|---|
| 60 | 17.6 | 18.8 |
| 120 | 18.1 | 18.1 |
| 240 | 18.8 | 18.6 |

Differences are at most 1.2 points. The simulation does not decide k. The decision rests on the real-data sensitivity in §8.

## 10. Reliability

- Simulation results are synthetic. They are reported separately from the real-data sensitivity results.
- Benchmarks are not external. Club medians and σ are frozen at v1 and do not update automatically.

## 11. Implementation

- Visual design: Concept A, "Night Pitch", approved 2026-12-30. Drawn on a 720 × 1000 canvas by `src/components/card/drawPlayerCard.ts`. Geometry is in `src/domain/cricket/playerCardLayout.ts`.
- Rating math: `src/domain/cricket/rating.ts`. Sheet and typed-input adapters: `src/domain/cricket/ratingInputs.ts`. Card model: `src/domain/cricket/playerCard.ts`.
- Automatic cards come from the season's sheets. Manual cards use only the figures typed on the page. Manual entries are never saved and never written to the sheets.
- Card type (All-Rounder, Batter, Bowler) is chosen on the page and kept in the address. It changes only OVR.
- Photos: the real player photo fills the portrait. If it cannot load or export, the card falls back to initials silently.
- Names: a name that fits on one line stays on one line. A longer name wraps onto two lines, split at a space or hyphen. Only a name too long even for two lines is shortened.
- PNG export: 720 × 1000, named `<name>-blue-demon-card.png`.
- Internal validation flags are kept on the model and are never drawn or shown.

### Verification

- Unit tests (Vitest): the 17 real records match the approved table in §7, including every card type. Edge cases in §6 are covered. Card model and layout are tested.
- Browser tests (Playwright, desktop and phone): card links, card type selection, automatic and manual export at 720 × 1000, a real photo drawn on the card, the initials fallback when the photo fails, an uploaded photo on a manual card, and no sideways scrolling.

### Open items

- Competition-rule confirmation of the bowling cap is separate and pending. It does not change any calculation here.
- Real player photos are GitHub-hosted. Browser tests serve a test image in their place, because the sandbox cannot reach those hosts. The Vercel preview is the place to confirm the real photos.
- Tier labels, the overall rating's display rules, and any further visual changes need owner review.
