'use strict';
/* Exercise library and form pictures. Every figure is drawn from joint positions below.
   Angles are in degrees: 0 points right, 90 down, -90 up. Figures face right unless lying down.
   A pose fixes one point (hip, foot, toe or knee) and gives t (torso), l/m (near/far leg), a/b (near/far arm).
   A limb is [upper angle, lower angle], or { h: [x, y], e: 1 or -1 } to reach a point with the joint bent that way.
   Arms that go out to the side look shorter from the side, so those give the elbow itself: { e: [x, y], h: [x, y] }. */
const LEN = { t: 46, ua: 26, fa: 25, th: 36, sh: 36, ft: 13 };
const FLOOR = 150, UP = [90, 90];
const stand = (o = {}) => ({ foot: [95, 146], t: -90, l: UP, a: [88, 82], ...o });
const seat = (o = {}) => ({ hip: [85, 108], t: -92, l: { h: [122, 146], e: -1 }, a: [90, 60], ...o });
const LYING = { hip: [115, 92], t: 180, l: { h: [150, 146], e: -1 } };
const SEAT = [['pad', 68, 118, 102, 118], ['post', 85, 120, 85, 148]], SEATBACK = [...SEAT, ['pad', 70, 112, 70, 62]], BENCH = [['pad', 48, 103, 124, 103], ['post', 60, 105, 60, 148], ['post', 112, 105, 112, 148]];
const TREAD = [['pad', 40, 150, 152, 150], ['post', 150, 148, 158, 64], ['pad', 146, 64, 162, 64]], BIKE = [['post', 72, 88, 84, 128], ['pad', 58, 86, 86, 86], ['post', 84, 128, 140, 128], ['post', 136, 128, 132, 64], ['pad', 126, 64, 142, 60], ['dot', 146, 130, 17], ['post', 84, 128, 76, 149]];
// For moves that go round and round: near and far limbs change places, then change back.
const swap = (o, l, m, a, b, armsOnly) => [{ ...o, l, m, a, b }, armsOnly ? { ...o, l, m, a: b, b: a } : { ...o, l: m, m: l, a: b, b: a }, { ...o, l, m, a, b }];
const pedal = (o, a, b = a) => [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const x = i * Math.PI / 4, at = d => ({ h: [96 + 14 * Math.cos(x + d), 116 + 14 * Math.sin(x + d)], e: -1 }), k = (1 + Math.cos(x)) / 2, hand = (p, q) => ({ h: [q[0] + (p[0] - q[0]) * k, q[1] + (p[1] - q[1]) * k], e: 1 }); return { ...o, l: at(0), m: at(Math.PI), a: hand(a, b), b: hand(b, a) }; });
const ONE = { hip: [95, 74], t: -90, m: UP, a: [88, 82] }; // standing on the far leg
const T = {
  squat: { f: [stand({ t: -86, a: [115, -75] }), stand({ t: -58, l: [6, 110], a: [142, -48] })], at: 'back', c: ['Feet about shoulder width, whole foot down', 'Sit down between your hips, knees in line with toes', 'Keep your chest up and drive the floor away'] },
  frontsquat: { f: [stand({ t: -88, a: [-5, -160] }), stand({ t: -70, l: [6, 112], a: [5, -150] })], at: 'chest', c: ['Rest the weight on the front of your shoulders', 'Keep elbows high the whole time', 'Sit straight down and stay tall'] },
  goblet: { f: [stand({ t: -88, a: { e: [104, 53], h: [112, 33] } }), stand({ t: -68, l: [6, 112], a: { e: [103, 89], h: [107, 67] } })], c: ['Hold the weight close to your chest', 'Sit down between your knees', 'Keep heels down and chest tall'] },
  airsquat: { f: [stand({ t: -88, a: [80, 70] }), stand({ t: -58, l: [6, 110], a: [0, -5] })], c: ['Feet about shoulder width', 'Reach forward as you sit back and down', 'Heels stay on the floor'] },
  hack: { f: [{ foot: [120, 138], t: -115, l: [65, 65], a: [70, -60] }, { foot: [120, 138], t: -115, l: [12, 118], a: [70, -60] }], p: [['pad', 52, 8, 92, 94], ['pad', 108, 146, 146, 134]], c: ['Back and hips flat on the pad', 'Lower until thighs are about level with the plate', 'Push through your whole foot, do not snap the knees'] },
  legpress: { f: [{ hip: [72, 122], t: -145, l: [-42, -26], a: [60, 20] }, { hip: [72, 122], t: -145, l: [-88, 20], a: [60, 20] }], p: [['pad', 28, 92, 74, 134]], at: 'sole', c: ['Hips and lower back stay on the seat', 'Lower under control until knees are well bent', 'Press through the whole foot, stop just short of locking'] },
  wallsit: { f: [{ hip: [70, 110], t: -90, l: [0, 90], a: [80, 60] }], p: [['pad', 57, 20, 57, 146]], c: ['Back flat on the wall', 'Thighs level, knees over ankles', 'Breathe and hold'] },
  deadlift: { f: [stand({ t: -30, l: [30, 105], a: [98, 98] }), stand({ a: [86, 86] })], pr: 21, c: ['Bar over the middle of your foot', 'Flat back and tight arms before you pull', 'Push the floor away and stand tall, bar close to your legs'] },
  rdl: { f: [stand({ a: [86, 86] }), stand({ t: -12, l: [68, 94], a: [94, 94] })], c: ['Soft knees, then push your hips back', 'Slide the weight down close to your legs', 'Stop when your hamstrings are tight and your back is still flat'] },
  morning: { f: [stand({ a: [115, -75] }), stand({ t: -18, l: [68, 94], a: [180, -10] })], at: 'back', c: ['Start light, bar across your upper back', 'Push hips back with soft knees', 'Keep your back flat and stop before it rounds'] },
  swing: { f: [stand({ t: -20, l: [58, 98], a: [118, 122] }), stand({ a: [0, 0] })], c: ['Hinge at the hips, do not squat', 'Snap your hips forward to float the weight up', 'Arms only guide it, stop at chest height'] },
  pullthrough: { f: [stand({ t: -14, l: [66, 95], a: [112, 118] }), stand({ a: [80, 80] })], from: [18, 132], c: ['Face away from the cable, rope between your legs', 'Push hips back until hamstrings are tight', 'Squeeze your glutes to stand tall'] },
  backext: { f: [{ hip: [105, 86], t: 42, l: [132, 132], a: [185, 60] }, { hip: [105, 86], t: -46, l: [132, 132], a: [80, -40] }], p: [['pad', 92, 98, 110, 80], ['post', 104, 92, 120, 148]], c: ['Pad just below your hip bones', 'Lower with a flat back', 'Rise until your body is one straight line, no further'] },
  row: { f: [stand({ t: -24, l: [62, 97], a: [92, 92] }), stand({ t: -24, l: [62, 97], a: [172, 72] })], c: ['Hinge forward with a flat back', 'Pull your elbows back towards your hips', 'Lower slowly and keep your body still'] },
  dbrow: { f: [{ hip: [80, 82], t: -10, l: { h: [72, 146], e: -1 }, m: [80, 185], a: [90, 90], b: [70, 80] }, { hip: [80, 82], t: -10, l: { h: [72, 146], e: -1 }, m: [80, 185], a: [182, 88], b: [70, 80] }], p: [['pad', 48, 122, 150, 122], ['post', 62, 124, 62, 148], ['post', 138, 124, 138, 148]], c: ['One hand and knee on the bench, back flat', 'Pull your elbow towards your hip', 'Do not twist your body to lift'] },
  chestrow: { f: [{ hip: [76, 98], t: -42, l: [138, 138], a: [90, 90] }, { hip: [76, 98], t: -42, l: [138, 138], a: [165, 72] }], p: [['pad', 84, 109, 114, 82], ['post', 98, 98, 98, 148]], c: ['Chest stays on the pad', 'Pull elbows back and squeeze your shoulder blades', 'Lower until your arms are straight'] },
  cablerow: { f: [{ hip: [65, 112], t: -86, l: { h: [130, 128], e: -1 }, a: { h: [118, 78], e: 1 } }, { hip: [65, 112], t: -94, l: { h: [130, 128], e: -1 }, a: { e: [54, 90], h: [78, 90] } }], from: [188, 84], p: [['pad', 44, 122, 88, 122], ['post', 66, 124, 66, 148], ['pad', 138, 112, 138, 146]], c: ['Sit tall with soft knees', 'Pull the handle to your stomach', 'Lead with your elbows and do not rock back'] },
  invrow: { f: [{ foot: [176, 142], t: 190, l: [10, 10], a: { h: [82, 75], e: -1 } }, { foot: [176, 142], t: 208, l: [28, 28], a: { e: [78, 100], h: [82, 75] } }], p: [['dot', 82, 75, 4]], c: ['Body in one straight line, heels down', 'Pull your chest to the bar', 'Lower until your arms are straight'] },
  pulldown: { f: [seat({ t: -96, a: { h: [98, 14], e: 1 } }), seat({ t: -104, a: { e: [82, 83], h: [93, 59] } })], from: [104, -36], p: [...SEAT, ['pad', 94, 98, 112, 98]], c: ['Thighs locked under the pad', 'Pull your elbows down to your sides, bar to upper chest', 'Let it rise slowly until your arms are long'] },
  straightarm: { f: [stand({ t: -68, l: [80, 95], a: [-28, -28] }), stand({ t: -76, l: [84, 94], a: [72, 72] })], from: [172, -30], c: ['Lean forward slightly with soft knees', 'Arms stay almost straight', 'Sweep the bar down to your thighs using your back'] },
  pullup: { f: [{ hip: [96, 92], t: -88, l: [80, 155], a: { h: [104, -4], e: 1 } }, { hip: [94, 57], t: -96, l: [80, 155], a: { e: [97, 21], h: [104, -4] } }], p: [['dot', 104, -4, 4]], c: ['Start from a full hang', 'Pull your elbows down until your chin clears the bar', 'Lower all the way, without swinging'] },
  pullover: { f: [{ ...LYING, a: [-85, -85] }, { ...LYING, a: [-165, -170] }], p: BENCH, c: ['Upper back on the bench, ribs down', 'Lower the weight behind your head with soft elbows', 'Pull back over your chest'] },
  ohp: { f: [stand({ a: { e: [103, 49], h: [107, 25] } }), stand({ a: { h: [97, -22], e: 1 } })], c: ['Squeeze your glutes and keep ribs down', 'Press straight up, moving your head out of the way', 'Finish with the weight over your ears'] },
  seatpress: { f: [seat({ a: { e: [89, 69], h: [89, 44] } }), seat({ a: { h: [86, 12], e: 1 } })], p: SEATBACK, c: ['Back against the pad, feet flat', 'Start with hands level with your ears', 'Press up without arching your lower back'] },
  pushpress: { f: [stand({ t: -88, l: [62, 112], a: { e: [101, 56], h: [105, 32] } }), stand({ a: { h: [97, -22], e: 1 } })], c: ['Dip a few inches with your chest up', 'Drive hard through your legs', 'Finish the press with your arms'] },
  uprow: { f: [stand({ a: { h: [104, 78], e: -1 } }), stand({ a: { e: [101, 22], h: [107, 44] } })], c: ['Hands about shoulder width', 'Lead with your elbows', 'Stop at chest height if your shoulders pinch'] },
  shrug: { v: 'front', f: [{ a: [84, 88], u: 0 }, { a: [84, 88], u: 8 }], c: ['Stand tall with long arms', 'Lift your shoulders straight up to your ears', 'Pause, then lower slowly. No rolling'] },
  lateral: { v: 'front', f: [{ a: [82, 86] }, { a: [6, 10] }], c: ['Slight bend in your elbows', 'Lift out to the sides, leading with your elbows', 'Stop at shoulder height and lower slowly'] },
  frontraise: { f: [stand({ a: [82, 80] }), stand({ a: [-2, -5] })], c: ['Soft elbows, body still', 'Raise to shoulder height', 'Lower slower than you lift'] },
  jack: { v: 'front', f: [{ a: [80, 84], s: 0 }, { a: [-58, -76], s: 24 }], c: ['Land softly on the balls of your feet', 'Arms and legs move together', 'Keep a steady rhythm'] },
  abduct: { v: 'front', f: [{ a: [70, 110], one: 0 }, { a: [70, 110], one: 38 }], c: ['Stand tall and hold something for balance', 'Lift your leg out to the side without leaning', 'Lower slowly'] },
  fly: { v: 'top', f: [{ a: [8, -14] }, { a: [-62, -118] }], c: ['Slight bend in your elbows, held the whole way', 'Bring your hands together like hugging a tree', 'Open until you feel a stretch, no further'] },
  reardelt: { v: 'top', f: [{ a: [-74, -88] }, { a: [2, -4] }], c: ['Keep a soft bend in your elbows', 'Open your arms wide using the back of your shoulders', 'Do not shrug or swing'] },
  twist: { v: 'top', f: [{ a: [-68, -122], r: -42 }, { a: [-68, -122], r: 42 }], c: ['Brace your stomach before you move', 'Turn your ribs, not just your arms', 'Move slowly from side to side'] },
  pallof: { v: 'top', f: [{ a: [-20, -165] }, { a: [-68, -112] }], from: [0, 70], c: ['Stand side-on to the cable', 'Press straight out from your chest', 'Do not let it turn you'] },
  kneesout: { v: 'top', f: [{ a: [40, 120], g: 6 }, { a: [40, 120], g: 38 }], c: ['Sit tall with your back on the pad', 'Push your knees apart using the side of your hips', 'Return slowly'] },
  kneesin: { v: 'top', f: [{ a: [40, 120], g: 38 }, { a: [40, 120], g: 6 }], c: ['Sit tall with your back on the pad', 'Squeeze your knees together', 'Open slowly, only as far as is comfortable'] },
  facepull: { f: [stand({ t: -92, a: [-8, -8] }), stand({ t: -94, a: { e: [83, 24], h: [103, 12] } })], from: [190, 4], c: ['Cable at about face height', 'Pull towards your eyes with elbows high', 'Finish with hands beside your ears'] },
  bench: { f: [{ ...LYING, a: { e: [71, 67], h: [70, 42] } }, { ...LYING, a: { e: [81, 106], h: [83, 81] } }], p: BENCH, c: ['Feet flat, shoulder blades squeezed together', 'Lower to mid chest, elbows slightly tucked', 'Press up and slightly back over your shoulders'] },
  incline: { f: [{ hip: [112, 112], t: -142, l: { h: [146, 146], e: -1 }, a: { e: [78, 58], h: [78, 33] } }, { hip: [112, 112], t: -142, l: { h: [146, 146], e: -1 }, a: { e: [87, 102], h: [90, 78] } }], p: [['pad', 62, 82, 104, 119], ['pad', 104, 121, 128, 121], ['post', 84, 104, 84, 148], ['post', 116, 123, 116, 148]], c: ['Bench at about 30 degrees', 'Lower to your upper chest', 'Press straight up towards the ceiling'] },
  decline: { f: [{ hip: [118, 84], t: 164, l: { h: [160, 112], e: -1 }, a: { e: [76, 72], h: [76, 47] } }, { hip: [118, 84], t: 164, l: { h: [160, 112], e: -1 }, a: { e: [85, 105], h: [87, 80] } }], p: [['pad', 52, 112, 126, 92], ['post', 64, 112, 64, 148], ['post', 116, 98, 116, 148]], c: ['Hook your feet in first', 'Lower to your lower chest', 'Press straight up and stay tight'] },
  machpress: { f: [seat({ a: { e: [76, 77], h: [100, 73] } }), seat({ a: { e: [106, 69], h: [131, 70] } })], p: SEATBACK, c: ['Handles level with mid chest', 'Shoulders stay back on the pad', 'Press forward, return slowly'] },
  pushup: { f: [{ foot: [166, 140], t: 204, l: [24, 24], a: { e: [59, 119], h: [60, 146] } }, { foot: [166, 140], t: 188, l: [8, 8], a: { e: [65, 121], h: [60, 146] } }], c: ['Hands just wider than your shoulders', 'Body in one straight line from head to heels', 'Lower until your chest is just off the floor'] },
  incpushup: { f: [{ foot: [166, 144], t: 222, l: [42, 42], a: { e: [74, 89], h: [68, 112] } }, { foot: [166, 144], t: 203, l: [23, 23], a: { e: [73, 90], h: [68, 112] } }], p: [['pad', 36, 118, 76, 118], ['post', 56, 120, 56, 148]], c: ['Hands on a bench or box that will not slide', 'Keep your body in one straight line', 'A higher surface makes it easier'] },
  dip: { f: [{ hip: [94, 68], t: -82, l: [88, 150], a: { h: [104, 73], e: 1 } }, { hip: [84, 94], t: -66, l: [88, 150], a: { h: [104, 73], e: 1 } }], p: [['pad', 70, 77, 138, 77], ['post', 134, 79, 134, 148]], c: ['Start tall with locked arms', 'Lower until your upper arms are about level', 'Lean forward for chest, stay upright for triceps'] },
  benchdip: { f: [{ hip: [92, 98], t: -96, l: { h: [152, 146], e: -1 }, a: { h: [76, 102], e: 1 } }, { hip: [92, 124], t: -96, l: { h: [152, 146], e: -1 }, a: { h: [76, 102], e: 1 } }], p: [['pad', 42, 106, 80, 106], ['post', 56, 108, 56, 148]], c: ['Hands on the edge, fingers forward', 'Keep your back close to the bench', 'Go only as low as your shoulders are comfortable'] },
  curl: { f: [stand({ a: [90, 80] }), stand({ a: [80, -58] })], c: ['Elbows stay by your sides', 'Curl without swinging your body', 'Lower all the way, slowly'] },
  inclinecurl: { f: [{ hip: [95, 112], t: -120, l: { h: [132, 146], e: -1 }, a: [98, 88] }, { hip: [95, 112], t: -120, l: { h: [132, 146], e: -1 }, a: [92, -45] }], p: [['pad', 62, 72, 87, 118], ['pad', 87, 121, 112, 121], ['post', 94, 123, 94, 148]], c: ['Lie back and let your arms hang', 'Keep your upper arms still', 'Lower slowly into the stretch'] },
  preacher: { f: [seat({ t: -72, a: [42, 40] }), seat({ t: -72, a: [42, -75] })], p: [...SEAT, ['pad', 106, 72, 128, 92], ['post', 118, 86, 118, 148]], c: ['Armpits against the top of the pad', 'Upper arms stay flat on the pad', 'Lower almost to straight, under control'] },
  conc: { f: [seat({ t: -50, a: [84, 88] }), seat({ t: -50, a: [84, -80] })], p: SEAT, c: ['Rest the back of your arm on your inner thigh', 'Curl without moving your upper arm', 'Squeeze at the top'] },
  wrist: { f: [seat({ t: -58, a: [62, 10], w: 60 }), seat({ t: -58, a: [62, 10], w: -45 })], p: SEAT, c: ['Forearms rest on your thighs', 'Move only at the wrist', 'Use a light weight and go slowly'] },
  pushdown: { f: [stand({ t: -84, a: [92, -38] }), stand({ t: -84, a: [92, 84] })], from: [128, -36], c: ['Pin your elbows to your sides', 'Push down until your arms are straight', 'Let it rise slowly, elbows still'] },
  ohext: { f: [stand({ a: [-82, -222] }), stand({ a: [-86, -88] })], c: ['Upper arms close to your ears', 'Lower the weight behind your head', 'Straighten your arms without arching your back'] },
  skull: { f: [{ ...LYING, a: [-98, -90] }, { ...LYING, a: [-104, -196] }], p: BENCH, c: ['Upper arms stay nearly still', 'Bend at the elbows and lower towards your forehead', 'Straighten your arms smoothly'] },
  kickback: { f: [stand({ t: -20, l: [62, 97], a: [168, 82] }), stand({ t: -20, l: [62, 97], a: [168, 168] })], c: ['Hinge forward, upper arm level with your body', 'Straighten your arm behind you', 'Keep your elbow high and still'] },
  legext: { f: [{ hip: [78, 100], t: -100, l: [2, 98], a: [80, 40] }, { hip: [78, 100], t: -100, l: [2, 4], a: [80, 40] }], p: [['pad', 60, 111, 108, 111], ['pad', 60, 106, 52, 58], ['post', 84, 113, 84, 148]], at: 'ankle', c: ['Knees in line with the machine hinge', 'Straighten your legs and pause at the top', 'Lower slowly'] },
  lyingcurl: { f: [{ hip: [108, 94], t: 180, l: [2, 0], a: { h: [40, 118], e: -1 } }, { hip: [108, 94], t: 180, l: [2, -105], a: { h: [40, 118], e: -1 } }], p: [['pad', 50, 105, 138, 105], ['post', 64, 107, 64, 148], ['post', 126, 107, 126, 148]], at: 'ankle', c: ['Hips stay pressed into the pad', 'Curl your heels towards your glutes', 'Lower slowly to nearly straight'] },
  seatcurl: { f: [{ hip: [78, 100], t: -100, l: [2, 6], a: [80, 40] }, { hip: [78, 100], t: -100, l: [2, 108], a: [80, 40] }], p: [['pad', 60, 111, 108, 111], ['pad', 60, 106, 52, 58], ['post', 84, 113, 84, 148]], at: 'ankle', c: ['Thigh pad snug, back on the seat', 'Pull your heels down and under', 'Return slowly'] },
  nordic: { f: [{ knee: [80, 142], t: -90, l: [90, 178], a: [70, -30] }, { knee: [80, 142], t: -38, l: [142, 178], a: [60, 10] }], c: ['Kneel with your ankles held down', 'Lower as slowly as you can, hips straight', 'Catch yourself with your hands and push back'] },
  calf: { f: [{ toe: [104, 138], g: -12, t: -90, l: UP, a: [88, 82] }, { toe: [104, 138], g: 62, t: -90, l: UP, a: [88, 82] }], p: [['pad', 96, 144, 126, 144]], c: ['Balls of your feet on the edge', 'Drop your heels for a full stretch', 'Rise as high as you can and pause'] },
  seatcalf: { f: [seat({ l: { h: [118, 140], e: -1 }, g: 0 }), seat({ l: { h: [120, 131], e: -1 }, g: 50 })], p: [...SEAT, ['pad', 122, 146, 146, 146]], at: 'knee', c: ['Pad snug across your lower thighs', 'Let your heels drop', 'Push up through your big toes and pause'] },
  lunge: { f: [{ hip: [90, 78], t: -88, l: { h: [112, 146], e: -1 }, m: { h: [62, 140], e: -1 }, a: [88, 86] }, { hip: [88, 108], t: -86, l: { h: [112, 146], e: -1 }, m: { h: [44, 138], e: -1 }, a: [88, 86] }], c: ['Take a long step, feet hip width apart', 'Drop your back knee straight down', 'Push through your front foot to stand'] },
  bulgarian: { f: [{ hip: [94, 78], t: -84, l: { h: [112, 146], e: -1 }, m: { h: [48, 108], e: -1 }, a: [88, 86] }, { hip: [86, 108], t: -76, l: { h: [112, 146], e: -1 }, m: { h: [42, 108], e: -1 }, a: [90, 88] }], p: [['pad', 24, 114, 60, 114], ['post', 42, 116, 42, 148]], c: ['Back foot on a bench, laces down', 'Lower straight down', 'Keep most of your weight on the front foot'] },
  stepup: { f: [{ hip: [74, 78], t: -80, l: { h: [112, 114], e: -1 }, m: { h: [68, 146], e: -1 }, a: [88, 86] }, { hip: [110, 44], t: -88, l: { h: [112, 114], e: -1 }, m: { h: [104, 114], e: -1 }, a: [88, 86] }], p: [['box', 92, 118, 146, 148]], c: ['Whole foot on the box', 'Push through the top leg, not the floor', 'Step down slowly'] },
  boxjump: { f: [{ hip: [48, 104], t: -48, l: { h: [54, 146], e: -1 }, a: [150, 140] }, { hip: [88, 48], t: -62, l: { h: [106, 94], e: -1 }, a: [-20, -30] }, { hip: [118, 74], t: -62, l: { h: [126, 114], e: -1 }, a: [30, 10] }], p: [['box', 104, 118, 160, 148]], c: ['Swing your arms and jump', 'Land softly with bent knees', 'Step down, do not jump down'] },
  hipthrust: { f: [{ hip: [86, 130], t: 226, l: { h: [126, 146], e: -1 }, a: [40, 60] }, { hip: [101, 98], t: 180, l: { h: [126, 146], e: -1 }, a: [20, 0] }], p: [['pad', 30, 106, 66, 106], ['post', 46, 108, 46, 148]], at: 'hip', c: ['Upper back on the bench, chin tucked', 'Drive through your heels', 'Squeeze at the top with your ribs down'] },
  bridge: { f: [{ hip: [98, 139], t: 180, hd: 180, l: { h: [130, 146], e: -1 }, a: [5, 8] }, { hip: [92, 114], t: 149, hd: 184, l: { h: [130, 146], e: -1 }, a: [5, 8] }], c: ['Feet flat, close to your hips', 'Push through your heels and lift your hips', 'Pause and squeeze your glutes'] },
  legkick: { f: [{ hip: [90, 76], t: -66, l: UP, m: [88, 96], a: { h: [146, 48], e: 1 } }, { hip: [90, 76], t: -58, l: UP, m: [142, 146], a: { h: [146, 48], e: 1 } }], p: [['post', 148, 30, 148, 148]], at: 'farankle', from: [186, 140], c: ['Hold on and lean forward slightly', 'Push your heel back without arching', 'Return slowly'] },
  plank: { f: [{ foot: [162, 140], t: 193, l: [13, 13], a: [90, 180] }], c: ['Elbows under your shoulders', 'Straight line from head to heels', 'Squeeze your glutes and keep breathing'] },
  sideplank: { v: 'side', f: [{ a: [-90, -90], u: 0 }, { a: [-90, -90], u: 0 }], c: ['Elbow under your shoulder', 'Lift your hips into one straight line', 'Do not let your hips sag'] },
  crunch: { f: [{ hip: [108, 139], t: 180, hd: 180, l: { h: [140, 146], e: -1 }, a: [-60, -170] }, { hip: [108, 139], t: 200, hd: 224, l: { h: [140, 146], e: -1 }, a: [-40, -145] }], c: ['Lower back stays on the floor', 'Curl your ribs towards your hips', 'Do not pull on your neck'] },
  situp: { f: [{ hip: [100, 139], t: 180, l: { h: [136, 146], e: -1 }, a: [-60, -10] }, { hip: [100, 139], t: 278, l: { h: [136, 146], e: -1 }, a: [40, 0] }], c: ['Feet flat, knees bent', 'Curl up one section at a time', 'Lower slowly'] },
  legraise: { f: [{ hip: [96, 140], t: 180, l: [-6, -6], a: [2, 2] }, { hip: [96, 140], t: 180, l: [-86, -86], a: [2, 2] }], c: ['Press your lower back into the floor', 'Raise your legs with soft knees', 'Lower only as far as your back stays flat'] },
  vup: { f: [{ hip: [100, 139], t: 182, l: [-4, -4], a: [180, 180] }, { hip: [100, 139], t: 236, l: [-54, -54], a: [-28, -28] }], c: ['Start long and flat', 'Lift arms and legs together', 'Lower slowly, back flat'] },
  bicycle: { f: [{ hip: [104, 139], t: 208, l: [-120, 8], m: [-12, -12], a: [-30, -140] }, { hip: [104, 139], t: 208, l: [-12, -12], m: [-120, 8], a: [-30, -140] }], c: ['Shoulders off the floor', 'Turn your ribs towards the bent knee', 'Go slowly and fully straighten the other leg'] },
  hangknee: { f: [{ hip: [100, 88], t: -90, l: [82, 145], a: { h: [102, -8], e: 1 } }, { hip: [97, 86], t: -84, l: [-12, 100], a: { h: [102, -8], e: 1 } }], p: [['dot', 102, -8, 4]], c: ['Hang tall with tight shoulders', 'Curl your hips up, not just your knees', 'Lower without swinging'] },
  hangleg: { f: [{ hip: [100, 88], t: -90, l: [82, 145], a: { h: [102, -8], e: 1 } }, { hip: [95, 86], t: -82, l: [-4, -4], a: { h: [102, -8], e: 1 } }], p: [['dot', 102, -8, 4]], c: ['Hang tall with tight shoulders', 'Lift your legs to at least hip height', 'Lower slowly without swinging'] },
  cablecrunch: { f: [{ knee: [84, 142], t: -76, l: [96, 180], a: [-40, -150] }, { knee: [84, 142], t: 20, l: [104, 180], a: [40, -60] }], from: [118, -36], c: ['Kneel with the rope beside your head', 'Curl your ribs down towards your hips', 'Hips stay still'] },
  wheel: { f: [{ knee: [62, 142], t: -28, l: [92, 180], a: { h: [106, 138], e: 1 } }, { knee: [62, 142], t: 4, l: [142, 180], a: { h: [182, 138], e: 1 } }], at: 'wheel', c: ['Tuck your hips under and brace', 'Roll out only as far as your back stays flat', 'Pull back with your stomach'] },
  climber: { f: [{ hip: [100, 111], t: 204, l: { h: [166, 140], e: -1 }, m: { h: [98, 136], e: 1 }, a: { h: [60, 146], e: -1 } }, { hip: [100, 111], t: 204, l: { h: [98, 136], e: 1 }, m: { h: [166, 140], e: -1 }, a: { h: [60, 146], e: -1 } }], c: ['Hands under your shoulders', 'Drive one knee in, then switch', 'Keep your hips low and level'] },
  deadbug: { f: [{ hip: [104, 139], t: 180, l: [-90, 0], m: [-90, 0], a: [-90, -90], b: [-90, -90] }, { hip: [104, 139], t: 180, l: [-10, -10], m: [-90, 0], a: [-90, -90], b: [-172, -172] }], c: ['Lower back pressed into the floor', 'Reach opposite arm and leg away', 'Return and swap sides'] },
  birddog: { f: [{ hip: [74, 104], t: 0, l: [90, 178], m: [90, 178], a: { h: [120, 146], e: -1 }, b: { h: [120, 146], e: -1 } }, { hip: [74, 104], t: 0, l: [90, 178], m: [178, 178], a: { h: [120, 146], e: -1 }, b: [-4, -4] }], c: ['Hands under shoulders, knees under hips', 'Reach opposite arm and leg long', 'Keep your hips level, then swap'] },
  superman: { f: [{ hip: [96, 140], t: 0, l: [180, 180], a: [2, 2] }, { hip: [96, 140], t: -14, l: [192, 192], a: [-16, -18] }], c: ['Lie face down with arms long', 'Lift your chest and legs a little', 'Look at the floor and hold for a moment'] },
  thruster: { f: [stand({ t: -70, l: [6, 112], a: [5, -150] }), stand({ a: { h: [97, -22], e: 1 } })], c: ['Weight on the front of your shoulders', 'Squat, then drive up hard', 'Use that speed to press overhead'] },
  clean: { f: [stand({ t: -30, l: [30, 105], a: [98, 98] }), stand({ t: -84, a: { h: [106, 60], e: -1 } }), stand({ t: -78, l: [44, 112], a: [5, -150] })], pr: 21, c: ['Start like a deadlift', 'Jump the bar up, keeping it close', 'Drop under and catch it on your shoulders'] },
  carry: { f: [{ hip: [96, 76], t: -89, l: { h: [118, 144], e: -1 }, m: { h: [74, 142], e: -1 }, a: [90, 90] }, { hip: [96, 76], t: -89, l: { h: [74, 142], e: -1 }, m: { h: [118, 144], e: -1 }, a: [90, 90] }], c: ['Stand tall with shoulders back', 'Take short, quick steps', 'Do not lean to either side'] },
  burpee: { f: [stand(), stand({ t: -8, l: [-6, 128], a: { h: [116, 144], e: 1 } }), { foot: [44, 140], t: -24, l: [156, 156], a: { h: [150, 146], e: 1 } }, stand({ t: -8, l: [-6, 128], a: { h: [116, 144], e: 1 } }), { foot: [95, 128], t: -90, l: UP, a: [-84, -88] }], c: ['Hands down, jump or step your feet back', 'Keep your body straight in the plank', 'Jump your feet in, then stand and jump'] },
  rower: { f: [{ hip: [78, 118], t: -66, l: { h: [136, 130], e: -1 }, a: { h: [146, 84], e: 1 } }, { hip: [66, 118], t: -108, l: { h: [136, 130], e: -1 }, a: { h: [70, 90], e: 1 } }], from: [190, 96], p: [['pad', 40, 130, 104, 130], ['pad', 144, 112, 152, 140]], c: ['Push with your legs first', 'Then lean back slightly and pull to your ribs', 'Go back in reverse: arms, body, legs'] },
  sled: { f: [{ hip: [70, 88], t: -24, l: { h: [92, 144], e: -1 }, m: { h: [22, 138], e: -1 }, a: [0, 0] }, { hip: [70, 88], t: -24, l: { h: [22, 138], e: -1 }, m: { h: [92, 144], e: -1 }, a: [0, 0] }], p: [['post', 164, 40, 164, 140], ['box', 146, 138, 192, 148]], c: ['Arms long, body leaning in', 'Drive the floor behind you', 'Short, strong steps'] },
  dbsquat: { f: [stand({ t: -86 }), stand({ t: -58, l: [6, 110], a: [92, 88] })], c: ['Weights hang at your sides', 'Sit down between your hips, chest up', 'Push through your whole foot'] },
  jumpsquat: { f: [stand({ t: -58, l: [6, 110], a: [140, 130] }), { foot: [95, 124], g: 50, t: -88, l: UP, a: [70, 60] }], c: ['Sit into a half squat', 'Jump straight up', 'Land softly with bent knees'] },
  barlunge: { f: [{ hip: [90, 78], t: -88, l: { h: [112, 146], e: -1 }, m: { h: [62, 140], e: -1 }, a: [115, -75] }, { hip: [88, 108], t: -86, l: { h: [112, 146], e: -1 }, m: { h: [44, 138], e: -1 }, a: [115, -75] }], at: 'back', c: ['Bar across your upper back', 'Drop your back knee straight down', 'Push through your front foot to stand'] },
  slbridge: { f: [{ hip: [98, 139], t: 180, hd: 180, l: { h: [130, 146], e: -1 }, m: [-20, -20], a: [5, 8] }, { hip: [92, 114], t: 149, hd: 184, l: { h: [130, 146], e: -1 }, m: [-31, -31], a: [5, 8] }], c: ['One foot flat, the other leg long', 'Push through your heel and lift your hips', 'Keep both hips level'] },
  donkey: { f: [{ hip: [74, 104], t: 0, l: [90, 178], m: [90, 178], a: { h: [120, 146], e: -1 } }, { hip: [74, 104], t: 0, m: [90, 178], l: [184, 268], a: { h: [120, 146], e: -1 } }], c: ['Hands under shoulders, knees under hips', 'Push one heel up towards the ceiling', 'Stop before your lower back arches'] },
  revhyper: { f: [{ hip: [104, 90], t: 180, l: [92, 96], a: { h: [50, 116], e: -1 } }, { hip: [104, 90], t: 180, l: [4, 2], a: { h: [50, 116], e: -1 } }], p: [['pad', 50, 102, 104, 102], ['post', 60, 104, 60, 148], ['post', 96, 104, 96, 148]], c: ['Lie face down with your hips at the edge', 'Lift your legs until they are level with your body', 'Lower slowly, no swinging'] },
  tib: { f: [{ foot: [104, 144], g: 8, t: -94, l: [82, 82], a: [88, 84] }, { foot: [104, 144], g: -38, t: -94, l: [82, 82], a: [88, 84] }], p: [['pad', 74, 14, 74, 146]], c: ['Lean your back on a wall, feet a step out', 'Lift your toes towards your shins', 'Lower slowly'] },
  floorpress: { f: [{ hip: [115, 138], t: 180, l: { h: [150, 146], e: -1 }, a: { e: [71, 113], h: [70, 88] } }, { hip: [115, 138], t: 180, l: { h: [150, 146], e: -1 }, a: { e: [81, 143], h: [82, 118] } }], c: ['Lie on the floor with knees bent', 'Lower until your upper arms touch the floor', 'Pause, then press up'] },
  decpushup: { f: [{ foot: [166, 106], t: 184, l: [4, 4], a: { e: [55, 121], h: [54, 146] } }, { foot: [166, 106], t: 168, l: [-12, -12], a: { e: [62, 122], h: [54, 146] } }], p: [['pad', 150, 118, 186, 118], ['post', 168, 120, 168, 148]], c: ['Feet on a bench, hands under your shoulders', 'Keep your body in one straight line', 'Lower until your chest is just off the floor'] },
  pike: { f: [{ foot: [146, 140], t: 132, l: [55, 55], a: { h: [62, 146], e: -1 } }, { foot: [146, 140], t: 118, l: [50, 50], a: { h: [62, 146], e: -1 } }], c: ['Hips high, like an upside-down V', 'Lower the top of your head towards the floor', 'Push back up through your shoulders'] },
  hspu: { f: [{ hip: [100, 50], t: 90, hd: 90, l: [-90, -90], a: { h: [94, 146], e: 1 } }, { hip: [100, 73], t: 90, hd: 90, l: [-90, -90], a: { e: [90, 124], h: [94, 146] } }], p: [['pad', 114, -30, 114, 146]], c: ['Heels on the wall, hands about shoulder width', 'Lower your head under control', 'Press until your arms are straight'] },
  hang: { f: [{ hip: [100, 92], t: -88, l: [80, 155], a: { h: [104, -4], e: 1 } }], p: [['dot', 104, -4, 4]], c: ['Hold the bar with your whole hand', 'Let your body hang long', 'Keep breathing and step down before you slip'] },
  revcrunch: { f: [{ hip: [100, 140], t: 180, hd: 180, l: [-82, 18], a: [2, 2] }, { hip: [96, 128], t: 165, hd: 180, l: [-128, -74], a: [8, 8] }], c: ['Lie flat with your knees over your hips', 'Curl your hips off the floor', 'Lower slowly, do not swing your legs'] },
  toebar: { f: [{ hip: [100, 88], t: -90, l: [82, 150], a: { h: [102, -8], e: 1 } }, { hip: [112, 64], t: -140, l: [-96, -98], a: { h: [102, -8], e: 1 } }], p: [['dot', 102, -8, 4]], c: ['Hang tall with tight shoulders', 'Lift your feet all the way towards the bar', 'Lower slowly without swinging'] },
  hollow: { f: [{ hip: [96, 140], t: 194, hd: 206, l: [-14, -14], a: [200, 200] }], c: ['Lower back pressed into the floor', 'Arms and legs long and just off the floor', 'Bend your knees if your back lifts'] },
  flutter: { loop: 1800, f: [{ hip: [96, 140], t: 180, l: [-8, -8], m: [-28, -28], a: [2, 2] }, { hip: [96, 140], t: 180, l: [-28, -28], m: [-8, -8], a: [2, 2] }, { hip: [96, 140], t: 180, l: [-8, -8], m: [-28, -28], a: [2, 2] }], c: ['Press your lower back into the floor', 'Small, quick kicks from the hips', 'Raise your legs higher if your back lifts'] },
  toetouch: { f: [{ hip: [104, 139], t: 180, hd: 180, l: [-88, -88], a: [-80, -80] }, { hip: [104, 139], t: 206, hd: 222, l: [-88, -88], a: [-46, -46] }], c: ['Legs straight up', 'Lift your shoulders and reach for your toes', 'Lower slowly'] },
  lsit: { f: [{ hip: [90, 112], t: -90, l: [0, 0], a: { h: [94, 116], e: 1 } }], p: [['pad', 78, 122, 110, 122], ['post', 84, 124, 84, 148], ['post', 104, 124, 104, 148]], c: ['Push down so your shoulders stay low', 'Legs straight and level', 'Bend your knees to make it easier'] },
  slam: { f: [stand({ a: [-84, -88] }), stand({ t: -28, l: [18, 112], a: [72, 78] })], c: ['Reach tall with the ball overhead', 'Throw it down hard and follow with your hips', 'Pick it up with a flat back'] },
  bear: { loop: 2600, f: [{ hip: [70, 88], t: 14, l: { h: [84, 140], e: -1 }, m: { h: [54, 140], e: -1 }, a: { h: [110, 146], e: -1 }, b: { h: [132, 146], e: -1 } }, { hip: [70, 88], t: 14, l: { h: [54, 140], e: -1 }, m: { h: [84, 140], e: -1 }, a: { h: [132, 146], e: -1 }, b: { h: [110, 146], e: -1 } }, { hip: [70, 88], t: 14, l: { h: [84, 140], e: -1 }, m: { h: [54, 140], e: -1 }, a: { h: [110, 146], e: -1 }, b: { h: [132, 146], e: -1 } }], c: ['Knees just off the floor', 'Move opposite hand and foot together', 'Keep your back flat and steps small'] },
  sumosquat: { f: [stand({ t: -88, a: [84, 88] }), stand({ t: -76, l: [8, 110], a: [74, 78] })], c: ['Feet wide, toes turned out', 'Let the weight hang between your legs', 'Sit straight down, knees over your toes'] },
  stiffleg: { f: [stand({ a: [86, 86] }), stand({ t: -8, l: [80, 92], a: [92, 92] })], c: ['Legs almost straight, knees just unlocked', 'Push your hips back with a flat back', 'Stop when your hamstrings are tight'] },
  hangclean: { f: [stand({ t: -50, l: [54, 104], a: [94, 94] }), stand({ t: -84, a: { h: [106, 60], e: -1 } }), stand({ t: -78, l: [44, 112], a: [5, -150] })], pr: 21, c: ['Start with the bar just above your knees', 'Jump the bar up, keeping it close', 'Drop under and catch it on your shoulders'] },
  dbthruster: { f: [stand({ t: -72, l: [6, 112], a: { e: [100, 88], h: [106, 65] } }), stand({ a: { h: [97, -22], e: 1 } })], c: ['Hold the weight at your shoulders', 'Squat, then drive up hard', 'Use that speed to send it overhead'] },
  tdip: { f: [{ hip: [96, 68], t: -88, l: [88, 150], a: { h: [104, 73], e: 1 } }, { hip: [90, 95], t: -84, l: [88, 150], a: { h: [104, 73], e: 1 } }], p: [['pad', 70, 77, 138, 77], ['post', 134, 79, 134, 148]], c: ['Stay upright, elbows close to your sides', 'Lower until your upper arms are about level', 'Push back up to straight arms'] },
  /* cardio */
  walk: { loop: 2600, f: swap({ hip: [96, 74], t: -87 }, { h: [116, 142], e: -1 }, { h: [78, 141], e: -1 }, [110, 92], [68, 50]), p: TREAD, c: ['Stand tall and look ahead', 'Let your arms swing', 'Clip the safety cord on before you start'] },
  incwalk: { loop: 2600, f: swap({ hip: [96, 62], t: -78 }, { h: [116, 126], e: -1 }, { h: [78, 134], e: -1 }, [115, 90], [68, 45]), p: [['pad', 40, 150, 152, 128], ['post', 150, 126, 158, 58], ['pad', 146, 58, 162, 58]], c: ['Lean in slightly from your ankles', 'Take full steps and push through your heels', 'Avoid hanging on to the rails'] },
  run: { loop: 1700, f: swap({ hip: [94, 72], t: -80 }, [28, 100], [112, 158], [138, 50], [48, -45]), p: TREAD, c: ['Land under your body, not out in front', 'Relax your shoulders and hands', 'Clip the safety cord on before you start'] },
  stairs: { loop: 2600, f: swap({ hip: [92, 60], t: -82 }, { h: [114, 110], e: -1 }, { h: [82, 128], e: -1 }, { h: [130, 52], e: 1 }, { h: [130, 52], e: 1 }), p: [['box', 100, 117, 136, 148], ['box', 66, 135, 100, 148], ['post', 150, 54, 150, 148], ['pad', 124, 54, 150, 54]], c: ['Put your whole foot on each step', 'Stand tall and hold the rails lightly', 'Push down through your heel'] },
  bike: { loop: 2000, f: pedal({ hip: [72, 74], t: -68 }, [128, 56]), p: BIKE, c: ['Knee slightly bent at the bottom', 'Keep your hips still on the seat', 'Pedal in smooth circles'] },
  spin: { loop: 1700, f: pedal({ hip: [72, 74], t: -42 }, [138, 60]), p: BIKE, c: ['Hinge from your hips with a flat back', 'Keep some resistance on the wheel', 'Hold the bars lightly'] },
  airbike: { loop: 2000, f: pedal({ hip: [72, 74], t: -74 }, [110, 56], [136, 54]), p: BIKE, c: ['Push and pull the handles as you pedal', 'Sit tall', 'Short hard efforts, easy pedalling between'] },
  ellip: { loop: 2200, f: swap({ hip: [94, 68], t: -87 }, { h: [114, 134], e: -1 }, { h: [74, 130], e: -1 }, { h: [112, 60], e: 1 }, { h: [138, 52], e: 1 }), p: [['pad', 62, 142, 132, 142], ['post', 150, 40, 150, 148], ['pad', 44, 149, 164, 149]], c: ['Stand tall with your whole foot down', 'Push and pull the handles', 'Keep a steady rhythm'] },
  ski: { f: [stand({ t: -80, l: [80, 98], a: { h: [116, -10], e: 1 } }), stand({ t: -34, l: [52, 104], a: [96, 112] })], from: [150, -36], c: ['Reach tall', 'Drive your hands down past your hips', 'Hinge at your hips, then stand back up'] },
  rope: { v: 'front', loop: 1500, f: [{ a: [82, 20], rp: -56, j: 0 }, { a: [82, 20], rp: 60, j: 0 }, { a: [82, 20], rp: 181, j: 12 }, { a: [82, 20], rp: 60, j: 0 }, { a: [82, 20], rp: -56, j: 0 }], c: ['Turn the rope with your wrists', 'Small jumps, just clear of the floor', 'Land softly on the balls of your feet'] },
  ropes: { loop: 1300, f: swap({ hip: [78, 80], t: -78 }, { h: [82, 146], e: -1 }, { h: [82, 146], e: -1 }, { h: [128, 44], e: 1 }, { h: [122, 70], e: 1 }, 1), from: [194, 144], c: ['Stand tall with your knees slightly bent', 'Make fast waves, one arm after the other', 'Keep your stomach tight'] },
  boxing: { loop: 1800, f: swap({ hip: [92, 78], t: -84 }, { h: [112, 146], e: -1 }, { h: [70, 142], e: -1 }, [-4, -4], [52, -72], 1), c: ['Hands up by your chin', 'Turn your hips into each punch', 'Bring your hand straight back'] },
  highknee: { loop: 1700, f: swap({ hip: [96, 72], t: -88 }, [-8, 96], [90, 91], [130, 40], [50, -40]), c: ['Run on the spot', 'Drive your knees up to hip height', 'Stay light on your feet'] },
  /* warm-ups */
  march: { loop: 2800, f: swap({ hip: [96, 72], t: -90 }, [12, 95], [90, 91], [112, 85], [66, 30]), c: ['Stand tall', 'Lift one knee, then the other', 'Swing your arms and breathe'] },
  buttkick: { loop: 1700, f: swap({ hip: [96, 72], t: -86 }, [84, 200], [90, 91], [125, 40], [55, -30]), c: ['Run on the spot', 'Flick your heels towards your glutes', 'Stay light on your feet'] },
  legswing: { f: [{ ...ONE, l: [122, 140], b: { h: [134, 58], e: 1 } }, { ...ONE, l: [38, 30], b: { h: [134, 58], e: 1 } }], p: [['post', 137, 40, 137, 148]], c: ['Hold on to something steady', 'Swing one leg forward and back, relaxed', 'Let the swing grow bit by bit'] },
  kick: { f: [{ ...ONE, l: [94, 98], a: [80, 70] }, { ...ONE, l: [-4, -2], a: [4, 2] }], c: ['Stand tall', 'Kick one straight leg up towards your hands', 'Only go as high as is comfortable'] },
  kneehug: { f: [{ ...ONE, l: UP }, { ...ONE, l: [-38, 98], a: { h: [121, 66], e: 1 }, b: { h: [121, 66], e: 1 } }], c: ['Stand tall on one leg', 'Pull your knee gently to your chest', 'Hold a moment, then swap'] },
  quadstretch: { f: [{ ...ONE, l: UP }, { ...ONE, l: [95, -132], a: { h: [71, 77], e: -1 }, b: [40, 20] }], c: ['Hold something for balance', 'Bring your heel towards your glutes', 'Knees close together, stand tall'] },
  hamstretch: { f: [{ hip: [76, 78], t: -84, l: { h: [122, 130], e: -1 }, m: { h: [74, 146], e: -1 }, a: [80, 70] }, { hip: [74, 80], t: -30, l: { h: [122, 130], e: -1 }, m: { h: [74, 146], e: -1 }, a: { h: [124, 102], e: 1 } }], p: [['box', 104, 136, 146, 148]], c: ['Heel on a low step, knee soft', 'Lean forward from your hips with a flat back', 'Stop at a gentle stretch'] },
  calfstretch: { f: [{ hip: [84, 80], t: -80, m: { h: [106, 146], e: -1 }, l: { h: [52, 143], e: -1 }, a: { h: [136, 38], e: 1 } }, { hip: [94, 82], t: -72, m: { h: [106, 146], e: -1 }, l: { h: [52, 143], e: -1 }, a: { h: [136, 38], e: 1 } }], p: [['pad', 141, 0, 141, 146]], c: ['Hands on a wall, one foot back', 'Back heel stays on the floor', 'Lean in until you feel your calf'] },
  anklerock: { f: [{ hip: [80, 104], t: -86, l: { h: [114, 146], e: -1 }, m: [96, 180], a: { h: [112, 100], e: 1 } }, { hip: [92, 108], t: -80, l: { h: [114, 146], e: -1 }, m: [116, 180], a: { h: [126, 104], e: 1 } }], p: [['pad', 150, 30, 150, 146]], c: ['One knee down, front foot flat near a wall', 'Push your front knee over your toes', 'Keep your front heel down'] },
  hipflex: { f: [{ hip: [80, 104], t: -88, m: { h: [116, 146], e: -1 }, l: [98, 180], a: { h: [108, 102], e: 1 } }, { hip: [90, 110], t: -91, m: { h: [116, 146], e: -1 }, l: [122, 178], a: { h: [116, 104], e: 1 } }], c: ['One knee down, other foot in front', 'Squeeze your glutes and tuck your hips under', 'Move forward until you feel the front of your hip'] },
  lungereach: { f: [{ hip: [80, 98], t: -88, m: { h: [116, 146], e: -1 }, l: { h: [32, 140], e: -1 }, a: [88, 82], b: [88, 82] }, { hip: [74, 112], t: -28, m: { h: [116, 146], e: -1 }, l: { h: [10, 140], e: -1 }, a: { h: [112, 144], e: -1 }, b: { h: [124, 144], e: -1 } }, { hip: [74, 112], t: -32, m: { h: [116, 146], e: -1 }, l: { h: [10, 140], e: -1 }, a: { h: [112, 144], e: -1 }, b: [-84, -88] }], c: ['Step into a long lunge, then put your hands on the floor', 'Turn and reach one arm to the ceiling', 'Bring it back, then swap sides'] },
  pigeon: { f: [{ hip: [88, 134], t: -86, l: [10, 172], m: [172, 178], a: { h: [104, 142], e: 1 } }, { hip: [88, 134], t: -26, l: [10, 172], m: [172, 178], a: { h: [160, 142], e: 1 } }], c: ['Front shin across, back leg long', 'Keep your hips level', 'Lean forward slowly. Ease off if your knee hurts'] },
  deepsquat: { f: [stand({ t: -86, a: { h: [116, 56], e: 1 } }), stand({ t: -66, l: [-14, 118], a: { h: [112, 96], e: 1 } })], c: ['Feet a bit wider than your hips', 'Sit as low as is comfortable, heels down', 'Use your elbows to ease your knees out'] },
  bwmorning: { f: [stand({ a: { e: [104, 24], h: [90, 10] } }), stand({ t: -18, l: [68, 94], a: { e: [135, 71], h: [143, 53] } })], c: ['Hands lightly behind your head', 'Push your hips back with soft knees', 'Keep your back flat, then stand tall'] },
  inchworm: { f: [{ foot: [44, 144], t: -90, l: UP, a: [88, 82] }, { foot: [44, 144], t: 50, l: [100, 100], a: { h: [98, 146], e: -1 } }, { foot: [44, 142], t: -22, l: [158, 158], a: { h: [152, 146], e: 1 } }], c: ['Fold down and put your hands on the floor', 'Walk your hands out to a plank', 'Walk back in and stand up'] },
  downdog: { f: [{ foot: [44, 142], t: -22, l: [158, 158], a: { h: [152, 146], e: 1 } }, { foot: [44, 142], t: 38, l: [122, 122], a: { h: [152, 146], e: 1 } }], c: ['Start in a plank', 'Push your hips up and back', 'Reach your heels towards the floor'] },
  pogo: { loop: 1300, f: [{ foot: [95, 144], g: 14, t: -90, l: [84, 97], a: [100, 40] }, { foot: [95, 130], g: 55, t: -90, l: UP, a: [100, 40] }, { foot: [95, 144], g: 14, t: -90, l: [84, 97], a: [100, 40] }], c: ['Bounce on the balls of your feet', 'Knees stay almost straight', 'Small, quick and quiet'] },
  armcircle: { v: 'front', loop: 3600, f: [{ a: [82, 84] }, { a: [2, 0] }, { a: [-82, -86] }, { a: [2, 0] }, { a: [82, 84] }], c: ['Long, relaxed arms', 'Make big slow circles', 'Go forwards, then backwards'] },
  passthru: { f: [stand({ a: [66, 66] }), stand({ a: [-90, -90] }), stand({ a: [-205, -205] })], c: ['Hold a band or broomstick with wide hands', 'Lift it over your head with straight arms', 'Go wider if your shoulders feel tight'] },
  pullapart: { v: 'top', f: [{ a: [-80, -90] }, { a: [4, -2] }], c: ['Hold a light band at chest height', 'Pull it apart with straight arms', 'Squeeze your shoulder blades, then return slowly'] },
  extrot: { v: 'front', f: [{ a: [86, 160] }, { a: [86, 10] }], c: ['Elbows bent and tucked into your sides', 'Turn your hands outward against a light band', 'Return slowly'] },
  wallslide: { v: 'front', f: [{ a: [34, -86] }, { a: [-60, -86] }], c: ['Back and arms against a wall', 'Slide your arms up overhead', 'Keep your ribs down'] },
  scappull: { f: [{ hip: [100, 92], t: -88, l: [80, 155], a: { h: [104, -4], e: 1 } }, { hip: [99, 88], t: -91, l: [80, 155], a: { h: [104, -4], e: 1 } }], p: [['dot', 104, -4, 4]], c: ['Hang with straight arms', 'Pull your shoulder blades down', 'A small move, your elbows hardly bend'] },
  armswing: { v: 'top', loop: 2600, f: [{ a: [10, 0] }, { a: [-80, -150] }, { a: [10, 0] }], c: ['Swing your arms wide open', 'Then across your body, like a hug', 'Stay loose and easy'] },
  doorway: { v: 'top', f: [{ a: [-8, -84] }, { a: [14, -80] }], c: ['Forearms on each side of a doorway', 'Lean through until you feel your chest', 'Breathe and hold, no bouncing'] },
  catcow: { v: 'cat', f: [{ z: 12 }, { z: -9 }], c: ['Hands under shoulders, knees under hips', 'Round your back up, then let it dip', 'Move slowly with your breath'] },
  child: { f: [{ hip: [74, 104], t: 0, l: [90, 178], a: { h: [130, 144], e: -1 } }, { hip: [52, 117], t: 17, hd: 50, l: [46, 180], a: { h: [138, 145], e: -1 } }], c: ['Start on your hands and knees', 'Sit your hips back towards your heels', 'Reach your arms long and breathe'] },
  cobra: { f: [{ hip: [92, 140], t: 0, l: [180, 180], a: { h: [128, 146], e: -1 } }, { hip: [92, 140], t: -40, l: [180, 180], a: { h: [128, 146], e: -1 } }], c: ['Lie face down, hands by your chest', 'Press up gently, hips stay down', 'Stop if your lower back pinches'] }
};
// name | picture | what is held | other words people search for (a first word of r, s or m is what a set counts: reps, seconds or minutes) | extra tip
const LIB = {
  Chest: `Barbell bench press|bench|bar|flat
Incline barbell press|incline|bar|bench upper
Decline barbell press|decline|bar|bench lower
Dumbbell bench press|bench|db|flat db
Incline dumbbell press|incline|db|bench upper db
Decline dumbbell press|decline|db|lower db
Machine chest press|machpress|handle|seated
Smith machine bench press|bench|bar|flat
Incline machine press|incline|handle|upper
Cable chest press|machpress|handle|standing
Cable fly|fly|handle|crossover flye
Low to high cable fly|fly|handle|upper flye|Start with hands low and finish at chin height
Dumbbell fly|fly|db|flye flat|Lie on a flat bench. This view is from your head end
Incline dumbbell fly|fly|db|flye upper|Lie on an incline bench. This view is from your head end
Pec deck|fly|handle|machine fly butterfly|Sit with your back flat on the pad
Push-up|pushup||press up pushup bodyweight
Incline push-up|incpushup||press up easy
Knee push-up|pushup||press up easy|Rest on your knees and keep a straight line from head to knees
Dip|dip||chest dips parallel bars
Dumbbell pullover|pullover|db|lats
Smith machine incline press|incline|bar|bench upper
Plate-loaded chest press|machpress|handle|hammer strength machine
Squeeze press|bench|db|hex dumbbell inner|Press the two dumbbells together the whole way
Floor press|floorpress|bar|barbell
Dumbbell floor press|floorpress|db|
High to low cable fly|fly|handle|lower flye crossover|Start with hands high and finish near your hips
Wide push-up|pushup||press up bodyweight|Hands wider than your shoulders
Decline push-up|decpushup||press up feet raised upper
Assisted dip|dip||machine band chest|Use just enough help to do every rep smoothly`,
  Back: `Deadlift|deadlift|bar|conventional barbell
Rack pull|rdl|bar|partial deadlift|Start with the bar on pins at about knee height
Barbell row|row|bar|bent over
Pendlay row|row|bar|bent over|Rest the bar on the floor between reps
Dumbbell row|dbrow|db|one arm single
Chest-supported row|chestrow|db|incline seal
T-bar row|row|bar|landmine
Machine row|cablerow|handle|seated
Seated cable row|cablerow|handle|low
Inverted row|invrow||australian pull up bodyweight
Lat pulldown|pulldown|handle|lats wide
Close-grip lat pulldown|pulldown|handle|lats narrow neutral|Use a narrow handle, palms facing each other
Pull-up|pullup||pullup lats bodyweight
Chin-up|pullup||chinup lats biceps|Palms face you, about shoulder width
Assisted pull-up|pullup||machine band lats|Use just enough help to do every rep smoothly
Straight-arm pulldown|straightarm|handle|lats cable pullover
Back extension|backext||hyperextension lower
Superman|superman||lower bodyweight
Shrug|shrug|db|traps dumbbell
Barbell shrug|shrug|db|traps|Hold the bar in front of your thighs
Bird dog|birddog||abs back
Underhand barbell row|row|bar|yates reverse grip bent over|Palms face up, elbows close
Smith machine row|row|bar|bent over
Kettlebell row|dbrow|kb|one arm single
Single-arm cable row|cablerow|handle|one arm seated|One hand at a time, do not twist
Wide-grip cable row|cablerow|handle|seated upper|Use a wide bar and pull to your lower chest
Underhand lat pulldown|pulldown|handle|reverse grip supinated|Palms face you, about shoulder width
Single-arm lat pulldown|pulldown|handle|one arm|One hand at a time, sit tall
Wide-grip pull-up|pullup||pullup lats bodyweight|Hands wider than your shoulders
Neutral-grip pull-up|pullup||pullup lats hammer|Palms face each other
Dumbbell deadlift|deadlift|db|
Deficit deadlift|deadlift|bar|barbell|Stand on a low plate for a longer pull`,
  Legs: `Back squat|squat|bar|barbell quads
Front squat|frontsquat|bar|barbell quads
Goblet squat|goblet|db|kettlebell dumbbell
Bodyweight squat|airsquat||air
Smith machine squat|squat|bar|quads|Place your feet slightly in front of the bar
Box squat|squat|bar|barbell|Sit back to a box, pause, then stand
Hack squat|hack||machine quads
Leg press|legpress||machine quads
Wall sit|wallsit||s hold isometric quads
Bulgarian split squat|bulgarian|db|rear foot elevated single leg
Split squat|lunge|db|static single leg|Feet stay in place for every rep
Walking lunge|lunge|db|lunges
Reverse lunge|lunge|db|lunges backward|Step backwards, then push through the front foot
Step-up|stepup|db|box single leg
Leg extension|legext||quads machine
Romanian deadlift|rdl|bar|rdl hamstrings barbell
Dumbbell Romanian deadlift|rdl|db|rdl hamstrings
Single-leg Romanian deadlift|rdl|db|rdl hamstrings balance|Let one leg reach straight behind you, hips level
Good morning|morning|bar|hamstrings barbell
Lying leg curl|lyingcurl||hamstrings machine
Seated leg curl|seatcurl||hamstrings machine
Nordic curl|nordic||hamstrings bodyweight
Standing calf raise|calf||calves
Seated calf raise|seatcalf||calves
Dumbbell calf raise|calf|db|calves
Inner thigh machine|kneesin||hip adduction adductor
Hip thrust|hipthrust|bar|barbell
Glute bridge|bridge||floor bodyweight
Cable kickback|legkick||glute donkey
Cable pull-through|pullthrough|handle|rope
Hip abduction|kneesout||machine outer thigh abductor
Standing leg abduction|abduct||cable outer thigh side
Kettlebell swing|swing|kb|kb
Sumo deadlift|deadlift|bar|wide|Feet wide and toes out, hands inside your knees
Trap bar deadlift|deadlift|db|hex bar|Stand in the middle and hold the handles at your sides
Box jump|boxjump||plyometric legs
Sled push|sled||s cardio legs
Dumbbell squat|dbsquat|db|quads
Pause squat|squat|bar|barbell quads|Hold the bottom for two seconds
Sumo squat|sumosquat|db|plie wide inner thigh
Heels-raised goblet squat|goblet|db|cyclist quads|Heels on a small plate or wedge
Pendulum squat|hack||machine quads
Jump squat|jumpsquat||plyometric bodyweight
Single-leg press|legpress||machine quads one leg|One foot in the middle of the plate
Barbell lunge|barlunge|bar|lunges
Smith machine lunge|barlunge|bar|lunges split squat
Stiff-leg deadlift|stiffleg|bar|hamstrings straight leg
Staggered Romanian deadlift|rdl|db|b stance hamstrings|Most of your weight on the front foot, back toes just for balance
45-degree hip extension|backext||glutes hyperextension|Turn your toes out a little and squeeze your glutes
Reverse hyperextension|revhyper||glutes hamstrings machine
Machine hip thrust|hipthrust|bar|glute drive
Dumbbell hip thrust|hipthrust|db|glutes
Single-leg glute bridge|slbridge||floor bodyweight
Donkey kick|donkey||glutes kickback bodyweight
Machine glute kickback|legkick||glutes
Single-leg calf raise|calf||calves bodyweight|One foot at a time, hold something for balance
Tibialis raise|tib||shins shin splints`,
  Abs: `Plank|plank||s abs hold
Side plank|sideplank||s abs obliques hold
Crunch|crunch||abs
Sit-up|situp||abs situp
Bicycle crunch|bicycle||abs obliques
V-up|vup||abs
Lying leg raise|legraise||abs lower
Hanging knee raise|hangknee||abs lower
Hanging leg raise|hangleg||abs lower
Cable crunch|cablecrunch|handle|abs rope kneeling
Ab wheel rollout|wheel||abs
Russian twist|twist|db|abs obliques|Sit leaning back slightly with your knees bent
Cable woodchop|twist|handle|abs obliques wood chop
Pallof press|pallof|handle|abs anti rotation cable
Dead bug|deadbug||abs
Mountain climber|climber||abs cardio
Reverse crunch|revcrunch||lower
Toe touch crunch|toetouch||upper
Hollow hold|hollow||s hold gymnastics
Flutter kick|flutter||s lower
Toes-to-bar|toebar||lower hanging
L-sit|lsit||hold parallettes
Suitcase carry|carry|db|s walk obliques|Hold one weight only and do not lean`,
  Shoulders: `Overhead press|ohp|bar|military strict barbell ohp
Push press|pushpress|bar|overhead
Seated dumbbell press|seatpress|db|overhead
Standing dumbbell press|ohp|db|overhead
Arnold press|seatpress|db|overhead dumbbell|Start with palms facing you and turn them out as you press
Machine shoulder press|seatpress|handle|overhead
Landmine press|ohp|db|angled|Press up and forward, leaning in slightly
Lateral raise|lateral|db|side raises delts laterals dumbbell
Cable lateral raise|lateral|handle|side raises delts|Stand side-on, handle in the hand furthest from the cable
Machine lateral raise|lateral|handle|side raises delts|Push with your upper arms, not your hands
Front raise|frontraise|db|delts dumbbell
Rear delt fly|reardelt|db|reverse flye bent over|Hinge forward with a flat back. This view is from your head end
Reverse pec deck|reardelt|handle|rear delt machine flye
Face pull|facepull|handle|rear delt cable rope
Upright row|uprow|bar|traps
Seated barbell press|seatpress|bar|overhead military
Smith machine shoulder press|seatpress|bar|overhead
Kettlebell press|ohp|kb|overhead
Cable front raise|frontraise|handle|delts
Barbell front raise|frontraise|bar|delts
Dumbbell upright row|uprow|db|traps
Cable rear delt fly|reardelt|handle|reverse flye|Stand tall with the cables at shoulder height
Pike push-up|pike||press up bodyweight
Handstand push-up|hspu||press up wall bodyweight`,
  Arms: `Barbell curl|curl|bar|biceps bicep
EZ-bar curl|curl|bar|biceps bicep
Dumbbell curl|curl|db|biceps bicep
Hammer curl|curl|hammer|biceps forearm dumbbell|Palms face each other the whole way
Cable curl|curl|lowcable|biceps bicep
Reverse curl|curl|bar|forearm|Palms face down, use a lighter weight
Incline curl|inclinecurl|db|biceps dumbbell
Preacher curl|preacher|bar|biceps
Concentration curl|conc|db|biceps dumbbell
Wrist curl|wrist|db|forearm grip
Triceps pushdown|pushdown|handle|cable rope tricep
Overhead triceps extension|ohext|db|tricep dumbbell french
Skull crusher|skull|bar|triceps lying extension
Triceps kickback|kickback|db|tricep dumbbell
Close-grip bench press|bench|bar|triceps|Hands about shoulder width, elbows tucked
Bench dip|benchdip||triceps chair
Diamond push-up|pushup||press up close triceps|Hands together under your chest, elbows close
Rope hammer curl|curl|lowcable|biceps cable forearm|Palms face each other the whole way
Cross-body hammer curl|curl|hammer|biceps forearm dumbbell|Curl towards the opposite shoulder
Zottman curl|curl|db|biceps forearm|Curl with palms up, turn them down at the top, then lower
Dumbbell preacher curl|preacher|db|biceps
Machine curl|preacher|handle|biceps preacher
Reverse wrist curl|wrist|db|forearm extensors|Palms face down, use a light weight
Rope pushdown|pushdown|handle|triceps cable|Spread the rope apart at the bottom
Single-arm pushdown|pushdown|handle|triceps cable one arm
Cable overhead triceps extension|ohext|handle|tricep rope french
Dumbbell skull crusher|skull|db|triceps lying extension
Cable triceps kickback|kickback|handle|tricep
Triceps dip|tdip||parallel bars
Dead hang|hang||s grip forearm bar`,
  Cardio: `Stair master|stairs||m stairmaster stair climber stepper stepmill
Treadmill run|run||m running jog
Treadmill walk|walk||m walking easy
Incline treadmill walk|incwalk||m walking hill 12 3 30
Exercise bike|bike||m stationary cycling cycle
Spin bike|spin||m cycling cycle class
Air bike|airbike|handle|m assault echo fan cycling
Elliptical|ellip|handle|m cross trainer
Ski machine|ski|handle|m erg skierg
Rowing machine|rower|handle|m cardio erg
Jump rope|rope||m skipping
Battle ropes|ropes|handle|s
Boxing|boxing||m bag shadow punching
High knees|highknee||s running on the spot`,
  'Full body': `Thruster|thruster|bar|squat press
Power clean|clean|bar|olympic
Farmer's carry|carry|db|s walk grip farmers
Burpee|burpee||cardio
Jumping jack|jack||cardio star jump
Dumbbell thruster|dbthruster|db|squat press
Wall ball|dbthruster|ball|squat throw medicine|Throw the ball to a target, catch it and go straight down
Hang clean|hangclean|bar|olympic
Medicine ball slam|slam|ball|
Bear crawl|bear||s bodyweight`
};
const WARMUPS = `March in place|march||s easy
Butt kicks|buttkick||s running
Leg swings, front to back|legswing||r hamstrings hip
Leg swings, side to side|abduct||r inner thigh hip|Hold on to something and swing one leg out and back, relaxed
Knee hug|kneehug||r glutes hip
Straight-leg kick|kick||r hamstrings toy soldier frankenstein
Standing quad stretch|quadstretch||s thigh
Hamstring stretch|hamstretch||s
Kneeling hip flexor stretch|hipflex||s psoas
World's greatest stretch|lungereach||r lunge rotation thoracic
Pigeon stretch|pigeon||s glutes
Deep squat hold|deepsquat||s ankles
Bodyweight good morning|bwmorning||r hinge hamstrings
Inchworm|inchworm||r walkout hamstrings
Plank to downward dog|downdog||r yoga calves
Pogo hops|pogo||s ankle calves bounce
Bodyweight calf raise|calf||r
Calf stretch|calfstretch||s wall
Ankle rocks|anklerock||r knee to wall mobility
Arm circles|armcircle||r
Arm swings|armswing||r hug
Band pull-apart|pullapart|handle|r
Band external rotation|extrot|handle|r rotator cuff
Band pass-through|passthru|handle|r dislocates broomstick
Wall slide|wallslide||r wall angel
Shoulder rolls|shrug||r|Roll up, back and down in slow circles
Scapular pull-up|scappull||r scap lats hang
Doorway chest stretch|doorway||s pec
Cat-cow|catcow||r spine
Child's pose|child||s
Cobra stretch|cobra||s
Standing torso twist|twist||r rotation|Stand tall with soft knees and turn easily from side to side`;
// The warm-up list. It can also use exercises from the main library.
const WARM = Object.fromEntries(Object.entries({
  Hips: "Leg swings, front to back;Leg swings, side to side;Knee hug;Kneeling hip flexor stretch;World's greatest stretch;Pigeon stretch;Deep squat hold;Glute bridge;Single-leg glute bridge;Donkey kick;Bodyweight good morning;Hip abduction;Standing leg abduction",
  Legs: "Bodyweight squat;Reverse lunge;Leg swings, front to back;Straight-leg kick;Standing quad stretch;Hamstring stretch;Bodyweight good morning;Glute bridge;Deep squat hold;Inchworm;Butt kicks;High knees;Leg extension;Lying leg curl",
  Ankles: "Ankle rocks;Calf stretch;Bodyweight calf raise;Tibialis raise;Pogo hops;Deep squat hold;Plank to downward dog",
  Shoulders: "Arm circles;Arm swings;Band pull-apart;Band external rotation;Band pass-through;Wall slide;Shoulder rolls;Scapular pull-up;Face pull;Plank to downward dog",
  Chest: "Arm swings;Doorway chest stretch;Band pull-apart;Knee push-up;Incline push-up;Wall slide",
  Back: "Cat-cow;Child's pose;Cobra stretch;Bird dog;Scapular pull-up;Dead hang;Superman;Standing torso twist;World's greatest stretch",
  Abs: "Dead bug;Bird dog;Plank;Side plank;Cat-cow;Standing torso twist",
  'Whole body': "Jumping jack;March in place;High knees;Butt kicks;Inchworm;World's greatest stretch;Treadmill walk;Exercise bike;Elliptical;Rowing machine;Jump rope;Bear crawl;Mountain climber"
}).map(([m, l]) => [m, l.split(';')]));
const FORMS = {}, EXERCISES = {};
const addForms = (m, s) => s.split('\n').map(l => { let [n, k, gear, words = '', tip] = l.split('|'); const u = /^[rsm]( |$)/.test(words) ? words[0] : 'r'; if (/^[rsm]( |$)/.test(words)) words = words.slice(2); FORMS[n] = { n, m, k, gear, words, tip, u }; return n; });
for (const [m, s] of Object.entries(LIB)) EXERCISES[m] = addForms(m, s);
addForms('Warm-up', WARMUPS);

/* ---------- muscles ---------- */
// part: [muscle, which part of it]
const HEAD = { uchest: ['Chest', 'upper'], mchest: ['Chest', 'middle'], lchest: ['Chest', 'lower'], fdelt: ['Delts', 'front'], sdelt: ['Delts', 'side'], rdelt: ['Delts', 'rear'],
  utrap: ['Traps', 'upper'], mtrap: ['Traps', 'middle'], ltrap: ['Traps', 'lower'], rhom: ['Rhomboids', ''], ulat: ['Lats', 'upper'], llat: ['Lats', 'lower'], lback: ['Lower back', ''],
  bilong: ['Biceps', 'long head'], bishort: ['Biceps', 'short head'], brach: ['Brachialis', ''], trilong: ['Triceps', 'long head'], trilat: ['Triceps', 'lateral head'], trimed: ['Triceps', 'medial head'],
  flex: ['Forearms', 'inner'], ext: ['Forearms', 'outer'], brad: ['Forearms', 'top'], uabs: ['Abs', 'upper'], labs: ['Abs', 'lower'], obl: ['Obliques', ''], hipf: ['Hip flexors', ''],
  rf: ['Quads', 'middle'], vl: ['Quads', 'outer'], vm: ['Quads', 'inner'], hamout: ['Hamstrings', 'outer'], hamin: ['Hamstrings', 'inner'], add: ['Inner thighs', ''],
  shin: ['Shins', ''], uglute: ['Glutes', 'upper'], lglute: ['Glutes', 'lower'], abd: ['Glutes', 'side'], gastroc: ['Calves', 'upper'], soleus: ['Calves', 'lower'] };
const headName = k => HEAD[k][1] ? (HEAD[k][1].endsWith('head') ? `${HEAD[k][0]} ${HEAD[k][1]}` : `${HEAD[k][1][0].toUpperCase()}${HEAD[k][1].slice(1)} ${HEAD[k][0].toLowerCase()}`) : HEAD[k][0];
// smaller parts offered under each group in the exercise list. Kept short: anything else is still under the whole group
const HEADS = { Chest: 'uchest mchest lchest', Back: 'traps ulat llat lback', Legs: 'quads hams glutes calves', Abs: 'uabs labs obl', Shoulders: 'fdelt sdelt rdelt', Arms: 'bi tri fore' };
const ALL = { quads: 'rf vl vm', vasti: 'vl vm', hams: 'hamout hamin', glutes: 'uglute lglute', lats: 'ulat llat', traps: 'utrap mtrap ltrap', tri: 'trilong trilat trimed', bi: 'bilong bishort', abs: 'uabs labs', calves: 'gastroc soleus', fore: 'flex ext brad' };
const partsOf = k => ({ glutes: 'uglute lglute abd', bi: 'bilong bishort brach' }[k] || ALL[k] || k).split(' '), partName = k => ({ quads: 'Quads', hams: 'Hamstrings', glutes: 'Glutes', lats: 'Lats', traps: 'Traps', tri: 'Triceps', bi: 'Biceps', calves: 'Calves', fore: 'Forearms' })[k] || headName(k);
// picture or exercise: worked hardest | also working
const WORK = {};
for (const l of `squat:vasti lglute|rf uglute add lback
frontsquat:vasti|rf lglute abs rhom add
goblet:vasti lglute|rf abs add
airsquat:vasti lglute|rf add
hack:vasti|rf lglute add
legpress:vasti lglute|rf add
wallsit:quads|lglute
deadlift:glutes hams lback|vasti utrap mtrap lats flex
rdl:hams lglute|uglute lback flex
morning:hams lback|lglute
swing:glutes hams|lback abs fdelt
pullthrough:glutes hams|lback
backext:lback glutes|hams
row:ulat rhom mtrap|llat ltrap rdelt bi lback flex
dbrow:lats|rhom mtrap rdelt bi flex
chestrow:ulat rhom mtrap|ltrap rdelt bi
cablerow:lats rhom|mtrap rdelt bi flex
invrow:ulat rhom mtrap|rdelt bi abs
pulldown:lats|bi rhom ltrap rdelt flex
straightarm:lats|trilong abs rdelt
pullup:lats|bi brach rhom ltrap flex abs
pullover:mchest lchest|lats trilong
ohp:fdelt sdelt|uchest tri utrap abs
seatpress:fdelt sdelt|uchest tri utrap
pushpress:fdelt sdelt|uchest tri vasti glutes
uprow:sdelt utrap|fdelt bi brach
shrug:utrap|mtrap flex
lateral:sdelt|fdelt utrap
frontraise:fdelt|sdelt uchest
jack:calves sdelt|quads abd
abduct:abd|uglute
fly:mchest|uchest lchest fdelt
reardelt:rdelt|rhom mtrap
twist:obl|abs
pallof:obl abs|fdelt
kneesout:abd|uglute
kneesin:add|
facepull:rdelt mtrap|rhom ltrap bi
bench:mchest lchest|uchest fdelt trilat trimed
incline:uchest fdelt|mchest trilat trimed
decline:lchest mchest|fdelt trilat trimed
machpress:mchest|uchest lchest fdelt trilat trimed
pushup:mchest lchest|uchest fdelt trilat trimed abs
incpushup:lchest mchest|fdelt trilat trimed abs
dip:lchest trilat trimed|mchest trilong fdelt
benchdip:tri|fdelt lchest
curl:bi|brach flex
inclinecurl:bilong|bishort brach flex
preacher:bishort|bilong brach flex
conc:bishort|bilong brach
wrist:flex|
pushdown:trilat trimed|trilong
ohext:trilong|trilat trimed
skull:trilong trilat|trimed
kickback:trilong trilat|trimed rdelt
legext:quads|
lyingcurl:hams|gastroc
seatcurl:hams|gastroc
nordic:hams|lglute gastroc
calf:gastroc|soleus
seatcalf:soleus|gastroc
lunge:vasti lglute|rf uglute hams add
bulgarian:vasti lglute|rf uglute abd hams add
stepup:vasti lglute|uglute abd hams calves
boxjump:vasti glutes|rf calves hams
hipthrust:glutes|hams vasti
bridge:glutes|hams
legkick:glutes|hams
plank:abs|obl fdelt glutes
sideplank:obl|abs abd sdelt
crunch:uabs|labs obl
situp:uabs hipf|labs obl rf
legraise:labs hipf|uabs obl
vup:abs hipf|obl rf
bicycle:abs obl|hipf
hangknee:labs hipf|uabs obl flex
hangleg:labs hipf|uabs obl rf flex
cablecrunch:uabs|labs obl
wheel:abs|lats obl
climber:abs hipf|fdelt quads mchest
deadbug:abs|hipf obl
birddog:lback glutes|abs rdelt ltrap
superman:lback|glutes hams ltrap
thruster:vasti fdelt|rf glutes sdelt tri
clean:glutes hams quads|utrap lback fdelt
carry:flex utrap|ext abs obl abd
burpee:vasti mchest|fdelt tri abs glutes
rower:lats vasti|rhom mtrap bi glutes hams
sled:vasti glutes|rf calves hams abs
Close-grip bench press:trilat trimed mchest|trilong uchest fdelt
Diamond push-up:trilat trimed mchest|trilong lchest fdelt abs
Chin-up:lats bi|brach rhom ltrap flex
Hammer curl:brach brad|bi
Reverse curl:brad brach|ext bi
Sumo deadlift:glutes vasti add|hams lback utrap flex
Trap bar deadlift:vasti glutes|hams lback utrap flex
Rack pull:lback utrap|glutes hams lats mtrap flex
Low to high cable fly:uchest|mchest fdelt
Incline dumbbell fly:uchest|mchest fdelt
Assisted pull-up:lats|bi brach rhom ltrap
Close-grip lat pulldown:llat|ulat bi brach rhom rdelt
Single-leg Romanian deadlift:hams lglute|uglute abd lback
Landmine press:fdelt uchest|sdelt tri
T-bar row:ulat rhom mtrap|llat rdelt bi lback
dbsquat:vasti lglute|rf add flex
jumpsquat:vasti lglute|rf calves hams
sumosquat:vasti add lglute|rf uglute
stiffleg:hams lglute|uglute lback flex
hangclean:glutes hams quads|utrap lback fdelt
dbthruster:vasti fdelt|rf glutes sdelt tri
tdip:tri|lchest fdelt
barlunge:vasti lglute|rf uglute hams add
slbridge:glutes hams|abd lback
donkey:glutes|hams abs
revhyper:glutes hams|lback
tib:shin|
floorpress:mchest trilat trimed|lchest fdelt
decpushup:uchest mchest|fdelt trilat trimed abs
pike:fdelt|sdelt uchest tri utrap
hspu:fdelt sdelt|tri uchest utrap
hang:flex|lats
revcrunch:labs|uabs obl
toebar:abs hipf|obl lats flex rf
hollow:abs|hipf obl rf
flutter:labs hipf|uabs rf
toetouch:uabs|labs obl
lsit:abs hipf|tri rf
slam:lats abs|tri fdelt glutes lback
bear:abs fdelt|quads tri
walk:calves glutes|hams quads shin
incwalk:glutes calves|hams quads shin
run:quads calves|hams glutes hipf shin
stairs:glutes vasti|rf calves hams
bike:quads|glutes hams calves
spin:quads|glutes hams calves
airbike:quads|glutes hams calves lats fdelt tri
ellip:quads glutes|hams calves lats fdelt
ski:lats tri|abs glutes lback
rope:calves|quads fdelt flex
ropes:fdelt sdelt|abs flex bi lats
boxing:fdelt obl|tri mchest calves abs
highknee:hipf quads|calves abs glutes
march:hipf|quads glutes
buttkick:hams|calves quads
legswing:hipf hams|glutes
kick:hams|hipf rf
kneehug:lglute|hams uglute
quadstretch:quads|hipf
hamstretch:hams|calves lback
calfstretch:calves|
anklerock:soleus|gastroc shin
hipflex:hipf|rf lglute
lungereach:hipf add|hams obl fdelt
pigeon:lglute uglute|hipf
deepsquat:add lglute|quads soleus
bwmorning:hams|glutes lback
inchworm:hams abs|calves fdelt
downdog:calves hams|fdelt lats
pogo:calves|shin
armcircle:fdelt sdelt|rdelt utrap
passthru:fdelt mchest|rdelt lats
pullapart:rdelt mtrap|rhom ltrap
extrot:rdelt|mtrap
wallslide:ltrap sdelt|fdelt mtrap
scappull:ltrap llat|ulat mtrap flex
armswing:mchest rdelt|fdelt rhom
doorway:mchest|uchest fdelt
catcow:lback abs|rhom mtrap
child:lats lback|glutes
cobra:abs|lback mchest
Leg swings, side to side:add abd|hipf
Shoulder rolls:utrap|mtrap rhom
High to low cable fly:lchest|mchest fdelt
Wide-grip cable row:rhom mtrap|ulat rdelt bi
Underhand barbell row:lats|rhom mtrap bi lback
Underhand lat pulldown:lats bi|rhom ltrap brach
Wide-grip pull-up:ulat|llat bi brach rhom ltrap flex
Neutral-grip pull-up:lats|bi brach rhom ltrap flex
Squeeze press:mchest|uchest lchest fdelt trilat trimed
Heels-raised goblet squat:quads|lglute abs
45-degree hip extension:glutes hams|lback
Machine hip thrust:glutes|hams vasti
Reverse wrist curl:ext|brad
Rope hammer curl:brach brad|bi
Cross-body hammer curl:brach brad|bi
Zottman curl:bi brad|brach ext
Suitcase carry:obl flex|abs utrap abd`.split('\n')) {
  const [k, v] = l.split(':'), [a, b] = v.split('|').map(x => x.split(' ').flatMap(m => (ALL[m] || m).split(' ')).filter(Boolean)); WORK[k] = [a, b.filter(m => !a.includes(m))];
}
for (const f of Object.values(FORMS)) f.w = WORK[f.n] || WORK[f.k];

/* ---------- drawing ---------- */
const rad = d => d * Math.PI / 180, go = (p, d, l) => [p[0] + Math.cos(rad(d)) * l, p[1] + Math.sin(rad(d)) * l];
const mix = (a, b, k) => typeof a === 'number' ? a + ((b ?? a) - a) * k : Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : a && typeof a === 'object' ? Object.fromEntries(Object.keys(a).map(q => [q, mix(a[q], b[q] ?? a[q], k)])) : a;
function limb(p, l, u, v) { // -> [middle joint, end]
  if (Array.isArray(l)) { const j = go(p, l[0], u); return [j, go(j, l[1], v)]; }
  if (Array.isArray(l.e)) return [l.e, l.h];
  const dx = l.h[0] - p[0], dy = l.h[1] - p[1], d = Math.max(Math.abs(u - v) + .5, Math.min(u + v - .01, Math.hypot(dx, dy))), base = Math.atan2(dy, dx) * 180 / Math.PI;
  const off = Math.acos(Math.max(-1, Math.min(1, (u * u + d * d - v * v) / (2 * u * d)))) * 180 / Math.PI, j = go(p, base + (l.e < 0 ? -off : off), u);
  return [j, go(p, base, d)];
}
const fx = p => p.map(v => v.toFixed(1)).join(' ');
const stroke = (pts, w, c) => `<polyline points="${pts.map(fx).join(' ')}" fill="none" stroke="var(--${c})" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const circle = (p, r, c, extra = '') => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}" fill="var(--${c})" ${extra}/>`;
const plateAt = (p, r) => `<g opacity=".5">${circle(p, r, 'iron') + circle(p, r * .62, 'iron2')}</g>` + circle(p, 3, 'ink');
function held(gear, h, pr) {
  if (gear === 'bar') return plateAt(h, pr || 15);
  if (gear === 'db') return `<rect x="${(h[0] - 9).toFixed(1)}" y="${(h[1] - 5).toFixed(1)}" width="18" height="10" rx="3" fill="var(--iron)"/>` + circle(h, 3, 'ink');
  if (gear === 'hammer') return `<rect x="${(h[0] - 5).toFixed(1)}" y="${(h[1] - 10).toFixed(1)}" width="10" height="20" rx="3" fill="var(--iron)"/>` + circle(h, 3, 'ink');
  if (gear === 'kb') return circle([h[0], h[1] + 9], 9, 'iron') + circle(h, 3, 'ink');
  if (gear === 'ball') return circle(h, 11, 'iron');
  if (gear === 'handle' || gear === 'lowcable') return circle(h, 5, 'iron');
  return '';
}
const props = l => (l || []).map(([k, a, b, c, d]) => k === 'dot' ? circle([a, b], c, 'iron') : k === 'box' ? `<rect x="${a}" y="${b}" width="${c - a}" height="${d - b}" rx="3" fill="var(--prop)"/>` : `<path d="M${a} ${b}L${c} ${d}" stroke="var(--prop)" stroke-width="${k === 'pad' ? 8 : 4}" stroke-linecap="round"/>`).join('');
const cable = (from, h) => from ? `<path d="M${from.join(' ')}L${fx(h)}" stroke="var(--iron)" stroke-width="2"/>` + circle(from, 4, 'iron') : '';
const toneAny = (w, l) => l.some(m => w[0].includes(m)) ? 'hot' : l.some(m => w[1].includes(m)) ? 'warm' : 'mus';
const tone = (w, m) => w.of ? w.of(m) : w[0].includes(m) ? 'hot' : w[1].includes(m) ? 'warm' : 'mus';
function smooth(pts) { // closed curve through the points
  const n = pts.length; let d = 'M' + fx(pts[0]);
  for (let i = 0; i < n; i++) { const [a, b, c, e] = [-1, 0, 1, 2].map(o => pts[(i + o + n) % n]); d += `C${fx([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${fx([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${fx(c)}`; }
  return d + 'Z';
}
/* Body parts seen from the side. Points are [how far along the part, how far towards its front]. */
const PART = {
  torso: { o: [[-.12, 5], [.15, 7.5], [.45, 7], [.75, 10], [.95, 8], [1.06, 2], [1.03, -5], [.75, -9], [.35, -6], [.08, -10], [-.14, -9]],
    m: { lback: [[.1, -8.5], [.36, -5.5], [.46, -6], [.4, -2.5], [.12, -3.5]], labs: [[-.02, 2.5], [.02, 5.5], [.27, 6.7], [.27, 3]], uabs: [[.31, 3], [.31, 6.8], [.58, 7.3], [.6, 3.5]], obl: [[.05, -2.5], [.08, 1.8], [.35, 2.3], [.55, 2.5], [.5, -2], [.3, -2]], llat: [[.42, -5.5], [.58, -7.2], [.61, -1.2], [.52, -1.5]], ulat: [[.63, -7.6], [.8, -7.5], [.88, -2], [.66, -.8]], rhom: [[.75, -8.6], [.85, -8.1], [.88, -3.4], [.81, -4]], mtrap: [[.88, -8], [.96, -6], [.98, -4], [.91, -3.4]], utrap: [[.96, -6.5], [1.2, -3.2], [1.22, .5], [1.04, 1], [1, -2.5]], lchest: [[.62, 2.5], [.61, 7.5], [.7, 9], [.71, 2]], mchest: [[.74, 1.8], [.73, 9.3], [.81, 9.6], [.83, 1.6]], uchest: [[.86, 1.6], [.84, 9.2], [.92, 8], [.98, 3]], lglute: [[-.2, -7], [-.08, -10.7], [-.05, -1.4], [-.2, -2]], uglute: [[-.03, -11], [.09, -9.8], [.1, -4], [-.01, -1.6]], abd: [[-.06, -3.5], [.08, -5], [.12, 0], [.02, 3], [-.1, 1]] } },
  thigh: { o: [[-.1, 6], [.15, 8.5], [.5, 8], [.85, 5.5], [1.05, 4], [1.08, -2.5], [.85, -4.5], [.45, -7.5], [.1, -8.5], [-.12, -5]],
    m: { vl: [[.12, 1.5], [.2, 4], [.5, 3.9], [.86, 2.6], [.8, .8], [.4, .6]], rf: [[.1, 4.6], [.13, 7.1], [.45, 7.5], [.78, 5.1], [.6, 4.5], [.35, 4.8]], vm: [[.8, 3.6], [.84, 4.8], [.96, 3], [.92, 1.8]], hamout: [[.16, -1], [.16, -4], [.5, -3.8], [.88, -2.2], [.86, -1], [.5, -.8]], hamin: [[.15, -4.8], [.14, -7.2], [.45, -6.9], [.85, -3.9], [.5, -4.5]], hipf: [[-.12, 2], [-.06, 6], [.13, 7.6], [.24, 5], [.08, 2]], add: [[.18, -.8], [.2, 2], [.5, 1.5], [.72, 0], [.45, -1.8]] } },
  shank: { o: [[-.06, 3.8], [.2, 4.6], [.6, 3.4], [1.02, 2.8], [1.04, -2.8], [.7, -4], [.35, -7], [.1, -5.2], [-.06, -3]], m: { gastroc: [[.06, -1], [.12, -4.8], [.34, -6.4], [.5, -4.9], [.45, -1]], soleus: [[.53, -1], [.55, -4.4], [.72, -3.4], [.9, -1.8], [.72, -.4]], shin: [[.1, 1], [.14, 3.6], [.5, 3.1], [.82, 2], [.8, .6], [.4, .6]] } },
  upper: { o: [[-.2, 3.5], [.05, 6], [.45, 5.3], [.9, 3.9], [1.06, 2], [1.06, -2], [.9, -3.9], [.45, -5.3], [.05, -6], [-.2, -3.5]],
    m: { bilong: [[.36, .5], [.36, 2.4], [.6, 2.8], [.85, 1.9], [.9, 1], [.6, .4]], bishort: [[.36, 3], [.37, 4.2], [.6, 4.8], [.87, 3.1], [.6, 3.3]], brach: [[.66, -.3], [.72, .3], [.95, .5], [.95, -.4], [.8, -.7]], trilat: [[.36, -.6], [.38, -2.6], [.6, -2.9], [.71, -1.9], [.6, -.7]], trilong: [[.36, -3.1], [.37, -4.3], [.6, -4.9], [.86, -3.6], [.6, -3.4]], trimed: [[.75, -1.2], [.75, -2.8], [.93, -2.6], [.95, -1]], fdelt: [[-.17, 1.8], [-.05, 5], [.14, 5.4], [.32, 2.8], [.12, 1.7]], sdelt: [[-.21, 0], [-.12, 1.7], [.15, 1.7], [.4, 0], [.15, -1.7], [-.12, -1.7]], rdelt: [[-.17, -1.8], [-.05, -5], [.14, -5.4], [.32, -2.8], [.12, -1.7]] } },
  fore: { o: [[-.08, 3], [.2, 4.4], [.6, 3.4], [1, 2.4], [1.02, -2.4], [.6, -3.4], [.2, -4.4], [-.08, -3]], m: { brad: [[.05, 1], [.1, 3], [.4, 3.2], [.6, 1.7], [.3, .9]], ext: [[.05, .4], [.35, .4], [.75, .7], [.72, -.8], [.35, -1.3], [.1, -1]], flex: [[.1, -1.6], [.35, -1.9], [.75, -1.3], [.35, -3.4], [.12, -3]] } }
};
function bodyPart(k, p, q, front, w, far) { // front is 1 or -1: which side of the line from p to q the front of the body is on
  const P = PART[k], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, x = (q[0] - p[0]) / L, y = (q[1] - p[1]) / L;
  const at = l => smooth(l.map(([u, v]) => [p[0] + x * u * L + y * v * front, p[1] + y * u * L - x * v * front]));
  let s = `<path d="${at(P.o)}" fill="var(--${far ? 'far' : 'skin'})" stroke="var(--bg)" stroke-width="1.6" paint-order="stroke"/>`;
  if (!far) for (const m in P.m) s += `<path d="${at(P.m[m])}" fill="var(--${tone(w, m)})"/>`;
  return s;
}
function hipOf(q) {
  if (q.hip) return q.hip;
  const end = q.foot || q.knee || go(q.toe, (q.g ?? 8) + 180, LEN.ft), k = q.knee || go(end, q.l[1] + 180, LEN.sh);
  return go(k, q.l[0] + 180, LEN.th);
}
// Where one pose gives an arm as angles and the next as a point, turn the point into angles so it can move between them.
const deg = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, near = (x, ref) => x + Math.round((ref - x) / 360) * 360;
function match(a, b) {
  const as = (q, o) => { const x = { ...q }; for (const k of ['a', 'b']) if (q[k] && o[k] && Array.isArray(o[k].e) && !Array.isArray(q[k].e)) { const [e, h] = limb(go(hipOf(q), q.t, LEN.t), q[k], LEN.ua, LEN.fa); x[k] = { e, h }; } else if (q[k] && o[k] && !Array.isArray(q[k].e) && !Array.isArray(q[k]) && Array.isArray(o[k])) { const sh = go(hipOf(q), q.t, LEN.t), [e, h] = limb(sh, q[k], LEN.ua, LEN.fa); x[k] = [near(deg(sh, e), o[k][0]), near(deg(e, h), o[k][1])]; } return x; };
  return [as(a, b), as(b, a)];
}
for (const t of Object.values(T)) t.steps = t.f.slice(1).map((b, i) => t.v ? [t.f[i], b] : match(t.f[i], b));
for (const k of ['pushup', 'incpushup', 'decpushup', 'pike', 'revhyper', 'plank', 'climber', 'lyingcurl']) T[k].prone = 1; // face down with the head on the left
T.abduct.back = T.shrug.back = 1;
function figure(t, q, gear, w) {
  if (t.v) return VIEWS[t.v](t, q, gear, w);
  const L = LEN, foot = q.g ?? 8, hip = hipOf(q), F1 = t.prone ? -1 : 1;
  const sh = go(hip, q.t, L.t), hd = q.hd ?? q.t, head = go(sh, hd, 18), [kn, an] = limb(hip, q.l, L.th, L.sh), [el, ha] = limb(sh, q.a, L.ua, L.fa);
  const lying = q.knee || (Array.isArray(q.l) && Math.abs(Math.sin(rad(q.l[1]))) < .6), toe = p => lying ? go(p, (Array.isArray(q.l) ? q.l[1] : 90) + (Math.abs(((q.t % 360) + 360) % 360 - 180) < 60 && t.f[0].foot ? 60 : 0) + (t.at === 'sole' ? -70 : t.at === 'ankle' ? -60 : 0), L.ft - 4) : go(p, foot, L.ft);
  let s = props(t.p), back = '', front = '';
  if (q.m) { const [k2, a2] = limb(hip, q.m, L.th, L.sh); back += stroke([a2, Array.isArray(q.m) && Math.abs(Math.sin(rad(q.m[1]))) < .6 ? go(a2, q.m[1] + 50, 8) : go(a2, 8, L.ft)], 6, 'far') + bodyPart('shank', k2, a2, F1, w, 1) + bodyPart('thigh', hip, k2, F1, w, t.at !== 'farankle'); if (t.at === 'farankle') back = cable(t.from, a2) + back; }
  if (q.b) { const [e2, h2] = limb(sh, q.b, L.ua, L.fa); back += bodyPart('fore', e2, h2, F1, w, 1) + bodyPart('upper', sh, e2, F1, w, 1); }
  const hand = q.w == null ? ha : go(ha, q.w, 9);
  if (t.at !== 'farankle') s += cable(t.from || (gear === 'lowcable' ? [150, 144] : null), hand);
  s += back;
  const load = gear === 'bar' ? { back: () => plateAt(go(sh, q.t + 200, 7), 17), chest: () => plateAt(go(sh, q.t + 90, 9), 17), hip: () => plateAt(go(hip, -90, 11), 17) }[t.at] : null;
  if (t.at === 'sole') s += stroke([go(toe(an), -62, 14), go(an, 118, 14)], 7, 'prop');
  if (t.at === 'ankle') front += circle(go(an, (Array.isArray(q.l) ? q.l[1] : 90) + (t.f[0].l[1] > 50 ? -90 : 90), 9), 6, 'iron');
  if (t.at === 'knee') front += circle(go(kn, -90, 10), 7, 'iron');
  if (t.at === 'wheel') front += plateAt(ha, 11);
  const face = hd + 90 * F1, nose = go(go(head, hd, -1), face, 9.5);
  s += stroke([sh, go(sh, hd, 10)], 8, 'skin') + circle(nose, 2.4, 'skin') + circle(head, 9.5, 'skin') + `<path d="M${fx(go(head, hd, 9.5))}A9.5 9.5 0 0 ${F1 > 0 ? 0 : 1} ${fx(go(go(head, hd, -3), face + 180, 9))}L${fx(go(head, face + 180, 2))}Z" fill="var(--hair)"/>`;
  s += stroke([an, toe(an)], 6.5, 'skin') + bodyPart('shank', kn, an, F1, w) + (t.at === 'farankle' ? bodyPart('torso', hip, sh, -F1, w) + bodyPart('thigh', hip, kn, F1, [[], []]) : bodyPart('thigh', hip, kn, F1, w) + bodyPart('torso', hip, sh, -F1, w));
  const arm = bodyPart('fore', el, ha, F1, w) + bodyPart('upper', sh, el, F1, w) + circle(ha, 3.4, 'skin') + (q.w == null ? '' : stroke([ha, hand], 5, 'skin'));
  return s + (load ? load() : held(gear, hand, t.pr)) + arm + front;
}
/* Front and back of the body: one half, mirrored. */
const HALF = {
  torso: 'M0 26L6 26C8 32 14 35 24 37C27 46 25 58 22 68C19 78 18 84 19 92C21 98 23 104 23 112L0 112Z',
  arm: 'M22 38C31 37 34 45 34 54C36 62 37 70 39 78C42 88 43 96 43 102L37 103C34 95 31 86 30 78C27 70 25 62 23 54Z',
  leg: 'M.6 106L22 103C25 120 23 138 18 152C22 162 21 174 16 190L9 190C7 176 6 164 7 152C4 138 .6 122 .6 106ZM8 188L16 188L20 196Q14 199 8 197Z',
  front: { traps: 'M5 27C7 32 12 35 20 37L6 38Z', uchest: 'M1 41C8 37 16 38 21 42L21.8 45.3C15 44.3 7 44.8 1 46Z', mchest: 'M1 47.300C7 46 15 45.5 22 46.600C22 49.3 21 51.8 19.5 53.500C13 52 7 51.7 1 52.200Z', lchest: 'M1 53.500C7 53 13 53.3 18.7 54.800C17 57.5 14.5 59 12 59C6 59 2 57.5 1 55.500Z', uabs: 'M1 61L8 61Q10 65 9 68L1 68ZM1 69.5L9 69.5L9 77L1 77Z', labs: 'M1 78.5L9 78.5L9 86L1 86ZM1 87.5L9 87.5C8 96 5 103 1 107Z', obl: 'M11 61C16 61 20 60 22 58C21 70 18 78 18 90C16 92 13 96 11 98Z', hipf: 'M18.5 93C20 97 21 101 21 104L10 107C13 103 16 98 18.5 93Z', rf: 'M10.5 110.500L15.5 109C17.3 122 17 132 14.5 142C11.5 142 10.5 138 10.3 132C10.5 124 9.5 118 10.5 110.500Z', vl: 'M16.5 108.5L21.5 107C23.5 122 21 138 17 147C18.5 134 18.5 120 16.5 108.5Z', vm: 'M8.7 130C9.5 137 10.5 142 14 143.500L14.2 149C11 151 9 149 8 145Z', add: 'M2 110L8 111C6.5 120 7 130 7 138C4 130 2 120 2 110Z', shin: 'M17.5 155C20.5 163 19 172 16 182C15 172 15.5 163 17.5 155Z', gastroc: 'M9 156C7 162 8 170 10 178C11 170 11 162 9 156Z' },
  back: { utrap: 'M.5 24L4 26C7 32 13 35 21 37C17 38.5 14 40 11.5 41.800C7 40.8 3 40.5 .5 40.500Z', mtrap: 'M.5 41.800C3 41.8 7 42 10.3 43C7.5 46 5.5 49.5 4 52.800L.5 52.800Z', ltrap: 'M.5 54L3.6 54C2.6 58 1.3 62 .5 66Z', rhom: 'M17 42L22 51C18 55 12 57 5 58C8 51 12 46 17 42Z', ulat: 'M23.5 53C23.7 58 23 63 21.5 67.800C15 67.8 8 67 2.8 65C3.5 63 4.5 61 5 60C12 59 19 57 23.5 53Z', llat: 'M21 69.200C19.9 73.5 18.3 77.5 17 81C11 80 5 76 1.5 70C1.6 68.5 2 67.3 2.4 66.300C8 68.3 15 69.2 21 69.200Z', lback: 'M1 73C6 79 11 82 16 83.5C17 89 15 93 8 94L1 99Z', uglute: 'M1 103C5 96 11 95 16 97C18.5 99 20 102 20.6 105.300C14 106.8 7 107.2 1 106.700Z', lglute: 'M1 108.200C7 108.7 14 108.2 20.8 106.700C21.2 111 20 115 17 117C10 119 3 117 1 113Z', abd: 'M9 94C14 91 18 90 19.5 93C22 98 23 103 22.5 107C21 100 16 95 9 94Z', hamin: 'M3 119C6 120.5 9 121 11.5 120.5C13 130 13 140 12 149L9 149C7 140 4 130 3 119Z', hamout: 'M13 120.3C16 120 19 119 21.5 117C22 128 20 140 17 149L13.5 149C14.5 140 14.5 130 13 120.3Z', gastroc: 'M9 153C10.5 151.5 12 151 12.8 151L12.8 167.300C10.5 167.3 8.6 166 7.7 164C7.4 160 8 156 9 153ZM14 151C15.5 151.3 16.5 152 17.5 153C19.3 157 19.8 161 19.4 165C18 167 16 167.8 14 167.800Z', soleus: 'M8 165.800C9 167.8 11 168.8 12.8 168.800L12.8 180C11 179 9.5 176 9 174C8.5 171 8.1 168 8 165.800ZM14 169.300C16 169.3 17.8 168.3 19 167C18.5 170 17.5 174 16.2 177L14 180Z' },
  farm: { fdelt: 'M21 38.5C26 38 28 42 27 48C26 52 24 53 23 51C24 46 23 42 20 39.5Z', sdelt: 'M27.5 39C32 41 34 48 33.5 57C31 57 29.5 54 28.5 50C29 46 28.5 42 27.5 39Z', bishort: 'M25 54.500C27 54 28 56 28.5 60C29.3 66 30.5 72 31.4 76.500C28 72 25 62 25 54.500Z', bilong: 'M28.2 54.300C31 55 32.5 60 33.2 66C34 72 34 76 32.7 76.800C31 71 29.9 64 29.5 59C29.2 57 28.8 55.5 28.2 54.300Z', brach: 'M34.4 67C35.7 71 36.4 75 36 78C34.9 77 34.7 72 34.4 67Z', brad: 'M35.3 78C38 78.5 39.2 83 39.9 88C40.6 93 41 97 40.6 101L39.7 101C39 93 37.3 85 35.3 78Z', flex: 'M31 80C32 79 33 78.3 34 78.200C36 85 37.9 94 38.6 101L38 101C34.5 94 31.5 88 31 80Z' },
  barm: { rdelt: 'M21 39C28 38 32 43 32 53C28 53 24 50 20 44Z', trilong: 'M25 55C27 55 28 55.3 28.7 56C28.9 62 29.5 67 29.9 72.500C27 68 25 62 25 55Z', trilat: 'M29.9 56.500C32 58 33.2 61.5 33.8 65.500C34.4 69 34.6 71.5 34.4 73C32.5 71 30.5 63 29.9 56.500Z', trimed: 'M31 70.500C32 72.5 33 73.8 34.3 74.700C34.2 76 33.8 76.8 33 77C32.3 76.3 31.6 75.6 31 74.800Z', ext: 'M33.3 78.600C36 77 38.5 79.5 39.5 86C41 93 41.5 98 40.5 101L39 101C37.7 93 35.8 85 33.3 78.600Z', flex: 'M31 80C31.5 79.5 32 79.2 32.4 79C34.6 85 36.7 94 37.8 100.600C34.5 94 31.5 88 31 80Z' }
};
const paint = (o, w, only) => Object.entries(o).filter(([m]) => !only || only.includes(m)).map(([m, d]) => `<path d="${d}" fill="var(--${tone(w, m)})"/>`).join('');
const both = f => `<g>${f(1)}</g><g transform="scale(-1 1)">${f(-1)}</g>`;
const skin = d => `<path d="${d}" fill="var(--skin)"/>`, LEGS = ['rf', 'vl', 'vm', 'add', 'hamin', 'hamout', 'gastroc', 'soleus', 'shin'];
const trunk = (w, back) => { const o = HALF[back ? 'back' : 'front']; return `<ellipse cx="0" cy="14" rx="8.5" ry="11" fill="var(--skin)"/><path d="${back ? 'M-8.5 15A8.5 11.5 0 1 1 8.5 15Q0 27 -8.5 15Z' : 'M-8.5 12A8.5 10 0 1 1 8.5 12Q0 4 -8.5 12Z'}" fill="var(--hair)"/>` + both(() => skin(HALF.torso) + paint(o, w, Object.keys(o).filter(m => !LEGS.includes(m)))); };
const legHalf = (w, back) => skin(HALF.leg) + paint(HALF[back ? 'back' : 'front'], w, LEGS);
const bodyMap = (w, back) => both(() => legHalf(w, back)) + trunk(w, back) + both(() => skin(HALF.arm) + '<ellipse cx="41.5" cy="107" rx="3.8" ry="6" fill="var(--skin)"/>' + paint(HALF[back ? 'barm' : 'farm'], w));
const VIEWS = {
  front(t, q, gear, w) {
    const hands = []; const u = q.u || 0, sp = q.s || 0, bk = t.back; let arms = '';
    for (const d of [1, -1]) { // d is also which side of the arm the front faces
      const m = a => d > 0 ? a : 180 - a, sh = [100 + d * 19, 31 - u], el = go(sh, m(q.a[0]), LEN.ua), ha = go(el, m(q.a[1]), LEN.fa);
      const pw = bk ? [w[0].map(x => x === 'rdelt' ? 'fdelt' : x), w[1]] : w;
      arms += bodyPart('fore', el, ha, d, pw) + bodyPart('upper', sh, el, d, pw) + circle(ha, 3.4, 'skin') + held(gear, ha); hands.push(ha);
    }
    const cord = q.rp == null ? '' : `<path d="M${fx([hands[0][0], hands[0][1] - (q.j || 0)])}C${fx([176, q.rp])} ${fx([24, q.rp])} ${fx([hands[1][0], hands[1][1] - (q.j || 0)])}" fill="none" stroke="var(--iron)" stroke-width="2.5"/>`;
    const leg = d => { const a = q.one != null ? (d > 0 ? q.one : 0) : sp * .8; return `<g transform="rotate(${-a} 11 106)">${legHalf(w, bk)}</g>`; };
    return cord + `<g transform="translate(0 ${-(q.j || 0)})"><g transform="translate(100 -3) scale(.77)">${both(leg)}<g transform="translate(0 ${-u * .6})">${trunk(w, bk)}</g></g>${arms}</g>`;
  },
  top(t, q, gear, w) { // looking down on the head, front of the body is up
    let s = cable(t.from, go(go([117, 70], q.a[0], 30), q.a[1], 28)), hands = '', arms = '', legs = '';
    for (const d of [1, -1]) {
      const m = a => d > 0 ? a : 180 - a, sh = [100 + d * 23, 73], el = go(sh, m(q.a[0]), 29), ha = go(el, m(q.a[1]), 28);
      if (q.g != null) {
        const h = [100 + d * 10, 86], k = go(h, -90 + d * q.g, 50), n = go([0, 0], d * q.g + (d > 0 ? 0 : 180), 1), line = (o, c) => stroke([.2, .75].map(z => [h[0] + (k[0] - h[0]) * z + n[0] * o, h[1] + (k[1] - h[1]) * z + n[1] * o]), 5, c);
        legs += stroke([h, k], 17, 'skin') + line(0, 'mus') + line(5, tone(w, 'abd')) + line(-5, tone(w, 'add')) + circle(go(k, d * q.g + ((d > 0) === (t === T.kneesout) ? 0 : 180), 13), 5, 'iron');
      }
      arms += bodyPart('fore', el, ha, d, w) + bodyPart('upper', sh, el, d, w) + circle(ha, 3.4, 'skin'); hands += held(gear, ha);
    }
    const tm = both(() => `<path d="M1 -13C8 -16 17 -14 21 -8C17 -3 8 -2 1 -3Z" fill="var(--${toneAny(w, ['uchest', 'mchest', 'lchest'])})"/><path d="M1 12C8 14 16 12 21 7C16 3 8 3 1 4Z" fill="var(--${toneAny(w, ['rhom', 'mtrap'])})"/><path d="M8 3C13 4 17 3 20 0C16 -2 12 -2 8 -2Z" fill="var(--${toneAny(w, ['utrap'])})"/>`);
    return `<g transform="rotate(${q.r || 0} 100 74)">${s}${legs}<rect x="74" y="57" width="52" height="33" rx="16" fill="var(--skin)"/><g transform="translate(100 74)">${tm}</g>${arms}${circle([100, 61.5], 2.4, 'skin')}<circle cx="100" cy="73" r="11" fill="var(--hair)" stroke="var(--bg)" stroke-width="1.5"/>${hands}</g>`;
  },
  cat(t, q, gear, w) { // hands and knees, with a back that bends
    const hip = [72, 104], sh = [120, 104 + Math.abs(q.z) * .1], el = [121, 126], ha = [120, 145], kn = [73, 140], an = [38, 142], m = [96, 104 - q.z * 1.7], bend = (o, x, c) => `<path d="M${hip[0]} ${hip[1] - o}Q${m[0]} ${m[1] - o} ${sh[0]} ${sh[1] - o}" fill="none" stroke="var(--${c})" stroke-width="${x}" stroke-linecap="round"/>`;
    const hd = [140, 108 + q.z * .75];
    return stroke([an, [28, 146]], 6, 'skin') + bodyPart('shank', kn, an, -1, w) + bodyPart('thigh', hip, kn, -1, w) + bodyPart('fore', el, ha, 1, w) + stroke([sh, hd], 8, 'skin') + circle(hd, 9.5, 'skin') + bend(0, 20, 'skin') + bend(5, 5, tone(w, 'lback')) + bend(-5, 5, toneAny(w, ['uabs', 'labs'])) + bodyPart('upper', sh, el, 1, w) + stroke([ha, [128, 146]], 6, 'skin');
  },
  side(t, q, gear, w) {
    const y = (q.u || 0), hip = [100, 124 + y], sh = [58, 113 + y * .2], mid = [134, 134 + y * .5], end = [166, 143];
    return stroke([end, [172, 137]], 6, 'skin') + bodyPart('shank', mid, end, -1, w) + bodyPart('thigh', hip, mid, -1, w) + bodyPart('torso', hip, sh, 1, w) + stroke([sh, [46, 110 + y * .2]], 8, 'skin') + circle([39, 107 + y * .2], 9.5, 'skin') + circle([36, 106 + y * .2], 8, 'hair') + bodyPart('fore', [54, 141], [78, 145], 1, w) + bodyPart('upper', sh, [54, 141], 1, w) + bodyPart('upper', [60, 110 + y * .2], [64, 86 + y * .2], 1, [[], []]) + bodyPart('fore', [64, 86 + y * .2], [67, 62 + y * .2], 1, [[], []]);
  }
};
T.sideplank.f = [{ u: 14 }, { u: 0 }]; T.sideplank.steps = [T.sideplank.f];
function drawForm(f, k) { // k runs 0..1 through the poses
  const t = T[f.k], n = t.f.length - 1, x = Math.min(n - 1e-6, k * n), i = Math.max(0, Math.floor(x));
  return `<path d="M8 ${FLOOR}H192" stroke="var(--line)" stroke-width="2" ${t.v === 'top' ? 'opacity="0"' : ''}/>` + figure(t, n ? mix(t.steps[i][0], t.steps[i][1], x - i) : t.f[0], f.gear, f.w);
}
const thumbs = {};
const formSvg = (n, live) => !FORMS[n] ? '' : live ? `<svg class="form" viewBox="0 -44 200 200" data-form="${esc(n)}" role="img" aria-label="${esc(n)} movement">${drawForm(FORMS[n], 0)}</svg>` : thumbs[n] ||= `<svg class="thumb" viewBox="0 -44 200 200" aria-hidden="true">${drawForm(FORMS[n], T[FORMS[n].k].v === 'top' ? .3 : 1)}</svg>`;
const formCard = n => {
  const f = FORMS[n]; if (!f) return ''; const t = T[f.k];
  const say = l => [...l.reduce((m, k) => m.set(HEAD[k][0], [...(m.get(HEAD[k][0]) || []), HEAD[k][1]]), new Map)].map(([g, p]) => `<li><b>${g}</b>${p[0] ? ` ${p.join(', ')}` : ''}</li>`).join('');
  return `<div class="formbox">${formSvg(n, 1)}${t.v === 'top' ? '<p class="dim">Seen from above.</p>' : ''}<div class="maps">${[0, 1].map(b => `<figure><svg viewBox="-46 0 92 200" aria-hidden="true">${bodyMap(f.w, b)}</svg><figcaption>${b ? 'Back' : 'Front'}</figcaption></figure>`).join('')}</div><div class="key"><div><h3><i class="hot"></i>Works hardest</h3><ul>${say(f.w[0])}</ul></div>${f.w[1].length ? `<div><h3><i class="warm"></i>Also working</h3><ul>${say(f.w[1])}</ul></div>` : ''}</div><ol>${t.c.map(c => `<li>${c}</li>`).join('')}${f.tip ? `<li>${esc(f.tip)}</li>` : ''}</ol></div>`;
};
const still = matchMedia('(prefers-reduced-motion: reduce)');
// Real limbs slow down before they turn back. Pedals never stop, so they keep an even speed.
const swing = x => (1 - Math.cos(Math.PI * x)) / 2, round = k => { const h = k < .5 ? 0 : 1; return (h + swing(k * 2 - h)) / 2; };
const soft = (k, r = .15) => (k < r ? k * k / (2 * r) : k > 1 - r ? 1 - r - (1 - k) ** 2 / (2 * r) : k - r / 2) / (1 - r); // moves with several poses: an even pace with a gentle start and stop
const MOVE = 3200, HOLD = 900; // slow on purpose: about 3 seconds each way, with a pause at both ends
let lastDraw = 0;
requestAnimationFrame(function step(now) {
  requestAnimationFrame(step); if (now - lastDraw < 15) return; lastDraw = now;
  for (const el of document.querySelectorAll('svg[data-form]')) {
    const f = FORMS[el.dataset.form]; if (!f || T[f.k].f.length < 2 || still.matches) continue;
    const n = T[f.k].f.length, span = MOVE * (n > 2 ? (n - 1) * .6 : 1), p = (now - (el.t0 ||= now)) % ((span + HOLD) * 2), k = T[f.k].loop ? (now - el.t0) % (T[f.k].loop * 1.6) / (T[f.k].loop * 1.6) : p < HOLD ? 0 : p < HOLD + span ? (p - HOLD) / span : p < HOLD * 2 + span ? 1 : 1 - (p - HOLD * 2 - span) / span;
    const at = T[f.k].loop ? n > 5 ? k : round(k) : n === 2 ? swing(k) : soft(k); if (at !== el.at) el.innerHTML = drawForm(f, el.at = at); // nothing to redraw while it holds still
  }
});
