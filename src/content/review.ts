import type { Practice } from "./types";

const r = String.raw;

/**
 * "Pick the equation" drill. The final hands you the formula sheet, so the
 * skill that's tested is choosing the right line from it.
 */
export type Drill = {
  id: string;
  unit: string;
  scenario: string;
  /** TeX for each choice; `answer` is the index of the right one. */
  choices: string[];
  answer: number;
  reason: string;
};

export const drills: Drill[] = [
  {
    id: "d1",
    unit: "01",
    scenario: r`A car starts from rest and speeds up at 3 m/s² for 6 s. How far does it travel?`,
    choices: [r`v_f = v_i + at`, r`d = v_i t + \tfrac12 a t^2`, r`v_f^2 = v_i^2 + 2ad`, r`d = vt`],
    answer: 1,
    reason: r`You know $v_i = 0$, $a$ and $t$, and you want $d$. That's the one equation with all four.`,
  },
  {
    id: "d2",
    unit: "02",
    scenario: r`A ball is thrown straight up at 15 m/s. How high does it go?`,
    choices: [r`v_f = v_i + at`, r`d = vt`, r`v_f^2 = v_i^2 + 2ad`, r`PE = \tfrac12 kx^2`],
    answer: 2,
    reason: r`No time is given, and $v_f = 0$ at the top. The equation without $t$ goes straight to $d$. (Energy, $mgh = \tfrac12 mv^2$, works too.)`,
  },
  {
    id: "d3",
    unit: "03",
    scenario: r`A 2 kg cart is pushed with a net force of 10 N. What is its acceleration?`,
    choices: [r`W = mg`, r`a = \frac{F_{\text{net}}}{m}`, r`f = \mu N`, r`F = \frac{Gm_1m_2}{r^2}`],
    answer: 1,
    reason: r`Net force and mass, acceleration wanted: Newton's second law.`,
  },
  {
    id: "d4",
    unit: "06",
    scenario: r`How long does a 6000 N braking force take to stop a 1200 kg car moving at 20 m/s?`,
    choices: [r`F\Delta t = m\Delta v`, r`P = \frac{W}{t}`, r`v = \frac{2\pi r}{T}`, r`W = Fd`],
    answer: 0,
    reason: r`Force, mass and a change in speed, time wanted: impulse equals change in momentum. $\Delta t = (1200)(20)/6000 = 4 \text{ s}$.`,
  },
  {
    id: "d5",
    unit: "05",
    scenario: r`A 50 kg skater glides at 4 m/s. How much energy of motion does she have?`,
    choices: [r`p = mv`, r`PE = mgh`, r`KE = \tfrac12 mv^2`, r`F_c = \frac{mv^2}{r}`],
    answer: 2,
    reason: r`"Energy of motion" is kinetic energy. ($p = mv$ is momentum, not energy.)`,
  },
  {
    id: "d6",
    unit: "04",
    scenario: r`A 0.5 kg ball on a 1.2 m string swings in a horizontal circle at 3 m/s. What is the tension?`,
    choices: [r`a = \frac{v_f - v_i}{t}`, r`F_c = \frac{mv^2}{r}`, r`F = \frac{Gm_1m_2}{r^2}`, r`W = mg`],
    answer: 1,
    reason: r`The string is what pulls the ball toward the center, so the tension is the centripetal force.`,
  },
  {
    id: "d7",
    unit: "05",
    scenario: r`A motor lifts a 500 N box 4 m in 8 s. How fast is it doing work?`,
    choices: [r`P = \frac{W}{t}`, r`KE = \tfrac12 mv^2`, r`J = F\Delta t`, r`a_c = \frac{v^2}{r}`],
    answer: 0,
    reason: r`"How fast work is done" is power. First $W = Fd = 2000 \text{ J}$, then $P = 2000/8 = 250 \text{ W}$.`,
  },
  {
    id: "d8",
    unit: "04",
    scenario: r`What is the pull between two 1000 kg masses 2 m apart?`,
    choices: [r`F_c = \frac{mv^2}{r}`, r`W = mg`, r`F = \frac{Gm_1m_2}{r^2}`, r`f = \mu N`],
    answer: 2,
    reason: r`Two masses and the distance between them: universal gravitation.`,
  },
  {
    id: "d9",
    unit: "06",
    scenario: r`A moving cart hits a parked cart and they stick together. How fast do they move off?`,
    choices: [r`W_{\text{net}} = \Delta KE`, r`m_1v_1 + m_2v_2 = (m_1 + m_2)v'`, r`F = ma`, r`d = v_i t + \tfrac12 a t^2`],
    answer: 1,
    reason: r`A collision with no outside force: momentum is conserved. Kinetic energy is not, so energy equations won't work.`,
  },
  {
    id: "d10",
    unit: "03",
    scenario: r`A 15 kg crate slides on a floor with $\mu_k = 0.3$. How big is the friction force?`,
    choices: [r`f = \mu N`, r`F = ma`, r`p = mv`, r`PE = mgh`],
    answer: 0,
    reason: r`Friction from a coefficient: $f = \mu N$, with $N = mg = 150 \text{ N}$ on flat ground, so $f = 45 \text{ N}$.`,
  },
];

/** Multi-step problems that cross units, the way the final often does. `fig` names each one's setup drawing. */
export const mixed: (Practice & { units: string[]; fig: string })[] = [
  {
    units: ["02", "05"],
    fig: "mixed-drop-twice",
    q: r`A 0.5 kg ball is dropped from 20 m. Find its speed at the ground twice: once with motion equations, once with energy.`,
    work: [
      r`\text{Motion: } v_f^2 = 0 + 2(10)(20) = 400 \;\Rightarrow\; v_f = 20\text{ m/s}`,
      r`\text{Energy: } mgh = \tfrac12 mv^2 \;\Rightarrow\; v = \sqrt{2(10)(20)} = 20\text{ m/s}`,
    ],
    answer: r`$20 \text{ m/s}$ both ways. Two methods agreeing is a free check on the final.`,
  },
  {
    units: ["00", "05", "06"],
    fig: "mixed-car-brake",
    q: r`A 1200 kg car moving at 72 km/h brakes with a steady 6000 N. Find its kinetic energy, its stopping distance and its stopping time.`,
    work: [
      r`72\text{ km/h} \div 3.6 = 20\text{ m/s}`,
      r`KE = \tfrac12(1200)(20)^2 = 240{,}000\text{ J}`,
      r`W = Fd \;\Rightarrow\; d = \frac{240{,}000}{6000} = 40\text{ m}`,
      r`F\Delta t = m\Delta v \;\Rightarrow\; \Delta t = \frac{(1200)(20)}{6000} = 4\text{ s}`,
    ],
    answer: r`$240{,}000 \text{ J}$; $40 \text{ m}$; $4 \text{ s}$`,
  },
  {
    units: ["02"],
    fig: "mixed-ledge-kick",
    q: r`A ball is kicked horizontally at 12 m/s off a 45 m ledge. Find its time in the air, where it lands, and its speed at impact.`,
    work: [
      r`45 = \tfrac12(10)t^2 \;\Rightarrow\; t = 3\text{ s}`,
      r`d_x = (12)(3) = 36\text{ m}`,
      r`v_y = (10)(3) = 30\text{ m/s}`,
      r`v = \sqrt{12^2 + 30^2} = \sqrt{1044} = 32.3\text{ m/s}`,
    ],
    answer: r`$3 \text{ s}$; $36 \text{ m}$ out; $32.3 \text{ m/s}$`,
    note: r`The impact speed combines both directions, like the right-angle collision in unit 06.`,
  },
  {
    units: ["03", "04"],
    fig: "mixed-flat-curve",
    q: r`A 900 kg car takes a flat curve of radius 40 m at 12 m/s. How much friction does it need, and what is the smallest coefficient of friction that holds it?`,
    work: [
      r`F_c = \frac{(900)(12)^2}{40} = 3240\text{ N}`,
      r`N = (900)(10) = 9000\text{ N}`,
      r`\mu = \frac{3240}{9000} = 0.36`,
    ],
    answer: r`$3240 \text{ N}$; $\mu \ge 0.36$`,
  },
  {
    units: ["06", "05"],
    fig: "mixed-skaters-join",
    q: r`A 60 kg skater at 5 m/s grabs a 40 kg skater standing still, and they glide off together. Find their speed and how much kinetic energy was lost.`,
    work: [
      r`(60)(5) = (100)\,v' \;\Rightarrow\; v' = 3\text{ m/s}`,
      r`KE_{\text{before}} = \tfrac12(60)(5)^2 = 750\text{ J}`,
      r`KE_{\text{after}} = \tfrac12(100)(3)^2 = 450\text{ J}`,
    ],
    answer: r`$3 \text{ m/s}$; $300 \text{ J}$ lost to heat and sound`,
  },
  {
    units: ["05"],
    fig: "mixed-elevator-power",
    q: r`An elevator motor lifts 800 kg up 12 m in 16 s. What is its power in watts and in horsepower?`,
    work: [r`W = (800)(10)(12) = 96{,}000\text{ J}`, r`P = \frac{96{,}000}{16} = 6000\text{ W}`, r`\frac{6000}{746} = 8.0\text{ hp}`],
    answer: r`$6000 \text{ W}$, about $8 \text{ hp}$`,
  },
];

/** The order to attack any problem, from the class slides. */
export const method = [
  { step: r`List the givens`, body: r`Write each number with its symbol and unit. Add the hidden ones: dropped means $v_i = 0$, stops means $v_f = 0$, top of a throw means $v = 0$.` },
  { step: r`Name the unknown`, body: r`One symbol, circled. If there are two, solve for the one you can reach first.` },
  { step: r`Pick the equation`, body: r`Find the line on the formula sheet that holds your unknown and only things you know.` },
  { step: r`Convert, then plug in`, body: r`SI units first: m, kg, s. Then substitute with units and signs written in.` },
  { step: r`Check it`, body: r`Is the size sensible? Is the sign right? Are the units what was asked for?` },
];
