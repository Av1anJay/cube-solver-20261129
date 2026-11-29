# cube-solver-20261129

A two-phase Rubik's Cube solver (Kociemba's algorithm) written for make.fun's "Build the best Rubik's Cube solver, 29 November 2026" bounty.

- `cube.mjs` — cubie model: facelet parsing, the 18 moves, inverse cubes.
- `twophase.mjs` — coordinates (twist, flip, UD slice, permutations), move and pruning tables generated at startup, and an IDA* search that keeps the shortest solution found within a fixed node budget.
- `main.ts` — solves every instance under `/input`, each cube twice (as given and inverted), writes `/output/<id>/solution.txt`.

Budgets count search nodes, never the clock, so repeated runs are byte-identical.

## Run it

```sh
mkdir -p out && MAKEFUN_INPUT_DIR=<input-dir> MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node 22, standard library only. MIT licensed.
