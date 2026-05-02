// frontend/src/data/aslLandmarks.js

// 21 points per letter — [x, y] normalized 0 to 1
// Wrist (point 0) anchored at bottom center
// Fingers extend upward
// These are simplified but visually distinct configurations

const W = 0.5; // wrist x center
const WY = 0.85; // wrist y (near bottom)

// Helper — builds a full 21-point hand
// params: thumb, index, middle, ring, pinky
// each finger: [mcp, pip, dip, tip] as {x, y}
// curl: 0 = straight up, 1 = fully curled

function buildHand({
  wrist = { x: W, y: WY },
  thumb = {
    mcp: [0.35, 0.72],
    pip: [0.27, 0.62],
    dip: [0.22, 0.52],
    tip: [0.19, 0.44],
  },
  index = {
    mcp: [0.42, 0.65],
    pip: [0.41, 0.52],
    dip: [0.41, 0.42],
    tip: [0.41, 0.33],
  },
  middle = {
    mcp: [0.5, 0.64],
    pip: [0.5, 0.5],
    dip: [0.5, 0.4],
    tip: [0.5, 0.3],
  },
  ring = {
    mcp: [0.58, 0.65],
    pip: [0.59, 0.52],
    dip: [0.59, 0.42],
    tip: [0.59, 0.33],
  },
  pinky = {
    mcp: [0.65, 0.68],
    pip: [0.67, 0.57],
    dip: [0.68, 0.49],
    tip: [0.68, 0.42],
  },
}) {
  return [
    { x: wrist.x, y: wrist.y }, // 0  wrist
    { x: thumb.mcp[0], y: thumb.mcp[1] }, // 1  thumb cmc
    { x: thumb.pip[0], y: thumb.pip[1] }, // 2  thumb mcp
    { x: thumb.dip[0], y: thumb.dip[1] }, // 3  thumb ip
    { x: thumb.tip[0], y: thumb.tip[1] }, // 4  thumb tip
    { x: index.mcp[0], y: index.mcp[1] }, // 5  index mcp
    { x: index.pip[0], y: index.pip[1] }, // 6  index pip
    { x: index.dip[0], y: index.dip[1] }, // 7  index dip
    { x: index.tip[0], y: index.tip[1] }, // 8  index tip
    { x: middle.mcp[0], y: middle.mcp[1] }, // 9  middle mcp
    { x: middle.pip[0], y: middle.pip[1] }, // 10 middle pip
    { x: middle.dip[0], y: middle.dip[1] }, // 11 middle dip
    { x: middle.tip[0], y: middle.tip[1] }, // 12 middle tip
    { x: ring.mcp[0], y: ring.mcp[1] }, // 13 ring mcp
    { x: ring.pip[0], y: ring.pip[1] }, // 14 ring pip
    { x: ring.dip[0], y: ring.dip[1] }, // 15 ring dip
    { x: ring.tip[0], y: ring.tip[1] }, // 16 ring tip
    { x: pinky.mcp[0], y: pinky.mcp[1] }, // 17 pinky mcp
    { x: pinky.pip[0], y: pinky.pip[1] }, // 18 pinky pip
    { x: pinky.dip[0], y: pinky.dip[1] }, // 19 pinky dip
    { x: pinky.tip[0], y: pinky.tip[1] }, // 20 pinky tip
  ];
}

// ── ASL Alphabet Landmark Positions ──────────────────────────
// All fingers curled = fist base, then adjust per letter

export const ASL_LANDMARKS = {
  // A — fist, thumb to side
  A: buildHand({
    thumb: {
      mcp: [0.37, 0.72],
      pip: [0.3, 0.68],
      dip: [0.25, 0.65],
      tip: [0.22, 0.62],
    },
    index: {
      mcp: [0.43, 0.65],
      pip: [0.42, 0.7],
      dip: [0.42, 0.74],
      tip: [0.42, 0.77],
    },
    middle: {
      mcp: [0.5, 0.64],
      pip: [0.5, 0.69],
      dip: [0.5, 0.73],
      tip: [0.5, 0.76],
    },
    ring: {
      mcp: [0.57, 0.65],
      pip: [0.57, 0.7],
      dip: [0.57, 0.74],
      tip: [0.57, 0.77],
    },
    pinky: {
      mcp: [0.63, 0.68],
      pip: [0.63, 0.72],
      dip: [0.63, 0.75],
      tip: [0.63, 0.78],
    },
  }),

  // B — all fingers straight up, thumb tucked
  B: buildHand({
    thumb: {
      mcp: [0.4, 0.72],
      pip: [0.36, 0.72],
      dip: [0.33, 0.72],
      tip: [0.31, 0.72],
    },
    index: {
      mcp: [0.42, 0.65],
      pip: [0.41, 0.52],
      dip: [0.41, 0.42],
      tip: [0.41, 0.33],
    },
    middle: {
      mcp: [0.5, 0.64],
      pip: [0.5, 0.5],
      dip: [0.5, 0.4],
      tip: [0.5, 0.3],
    },
    ring: {
      mcp: [0.58, 0.65],
      pip: [0.58, 0.52],
      dip: [0.58, 0.42],
      tip: [0.58, 0.33],
    },
    pinky: {
      mcp: [0.65, 0.68],
      pip: [0.65, 0.55],
      dip: [0.65, 0.46],
      tip: [0.65, 0.38],
    },
  }),

  // C — curved hand, all fingers curve like letter C
  C: buildHand({
    thumb: {
      mcp: [0.35, 0.72],
      pip: [0.28, 0.65],
      dip: [0.24, 0.58],
      tip: [0.22, 0.52],
    },
    index: {
      mcp: [0.42, 0.63],
      pip: [0.38, 0.52],
      dip: [0.36, 0.44],
      tip: [0.35, 0.38],
    },
    middle: {
      mcp: [0.5, 0.62],
      pip: [0.47, 0.5],
      dip: [0.46, 0.42],
      tip: [0.45, 0.36],
    },
    ring: {
      mcp: [0.57, 0.63],
      pip: [0.56, 0.52],
      dip: [0.55, 0.44],
      tip: [0.55, 0.38],
    },
    pinky: {
      mcp: [0.63, 0.67],
      pip: [0.62, 0.57],
      dip: [0.62, 0.51],
      tip: [0.62, 0.46],
    },
  }),

  // D — index up, others curled, thumb touches middle
  D: buildHand({
    thumb: {
      mcp: [0.38, 0.72],
      pip: [0.33, 0.67],
      dip: [0.31, 0.62],
      tip: [0.35, 0.58],
    },
    index: {
      mcp: [0.43, 0.64],
      pip: [0.42, 0.51],
      dip: [0.42, 0.41],
      tip: [0.42, 0.32],
    },
    middle: {
      mcp: [0.5, 0.64],
      pip: [0.49, 0.69],
      dip: [0.49, 0.73],
      tip: [0.49, 0.76],
    },
    ring: {
      mcp: [0.57, 0.65],
      pip: [0.57, 0.7],
      dip: [0.57, 0.74],
      tip: [0.57, 0.77],
    },
    pinky: {
      mcp: [0.63, 0.68],
      pip: [0.63, 0.72],
      dip: [0.63, 0.75],
      tip: [0.63, 0.78],
    },
  }),

  // E — all fingers curled down, thumb under
  E: buildHand({
    thumb: {
      mcp: [0.38, 0.72],
      pip: [0.34, 0.73],
      dip: [0.31, 0.74],
      tip: [0.29, 0.75],
    },
    index: {
      mcp: [0.43, 0.65],
      pip: [0.43, 0.68],
      dip: [0.43, 0.71],
      tip: [0.43, 0.74],
    },
    middle: {
      mcp: [0.5, 0.64],
      pip: [0.5, 0.67],
      dip: [0.5, 0.7],
      tip: [0.5, 0.73],
    },
    ring: {
      mcp: [0.57, 0.65],
      pip: [0.57, 0.68],
      dip: [0.57, 0.71],
      tip: [0.57, 0.74],
    },
    pinky: {
      mcp: [0.63, 0.68],
      pip: [0.63, 0.71],
      dip: [0.63, 0.73],
      tip: [0.63, 0.76],
    },
  }),

  // F — index+thumb circle, others up
  F: buildHand({
    thumb: {
      mcp: [0.38, 0.7],
      pip: [0.35, 0.65],
      dip: [0.37, 0.6],
      tip: [0.41, 0.57],
    },
    index: {
      mcp: [0.43, 0.64],
      pip: [0.43, 0.68],
      dip: [0.43, 0.7],
      tip: [0.43, 0.58],
    },
    middle: {
      mcp: [0.5, 0.63],
      pip: [0.5, 0.5],
      dip: [0.5, 0.4],
      tip: [0.5, 0.31],
    },
    ring: {
      mcp: [0.57, 0.64],
      pip: [0.57, 0.51],
      dip: [0.57, 0.41],
      tip: [0.57, 0.32],
    },
    pinky: {
      mcp: [0.63, 0.67],
      pip: [0.64, 0.55],
      dip: [0.64, 0.46],
      tip: [0.64, 0.38],
    },
  }),

  // G — index points sideways, thumb parallel
  G: buildHand({
    thumb: {
      mcp: [0.38, 0.72],
      pip: [0.3, 0.7],
      dip: [0.23, 0.68],
      tip: [0.17, 0.67],
    },
    index: {
      mcp: [0.43, 0.65],
      pip: [0.34, 0.63],
      dip: [0.26, 0.61],
      tip: [0.19, 0.6],
    },
    middle: {
      mcp: [0.5, 0.65],
      pip: [0.5, 0.7],
      dip: [0.5, 0.74],
      tip: [0.5, 0.77],
    },
    ring: {
      mcp: [0.57, 0.66],
      pip: [0.57, 0.71],
      dip: [0.57, 0.74],
      tip: [0.57, 0.77],
    },
    pinky: {
      mcp: [0.63, 0.69],
      pip: [0.63, 0.73],
      dip: [0.63, 0.76],
      tip: [0.63, 0.79],
    },
  }),

  // H — index + middle point sideways
  H: buildHand({
    thumb: {
      mcp: [0.38, 0.73],
      pip: [0.33, 0.72],
      dip: [0.3, 0.72],
      tip: [0.28, 0.72],
    },
    index: {
      mcp: [0.43, 0.66],
      pip: [0.34, 0.63],
      dip: [0.26, 0.61],
      tip: [0.18, 0.59],
    },
    middle: {
      mcp: [0.5, 0.65],
      pip: [0.41, 0.63],
      dip: [0.33, 0.62],
      tip: [0.25, 0.61],
    },
    ring: {
      mcp: [0.57, 0.66],
      pip: [0.57, 0.71],
      dip: [0.57, 0.75],
      tip: [0.57, 0.78],
    },
    pinky: {
      mcp: [0.63, 0.69],
      pip: [0.63, 0.73],
      dip: [0.63, 0.76],
      tip: [0.63, 0.79],
    },
  }),

  // I — pinky up, others curled
  I: buildHand({
    thumb: {
      mcp: [0.38, 0.73],
      pip: [0.34, 0.73],
      dip: [0.31, 0.73],
      tip: [0.29, 0.73],
    },
    index: {
      mcp: [0.43, 0.66],
      pip: [0.43, 0.71],
      dip: [0.43, 0.74],
      tip: [0.43, 0.77],
    },
    middle: {
      mcp: [0.5, 0.65],
      pip: [0.5, 0.7],
      dip: [0.5, 0.73],
      tip: [0.5, 0.76],
    },
    ring: {
      mcp: [0.57, 0.66],
      pip: [0.57, 0.71],
      dip: [0.57, 0.74],
      tip: [0.57, 0.77],
    },
    pinky: {
      mcp: [0.63, 0.68],
      pip: [0.63, 0.55],
      dip: [0.63, 0.46],
      tip: [0.63, 0.38],
    },
  }),

  // L — L shape: index up, thumb out
  L: buildHand({
    thumb: {
      mcp: [0.38, 0.72],
      pip: [0.28, 0.7],
      dip: [0.2, 0.68],
      tip: [0.13, 0.66],
    },
    index: {
      mcp: [0.43, 0.65],
      pip: [0.42, 0.52],
      dip: [0.42, 0.42],
      tip: [0.42, 0.33],
    },
    middle: {
      mcp: [0.5, 0.65],
      pip: [0.5, 0.7],
      dip: [0.5, 0.73],
      tip: [0.5, 0.76],
    },
    ring: {
      mcp: [0.57, 0.66],
      pip: [0.57, 0.71],
      dip: [0.57, 0.74],
      tip: [0.57, 0.77],
    },
    pinky: {
      mcp: [0.63, 0.69],
      pip: [0.63, 0.73],
      dip: [0.63, 0.76],
      tip: [0.63, 0.79],
    },
  }),

  // O — all fingers curve to thumb making O shape
  O: buildHand({
    thumb: {
      mcp: [0.37, 0.71],
      pip: [0.3, 0.64],
      dip: [0.28, 0.57],
      tip: [0.33, 0.52],
    },
    index: {
      mcp: [0.43, 0.64],
      pip: [0.4, 0.55],
      dip: [0.38, 0.49],
      tip: [0.36, 0.54],
    },
    middle: {
      mcp: [0.5, 0.63],
      pip: [0.48, 0.53],
      dip: [0.46, 0.47],
      tip: [0.44, 0.52],
    },
    ring: {
      mcp: [0.57, 0.64],
      pip: [0.56, 0.55],
      dip: [0.54, 0.5],
      tip: [0.52, 0.55],
    },
    pinky: {
      mcp: [0.63, 0.67],
      pip: [0.62, 0.59],
      dip: [0.61, 0.55],
      tip: [0.6, 0.59],
    },
  }),

  // V — index + middle up (peace sign)
  V: buildHand({
    thumb: {
      mcp: [0.38, 0.73],
      pip: [0.34, 0.73],
      dip: [0.31, 0.73],
      tip: [0.29, 0.73],
    },
    index: {
      mcp: [0.43, 0.65],
      pip: [0.4, 0.52],
      dip: [0.38, 0.42],
      tip: [0.36, 0.33],
    },
    middle: {
      mcp: [0.5, 0.64],
      pip: [0.52, 0.51],
      dip: [0.54, 0.41],
      tip: [0.55, 0.32],
    },
    ring: {
      mcp: [0.57, 0.65],
      pip: [0.57, 0.7],
      dip: [0.57, 0.73],
      tip: [0.57, 0.76],
    },
    pinky: {
      mcp: [0.63, 0.68],
      pip: [0.63, 0.72],
      dip: [0.63, 0.75],
      tip: [0.63, 0.78],
    },
  }),

  // W — index + middle + ring up
  W: buildHand({
    thumb: {
      mcp: [0.38, 0.73],
      pip: [0.34, 0.73],
      dip: [0.31, 0.73],
      tip: [0.29, 0.73],
    },
    index: {
      mcp: [0.43, 0.65],
      pip: [0.41, 0.52],
      dip: [0.4, 0.42],
      tip: [0.39, 0.33],
    },
    middle: {
      mcp: [0.5, 0.64],
      pip: [0.5, 0.5],
      dip: [0.5, 0.4],
      tip: [0.5, 0.3],
    },
    ring: {
      mcp: [0.57, 0.65],
      pip: [0.58, 0.52],
      dip: [0.59, 0.42],
      tip: [0.6, 0.33],
    },
    pinky: {
      mcp: [0.63, 0.68],
      pip: [0.63, 0.72],
      dip: [0.63, 0.75],
      tip: [0.63, 0.78],
    },
  }),

  // Y — pinky + thumb out
  Y: buildHand({
    thumb: {
      mcp: [0.38, 0.72],
      pip: [0.29, 0.69],
      dip: [0.22, 0.65],
      tip: [0.16, 0.61],
    },
    index: {
      mcp: [0.43, 0.66],
      pip: [0.43, 0.71],
      dip: [0.43, 0.74],
      tip: [0.43, 0.77],
    },
    middle: {
      mcp: [0.5, 0.65],
      pip: [0.5, 0.7],
      dip: [0.5, 0.73],
      tip: [0.5, 0.76],
    },
    ring: {
      mcp: [0.57, 0.66],
      pip: [0.57, 0.71],
      dip: [0.57, 0.74],
      tip: [0.57, 0.77],
    },
    pinky: {
      mcp: [0.63, 0.68],
      pip: [0.64, 0.55],
      dip: [0.64, 0.46],
      tip: [0.64, 0.38],
    },
  }),
};

// Fill remaining letters with a neutral open hand
// Add real positions as you refine the avatar
const NEUTRAL = buildHand({});

const ALL_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
ALL_LETTERS.forEach((letter) => {
  if (!ASL_LANDMARKS[letter]) {
    ASL_LANDMARKS[letter] = NEUTRAL;
  }
});

// Connections — reused from SignCamera
export const CONNECTIONS = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [0, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [0, 9],
  [9, 10],
  [10, 11],
  [11, 12],
  [0, 13],
  [13, 14],
  [14, 15],
  [15, 16],
  [0, 17],
  [17, 18],
  [18, 19],
  [19, 20],
  [5, 9],
  [9, 13],
  [13, 17],
];
