// Rubik's Cube solver entry (Node 22, standard library only).
//
// Reads every instance under /input/<id>/cube.txt and writes a solving move
// string to /output/<id>/solution.txt. Each cube is solved twice -- once as
// given and once inverted -- with a fixed node budget per attempt, and the
// shorter answer wins. Budgets count search nodes, never the clock, so both
// grader executions produce identical bytes.
//
// Local run on the kit's practice set:
//   mkdir -p out && MAKEFUN_INPUT_DIR=../rubiks-cube-solver-01-run-20261129-kit/practice/input MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, invertSequence, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const INPUT = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const OUTPUT = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const NODE_BUDGET = 8_000_000;

initTables();

for (const id of readdirSync(INPUT).sort()) {
  const text = readFileSync(join(INPUT, id, 'cube.txt'), 'utf8').trim();
  const cube = Cube.fromFacelets(text);
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);

  let best = solve(cube, NODE_BUDGET);
  const inverseSolution = solve(cube.inverse(), NODE_BUDGET);
  if (inverseSolution !== null) {
    const candidate = invertSequence(inverseSolution);
    if (best === null || candidate.length < best.length) best = candidate;
  }
  if (best === null || !cube.clone().apply(best).isSolved()) {
    throw new Error(`${id}: no solution found within budget`);
  }

  mkdirSync(join(OUTPUT, id), { recursive: true });
  writeFileSync(join(OUTPUT, id, 'solution.txt'), best.map(moveName).join(' ') + '\n');
}
