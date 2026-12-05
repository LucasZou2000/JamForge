// Both profiles are wrist-bound. The offsets are from the centre of the palm in bind
// space (+Y up, +Z towards the knuckles); changing the thumb alone opens the hand.
const hands = {
  grip: {
    palm: [0.070, 0.082, 0.061],
    thumb: [0.027, 0.048, 0.024],
    offset: [-0.038, 0.002, 0.044],
    palmSides: 14, thumbSides: 14,
  },
  relaxed: {
    palm: [0.080, 0.072, 0.070],
    thumb: [0.027, 0.039, 0.025],
    offset: [-0.057, -0.012, 0.036],
    palmSides: 12, thumbSides: 8,
  },
};

export function addRoundHand(sculpt, { pose, center, color, bone, mirror = false }) {
  const { palm, thumb, offset, palmSides, thumbSides } = hands[pose];
  const thumbCenter = [
    center[0] + (mirror ? -offset[0] : offset[0]),
    center[1] + offset[1],
    center[2] + offset[2],
  ];
  sculpt.oval(center, palm, color, bone, palmSides);
  sculpt.oval(thumbCenter, thumb, color, bone, thumbSides);
}
