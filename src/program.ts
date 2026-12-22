// Weekly plan. Every workout fits in 30 minutes (checked by tests).

export type DayId = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'weekend';
export type CardioKind = 'bike' | 'walkjog' | 'rope';

/** A timed move inside a guided block. */
export interface Move { id: string; name: string; secs: number; cue: string; easier?: string; harder?: string; side?: boolean }
export interface Lift { id: string; name: string; sets: number; min: number; max: number; rest: number; cue: string; perSide?: boolean; start: number }

export type Block =
  | { kind: 'guided'; id: string; title: string; type: 'warmup' | 'pilates' | 'core' | 'circuit' | 'stretch'; rounds: number; rest: number; moves: Move[] }
  | { kind: 'lifts'; id: string; title: string; lifts: Lift[] }
  | { kind: 'cardio'; id: string; title: string; minutes: number; intervals?: { warm: number; work: number; easy: number; rounds: number; cool: number }; note: string };

export interface Day { id: DayId; name: string; short: string; focus: string; optional?: boolean; blocks: Block[] }

const m = (id: string, name: string, secs: number, cue: string, extra: Partial<Move> = {}): Move => ({ id, name, secs, cue, ...extra });

// ---------- moves ----------
const WARMUP_STRENGTH: Move[] = [
  m('march', 'March in place', 40, 'Lift knees, swing arms, breathe easy.'),
  m('armcircle', 'Arm circles', 30, 'Small to big circles, forward then back.'),
  m('hinge', 'Hip hinges', 30, 'Hands on hips, push hips back with a flat back, stand tall.'),
  m('bwsquat', 'Easy squats', 40, 'Sit back to a comfortable depth, knees track over toes.'),
  m('reachlunge', 'Reverse lunge + reach', 40, 'Step back, reach both arms up. Alternate legs.'),
];
const WARMUP_SHORT: Move[] = [
  m('march', 'March in place', 40, 'Lift knees, swing arms, breathe easy.'),
  m('catcow', 'Cat–cow', 40, 'On hands and knees: round the back, then gently arch. Move with your breath.'),
  m('armcircle', 'Arm circles', 30, 'Small to big circles, forward then back.'),
  m('bwsquat', 'Easy squats', 40, 'Sit back to a comfortable depth, knees track over toes.'),
  m('torso', 'Torso twists', 30, 'Feet planted, rotate gently side to side.'),
];
const CORE_A: Move[] = [
  m('deadbug', 'Dead bug', 35, 'On your back, arms up, knees over hips. Lower opposite arm and leg, low back stays down.', { easier: 'Move only the legs.', harder: 'Slower, straighter legs.' }),
  m('hundred', 'Pilates hundred', 30, 'Head and shoulders up, legs in tabletop. Pump arms, breathe in 5 counts, out 5.', { easier: 'Head down, feet on the floor.', harder: 'Legs extended at 45°.' }),
  m('bridge', 'Glute bridge', 35, 'Feet flat, squeeze glutes and lift hips to a straight line. Pause at the top.', { harder: 'Single-leg, switch halfway.' }),
  m('sideplank', 'Side plank', 35, 'On forearm, hips lifted. Switch sides halfway.', { easier: 'Bottom knee down.', side: true } as Partial<Move>),
];
const CORE_B: Move[] = [
  m('birddog', 'Bird dog', 35, 'Hands and knees. Reach opposite arm and leg long, pause, switch. Hips stay level.'),
  m('toetap', 'Pilates toe taps', 35, 'On your back, legs in tabletop. Tap one toe to the floor at a time, low back stays down.', { harder: 'Tap both toes together.' }),
  m('plankst', 'Plank shoulder taps', 35, 'High plank, feet wide. Tap opposite shoulder without rocking the hips.', { easier: 'Knees down.' }),
  m('sidelift', 'Side-lying leg lift', 35, 'Lie on your side, top leg long. Lift and lower with control. Switch halfway.', { side: true } as Partial<Move>),
];
const PILATES_FLOW: Move[] = [
  m('hundred', 'Hundred', 30, 'Head and shoulders up, legs in tabletop. Pump arms, breathe in 5, out 5.', { easier: 'Head down, feet on the floor.', harder: 'Legs at 45°.' }),
  m('rollback', 'Half roll-back', 30, 'Sit tall, knees bent. Curl back halfway with a C-shaped spine, then roll up.', { harder: 'Full roll-up from lying down.' }),
  m('legcircle', 'Single-leg circles', 30, 'One leg to the ceiling, draw small circles. Hips stay still. Switch halfway.', { side: true } as Partial<Move>),
  m('slstretch', 'Single-leg stretch', 30, 'Head up, hug one knee, other leg long. Switch legs smoothly.'),
  m('crisscross', 'Criss-cross', 30, 'Hands behind head, rotate elbow toward opposite knee. Slow and controlled.'),
  m('swimming', 'Swimming', 30, 'Lie face down, arms and legs long. Flutter opposite arm and leg, chest lifted slightly.', { easier: 'Lift one arm and leg at a time, slowly.' }),
  m('clam', 'Clamshell', 30, 'On your side, knees bent. Open the top knee, feet together. Switch halfway.', { side: true } as Partial<Move>),
  m('saw', 'Spine twist (saw)', 30, 'Sit tall, legs wide. Rotate and reach toward the opposite foot. Alternate.'),
];
const CALISTHENICS: Move[] = [
  m('squat', 'Bodyweight squat', 40, 'Sit back and down, chest up, drive through heels.', { harder: 'Pause 2 s at the bottom.' }),
  m('inclinepu', 'Incline push-up', 40, 'Hands on a counter or bench, body straight. Lower chest, press away.', { easier: 'Higher surface.', harder: 'Lower surface or floor.' }),
  m('revlunge', 'Reverse lunge', 40, 'Step back, lower the back knee toward the floor, return. Alternate.'),
  m('bridge2', 'Glute bridge', 40, 'Feet flat, squeeze glutes and lift hips. Pause at the top.', { harder: 'Single-leg.' }),
  m('plank', 'Forearm plank', 30, 'Elbows under shoulders, body in a straight line, squeeze glutes.', { easier: 'Knees down.' }),
];
const STRETCH_SHORT = (): Move[] => [STRETCH[1], STRETCH[2]];
const STRETCH: Move[] = [
  m('hamstr', 'Hamstring stretch', 45, 'Lying down, loop a towel around one foot and gently raise the leg. Switch halfway.', { side: true } as Partial<Move>),
  m('figure4', 'Figure-4 hip stretch', 45, 'On your back, ankle over opposite knee, pull the thigh in. Switch halfway.', { side: true } as Partial<Move>),
  m('childs', "Child's pose", 45, 'Knees wide, hips to heels, arms long. Breathe slowly.'),
  m('chest', 'Chest opener', 45, 'Hands clasped behind you, lift the chest and breathe.'),
];

// ---------- dumbbell lifts ----------
const LIFTS_A: Lift[] = [
  { id: 'goblet', name: 'Dumbbell goblet squat', sets: 3, min: 10, max: 12, rest: 40, start: 15, cue: 'Hold one dumbbell at your chest. Sit down between your knees, chest up, then stand.' },
  { id: 'row', name: 'Dumbbell row', sets: 3, min: 10, max: 12, rest: 40, start: 12, perSide: true, cue: 'One hand on a bench or chair, back flat. Pull the dumbbell to your hip. Do all reps, then switch.' },
  { id: 'press', name: 'Dumbbell chest press', sets: 3, min: 10, max: 12, rest: 40, start: 12, cue: 'Lie on a bench or the floor. Press both dumbbells up over your chest, lower with control.' },
];
const LIFTS_B: Lift[] = [
  { id: 'rdl', name: 'Dumbbell Romanian deadlift', sets: 3, min: 10, max: 12, rest: 40, start: 15, cue: 'Soft knees, push hips back and slide the dumbbells down your thighs with a flat back. Squeeze glutes to stand.' },
  { id: 'ohp', name: 'Dumbbell shoulder press', sets: 3, min: 10, max: 12, rest: 40, start: 8, cue: 'Standing or seated, press the dumbbells overhead, ribs down. Lower to shoulders.' },
  { id: 'split', name: 'Dumbbell split squat', sets: 2, min: 8, max: 10, rest: 40, start: 10, perSide: true, cue: 'Staggered stance, a dumbbell in each hand. Lower the back knee, drive up through the front heel. Do all reps, then switch.' },
];

// ---------- the week ----------
export const DAYS: Day[] = [
  { id: 'mon', name: 'Monday', short: 'Mon', focus: 'Dumbbells + core + cardio', blocks: [
    { kind: 'guided', id: 'warm', title: 'Warm-up', type: 'warmup', rounds: 1, rest: 0, moves: WARMUP_STRENGTH },
    { kind: 'lifts', id: 'lifts', title: 'Dumbbell strength A', lifts: LIFTS_A },
    { kind: 'guided', id: 'core', title: 'Pilates core', type: 'core', rounds: 2, rest: 20, moves: CORE_A },
    { kind: 'cardio', id: 'cardio', title: 'Cardio', minutes: 7, note: 'Moderate: breathing harder, but you can still talk in short sentences.' },
  ] },
  { id: 'tue', name: 'Tuesday', short: 'Tue', focus: 'Pilates + steady cardio', blocks: [
    { kind: 'guided', id: 'warm', title: 'Warm-up', type: 'warmup', rounds: 1, rest: 0, moves: WARMUP_SHORT },
    { kind: 'guided', id: 'pilates', title: 'Pilates mat flow', type: 'pilates', rounds: 2, rest: 15, moves: PILATES_FLOW },
    { kind: 'cardio', id: 'cardio', title: 'Steady cardio', minutes: 14, note: 'Steady and comfortable-hard. You can talk, but not sing.' },
    { kind: 'guided', id: 'stretch', title: 'Stretch', type: 'stretch', rounds: 1, rest: 0, moves: STRETCH_SHORT() },
  ] },
  { id: 'wed', name: 'Wednesday', short: 'Wed', focus: 'Bodyweight circuit + intervals', blocks: [
    { kind: 'guided', id: 'warm', title: 'Warm-up', type: 'warmup', rounds: 1, rest: 0, moves: WARMUP_SHORT },
    { kind: 'guided', id: 'circuit', title: 'Calisthenics circuit', type: 'circuit', rounds: 3, rest: 45, moves: CALISTHENICS },
    { kind: 'cardio', id: 'cardio', title: 'Intervals', minutes: 13, intervals: { warm: 90, work: 30, easy: 60, rounds: 7, cool: 60 }, note: 'Hard bursts: push for 30 s, then recover easy. Hard = you can only say a word or two.' },
  ] },
  { id: 'thu', name: 'Thursday', short: 'Thu', focus: 'Dumbbells + core + cardio', blocks: [
    { kind: 'guided', id: 'warm', title: 'Warm-up', type: 'warmup', rounds: 1, rest: 0, moves: WARMUP_STRENGTH },
    { kind: 'lifts', id: 'lifts', title: 'Dumbbell strength B', lifts: LIFTS_B },
    { kind: 'guided', id: 'core', title: 'Core', type: 'core', rounds: 2, rest: 20, moves: CORE_B },
    { kind: 'cardio', id: 'cardio', title: 'Cardio', minutes: 8, note: 'Moderate: breathing harder, but you can still talk in short sentences.' },
  ] },
  { id: 'fri', name: 'Friday', short: 'Fri', focus: 'Cardio + Pilates', blocks: [
    { kind: 'cardio', id: 'cardio', title: 'Steady cardio', minutes: 21, note: 'Start easy for 3 minutes, then steady and comfortable-hard.' },
    { kind: 'guided', id: 'pilates', title: 'Pilates core flow', type: 'pilates', rounds: 1, rest: 0, moves: [...PILATES_FLOW, ...CORE_A.slice(0, 2)] },
    { kind: 'guided', id: 'stretch', title: 'Stretch', type: 'stretch', rounds: 1, rest: 0, moves: STRETCH_SHORT() },
  ] },
  { id: 'weekend', name: 'Weekend', short: 'Sat/Sun', focus: 'Optional walk + stretch', optional: true, blocks: [
    { kind: 'cardio', id: 'walk', title: 'Easy walk', minutes: 25, note: 'Optional. A brisk, relaxed walk outside. It counts toward your weekly cardio.' },
    { kind: 'guided', id: 'stretch', title: 'Stretch', type: 'stretch', rounds: 1, rest: 0, moves: STRETCH },
  ] },
];

export const dayById = (id: DayId) => DAYS.find(d => d.id === id)!;
export const allLifts = () => DAYS.flatMap(d => d.blocks.flatMap(b => b.kind === 'lifts' ? b.lifts : []));

/** Day planned for a date (local). */
export function dayFor(date: Date): DayId {
  return (['weekend', 'mon', 'tue', 'wed', 'thu', 'fri', 'weekend'] as DayId[])[date.getDay()];
}

/** Guided blocks: seconds incl. ~10 s transitions between moves and rest between rounds. */
export const TRANSITION = 10;
export function guidedSecs(b: Extract<Block, { kind: 'guided' }>) {
  const one = b.moves.reduce((s, x) => s + x.secs, 0) + TRANSITION * (b.moves.length - 1);
  return one * b.rounds + b.rest * (b.rounds - 1);
}
/** Lifts: ~40 s per set of work (both sides for per-side lifts) plus rest. */
export function liftSecs(b: Extract<Block, { kind: 'lifts' }>) {
  return b.lifts.reduce((s, l) => s + l.sets * ((l.perSide ? 70 : 40) + l.rest), 0);
}
export function blockSecs(b: Block) {
  return b.kind === 'guided' ? guidedSecs(b) : b.kind === 'lifts' ? liftSecs(b) : b.minutes * 60;
}
export const dayMinutes = (d: Day) => Math.round(d.blocks.reduce((s, b) => s + blockSecs(b), 0) / 60);
export const dayCardioMinutes = (d: Day) => d.blocks.reduce((s, b) => s + (b.kind === 'cardio' ? b.minutes : 0), 0);

export const CARDIO_NAMES: Record<CardioKind, string> = { bike: 'Bike', walkjog: 'Brisk walk / jog', rope: 'Jump rope' };
export const WEEKLY_CARDIO_GOAL = 150;
