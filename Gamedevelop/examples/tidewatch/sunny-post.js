// Cast enamel, cedar and glazed tile share Tidewatch's opaque vertex-colour batch.
// Each fixture stands on y=0 and faces local +Z.
const enamel = {
  lip: 0x9b3a31,
  vermilion: 0xcf4f3c,
  sun: 0xeb7152,
  seam: 0x81352f,
  cream: 0xffe4a2,
  iron: 0x345258,
  dark: 0x2b3f40,
  bronze: 0xb98048,
};
const light = {
  stone: 0x8d9f95,
  stoneLight: 0xbac6ab,
  base: 0x667d72,
  cedar: 0x654336,
  endGrain: 0xb78051,
  wood: 0x966543,
  ink: 0x315453,
  tile: 0x447875,
  rim: 0x64968a,
  paper: 0xf9cb78,
  sunset: 0xf3ad65,
  pale: 0xffe5a0,
};

// Subdivide the painted strip along the drum so its centre never cuts into
// the round casting. All values are metres in the front elevation.
function drumStripe(p, fromX, toX, top, bottom, segments, color) {
  const point = (x, height) => [x, height(x), Math.sqrt(0.313 ** 2 - x ** 2)];
  for (let i = 0; i < segments; i++) {
    const a = fromX + ((toX - fromX) * i) / segments;
    const b = fromX + ((toX - fromX) * (i + 1)) / segments;
    p.face([point(a, bottom), point(b, bottom), point(b, top), point(a, top)], color);
  }
}

// The top of the mailbox hood rises in the middle, shading the dark slit.
function slotEyebrow(p) {
  const upper = (x) => 1.388 + 0.039 * Math.sqrt(Math.max(0, 1 - (x / 0.217) ** 2));
  const xs = [-0.217, -0.18, -0.11, 0, 0.11, 0.18, 0.217];
  for (let i = 1; i < xs.length; i++) {
    const a = xs[i - 1],
      b = xs[i];
    p.face(
      [
        [a, 1.365, 0.397],
        [b, 1.365, 0.397],
        [b, upper(b), 0.397],
        [a, upper(a), 0.397],
      ],
      enamel.vermilion,
    );
    p.face(
      [
        [a, upper(a), 0.397],
        [b, upper(b), 0.397],
        [b, upper(b) + 0.007, 0.27],
        [a, upper(a) + 0.007, 0.27],
      ],
      enamel.sun,
    );
  }
  p.box(0, 1.362, 0.34, 0.434, 0.014, 0.115, enamel.seam);
  for (const side of [-1, 1]) {
    const cheek = [
      [0.217 * side, 1.365, 0.397],
      [0.217 * side, upper(0.217), 0.397],
      [0.217 * side, upper(0.217) + 0.007, 0.27],
      [0.217 * side, 1.365, 0.27],
    ];
    p.face(side < 0 ? cheek : cheek.reverse(), enamel.lip);
    const x = 0.204 * side;
    p.beam([x, 1.28, 0.306], [x, 1.367, 0.375], 0.027, 0.033, enamel.lip);
  }
}

export function makePostBox(p) {
  p.rings(
    0,
    0,
    0,
    [
      [0, 0.295],
      [0.055, 0.32],
      [0.105, 0.31],
      [0.14, 0.25],
      [0.2, 0.215],
      [0.38, 0.18],
      [0.46, 0.208],
      [0.49, 0.246],
    ],
    16,
    [enamel.dark, enamel.iron, enamel.iron, enamel.iron, enamel.dark, enamel.iron, enamel.bronze],
  );
  p.rings(
    0,
    0,
    0,
    [
      [0.48, 0.235],
      [0.52, 0.278],
      [0.61, 0.304],
      [0.7, 0.309],
      [1.34, 0.309],
      [1.42, 0.315],
      [1.46, 0.321],
    ],
    24,
    [enamel.seam, enamel.lip, enamel.vermilion, enamel.vermilion, enamel.sun, enamel.lip],
  );
  p.rings(
    0,
    0,
    0,
    [
      [1.45, 0.332],
      [1.48, 0.355],
      [1.515, 0.35],
      [1.55, 0.307],
      [1.606, 0.282],
      [1.657, 0.222],
      [1.689, 0.137],
      [1.703, 0.055],
    ],
    24,
    [enamel.seam, enamel.sun, enamel.vermilion, enamel.vermilion, enamel.vermilion, enamel.sun, enamel.sun],
  );

  // The cast eyebrow and separate lower lip reveal the mouth from oblique approaches.
  p.box(0, 1.307, 0.298, 0.376, 0.162, 0.067, enamel.seam);
  p.box(0, 1.31, 0.337, 0.329, 0.076, 0.018, enamel.dark);
  p.box(0, 1.265, 0.345, 0.361, 0.027, 0.058, enamel.sun);
  slotEyebrow(p);

  drumStripe(
    p,
    -0.122,
    0.122,
    () => 1.177,
    () => 1.149,
    6,
    enamel.cream,
  );
  drumStripe(
    p,
    -0.122,
    0.122,
    () => 1.112,
    () => 1.085,
    6,
    enamel.cream,
  );
  drumStripe(
    p,
    -0.019,
    0.019,
    () => 1.087,
    () => 0.97,
    1,
    enamel.cream,
  );

  // Two small tide lines under the postal mark connect it with the harbour lantern.
  const crest = (x) => 0.8 + 0.026 * Math.sin(18 * x + 0.15);
  drumStripe(p, -0.195, 0.195, (x) => crest(x) + 0.014, crest, 12, enamel.cream);
  drumStripe(
    p,
    -0.141,
    0.159,
    (x) => crest(x) - 0.019,
    (x) => crest(x) - 0.03,
    10,
    enamel.cream,
  );
  p.rings(
    0,
    0,
    0,
    [
      [0.6, 0.305],
      [0.615, 0.308],
      [0.628, 0.307],
    ],
    24,
    [enamel.lip, enamel.sun],
  );
  const hatch = p.at(0, 0.91, 0, -1.42);
  hatch.box(0, 0, 0.299, 0.195, 0.315, 0.032, enamel.lip);
  hatch.box(0, 0, 0.315, 0.165, 0.282, 0.021, enamel.vermilion);
  hatch.box(0.058, 0.027, 0.333, 0.03, 0.068, 0.026, enamel.bronze);
  for (const y of [-0.086, 0.097]) hatch.box(-0.094, y, 0.314, 0.032, 0.049, 0.032, enamel.bronze);
}

// A square cap with lifted corners. The roof broadens gradually from the neck
// and the eave thickens only at the folded lip.
function lanternEave(p) {
  const rings = [
    [0.139, 2.568, 0.009],
    [0.179, 2.52, 0.012],
    [0.239, 2.446, 0.02],
    [0.343, 2.381, 0.036],
    [0.464, 2.344, 0.073],
    [0.533, 2.348, 0.115],
    [0.532, 2.307, 0.115],
  ];
  function edge(face, r, height, lift, u) {
    const y = height + lift * Math.pow(Math.abs(u), 2.25);
    const x = r * u,
      z = r;
    switch (face) {
      case 0:
        return [x, y, z];
      case 1:
        return [z, y, -x];
      case 2:
        return [-x, y, -z];
      default:
        return [-z, y, x];
    }
  }
  const us = [-1, -0.55, 0, 0.55, 1];
  for (let face = 0; face < 4; face++) {
    for (let i = 1; i < rings.length; i++) {
      const a = rings[i - 1],
        b = rings[i];
      for (let j = 1; j < us.length; j++) {
        const u = us[j - 1],
          v = us[j];
        p.face(
          [edge(face, ...a, v), edge(face, ...a, u), edge(face, ...b, u), edge(face, ...b, v)],
          i === 6 ? light.ink : i === 5 ? light.rim : light.tile,
        );
      }
    }
  }
  p.box(0, 2.306, 0, 0.79, 0.045, 0.79, light.cedar);
}

// Each painted face tilts with the paper diffuser. The sail reads at road
// distance, while the sunrise and two breaking waves resolve on approach.
function paintSailPane(panel) {
  const z = (y) => 0.25 + (y - 1.75) * 0.132;
  const shape = (xy, color, lift = 0.003) => {
    panel.face(
      xy.map(([x, y]) => [x, y, z(y) + lift]),
      color,
    );
  };
  const sun = Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8;
    return [-0.073 + Math.cos(a) * 0.067, 1.991 + Math.sin(a) * 0.067];
  });
  shape(sun, light.sunset);
  shape(
    [
      [-0.071, 1.887],
      [0.157, 1.887],
      [0.104, 1.861],
      [-0.045, 1.861],
    ],
    light.ink,
    0.007,
  );
  shape(
    [
      [0.043, 1.903],
      [0.043, 2.128],
      [-0.057, 1.916],
    ],
    light.cedar,
    0.007,
  );
  shape(
    [
      [0.059, 1.912],
      [0.157, 1.912],
      [0.059, 2.067],
    ],
    light.wood,
    0.007,
  );
  for (let wave = 0; wave < 2; wave++) {
    const width = wave ? 0.132 : 0.217;
    const yAt = (x) => 1.836 - 0.032 * wave + 0.013 * Math.sin(24 * x + 0.47 * wave);
    for (let i = 0; i < 12; i++) {
      const a = -width + (width * i) / 6,
        b = -width + (width * (i + 1)) / 6;
      shape(
        [
          [a, yAt(a)],
          [b, yAt(b)],
          [b, yAt(b) + 0.009],
          [a, yAt(a) + 0.009],
        ],
        light.wood,
      );
    }
  }
}

function tileSeams(p) {
  // The crest ribs follow the roof slope and meet the rim at the lifted corners.
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const rib = [
        [0.139, 2.581],
        [0.179, 2.539],
        [0.239, 2.472],
        [0.343, 2.424],
        [0.464, 2.424],
        [0.533, 2.47],
      ];
      for (let i = 1; i < rib.length; i++) {
        const [a, ay] = rib[i - 1],
          [b, by] = rib[i];
        p.beam([sx * a, ay, sz * a], [sx * b, by, sz * b], 0.027, 0.026, light.rim);
      }
      // The flashing closes the underside up to the supporting timber plate.
      const corner = [sx * 0.53, 2.422, sz * 0.53];
      const under = [[0, 2.299, 0], [sx * 0.53, 2.307, 0], corner, [0, 2.307, sz * 0.53]];
      p.face(sx === sz ? under : under.reverse(), light.cedar);
    }
  }
}

export function makeHarborLantern(p) {
  const phase = Math.PI / 4;
  p.rings(
    0,
    0,
    0,
    [
      [0, 0.37],
      [0.072, 0.395],
      [0.175, 0.358],
      [0.204, 0.299],
      [0.267, 0.255],
    ],
    8,
    [light.base, light.stone, light.stoneLight, light.stone],
    Math.PI / 8,
  );
  p.rings(
    0,
    0,
    0,
    [
      [0.26, 0.214],
      [0.317, 0.225],
      [0.384, 0.192],
      [0.69, 0.164],
    ],
    4,
    [light.base, light.stone, light.stoneLight],
    phase,
  );
  p.rings(
    0,
    0,
    0,
    [
      [0.64, 0.152],
      [1.584, 0.139],
      [1.637, 0.195],
    ],
    4,
    [light.wood, light.endGrain],
    phase,
  );
  p.rings(
    0,
    0,
    0,
    [
      [1.58, 0.181],
      [1.637, 0.256],
      [1.68, 0.369],
      [1.718, 0.392],
      [1.751, 0.376],
    ],
    4,
    [light.cedar, light.wood, light.endGrain, light.cedar],
    phase,
  );
  p.rings(
    0,
    0,
    0,
    [
      [1.75, 0.35],
      [2.255, 0.444],
    ],
    4,
    light.paper,
    phase,
  );
  for (let side = 0; side < 4; side++) {
    const panel = p.at(0, 0, 0, (side * Math.PI) / 2);
    panel.beam([-0.242, 1.74, 0.242], [-0.316, 2.267, 0.316], 0.056, 0.056, light.cedar);
    paintSailPane(panel);
    panel.box(0, 1.782, 0.252, 0.481, 0.026, 0.041, light.endGrain);
    panel.box(0, 2.207, 0.317, 0.575, 0.023, 0.04, light.wood);
  }
  p.rings(
    0,
    0,
    0,
    [
      [2.24, 0.46],
      [2.274, 0.486],
      [2.304, 0.477],
      [2.327, 0.491],
    ],
    4,
    [light.wood, light.endGrain, light.cedar],
    phase,
  );
  lanternEave(p);
  tileSeams(p);
  p.rings(
    0,
    0,
    0,
    [
      [0.675, 0.157],
      [0.704, 0.162],
      [0.729, 0.157],
    ],
    4,
    [light.cedar, light.endGrain],
    phase,
  );
  for (const side of [-1, 1]) {
    p.beam([side * 0.098, 1.302, 0], [side * 0.212, 1.632, 0], 0.061, 0.068, light.wood);
    p.beam([0, 1.372, side * 0.096], [0, 1.632, side * 0.193], 0.055, 0.059, light.cedar);
  }
  p.rings(
    0,
    0,
    0,
    [
      [2.544, 0.13],
      [2.582, 0.132],
      [2.611, 0.068],
      [2.639, 0.043],
      [2.674, 0.067],
      [2.715, 0.046],
      [2.739, 0.009],
    ],
    8,
    [light.ink, light.rim, light.wood, light.endGrain, light.endGrain, light.paper],
  );
}
