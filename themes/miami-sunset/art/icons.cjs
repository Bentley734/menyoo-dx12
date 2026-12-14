// 24-unit grid. Each slot has an outline and one bright detail.
// The dark keyline keeps light icons clear even on a light highlight.
const { Path2D } = require('@napi-rs/canvas');
const slots = {
  player: [
    'M4 20 C4 12 20 12 20 20 Z',
    'M16 7.5 A4 4 0 1 1 8 7.5 A4 4 0 1 1 16 7.5 Z'
  ],
  peds: [
    'M2.4 19.6 C2.6 12 15.3 12 15.6 19.6 Z M12.6 8 A3.6 3.6 0 1 1 5.4 8 A3.6 3.6 0 1 1 12.6 8 Z',
    'M15.6 5 Q21.6 8 15.6 11 M17.7 14 Q21.5 15 21.5 19.5 H19.5'
  ],
  vehicle: [
    'M3 16.5 V13.5 Q3 11 5 10 L7 5.8 Q7.4 5 9 5 H15 Q16.6 5 17 5.8 L19 10 Q21 11 21 13.5 V16.5 Q21 18 19 18 H5 Q3 18 3 16.5 Z M5 10 H19 M5.5 18 V20 M18.5 18 V20',
    'M6 13.9 L8 14.25 M16 14.25 L18 13.9'
  ],
  weapons: [
    'M12 2.5 C14 4 18 5 20 5.5 C20.2 13.3 19.4 17.6 12 21.5 C4.6 17.6 3.8 13.3 4 5.5 C6 5 10 4 12 2.5 Z',
    'M12 8 V15 M8.5 11.5 H15.5'
  ],
  teleport: [
    'M12 21 C10 18 4.9 13.6 4.9 9.8 A7.1 7.1 0 1 1 19.1 9.8 C19.1 13.6 14 18 12 21 Z',
    'M14.45 9.8 A2.45 2.45 0 1 1 9.55 9.8 A2.45 2.45 0 1 1 14.45 9.8 Z'
  ],
  wardrobe: [
    'M12 10 L2.8 16 Q1 18.5 4.5 18.5 H19.5 Q23 18.5 21.2 16 Z',
    'M9 6.2 A3 3 0 1 1 13.6 8.5 Q12 9.3 12 10'
  ],
  spooner: [
    'M12 2 L21 7 V17 L12 22 L3 17 V7 Z',
    'M3.5 7.4 L12 12.2 L20.5 7.4 M12 12.2 V21.3'
  ],
  world: [
    'M21.3 12 A9.3 9.3 0 1 1 2.7 12 A9.3 9.3 0 1 1 21.3 12 Z M3 12 H21',
    'M12 3 C6.4 7.5 6.4 16.5 12 21 C17.6 16.5 17.6 7.5 12 3 Z'
  ],
  time: [
    'M21.3 12 A9.3 9.3 0 1 1 2.7 12 A9.3 9.3 0 1 1 21.3 12 Z',
    'M12 6.5 V12 L16 14.4'
  ],
  water: [
    'M2.6 13 Q4.6 14.7 7 13 T11.8 13 T16.6 13 T21.4 13 M2.6 18 Q4.6 19.7 7 18 T11.8 18 T16.6 18 T21.4 18',
    'M6.6 9 A5.55 5.55 0 0 1 17.4 9'
  ],
  zombie: [
    'M7.5 16.6 C-1 13 3 3 12 3 C21 3 25 13 16.5 16.6 V20.5 H7.5 Z M12 18 V20.5',
    'M8 10.2 L9.4 11.6 M14.6 11.6 L16 10.2'
  ],
  search: [
    'M17.7 10.65 A7.05 7.05 0 1 1 3.6 10.65 A7.05 7.05 0 1 1 17.7 10.65 Z',
    'M15.8 15.8 L21 21'
  ],
  settings: [
    'M3 6 H6 M12 6 H21 M3 12 H13 M19 12 H21 M3 18 H5 M11 18 H21',
    'M11 6 A2.1 2.1 0 1 1 6.8 6 A2.1 2.1 0 1 1 11 6 M18 12 A2.1 2.1 0 1 1 13.8 12 A2.1 2.1 0 1 1 18 12 M10.2 18 A2.1 2.1 0 1 1 6 18 A2.1 2.1 0 1 1 10.2 18'
  ],
  vision: [
    'M2 12 C7 2 17 2 22 12 C17 22 7 22 2 12 Z',
    'M15.1 12 A3.1 3.1 0 1 1 8.9 12 A3.1 3.1 0 1 1 15.1 12 Z'
  ],
  anims: [
    'M3 8 H21 V19 Q21 21 19 21 H5 Q3 21 3 19 Z M3 8 L2.5 5 L20 2.4 L20.6 5.2',
    'M10.4 11.7 L15 14.5 L10.4 17.3 Z'
  ],
  stats: [
    'M4 20 V12 M20 20 V8 M12 20 V4',
    'M8 20 V15 M16 20 V11'
  ],
  missions: [
    'M8 5 H5 Q4 5 4 7 V19 Q4 21 6 21 H18 Q20 21 20 19 V7 Q20 5 19 5 H16 M8 3 H16 V7 H8 Z',
    'M8.6 13.7 L11 16 L15.8 11'
  ],
  misc: [
    'M3 3 H10 V10 H3 Z M3 14 H10 V21 H3 Z M14 14 H21 V21 H14 Z',
    'M17.6 2.6 L21.5 6.5 L17.6 10.4 L13.7 6.5 Z'
  ],
  plugins: [
    'M4 4 H9 A3 3 0 1 0 15 4 H20 V9 A3 3 0 1 0 20 15 V20 H15 A3 3 0 1 0 9 20 H4 V15',
    'M4 15 A3 3 0 1 0 4 9 V4'
  ]
};

function drawIcon(ctx,name) {
  const [outline,highlight]=slots[name].map(d=>new Path2D(d));
  ctx.lineCap='round';
  ctx.lineJoin='round';
  ctx.lineWidth=3.3;
  ctx.strokeStyle='#120e35e6';
  ctx.stroke(outline);
  ctx.stroke(highlight);
  ctx.lineWidth=2;
  ctx.strokeStyle='#fff0e5';
  ctx.stroke(outline);
  ctx.strokeStyle='#ff6999';
  ctx.stroke(highlight);
}
module.exports = { drawIcon, slots };
