// Rubiks-cube-solver-01: answer all ten instances in one run.
//
// For each cube: first take a guaranteed solution (the engine's first answer
// on the cube as given), then try the cube from other viewpoints and keep the
// shortest solution found. Everything is budgeted in search nodes, never in
// wall-clock time, so two runs write the same bytes.
//
// Usage: MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
// (without the variables it reads /input and writes /output, as the harness
// mounts them).
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.ts';
import { initTables, solve } from './engine.ts';
import { VIEWS, cubeFromView, mapBack } from './orient.ts';

// How many viewpoints to try (the first is the cube as given) and how many
// search nodes each viewpoint may spend looking for a shorter solution.
// Measured on the practice set: 8 views at 2M nodes score 681,194 against
// the house baseline's 564,967, in about 24 seconds including table setup
// (12 views reach 684,838 but take 34s, too close to the 60s wall budget).
// Overridable for testing via RUBIKS_VIEWS / RUBIKS_NODES.
const N_VIEWS = Number(process.env.RUBIKS_VIEWS ?? 8);
const NODES_PER_VIEW = Number(process.env.RUBIKS_NODES ?? 2_000_000);
// The safety pass may spend this many nodes finding any solution at all.
const SAFETY_NODES = 20_000_000;

function solveCube(facelets: string): number[] {
  const cube = Cube.fromFacelets(facelets);
  if (cube === null) throw new Error('cube.txt names no cube');
  // Safety: a first solution on the cube as given, so there is always an
  // answer to write even if no viewpoint improves on it.
  let best = solve(cube, { maxLength: 22, first: true, nodes: SAFETY_NODES }).moves;
  // Improvement: the same search from other viewpoints, keeping the shortest.
  for (let v = 0; v < N_VIEWS; v++) {
    const view = VIEWS[v];
    const viewed = cubeFromView(facelets, view);
    if (viewed === null) continue;
    const sol = solve(viewed, { maxLength: 22, first: false, nodes: NODES_PER_VIEW }).moves;
    if (sol) {
      const back = mapBack(sol, view);
      if (best === null || back.length < best.length) best = back;
    }
  }
  if (best === null) throw new Error('no solution found');
  return best;
}

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
initTables();
for (const id of readdirSync(I).sort()) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const moves = solveCube(facelets);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
