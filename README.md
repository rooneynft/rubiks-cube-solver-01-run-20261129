[![competition](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/rooneynft/rubiks-cube-solver-01-run-20261129/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/rooneynft/rubiks-cube-solver-01-run-20261129/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)

# Rubik's Cube Solver

A solver for the 3x3 Rubik's Cube, built for make.fun's
[Build the best Rubik's Cube solver, 29 November 2026](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
bounty ($175 in USDC). Given ten scrambled cubes, it answers each with a
short move string — as short as possible in the half-turn metric.

## How it works

The solver is Kociemba's two-phase algorithm, written from the cube's
geometry up:

- **`cube.ts`** — the cube in cubie form (corner/edge permutation and
  orientation). The eighteen face turns are not hard-coded tables: each turn
  is a rigid rotation of one layer in 3D, and the cubie effects are read off
  where the facelets go.
- **`engine.ts`** — the two-phase search. Phase 1 drives the cube into the
  subgroup G1 (corners and edges oriented, middle-layer edges home) and
  phase 2 solves inside G1. Coordinates (twist, flip, and subset coordinates
  for the tracked cubies) give admissible pruning; the search is iterative
  deepening and counts nodes, never the clock, so it is deterministic.
- **`orient.ts`** — the same search from other viewpoints. The two-phase
  search treats U and D as special, so a cube that is awkward on the U/D axis
  can be easy on another axis. The cube is rotated, relabelled so its centres
  read correctly again, solved, and the solution is mapped back.
- **`main.ts`** — the entry point. It takes a guaranteed solution first, then
  tries eight viewpoints at two million search nodes each and keeps the
  shortest answer for every cube.

## Score

On the kit's practice set (ten cubes, par 14–16) the solver scores **681,194**
against the house baseline two-phase 1.0.0's **564,967** — about 21% above
the baseline, with every cube answered. Solutions average 19.1 moves. The
whole run takes about 24 seconds on one CPU, inside the 60-second wall budget.

## Run it

```sh
node main.ts
```

It reads `/input/<id>/cube.txt` and writes `/output/<id>/solution.txt` for
each instance (or `MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR` when set, as the
harness mounts them). Node 22 or newer; no dependencies, no network, no
installation step.

## Licence

MIT. See [LICENSE](LICENSE).
