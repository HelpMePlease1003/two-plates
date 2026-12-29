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
  sled: { f: [{ hip: [70, 88], t: -24, l: { h: [92, 144], e: -1 }, m: { h: [22, 138], e: -1 }, a: [0, 0] }, { hip: [70, 88], t: -24, l: { h: [22, 138], e: -1 }, m: { h: [92, 144], e: -1 }, a: [0, 0] }], p: [['post', 164, 40, 164, 140], ['box', 146, 138, 192, 148]], c: ['Arms long, body leaning in', 'Drive the floor behind you', 'Short, strong steps'] }
};
// name | picture | what is held | other words people search for | extra tip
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
Diamond push-up|pushup||press up close triceps|Hands together under your chest, elbows close
Dip|dip||chest dips parallel bars
Dumbbell pullover|pullover|db|lats`,
  Back: `Deadlift|deadlift|bar|conventional barbell
Sumo deadlift|deadlift|bar|wide|Feet wide and toes out, hands inside your knees
Trap bar deadlift|deadlift|db|hex bar|Stand in the middle and hold the handles at your sides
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
Superman|superman||lower bodyweight`,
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
Shrug|shrug|db|traps dumbbell
Barbell shrug|shrug|db|traps|Hold the bar in front of your thighs`,
  Legs: `Back squat|squat|bar|barbell quads
Front squat|frontsquat|bar|barbell quads
Goblet squat|goblet|db|kettlebell dumbbell
Bodyweight squat|airsquat||air
Smith machine squat|squat|bar|quads|Place your feet slightly in front of the bar
Box squat|squat|bar|barbell|Sit back to a box, pause, then stand
Hack squat|hack||machine quads
Leg press|legpress||machine quads
Wall sit|wallsit||hold isometric quads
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
Inner thigh machine|kneesin||hip adduction adductor`,
  Glutes: `Hip thrust|hipthrust|bar|barbell
Glute bridge|bridge||floor bodyweight
Cable kickback|legkick||glute donkey
Cable pull-through|pullthrough|handle|rope
Hip abduction|kneesout||machine outer thigh abductor
Standing leg abduction|abduct||cable outer thigh side
Kettlebell swing|swing|kb|kb`,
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
Bench dip|benchdip||triceps chair`,
  Core: `Plank|plank||abs hold
Side plank|sideplank||abs obliques hold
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
Bird dog|birddog||abs back
Mountain climber|climber||abs cardio`,
  'Full body': `Thruster|thruster|bar|squat press
Power clean|clean|bar|olympic
Farmer's carry|carry|db|walk grip farmers
Burpee|burpee||cardio
Box jump|boxjump||plyometric legs
Jumping jack|jack||cardio star jump
Rowing machine|rower|handle|cardio erg
Sled push|sled||cardio legs`
};
const FORMS = {}, EXERCISES = {};
for (const [m, s] of Object.entries(LIB)) EXERCISES[m] = s.split('\n').map(l => { const [n, k, gear, words, tip] = l.split('|'); FORMS[n] = { n, m, k, gear, words, tip }; return n; });

/* ---------- muscles ---------- */
const MNAME = { chest: 'chest', fdelt: 'front delts', sdelt: 'side delts', rdelt: 'rear delts', traps: 'traps', uback: 'upper back', lats: 'lats', lback: 'lower back', bi: 'biceps', tri: 'triceps', fore: 'forearms', abs: 'abs', obl: 'obliques', hipf: 'hip flexors', quads: 'quads', hams: 'hamstrings', glutes: 'glutes', calves: 'calves', add: 'inner thighs', abd: 'side glutes' };
// picture: worked hardest | also working
const WORK = {};
for (const l of `squat:quads glutes|add lback hams
frontsquat:quads|glutes abs uback add
goblet:quads glutes|abs add
airsquat:quads glutes|add
hack:quads|glutes add
legpress:quads glutes|add hams
wallsit:quads|glutes
deadlift:glutes hams lback|quads traps lats fore
rdl:hams glutes|lback fore
morning:hams lback|glutes
swing:glutes hams|lback abs fdelt
pullthrough:glutes hams|lback
backext:lback glutes|hams
row:lats uback|rdelt bi lback fore
dbrow:lats uback|rdelt bi fore
chestrow:uback lats|rdelt bi
cablerow:lats uback|rdelt bi fore
invrow:uback lats|rdelt bi abs
pulldown:lats|bi uback rdelt fore
straightarm:lats|tri abs rdelt
pullup:lats|bi uback fore abs
pullover:lats chest|tri
ohp:fdelt sdelt|tri traps abs
seatpress:fdelt sdelt|tri traps
pushpress:fdelt sdelt|tri quads glutes
uprow:sdelt traps|fdelt bi
shrug:traps|fore uback
lateral:sdelt|fdelt traps
frontraise:fdelt|sdelt chest
jack:calves sdelt|quads abd
abduct:abd|glutes
fly:chest|fdelt
reardelt:rdelt|uback traps
twist:obl|abs
pallof:obl abs|fdelt
kneesout:abd|glutes
kneesin:add|
facepull:rdelt uback|traps bi
bench:chest|fdelt tri
incline:chest fdelt|tri
decline:chest|tri fdelt
machpress:chest|fdelt tri
pushup:chest|fdelt tri abs
incpushup:chest|fdelt tri abs
dip:chest tri|fdelt
benchdip:tri|fdelt chest
curl:bi|fore
inclinecurl:bi|fore
preacher:bi|fore
conc:bi|fore
wrist:fore|
pushdown:tri|fore
ohext:tri|
skull:tri|
kickback:tri|rdelt
legext:quads|
lyingcurl:hams|calves
seatcurl:hams|calves
nordic:hams|glutes calves
calf:calves|
seatcalf:calves|
lunge:quads glutes|hams add calves
bulgarian:quads glutes|hams add
stepup:quads glutes|hams calves
boxjump:quads glutes|calves hams
hipthrust:glutes|hams quads
bridge:glutes|hams
legkick:glutes|hams
plank:abs|obl fdelt glutes
sideplank:obl|abs abd sdelt
crunch:abs|obl
situp:abs|hipf obl
legraise:abs hipf|obl
vup:abs hipf|obl quads
bicycle:abs obl|hipf
hangknee:abs hipf|obl fore
hangleg:abs hipf|obl fore
cablecrunch:abs|obl
wheel:abs|lats obl
climber:abs hipf|fdelt quads chest
deadbug:abs|hipf obl
birddog:lback glutes|abs rdelt
superman:lback|glutes hams rdelt
thruster:quads fdelt|glutes tri sdelt
clean:glutes hams quads|traps lback fdelt
carry:fore traps|abs obl glutes
burpee:quads chest|fdelt tri abs glutes
rower:lats quads|uback bi glutes hams
sled:quads glutes|calves hams abs
Close-grip bench press:tri chest|fdelt
Diamond push-up:tri chest|fdelt abs
Dumbbell pullover:lats chest|tri
Chin-up:lats bi|uback fore
Hammer curl:bi fore|
Reverse curl:fore|bi
Sumo deadlift:glutes quads add|hams lback traps
Trap bar deadlift:quads glutes|hams lback traps fore
Rack pull:lback traps|glutes hams lats
Low to high cable fly:chest fdelt|
Incline dumbbell fly:chest|fdelt
Assisted pull-up:lats|bi uback
Reverse lunge:glutes quads|hams add
T-bar row:uback lats|rdelt bi lback`.split('\n')) { const [k, v] = l.split(':'); WORK[k] = v.split('|').map(x => x.split(' ').filter(Boolean)); }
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
  if (gear === 'handle' || gear === 'lowcable') return circle(h, 5, 'iron');
  return '';
}
const props = l => (l || []).map(([k, a, b, c, d]) => k === 'dot' ? circle([a, b], c, 'iron') : k === 'box' ? `<rect x="${a}" y="${b}" width="${c - a}" height="${d - b}" rx="3" fill="var(--prop)"/>` : `<path d="M${a} ${b}L${c} ${d}" stroke="var(--prop)" stroke-width="${k === 'pad' ? 8 : 4}" stroke-linecap="round"/>`).join('');
const cable = (from, h) => from ? `<path d="M${from.join(' ')}L${fx(h)}" stroke="var(--iron)" stroke-width="2"/>` + circle(from, 4, 'iron') : '';
const tone = (w, m) => w[0].includes(m) ? 'hot' : w[1].includes(m) ? 'warm' : 'mus';
function smooth(pts) { // closed curve through the points
  const n = pts.length; let d = 'M' + fx(pts[0]);
  for (let i = 0; i < n; i++) { const [a, b, c, e] = [-1, 0, 1, 2].map(o => pts[(i + o + n) % n]); d += `C${fx([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${fx([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${fx(c)}`; }
  return d + 'Z';
}
/* Body parts seen from the side. Points are [how far along the part, how far towards its front]. */
const PART = {
  torso: { o: [[-.12, 5], [.15, 7.5], [.45, 7], [.75, 10], [.95, 8], [1.06, 2], [1.03, -5], [.75, -9], [.35, -6], [.08, -10], [-.14, -9]],
    m: { lback: [[.1, -8.5], [.36, -5.5], [.46, -6], [.4, -2.5], [.12, -3.5]], abs: [[-.02, 2.5], [.02, 5.5], [.3, 6.8], [.58, 7.3], [.6, 3.5], [.3, 3]], obl: [[.05, -2.5], [.08, 1.8], [.35, 2.3], [.55, 2.5], [.5, -2], [.3, -2]], lats: [[.42, -5.5], [.66, -8], [.8, -7.5], [.88, -2], [.68, -.5], [.52, -1.5]], uback: [[.74, -8.6], [.9, -7.2], [.98, -4], [.86, -3]], traps: [[.95, -6.5], [1.2, -3.2], [1.22, .5], [1.04, 1], [.98, -2.5]], chest: [[.64, 2], [.63, 7.5], [.76, 9.6], [.92, 8], [.97, 3], [.82, 1]], glutes: [[-.2, -7], [-.06, -11], [.09, -9.8], [.1, -4], [-.04, -1], [-.2, -2]], abd: [[-.06, -3.5], [.08, -5], [.12, 0], [.02, 3], [-.1, 1]] } },
  thigh: { o: [[-.1, 6], [.15, 8.5], [.5, 8], [.85, 5.5], [1.05, 4], [1.08, -2.5], [.85, -4.5], [.45, -7.5], [.1, -8.5], [-.12, -5]],
    m: { quads: [[.1, 2], [.12, 7], [.45, 7.3], [.82, 4.8], [.96, 2.5], [.65, .8], [.35, .8]], hams: [[.16, -1], [.14, -7.2], [.45, -6.8], [.85, -3.9], [.86, -1.2], [.5, -.8]], hipf: [[-.12, 2], [-.06, 6], [.13, 7.6], [.24, 5], [.08, 2]], add: [[.18, -.8], [.2, 2], [.5, 1.5], [.72, 0], [.45, -1.8]] } },
  shank: { o: [[-.06, 3.8], [.2, 4.6], [.6, 3.4], [1.02, 2.8], [1.04, -2.8], [.7, -4], [.35, -7], [.1, -5.2], [-.06, -3]], m: { calves: [[.06, -1], [.12, -4.8], [.34, -6.4], [.62, -4], [.72, -1.5], [.4, .2]] } },
  upper: { o: [[-.2, 3.5], [.05, 6], [.45, 5.3], [.9, 3.9], [1.06, 2], [1.06, -2], [.9, -3.9], [.45, -5.3], [.05, -6], [-.2, -3.5]],
    m: { bi: [[.36, .5], [.36, 4], [.6, 4.8], [.88, 3.2], [.94, .8], [.65, .3]], tri: [[.36, -.5], [.36, -4], [.6, -4.8], [.88, -3.2], [.94, -.8], [.65, -.3]], fdelt: [[-.17, 1.8], [-.05, 5], [.14, 5.4], [.32, 2.8], [.12, 1.7]], sdelt: [[-.21, 0], [-.12, 1.7], [.15, 1.7], [.4, 0], [.15, -1.7], [-.12, -1.7]], rdelt: [[-.17, -1.8], [-.05, -5], [.14, -5.4], [.32, -2.8], [.12, -1.7]] } },
  fore: { o: [[-.08, 3], [.2, 4.4], [.6, 3.4], [1, 2.4], [1.02, -2.4], [.6, -3.4], [.2, -4.4], [-.08, -3]], m: { fore: [[.05, 0], [.12, 3], [.35, 3.4], [.75, 1.6], [.8, -1.6], [.35, -3.4], [.12, -3]] } }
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
for (const k of ['pushup', 'incpushup', 'plank', 'climber', 'lyingcurl']) T[k].prone = 1; // face down with the head on the left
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
  s += stroke([an, toe(an)], 6.5, 'skin') + bodyPart('shank', kn, an, F1, w) + (t.at === 'farankle' ? bodyPart('torso', hip, sh, -F1, w) + bodyPart('thigh', hip, kn, F1, w) : bodyPart('thigh', hip, kn, F1, w) + bodyPart('torso', hip, sh, -F1, w));
  const arm = bodyPart('fore', el, ha, F1, w) + bodyPart('upper', sh, el, F1, w) + circle(ha, 3.4, 'skin') + (q.w == null ? '' : stroke([ha, hand], 5, 'skin'));
  return s + (load ? load() : held(gear, hand, t.pr)) + arm + front;
}
/* Front and back of the body: one half, mirrored. */
const HALF = {
  torso: 'M0 26L6 26C8 32 14 35 24 37C27 46 25 58 22 68C19 78 18 84 19 92C21 98 23 104 23 112L0 112Z',
  arm: 'M22 38C31 37 34 45 34 54C36 62 37 70 39 78C42 88 43 96 43 102L37 103C34 95 31 86 30 78C27 70 25 62 23 54Z',
  leg: 'M.6 106L22 103C25 120 23 138 18 152C22 162 21 174 16 190L9 190C7 176 6 164 7 152C4 138 .6 122 .6 106ZM8 188L16 188L20 196Q14 199 8 197Z',
  front: { traps: 'M5 27C7 32 12 35 20 37L6 38Z', chest: 'M1 41C8 37 16 38 21 42C24 50 20 58 12 59C6 59 2 57 1 54Z', abs: 'M1 61L8 61Q10 65 9 68L1 68ZM1 69.5L9 69.5L9 77L1 77ZM1 78.5L9 78.5L9 86L1 86ZM1 87.5L9 87.5C8 96 5 103 1 107Z', obl: 'M11 61C16 61 20 60 22 58C21 70 18 78 18 90C16 92 13 96 11 98Z', hipf: 'M18.5 93C20 97 21 101 21 104L10 107C13 103 16 98 18.5 93Z', quads: 'M10 110L15 109C17 122 17 134 14.5 149C11 151 9 149 8 145C9 132 8 120 10 110ZM16.5 108.5L21.5 107C23.5 122 21 138 17 147C18.5 134 18.5 120 16.5 108.5Z', add: 'M2 110L8 111C6.5 120 7 130 7 138C4 130 2 120 2 110Z', calves: 'M17.5 155C20.5 163 19 172 16 182C15 172 15.5 163 17.5 155ZM9 156C7 162 8 170 10 178C11 170 11 162 9 156Z' },
  back: { traps: 'M.5 24L4 26C7 32 13 35 21 37C14 41 6 50 .5 66Z', uback: 'M17 42L22 51C18 55 12 57 5 58C8 51 12 46 17 42Z', lats: 'M23.5 53C24 64 20 74 17 81C11 80 5 76 1.5 70C2 66 4 62 5 60C12 59 19 57 23.5 53Z', lback: 'M1 73C6 79 11 82 16 83.5C17 89 15 93 8 94L1 99Z', glutes: 'M1 103C5 96 11 95 16 97C22 102 23 113 17 117C10 119 3 117 1 113Z', abd: 'M9 94C14 91 18 90 19.5 93C22 98 23 103 22.5 107C21 100 16 95 9 94Z', hams: 'M3 119C6 120.5 9 121 11.5 120.5C13 130 13 140 12 149L9 149C7 140 4 130 3 119ZM13 120.3C16 120 19 119 21.5 117C22 128 20 140 17 149L13.5 149C14.5 140 14.5 130 13 120.3Z', calves: 'M9 153C10.5 151.5 12 151 12.8 151L12.8 177C11 177 9.5 176 9 174C6 166 7 159 9 153ZM14 151C15.5 151.3 16.5 152 17.5 153C21.5 162 19.5 171 16.5 176L14 177Z' },
  farm: { fdelt: 'M21 38.5C26 38 28 42 27 48C26 52 24 53 23 51C24 46 23 42 20 39.5Z', sdelt: 'M27.5 39C32 41 34 48 33.5 57C31 57 29.5 54 28.5 50C29 46 28.5 42 27.5 39Z', bi: 'M25 54C29 53 32 58 33 66C34 73 34 77 32 77C28 72 25 62 25 54Z', fore: 'M31 80C34 77 38 78 39.5 86C41 93 41.5 98 40.5 101L38 101C34.5 94 31.5 88 31 80Z' },
  barm: { rdelt: 'M21 39C28 38 32 43 32 53C28 53 24 50 20 44Z', tri: 'M25 55C29 55 32 57 33.5 64C35 71 35 76 33 77C28.5 73 25 65 25 55Z', fore: 'M31 80C34 77 38 78 39.5 86C41 93 41.5 98 40.5 101L38 101C34.5 94 31.5 88 31 80Z' }
};
const paint = (o, w, only) => Object.entries(o).filter(([m]) => !only || only.includes(m)).map(([m, d]) => `<path d="${d}" fill="var(--${tone(w, m)})"/>`).join('');
const both = f => `<g>${f(1)}</g><g transform="scale(-1 1)">${f(-1)}</g>`;
const skin = d => `<path d="${d}" fill="var(--skin)"/>`, LEGS = ['quads', 'add', 'hams', 'calves'];
const trunk = (w, back) => { const o = HALF[back ? 'back' : 'front']; return `<ellipse cx="0" cy="14" rx="8.5" ry="11" fill="var(--skin)"/><path d="${back ? 'M-8.5 15A8.5 11.5 0 1 1 8.5 15Q0 27 -8.5 15Z' : 'M-8.5 12A8.5 10 0 1 1 8.5 12Q0 4 -8.5 12Z'}" fill="var(--hair)"/>` + both(() => skin(HALF.torso) + paint(o, w, Object.keys(o).filter(m => !LEGS.includes(m)))); };
const legHalf = (w, back) => skin(HALF.leg) + paint(HALF[back ? 'back' : 'front'], w, LEGS);
const bodyMap = (w, back) => both(() => legHalf(w, back)) + trunk(w, back) + both(() => skin(HALF.arm) + '<ellipse cx="41.5" cy="107" rx="3.8" ry="6" fill="var(--skin)"/>' + paint(HALF[back ? 'barm' : 'farm'], w));
const VIEWS = {
  front(t, q, gear, w) {
    const u = q.u || 0, sp = q.s || 0, bk = t.back; let arms = '';
    for (const d of [1, -1]) { // d is also which side of the arm the front faces
      const m = a => d > 0 ? a : 180 - a, sh = [100 + d * 19, 31 - u], el = go(sh, m(q.a[0]), LEN.ua), ha = go(el, m(q.a[1]), LEN.fa);
      const pw = bk ? [w[0].map(x => x === 'rdelt' ? 'fdelt' : x), w[1]] : w;
      arms += bodyPart('fore', el, ha, d, pw) + bodyPart('upper', sh, el, d, pw) + circle(ha, 3.4, 'skin') + held(gear, ha);
    }
    const leg = d => { const a = q.one != null ? (d > 0 ? q.one : 0) : sp * .8; return `<g transform="rotate(${-a} 11 106)">${legHalf(w, bk)}</g>`; };
    return `<g transform="translate(100 -3) scale(.77)">${both(leg)}<g transform="translate(0 ${-u * .6})">${trunk(w, bk)}</g></g>` + arms;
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
    const tm = both(() => `<path d="M1 -13C8 -16 17 -14 21 -8C17 -3 8 -2 1 -3Z" fill="var(--${tone(w, 'chest')})"/><path d="M1 12C8 14 16 12 21 7C16 3 8 3 1 4Z" fill="var(--${tone(w, 'uback')})"/><path d="M8 3C13 4 17 3 20 0C16 -2 12 -2 8 -2Z" fill="var(--${tone(w, 'traps')})"/>`);
    return `<g transform="rotate(${q.r || 0} 100 74)">${s}${legs}<rect x="74" y="57" width="52" height="33" rx="16" fill="var(--skin)"/><g transform="translate(100 74)">${tm}</g>${arms}${circle([100, 61.5], 2.4, 'skin')}<circle cx="100" cy="73" r="11" fill="var(--hair)" stroke="var(--bg)" stroke-width="1.5"/>${hands}</g>`;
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
  const f = FORMS[n]; if (!f) return ''; const t = T[f.k], say = l => { const s = l.map(m => MNAME[m]).join(', '); return s[0].toUpperCase() + s.slice(1); };
  return `<div class="formbox">${formSvg(n, 1)}${t.v === 'top' ? '<p class="dim">Seen from above.</p>' : ''}<div class="works"><div class="maps">${[0, 1].map(b => `<figure><svg viewBox="-46 0 92 200" aria-hidden="true">${bodyMap(f.w, b)}</svg><figcaption>${b ? 'Back' : 'Front'}</figcaption></figure>`).join('')}</div><div class="key"><p><i class="hot"></i><b>Works hardest</b>${say(f.w[0])}</p>${f.w[1].length ? `<p><i class="warm"></i><b>Also working</b>${say(f.w[1])}</p>` : ''}</div></div><ol>${t.c.map(c => `<li>${c}</li>`).join('')}${f.tip ? `<li>${esc(f.tip)}</li>` : ''}</ol></div>`;
};
const still = matchMedia('(prefers-reduced-motion: reduce)');
const MOVE = 3200, HOLD = 900; // slow on purpose: about 3 seconds each way, with a pause at both ends
let lastDraw = 0;
requestAnimationFrame(function step(now) {
  requestAnimationFrame(step); if (now - lastDraw < 33) return; lastDraw = now;
  for (const el of document.querySelectorAll('svg[data-form]')) {
    const f = FORMS[el.dataset.form]; if (!f || T[f.k].f.length < 2 || still.matches) continue;
    const n = T[f.k].f.length, span = MOVE * (n > 2 ? (n - 1) * .6 : 1), p = (now - (el.t0 ||= now)) % ((span + HOLD) * 2), k = p < HOLD ? 0 : p < HOLD + span ? (p - HOLD) / span : p < HOLD * 2 + span ? 1 : 1 - (p - HOLD * 2 - span) / span;
    el.innerHTML = drawForm(f, n === 2 ? (1 - Math.cos(Math.PI * k)) / 2 : k);
  }
});
