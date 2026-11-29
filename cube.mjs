// Cubie model of the 3x3x3 cube for the rubiks-cube-solver-01 entry.
//
// Facelet strings use Kociemba's order: faces U, R, F, D, L, B, nine stickers
// each read row by row looking at the face from outside (U up for the side
// faces, F at the bottom of U's picture and at the top of D's). Corners are
// numbered URF, UFL, ULB, UBR, DFR, DLF, DBL, DRB; edges UR, UF, UL, UB, DR,
// DF, DL, DB, FR, FL, BL, BR. A move number is face * 3 + power, where power
// 0 is a clockwise quarter turn, 1 a half turn and 2 a counter-clockwise
// quarter turn; every move counts one in the half-turn metric.

export const FACES = 'URFDLB';

const CORNER_FACELETS = [
  [8, 9, 20], [6, 18, 38], [0, 36, 47], [2, 45, 11],
  [29, 26, 15], [27, 44, 24], [33, 53, 42], [35, 17, 51],
];
const EDGE_FACELETS = [
  [5, 10], [7, 19], [3, 37], [1, 46],
  [32, 16], [28, 25], [30, 43], [34, 52],
  [23, 12], [21, 41], [50, 39], [48, 14],
];
const CORNER_NAMES = ['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'];
const EDGE_NAMES = ['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR'];

// The six clockwise quarter turns (U, R, F, D, L, B) as cubie permutations
// with orientation deltas, in the "new[i] = old[perm[i]]" convention.
export const QUARTER = [
  { cp: [3, 0, 1, 2, 4, 5, 6, 7], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [3, 0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [4, 1, 2, 0, 7, 5, 6, 3], co: [2, 0, 0, 1, 1, 0, 0, 2], ep: [8, 1, 2, 3, 11, 5, 6, 7, 4, 9, 10, 0], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [1, 5, 2, 3, 0, 4, 6, 7], co: [1, 2, 0, 0, 2, 1, 0, 0], ep: [0, 9, 2, 3, 4, 8, 6, 7, 1, 5, 10, 11], eo: [0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0] },
  { cp: [0, 1, 2, 3, 5, 6, 7, 4], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [0, 1, 2, 3, 5, 6, 7, 4, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [0, 2, 6, 3, 4, 1, 5, 7], co: [0, 1, 2, 0, 0, 2, 1, 0], ep: [0, 1, 10, 3, 4, 5, 9, 7, 8, 2, 6, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [0, 1, 3, 7, 4, 5, 2, 6], co: [0, 0, 1, 2, 0, 0, 2, 1], ep: [0, 1, 2, 11, 4, 5, 6, 10, 8, 9, 3, 7], eo: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1] },
];

export class Cube {
  constructor(state) {
    this.cp = state ? state.cp.slice() : [0, 1, 2, 3, 4, 5, 6, 7];
    this.co = state ? state.co.slice() : [0, 0, 0, 0, 0, 0, 0, 0];
    this.ep = state ? state.ep.slice() : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    this.eo = state ? state.eo.slice() : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  }

  clone() {
    return new Cube(this);
  }

  multiply(m) {
    const cp = new Array(8);
    const co = new Array(8);
    for (let i = 0; i < 8; i++) {
      const from = m.cp[i];
      cp[i] = this.cp[from];
      co[i] = (this.co[from] + m.co[i]) % 3;
    }
    const ep = new Array(12);
    const eo = new Array(12);
    for (let i = 0; i < 12; i++) {
      const from = m.ep[i];
      ep[i] = this.ep[from];
      eo[i] = (this.eo[from] + m.eo[i]) & 1;
    }
    this.cp = cp;
    this.co = co;
    this.ep = ep;
    this.eo = eo;
    return this;
  }

  turn(move) {
    const quarter = QUARTER[(move / 3) | 0];
    const times = (move % 3) + 1;
    for (let k = 0; k < times; k++) this.multiply(quarter);
    return this;
  }

  apply(moves) {
    for (const move of moves) this.turn(move);
    return this;
  }

  isSolved() {
    for (let i = 0; i < 8; i++) if (this.cp[i] !== i || this.co[i] !== 0) return false;
    for (let i = 0; i < 12; i++) if (this.ep[i] !== i || this.eo[i] !== 0) return false;
    return true;
  }

  /** The inverse permutation: the cube that undoes this one. */
  inverse() {
    const inv = new Cube();
    for (let i = 0; i < 8; i++) {
      inv.cp[this.cp[i]] = i;
      inv.co[this.cp[i]] = (3 - this.co[i]) % 3;
    }
    for (let i = 0; i < 12; i++) {
      inv.ep[this.ep[i]] = i;
      inv.eo[this.ep[i]] = this.eo[i];
    }
    return inv;
  }

  toFacelets() {
    const out = new Array(54);
    for (let f = 0; f < 6; f++) out[9 * f + 4] = FACES[f];
    for (let i = 0; i < 8; i++) {
      for (let n = 0; n < 3; n++) out[CORNER_FACELETS[i][(n + this.co[i]) % 3]] = CORNER_NAMES[this.cp[i]][n];
    }
    for (let i = 0; i < 12; i++) {
      for (let n = 0; n < 2; n++) out[EDGE_FACELETS[i][(n + this.eo[i]) & 1]] = EDGE_NAMES[this.ep[i]][n];
    }
    return out.join('');
  }

  static fromFacelets(text) {
    if (typeof text !== 'string' || !/^[URFDLB]{54}$/.test(text)) return null;
    for (let f = 0; f < 6; f++) if (text[9 * f + 4] !== FACES[f]) return null;
    const cube = new Cube();
    const usedCorners = new Set();
    for (let i = 0; i < 8; i++) {
      let ori = 0;
      while (ori < 3 && text[CORNER_FACELETS[i][ori]] !== 'U' && text[CORNER_FACELETS[i][ori]] !== 'D') ori++;
      if (ori === 3) return null;
      const c1 = text[CORNER_FACELETS[i][(ori + 1) % 3]];
      const c2 = text[CORNER_FACELETS[i][(ori + 2) % 3]];
      const j = CORNER_NAMES.findIndex((name) => name[0] === text[CORNER_FACELETS[i][ori]] && name[1] === c1 && name[2] === c2);
      if (j < 0 || usedCorners.has(j)) return null;
      usedCorners.add(j);
      cube.cp[i] = j;
      cube.co[i] = ori;
    }
    const usedEdges = new Set();
    for (let i = 0; i < 12; i++) {
      const a = text[EDGE_FACELETS[i][0]];
      const b = text[EDGE_FACELETS[i][1]];
      let j = EDGE_NAMES.findIndex((name) => name[0] === a && name[1] === b);
      let o = 0;
      if (j < 0) {
        j = EDGE_NAMES.findIndex((name) => name[0] === b && name[1] === a);
        o = 1;
      }
      if (j < 0 || usedEdges.has(j)) return null;
      usedEdges.add(j);
      cube.ep[i] = j;
      cube.eo[i] = o;
    }
    return cube.toFacelets() === text ? cube : null;
  }
}

export const moveName = (move) => FACES[(move / 3) | 0] + ['', '2', "'"][move % 3];

/** The move that undoes `move`. */
export const invertMove = (move) => move - (move % 3) + (2 - (move % 3));

/** Undo a whole sequence: reverse order, each move inverted. */
export const invertSequence = (moves) => moves.slice().reverse().map(invertMove);
