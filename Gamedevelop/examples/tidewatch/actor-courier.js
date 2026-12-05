// The harbor courier faces -Z. This sculpt shares the humanoid bind space and hand socket.
import { MathUtils, Vector3 } from 'three';
import { blend } from './actor-mesh.js';

const ink = '#201e38',
  hair = '#413048',
  strand = '#684353',
  hairLight = '#986367';
const navy = '#29485d',
  indigo = '#355c73',
  cream = '#fff0cc',
  ochre = '#c98b48';
const skin = '#f3bb96',
  red = '#d54e40',
  coral = '#ec7661';
const front = [0, 0, -1],
  back = [0, 0, 1];
const torso = (p) =>
  p.y < 1.18
    ? blend('Pelvis', 'Spine', MathUtils.smoothstep(p.y, 0.96, 1.18))
    : blend('Spine', 'Chest', MathUtils.smoothstep(p.y, 1.19, 1.39));

const faceRings = [
  [1.497, 0.043, 0.053, 0, -0.066],
  [1.523, 0.091, 0.087, 0, -0.058],
  [1.57, 0.145, 0.123, 0, -0.042],
  [1.621, 0.179, 0.15, 0, -0.029],
  [1.646, 0.19, 0.158, 0, -0.022],
  [1.659, 0.194, 0.16, 0, -0.02],
  [1.679, 0.196, 0.161, 0, -0.018],
  [1.74, 0.202, 0.158, 0, -0.014],
  [1.8, 0.205, 0.162, 0, -0.005],
  [1.861, 0.186, 0.155, 0, 0.002],
  [1.91, 0.14, 0.13, 0, 0.014],
  [1.945, 0.062, 0.075, 0, 0.022],
];
function cheekDepth(x, y) {
  const row = faceRings.findIndex((r) => r[0] >= y);
  const hi = faceRings[row],
    lo = faceRings[Math.max(0, row - 1)];
  const t = (y - lo[0]) / (hi[0] - lo[0] || 1);
  const mix = (i) => MathUtils.lerp(lo[i], hi[i], t);
  const c = x / mix(1),
    sn = Math.sqrt(Math.max(0, 1 - c * c));
  const nose = 0.032 * Math.exp(-((x / 0.038) ** 2)) * Math.exp(-(((y - 1.654) / 0.024) ** 2));
  return mix(4) - mix(2) * sn - 0.02 * (2 * c * sn) ** 2 - nose;
}

// Tesselate the drawing onto the cheek: a convex fan over an entire curved eye sinks into the face.
function cheekRibbon(mesh, side, stations, lift, color) {
  let last;
  for (const [x, low, high] of stations) {
    const left = side * x;
    const bottom = mesh.vertex({ x: left, y: low, z: cheekDepth(left, low) - lift }, color, 'Head');
    const top = mesh.vertex({ x: left, y: high, z: cheekDepth(left, high) - lift }, color, 'Head');
    if (last) {
      if (side > 0) mesh.index.push(last[0], last[1], bottom, bottom, last[1], top);
      else mesh.index.push(last[0], bottom, last[1], bottom, top, last[1]);
    }
    last = [bottom, top];
  }
}
function eyeDisk(mesh, side, cx, cy, rx, ry, lift, color) {
  const bands = [];
  for (let i = 0; i <= 12; i++) {
    const theta = (Math.PI * i) / 12,
      x = cx - rx * Math.cos(theta),
      h = ry * Math.sin(theta);
    bands.push([x, cy - h, cy + h]);
  }
  cheekRibbon(mesh, side, bands, lift, color);
}

function face(mesh) {
  mesh.lathe(
    [
      [1.445, 0.078, 0.073],
      [1.5, 0.088, 0.078],
      [1.565, 0.091, 0.08, 0, -0.018],
    ],
    skin,
    (p) => blend('Chest', 'Head', MathUtils.smoothstep(p.y, 1.47, 1.54)),
  );
  const start = mesh.position.length / 3;
  mesh.lathe(faceRings, skin, 'Head', {
    sides: 48,
    shape(p, angle) {
      if (Math.sin(angle) < -0.01) p.z = cheekDepth(p.x, p.y);
    },
  });
  const patch = {
    vertexStart: start,
    vertexCount: mesh.position.length / 3 - start,
    minX: -0.205,
    maxX: 0.205,
    minY: 1.485,
    maxY: 1.945,
  };
  for (const side of [-1, 1]) {
    const rim = [
      [0.029, 1.716, 1.718],
      [0.04, 1.7, 1.735],
      [0.064, 1.689, 1.747],
      [0.087, 1.689, 1.751],
      [0.109, 1.697, 1.75],
      [0.132, 1.712, 1.747],
      [0.144, 1.736, 1.742],
    ];
    cheekRibbon(mesh, side, rim, 0.003, '#fff6dc');
    eyeDisk(mesh, side, 0.084, 1.72, 0.023, 0.028, 0.0055, '#294d55');
    eyeDisk(mesh, side, 0.084, 1.715, 0.019, 0.021, 0.0072, '#539190');
    eyeDisk(mesh, side, 0.084, 1.727, 0.012, 0.018, 0.009, '#253342');
    eyeDisk(mesh, side, 0.077, 1.736, 0.0055, 0.006, 0.011, '#fff7d6');
    eyeDisk(mesh, side, 0.09, 1.706, 0.004, 0.0026, 0.011, '#b9dfbf');
    cheekRibbon(
      mesh,
      side,
      [
        [0.028, 1.715, 1.718],
        [0.04, 1.733, 1.739],
        [0.064, 1.745, 1.754],
        [0.087, 1.747, 1.756],
        [0.111, 1.746, 1.755],
        [0.132, 1.741, 1.751],
        [0.142, 1.732, 1.747],
        [0.15, 1.745, 1.749],
      ],
      0.011,
      ink,
    );
    cheekRibbon(
      mesh,
      side,
      [
        [0.031, 1.773, 1.776],
        [0.05, 1.782, 1.789],
        [0.078, 1.786, 1.795],
        [0.106, 1.783, 1.789],
        [0.13, 1.776, 1.778],
      ],
      0.0035,
      strand,
    );
    cheekRibbon(
      mesh,
      side,
      [
        [0.101, 1.691, 1.693],
        [0.117, 1.697, 1.699],
        [0.131, 1.71, 1.711],
      ],
      0.004,
      '#bb7f70',
    );
    mesh.oval([side * 0.192, 1.659, -0.004], [0.027, 0.049, 0.03], skin, 'Head', 10);
    mesh.oval([side * 0.201, 1.657, -0.022], [0.014, 0.029, 0.009], '#d8927b', 'Head', 8);
    for (const [x, y] of [
      [0.111, 1.662],
      [0.124, 1.667],
      [0.13, 1.658],
    ])
      eyeDisk(mesh, side, x, y, 0.0024, 0.0016, 0.003, '#c78370');
  }
  cheekRibbon(
    mesh,
    1,
    [
      [-0.032, 1.596, 1.598],
      [-0.017, 1.59, 1.594],
      [0, 1.588, 1.593],
      [0.02, 1.591, 1.595],
      [0.033, 1.599, 1.601],
    ],
    0.003,
    '#a15f5a',
  );
  return patch;
}

function fringe(mesh, sections, color) {
  // A rounded wedge seen in front elevation; keep a narrow bright ridge towards the parting.
  let previous;
  for (const [x, y, z, width, tilt] of sections) {
    const current = [
      [-1, 0],
      [-0.23, -0.013],
      [0.46, -0.009],
      [1, 0],
    ].map(([u, depth]) => {
      const px = x + u * width;
      return mesh.vertex({ x: px, y: y + u * tilt, z: z + depth + 0.038 * (px / 0.19) ** 2 }, color, 'Head');
    });
    if (previous)
      for (let i = 0; i < 3; i++)
        mesh.index.push(previous[i], previous[i + 1], current[i], current[i], previous[i + 1], current[i + 1]);
    previous = current;
  }
}

function capAndHair(mesh) {
  mesh.lathe(
    [
      [1.79, 0.21, 0.17, 0, 0.001],
      [1.827, 0.216, 0.178, 0, 0.007],
      [1.863, 0.204, 0.178, 0, 0.015],
      [1.923, 0.154, 0.139, 0, 0.017],
      [1.948, 0.075, 0.07, 0, 0.009],
    ],
    hair,
    'Head',
    {
      sides: 28,
      shape(p, a, row) {
        if (row === 0) p.y -= (0.218 * (1 + Math.sin(a))) / 2;
      },
    },
  );
  const locks = [
    [
      [-0.132, 1.892, -0.189, 0.046, 0.005],
      [-0.14, 1.85, -0.193, 0.051, 0.007],
      [-0.153, 1.808, -0.191, 0.048, 0.014],
      [-0.172, 1.765, -0.178, 0.031, 0.023],
      [-0.19, 1.714, -0.159, 0.001, 0.001],
    ],
    [
      [-0.067, 1.89, -0.193, 0.051, 0.006],
      [-0.081, 1.845, -0.193, 0.052, 0.01],
      [-0.083, 1.823, -0.194, 0.05, 0.017],
      [-0.085, 1.807, -0.193, 0.042, 0.017],
      [-0.113, 1.773, -0.191, 0.001, 0.001],
    ],
    [
      [0.013, 1.891, -0.196, 0.052, 0.003],
      [0.003, 1.855, -0.195, 0.055, 0.01],
      [-0.001, 1.826, -0.194, 0.054, 0.009],
      [-0.003, 1.811, -0.193, 0.046, 0.006],
      [-0.014, 1.794, -0.192, 0.001, 0.001],
    ],
    [
      [0.094, 1.887, -0.19, 0.05, -0.003],
      [0.091, 1.849, -0.195, 0.053, -0.009],
      [0.101, 1.818, -0.196, 0.05, -0.009],
      [0.115, 1.797, -0.19, 0.039, -0.013],
      [0.142, 1.771, -0.181, 0.001, 0.001],
    ],
  ];
  for (const [i, sections] of locks.entries()) {
    // Tuck the roots under the cap band and let the tips clear the upper lids.
    sections[0][1] = 1.87;
    sections[0][2] += 0.025;
    fringe(mesh, sections, i === 1 ? strand : hair);
  }
  for (const s of [-1, 1]) {
    fringe(
      mesh,
      [
        [s * 0.163, 1.856, -0.165, 0.04, -s * 0.016],
        [s * 0.166, 1.826, -0.17, 0.044, -s * 0.013],
        [s * 0.165, 1.791, -0.173, 0.038, -s * 0.01],
        [s * 0.174, 1.753, -0.165, 0.025, -s * 0.013],
        [s * 0.187, 1.713, -0.143, 0.001, 0],
      ],
      hair,
    );
    mesh.sweep(
      [
        [s * 0.17, 1.84, -0.083, 0.045, 0.04],
        [s * 0.196, 1.776, -0.081, 0.059, 0.042],
        [s * 0.197, 1.686, -0.068, 0.05, 0.034],
        [s * 0.198, 1.611, -0.056, 0.034, 0.029],
        [s * 0.218, 1.565, -0.069, 0.002, 0.004],
      ],
      hair,
      'Head',
      { sides: 10, across: [1, 0, 0] },
    );
    mesh.sweep(
      [
        [s * 0.178, 1.83, -0.116, 0.016, 0.008],
        [s * 0.191, 1.764, -0.121, 0.018, 0.007],
        [s * 0.191, 1.696, -0.111, 0.008, 0.005],
        [s * 0.196, 1.66, -0.105, 0.002, 0.002],
      ],
      strand,
      'Head',
      { sides: 6, across: [1, 0, 0] },
    );
  }
  for (const s of [-1, 0, 1]) {
    mesh.sweep(
      [
        [s * 0.106, 1.838, 0.134, 0.077, 0.055],
        [s * 0.116, 1.742, 0.145, 0.078, 0.056],
        [s * 0.115, 1.658, 0.14, 0.065, 0.047],
        [s * 0.135 + 0.018, 1.578, 0.15, 0.043, 0.03],
        [s * 0.148 + 0.032, 1.544 + Math.abs(s) * 0.023, 0.166, 0.003, 0.004],
      ],
      s === 0 ? strand : hair,
      'Braid',
      { sides: 9, across: [1, 0, 0] },
    );
  }
  // Asymmetric post cap: a soft ivory crown, dark visor and red cord at the band.
  const tilt = (p) => {
    p.y += 0.13 * p.x - 0.11 * p.z;
  };
  mesh.lathe(
    [
      [1.838, 0.208, 0.173],
      [1.854, 0.211, 0.182],
      [1.885, 0.214, 0.183],
    ],
    navy,
    'Head',
    { sides: 28, shape: tilt },
  );
  mesh.lathe(
    [
      [1.879, 0.213, 0.183],
      [1.898, 0.243, 0.211, -0.008, 0.003],
      [1.94, 0.251, 0.216, -0.018, 0.012],
      [1.983, 0.22, 0.188, -0.027, 0.018],
      [2.009, 0.155, 0.139, -0.038, 0.018],
      [2.027, 0.06, 0.065, -0.041, 0.014],
    ],
    cream,
    'Head',
    { sides: 26, shape: tilt },
  );
  mesh.lathe(
    [
      [1.847, 0.211, 0.181],
      [1.856, 0.215, 0.186],
      [1.864, 0.212, 0.183],
    ],
    red,
    'Head',
    { sides: 28, shape: tilt },
  );
  const visor = [];
  for (let i = 0; i <= 20; i++) {
    const u = -1 + i / 10,
      span = Math.sqrt(Math.max(0, 1 - u * u));
    const x = 0.211 * u,
      z = -0.038 - 0.153 * span,
      y = 1.87 + 0.024 * u;
    const edgeZ = z - 0.076 * span;
    const section = [
      [x, y, z],
      [x, y - 0.01 * span - 0.002, edgeZ],
      [x, y - 0.019 * span - 0.003, edgeZ],
      [x, y - 0.008, z],
    ];
    const ids = section.map(([px, py, pz], j) =>
      mesh.vertex({ x: px, y: py, z: pz }, j < 2 ? navy : ink, 'Head'),
    );
    if (visor.length) {
      const previous = visor.at(-1);
      for (let k = 0; k < 4; k++) {
        const next = (k + 1) % 4;
        mesh.index.push(previous[k], ids[k], previous[next], previous[next], ids[k], ids[next]);
      }
    }
    visor.push(ids);
  }
  mesh.plate(
    [
      [-0.045, 1.929, -0.204],
      [0.004, 1.965, -0.197],
      [0.069, 1.951, -0.193],
      [0.047, 1.925, -0.207],
      [0.003, 1.902, -0.213],
    ],
    front,
    0.008,
    ochre,
    'Head',
  );
  mesh.plate(
    [
      [-0.031, 1.936, -0.215],
      [0.003, 1.927, -0.224],
      [0.048, 1.946, -0.212],
      [0.018, 1.92, -0.222],
      [0.001, 1.914, -0.225],
    ],
    front,
    0.003,
    cream,
    'Head',
  );
  mesh.sweep(
    [
      [-0.146, 1.834, -0.17, 0.003],
      [-0.112, 1.834, -0.185, 0.007],
      [-0.081, 1.824, -0.195, 0.002],
    ],
    hairLight,
    'Head',
    { sides: 6 },
  );
}

function sleevesAndLegs(mesh, s, side) {
  const arm = 'Arm.' + side,
    elbow = 'Elbow.' + side,
    hand = 'Hand.' + side;
  const thigh = 'Thigh.' + side,
    knee = 'Knee.' + side,
    foot = 'Foot.' + side;
  const bend = (p) => blend(knee, thigh, MathUtils.smoothstep(p.y, 0.37, 0.53));
  mesh.lathe(
    [
      [0.19, 0.064, 0.065, s * 0.147, 0.016],
      [0.314, 0.065, 0.078, s * 0.148, 0.012],
      [0.39, 0.077, 0.074, s * 0.148, -0.002],
      [0.432, 0.079, 0.077, s * 0.148, -0.012],
      [0.46, 0.078, 0.083, s * 0.147, -0.015],
      [0.487, 0.08, 0.085, s * 0.145, -0.013],
      [0.529, 0.084, 0.085, s * 0.143, 0.001],
      [0.671, 0.089, 0.093, s * 0.135, 0.005],
    ],
    cream,
    bend,
  );
  mesh.lathe(
    [
      [0.53, 0.102, 0.097, s * 0.144, -0.007],
      [0.554, 0.116, 0.11, s * 0.143, -0.004],
      [0.62, 0.13, 0.125, s * 0.142, 0.002],
      [0.745, 0.138, 0.135, s * 0.13, 0.005],
      [0.892, 0.121, 0.115, s * 0.124, 0],
    ],
    navy,
    thigh,
  );
  mesh.lathe(
    [
      [0.526, 0.105, 0.101, s * 0.144, -0.007],
      [0.543, 0.116, 0.11, s * 0.143, -0.004],
      [0.564, 0.121, 0.115, s * 0.143, -0.003],
    ],
    indigo,
    thigh,
  );
  const ankle = (p) => blend(foot, knee, MathUtils.smoothstep(p.y, 0.095, 0.205));
  mesh.lathe(
    [
      [0.011, 0.09, 0.144, s * 0.147, -0.052],
      [0.028, 0.105, 0.177, s * 0.147, -0.069],
      [0.065, 0.104, 0.173, s * 0.147, -0.069],
      [0.106, 0.093, 0.127, s * 0.147, -0.038],
      [0.149, 0.079, 0.09, s * 0.147, 0.001],
      [0.19, 0.077, 0.085, s * 0.147, 0.012],
      [0.235, 0.087, 0.088, s * 0.147, 0.012],
    ],
    '#704a3e',
    ankle,
  );
  mesh.lathe(
    [
      [0, 0.093, 0.149, s * 0.147, -0.058],
      [0.016, 0.106, 0.18, s * 0.147, -0.069],
      [0.04, 0.106, 0.177, s * 0.147, -0.069],
    ],
    '#3a3442',
    foot,
  );
  mesh.lathe(
    [
      [0.205, 0.082, 0.087, s * 0.147, 0.011],
      [0.22, 0.091, 0.092, s * 0.147, 0.012],
      [0.239, 0.087, 0.089, s * 0.147, 0.013],
    ],
    ochre,
    knee,
  );
  const flex = (p) => blend(elbow, arm, MathUtils.smoothstep(p.y, 1.07, 1.23));
  mesh.lathe(
    [
      [0.906, 0.045, 0.049, s * 0.403, -0.038],
      [0.934, 0.047, 0.052, s * 0.398, -0.032],
      [1.022, 0.062, 0.061, s * 0.381, -0.014],
      [1.086, 0.062, 0.064, s * 0.363, -0.002],
      [1.144, 0.061, 0.064, s * 0.351, 0.005],
      [1.21, 0.073, 0.072, s * 0.332, 0.004],
    ],
    skin,
    flex,
  );
  mesh.oval([s * 0.409, 0.874, -0.048], [0.053, 0.075, 0.045], skin, hand);
  mesh.oval([s * 0.375, 0.877, -0.079], [0.025, 0.042, 0.027], skin, hand, 8);
  mesh.lathe(
    [
      [1.092, 0.097, 0.09, s * 0.357, 0.004],
      [1.114, 0.106, 0.099, s * 0.351, 0.005],
      [1.192, 0.107, 0.105, s * 0.336, 0.004],
      [1.31, 0.114, 0.112, s * 0.309, 0.006],
      [1.412, 0.105, 0.106, s * 0.25, 0.002],
      [1.451, 0.061, 0.065, s * 0.235, 0.001],
    ],
    indigo,
    flex,
  );
  mesh.lathe(
    [
      [1.087, 0.098, 0.092, s * 0.357, 0.005],
      [1.099, 0.108, 0.102, s * 0.356, 0.005],
      [1.131, 0.112, 0.105, s * 0.349, 0.005],
    ],
    cream,
    flex,
  );
  mesh.lathe(
    [
      [1.108, 0.11, 0.104, s * 0.354, 0.005],
      [1.115, 0.112, 0.106, s * 0.352, 0.005],
    ],
    '#a4c5bd',
    flex,
  );
}

function uniform(mesh) {
  mesh.lathe(
    [
      [0.753, 0.244, 0.161],
      [0.783, 0.254, 0.164],
      [0.91, 0.236, 0.147],
      [1.015, 0.187, 0.139],
      [1.127, 0.18, 0.136],
      [1.267, 0.211, 0.147],
      [1.377, 0.251, 0.142],
      [1.433, 0.236, 0.125],
      [1.468, 0.135, 0.099],
    ],
    indigo,
    torso,
    {
      sides: 22,
      shape(p, a, row) {
        if (row < 2) p.y += 0.026 * Math.cos(2 * a);
      },
    },
  );
  mesh.lathe(
    [
      [0.781, 0.254, 0.167],
      [0.802, 0.253, 0.166],
      [0.819, 0.25, 0.164],
    ],
    '#809da5',
    torso,
    {
      sides: 22,
      shape(p, a) {
        p.y += 0.026 * Math.cos(2 * a);
      },
    },
  );
  mesh.lathe(
    [
      [0.964, 0.203, 0.151],
      [0.983, 0.204, 0.155],
      [1.035, 0.19, 0.145],
    ],
    navy,
    torso,
  );
  // A wrapped sailor collar follows the chest roll all around the shoulder.
  // The pointed front and shorter back leave a readable V over the indigo uniform.
  function collarStrip(stops, outset, color) {
    const profile = [
      [1.22, 0.2, 0.145],
      [1.267, 0.211, 0.147],
      [1.377, 0.251, 0.142],
      [1.433, 0.236, 0.125],
      [1.468, 0.135, 0.099],
      [1.477, 0.119, 0.095],
    ];
    const count = 40;
    let previous;
    for (const t of stops) {
      const ids = [];
      for (let i = 0; i < count; i++) {
        const a = (i * Math.PI * 2) / count,
          sin = Math.sin(a);
        const point = 0.165 * Math.max(0, -sin) ** 3 + 0.113 * Math.max(0, sin) ** 2;
        const y = MathUtils.lerp(1.477, 1.407 - point, t);
        const high = profile.findIndex((r) => r[0] >= y),
          to = profile[high],
          from = profile[Math.max(0, high - 1)];
        const travel = (y - from[0]) / (to[0] - from[0] || 1);
        const rx = MathUtils.lerp(from[1], to[1], travel) + outset;
        const rz = MathUtils.lerp(from[2], to[2], travel) + outset;
        ids.push(mesh.vertex(new Vector3(rx * Math.cos(a), y, rz * sin), color, torso));
      }
      if (previous)
        for (let i = 0; i < count; i++) {
          const j = (i + 1) % count;
          mesh.index.push(previous[i], previous[j], ids[i], ids[i], previous[j], ids[j]);
        }
      previous = ids;
    }
  }
  collarStrip([0, 0.19, 0.35, 0.5, 0.7, 0.86, 1], 0.012, cream);
  collarStrip([0.878, 0.91], 0.014, '#83a1a0');
  mesh.lathe(
    [
      [1.445, 0.134, 0.115],
      [1.461, 0.153, 0.124],
      [1.494, 0.142, 0.119],
      [1.514, 0.111, 0.097],
    ],
    red,
    'Chest',
  );
  mesh.oval([0.034, 1.43, -0.124], [0.046, 0.04, 0.037], red, 'Chest', 9);
  mesh.plate(
    [
      [0.023, 1.43, -0.131],
      [0.056, 1.421, -0.154],
      [0.08, 1.346, -0.161],
      [0.061, 1.313, -0.171],
      [0.034, 1.339, -0.171],
    ],
    front,
    0.006,
    coral,
    'Chest',
  );
  mesh.plate(
    [
      [0.018, 1.423, -0.14],
      [0.04, 1.407, -0.153],
      [0.013, 1.33, -0.166],
      [-0.026, 1.305, -0.165],
      [-0.031, 1.347, -0.167],
    ],
    front,
    0.005,
    red,
    'Chest',
  );
  // The harness crosses the chest and connects physically to both corners of the mailbag.
  mesh.sweep(
    [
      [-0.19, 1.437, -0.076, 0.035, 0.012],
      [-0.13, 1.365, -0.143, 0.036, 0.012],
      [0, 1.237, -0.166, 0.039, 0.013],
      [0.128, 1.102, -0.132, 0.038, 0.012],
      [0.183, 1.018, -0.074, 0.036, 0.012],
      [0.21, 0.995, 0.063, 0.032, 0.012],
    ],
    '#8c563f',
    torso,
    { sides: 7, across: [1, 0, 0] },
  );
  mesh.plate(
    [
      [0.058, 1.214, -0.172],
      [0.11, 1.189, -0.156],
      [0.09, 1.161, -0.167],
      [0.04, 1.184, -0.179],
    ],
    front,
    0.005,
    ochre,
    torso,
  );
  mesh.sweep(
    [
      [-0.19, 1.437, -0.076, 0.034, 0.012],
      [-0.18, 1.461, 0.005, 0.035, 0.012],
      [-0.156, 1.426, 0.102, 0.035, 0.012],
      [-0.116, 1.326, 0.173, 0.036, 0.012],
      [0.015, 1.164, 0.182, 0.036, 0.012],
      [0.19, 1.006, 0.106, 0.035, 0.012],
    ],
    '#86543c',
    torso,
    { sides: 7, across: [1, 0, 0] },
  );
  // Broad back-facing flap, dark gusset, letter corner and red wax seal read as one prop.
  const bag = 'Spine';
  const bagPoint = (x, y, z) => new Vector3(0.055 + x, 0.994 + y - 0.16 * x, z);
  const bodyLayers = [
    [0.096, 0.176, 0.099],
    [0.113, 0.198, 0.125],
    [0.243, 0.198, 0.125],
    [0.257, 0.179, 0.11],
  ];
  const body = bodyLayers.map(([z, w, h]) =>
    [
      [-w + 0.028, h],
      [w - 0.028, h],
      [w, h - 0.025],
      [w, -h + 0.026],
      [w - 0.027, -h],
      [-w + 0.027, -h],
      [-w, -h + 0.026],
      [-w, h - 0.025],
    ].map(([x, y]) => bagPoint(x, y, z)),
  );
  mesh.surface(body, '#a56440', bag);
  const flap = (coordinates, z, relief, color) =>
    mesh.plate(
      coordinates.map(([x, y]) => bagPoint(x, y, z).toArray()),
      back,
      relief,
      color,
      bag,
    );
  flap(
    [
      [-0.19, 0.109],
      [0.19, 0.109],
      [0.192, 0.013],
      [0.17, -0.05],
      [-0.165, -0.05],
      [-0.19, -0.018],
    ],
    0.26,
    0.003,
    ochre,
  );
  flap(
    [
      [-0.17, 0.104],
      [0.169, 0.104],
      [0.032, -0.017],
      [0, -0.032],
      [-0.035, -0.016],
    ],
    0.267,
    0.002,
    '#eed19a',
  );
  mesh.oval(bagPoint(0.004, -0.029, 0.274).toArray(), [0.024, 0.024, 0.008], red, bag, 12);
  flap(
    [
      [-0.145, 0.113],
      [-0.122, 0.187],
      [-0.008, 0.17],
      [-0.015, 0.113],
    ],
    0.18,
    0.003,
    cream,
  );
  // Wind lifts the two ribbon tails into distinct shapes behind the left elbow.
  mesh.sweep(
    [
      [-0.103, 1.466, 0.088, 0.035, 0.014],
      [-0.18, 1.431, 0.147, 0.05, 0.014],
      [-0.24, 1.369, 0.176, 0.046, 0.012],
      [-0.293, 1.353, 0.181, 0.022, 0.009],
    ],
    coral,
    'Cape',
    { across: [1, 0, 0] },
  );
  mesh.sweep(
    [
      [-0.115, 1.461, 0.097, 0.033, 0.013],
      [-0.156, 1.391, 0.153, 0.043, 0.013],
      [-0.163, 1.313, 0.186, 0.041, 0.012],
      [-0.196, 1.276, 0.201, 0.021, 0.008],
    ],
    red,
    'Cape',
    { across: [1, 0, 0] },
  );
}

export function sculptCourier(mesh) {
  uniform(mesh);
  for (const [s, side] of [
    [1, 'R'],
    [-1, 'L'],
  ])
    sleevesAndLegs(mesh, s, side);
  const patch = face(mesh);
  capAndHair(mesh);
  return patch;
}
