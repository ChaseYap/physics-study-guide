import type { Unit } from "./types";

/* Every string here may hold TeX, so every string is String.raw. */
const r = String.raw;

export const units: Unit[] = [
  /* ------------------------------------------------------------------ */
  {
    slug: "tools-of-physics",
    number: "00",
    title: "Tools of physics",
    short: r`Scientific notation, unit conversions, significant figures, and how good a measurement is.`,
    lede: r`Every later unit runs on clean numbers. Before you touch a motion problem, you should be able to write a number in scientific notation, convert it to SI units, and round the answer to the right number of significant figures.`,
    onTheFinal: [
      r`Convert a speed, mass or length between metric and English units with conversion factors.`,
      r`Count significant figures and round a calculated answer correctly.`,
      r`Tell accuracy from precision in a set of trials, and find percent error.`,
    ],
    sources: [r`Slides: Tools of Physics`, r`Textbook: Physics of Everyday Phenomena, introduction`],
    ideas: [
      {
        term: r`Scientific notation`,
        body: r`Write any number as $N \times 10^n$ with $1 \le N < 10$. Moving the decimal point left makes $n$ positive; moving it right makes $n$ negative.`,
      },
      {
        term: r`SI units`,
        body: r`Length in meters, mass in kilograms, time in seconds. Prefixes scale them: giga $10^9$, mega $10^6$, kilo $10^3$, centi $10^{-2}$, milli $10^{-3}$, micro $10^{-6}$, nano $10^{-9}$.`,
      },
      {
        term: r`Conversion factors`,
        body: r`A conversion factor is a fraction equal to 1, like $\frac{1609\text{ m}}{1\text{ mi}}$. Arrange each one so the unit you want to get rid of sits on the opposite side and cancels.`,
      },
      {
        term: r`Significant figures`,
        body: r`Non-zero digits count. Zeros between them count. Leading zeros never count. Trailing zeros count only when there is a decimal point: $43.00$ has four, $0.009$ has one.`,
      },
      {
        term: r`Rounding a calculation`,
        body: r`Multiplying or dividing: keep the fewest significant figures of any input. Adding or subtracting: keep the fewest decimal places.`,
      },
      {
        term: r`Accuracy, precision, error`,
        body: r`Accurate means close to the true value. Precise means close to each other. A ruler's uncertainty is half its smallest division, and percent error is $\frac{|\text{true} - \text{measured}|}{\text{true}} \times 100$.`,
      },
    ],
    examples: [
      {
        id: "sci-notation",
        title: r`Big and small numbers`,
        prompt: r`Write 32,000,000 and 0.000000569 in scientific notation.`,
        why: r`Count how many places the decimal moves to leave exactly one non-zero digit in front of it.`,
        work: [
          r`32{,}000{,}000 \;\rightarrow\; 3.2 \text{ (decimal moved 7 places left)} \;\rightarrow\; 3.2 \times 10^{7}`,
          r`0.000000569 \;\rightarrow\; 5.69 \text{ (decimal moved 7 places right)} \;\rightarrow\; 5.69 \times 10^{-7}`,
        ],
        answer: r`$3.2 \times 10^{7}$ and $5.69 \times 10^{-7}$`,
      },
      {
        id: "mph-to-ms",
        title: r`Miles per hour to meters per second`,
        prompt: r`A car drives at 35 mi/h. How fast is that in m/s?`,
        given: [r`$35 \text{ mi/h}$`, r`$1 \text{ mi} = 1609 \text{ m}$`, r`$1 \text{ h} = 3600 \text{ s}$`],
        find: r`speed in m/s`,
        why: r`Two units change, so you need two conversion factors: one for miles, one for hours.`,
        work: [
          r`35\,\frac{\cancel{\text{mi}}}{\cancel{\text{h}}} \times \frac{1609\text{ m}}{1\,\cancel{\text{mi}}} \times \frac{1\,\cancel{\text{h}}}{3600\text{ s}}`,
          r`= \frac{35 \times 1609}{3600}\,\text{m/s} = \frac{56{,}315}{3600}\,\text{m/s}`,
        ],
        answer: r`$15.64 \text{ m/s}$`,
      },
      {
        id: "lb-to-g",
        title: r`Pounds to grams`,
        prompt: r`Convert 2.5 lb to grams, using 1 kg = 2.2 lb.`,
        given: [r`$2.5 \text{ lb}$`, r`$1 \text{ kg} = 2.2 \text{ lb}$`, r`$1 \text{ kg} = 1000 \text{ g}$`],
        find: r`mass in grams`,
        why: r`Go pounds to kilograms first, then kilograms to grams. Put lb on the bottom so it cancels.`,
        work: [r`2.5\,\cancel{\text{lb}} \times \frac{1\,\cancel{\text{kg}}}{2.2\,\cancel{\text{lb}}} \times \frac{1000\text{ g}}{1\,\cancel{\text{kg}}} = 1136.36\text{ g}`],
        answer: r`$1136.36 \text{ g}$, which rounds to $1.1 \times 10^{3}\text{ g}$ if the question asks for significant figures`,
      },
      {
        id: "ft-in-to-m",
        title: r`Feet and inches to meters`,
        prompt: r`A player is 6 ft 3 in tall. How tall is that in meters?`,
        given: [r`$1 \text{ ft} = 12 \text{ in}$`, r`$1 \text{ in} = 2.54 \text{ cm}$`],
        find: r`height in meters`,
        why: r`Mixed units: turn everything into inches first, then convert once.`,
        work: [
          r`6\text{ ft} = 72\text{ in}, \quad 72 + 3 = 75\text{ in}`,
          r`75\,\cancel{\text{in}} \times \frac{2.54\,\cancel{\text{cm}}}{1\,\cancel{\text{in}}} \times \frac{1\text{ m}}{100\,\cancel{\text{cm}}} = 1.905\text{ m}`,
        ],
        answer: r`$1.905 \text{ m}$`,
      },
      {
        id: "sig-fig-math",
        title: r`Rounding a calculated answer`,
        prompt: r`Work out $4.56 \times 1.4$ and $12.1 + 18.0 + 1.013$ with the right significant figures.`,
        why: r`Multiplication follows the fewest significant figures. Addition follows the fewest decimal places.`,
        work: [
          r`4.56 \times 1.4 = 6.384 \;\rightarrow\; 1.4 \text{ has 2 sig figs} \;\rightarrow\; 6.4`,
          r`12.1 + 18.0 + 1.013 = 31.113 \;\rightarrow\; \text{fewest decimal places is 1} \;\rightarrow\; 31.1`,
        ],
        answer: r`$6.4$ and $31.1$`,
      },
      {
        id: "percent-error",
        title: r`Percent error`,
        prompt: r`Three trials measure 0.980, 1.020 and 0.970. The true value is 1.000. What is the percent error of the average?`,
        given: [r`trials $0.980,\ 1.020,\ 0.970$`, r`true value $1.000$`],
        find: r`percent error`,
        equation: r`\%\,\text{error} = \frac{|\text{true} - \text{measured}|}{\text{true}} \times 100`,
        work: [
          r`\text{average} = \frac{0.980 + 1.020 + 0.970}{3} = 0.990`,
          r`\%\,\text{error} = \frac{|1.000 - 0.990|}{1.000} \times 100`,
        ],
        answer: r`$1\%$`,
      },
    ],
    checks: [
      {
        q: r`Trials A read 49.05, 49.01 and 48.95. The true value is 60.00. Accurate, precise, both or neither?`,
        a: r`Precise but not accurate. The readings agree closely with each other, but all are about 11 away from 60.00.`,
      },
      {
        q: r`Trials B read 20.45, 50.76 and 60.95 against a true value of 60.00. Which is it?`,
        a: r`Neither. The readings are spread far apart, and their average (44.05) is far from 60.00.`,
      },
      {
        q: r`How many significant figures are in 0.009, in 2.0 and in 3.0025?`,
        a: r`One, two and five. Leading zeros never count; the zero in 2.0 counts because of the decimal point; zeros between non-zero digits count.`,
      },
      {
        q: r`A ruler is marked in millimeters. What is the uncertainty of a reading?`,
        a: r`Half the smallest division: $\pm 0.5 \text{ mm}$, or $\pm 0.05 \text{ cm}$. A reading looks like $5.50 \pm 0.05 \text{ cm}$.`,
      },
    ],
    traps: [
      r`Writing $32 \times 10^6$. The front number has to be at least 1 and less than 10: $3.2 \times 10^7$.`,
      r`Flipping a conversion factor. If the units don't cancel to what you want, the fraction is upside down.`,
      r`Rounding in the middle of a problem. Keep every digit until the last line, then round once.`,
      r`Using significant figures for addition. Addition and subtraction go by decimal places.`,
      r`Forgetting the square on prefixes: $1 \text{ m}^2 = 10{,}000 \text{ cm}^2$, not 100.`,
    ],
    practice: [
      {
        q: r`Convert 26 m/s to mi/h.`,
        work: [r`26\,\frac{\text{m}}{\text{s}} \times \frac{3600\text{ s}}{1\text{ h}} \times \frac{1\text{ mi}}{1609\text{ m}} = \frac{93{,}600}{1609}\,\text{mi/h} = 58.2\,\text{mi/h}`],
        answer: r`about $58 \text{ mi/h}$`,
      },
      {
        q: r`Convert 310 m to miles.`,
        work: [r`310\text{ m} \times \frac{1\text{ mi}}{1609\text{ m}} = 0.193\text{ mi}`],
        answer: r`$0.19 \text{ mi}$`,
      },
      {
        q: r`Convert 600.50 g to pounds (1 kg = 2.2 lb).`,
        work: [r`600.50\text{ g} = 0.60050\text{ kg}`, r`0.60050\text{ kg} \times \frac{2.2\text{ lb}}{1\text{ kg}} = 1.3211\text{ lb}`],
        answer: r`$1.3211 \text{ lb}$`,
      },
      {
        q: r`Convert 25 ft/s to m/s (1 ft = 0.3048 m).`,
        work: [r`25\,\frac{\text{ft}}{\text{s}} \times \frac{0.3048\text{ m}}{1\text{ ft}} = 7.62\,\text{m/s}`],
        answer: r`$7.6 \text{ m/s}$`,
      },
      {
        q: r`Write 250 µm in meters, in both plain and scientific notation.`,
        work: [r`250 \times 10^{-6}\text{ m} = 2.5 \times 10^{-4}\text{ m} = 0.00025\text{ m}`],
        answer: r`$0.00025 \text{ m} = 2.5 \times 10^{-4} \text{ m}$`,
      },
      {
        q: r`Convert 25 m to miles.`,
        work: [r`25\text{ m} \times \frac{1\text{ mi}}{1609\text{ m}} = 0.0155\text{ mi}`],
        answer: r`$0.016 \text{ mi}$`,
      },
      {
        q: r`Add $25.6 + 3.0 + 5.56$ and round correctly.`,
        work: [r`25.6 + 3.0 + 5.56 = 34.16 \;\rightarrow\; \text{one decimal place} \;\rightarrow\; 34.2`],
        answer: r`$34.2$`,
      },
      {
        q: r`Multiply $3.05 \times 2.5$ and round correctly.`,
        work: [r`3.05 \times 2.5 = 7.625 \;\rightarrow\; \text{2 sig figs} \;\rightarrow\; 7.6`],
        answer: r`$7.6$`,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "describing-motion",
    number: "01",
    title: "Describing motion",
    short: r`Speed, velocity and acceleration, the three equations for steady acceleration, and reading motion graphs.`,
    lede: r`Motion problems all start the same way: list what you know, name what you want, then pick the one equation that links them. This unit is where that habit gets built.`,
    onTheFinal: [
      r`Find average speed from a distance and a time, converting units when they don't match.`,
      r`Use the acceleration equations to find a final speed, a distance or a time.`,
      r`Read acceleration as the slope of a velocity-time graph.`,
    ],
    sources: [r`Slides: Describing Motion`, r`Textbook: Physics of Everyday Phenomena, describing motion chapter`],
    ideas: [
      {
        term: r`Speed and velocity`,
        body: r`Speed is how fast: distance divided by time. Velocity is speed with a direction, so it is a vector. Two cars at 60 km/h going opposite ways have the same speed but different velocities.`,
      },
      {
        term: r`Average and instantaneous`,
        body: r`Average speed is total distance over total time. Instantaneous speed is the speed at one moment, which is what a speedometer shows.`,
      },
      {
        term: r`Acceleration`,
        body: r`The rate velocity changes: $a = \frac{v_f - v_i}{t}$, in m/s². Speeding up, slowing down and turning a corner are all acceleration.`,
      },
      {
        term: r`Steady acceleration`,
        body: r`When $a$ is constant, three equations connect $v_i$, $v_f$, $a$, $d$ and $t$: $v_f = v_i + at$, $d = v_i t + \tfrac12 a t^2$ and $v_f^2 = v_i^2 + 2ad$. Each one leaves out a different variable.`,
      },
      {
        term: r`Motion graphs`,
        body: r`On a distance-time graph, the slope is velocity. On a velocity-time graph, the slope is acceleration and the area under the line is distance. A flat line on a v-t graph means constant velocity.`,
      },
    ],
    examples: [
      {
        id: "km-h-minutes",
        title: r`Speed with mismatched units`,
        prompt: r`You drive at an average of 45 km/h for 30 minutes. How far do you go?`,
        given: [r`$v = 45 \text{ km/h}$`, r`$t = 30 \text{ min} = 0.5 \text{ h}$`],
        find: r`distance $d$`,
        equation: r`d = v\,t`,
        why: r`The speed is steady, so plain $d = vt$ works. The speed is per hour, so the time has to be in hours too.`,
        work: [r`d = (45\text{ km/h})(0.5\text{ h})`],
        answer: r`$22.5 \text{ km}$`,
      },
      {
        id: "from-rest",
        title: r`Speeding up from rest`,
        prompt: r`A car starts from rest and accelerates at 6 m/s² for 3 s. How fast is it going?`,
        given: [r`$v_i = 0$ (from rest)`, r`$a = 6 \text{ m/s}^2$`, r`$t = 3 \text{ s}$`],
        find: r`$v_f$`,
        equation: r`v_f = v_i + a t`,
        why: r`You know $v_i$, $a$ and $t$, and distance isn't asked for, so use the equation without $d$.`,
        work: [r`v_f = 0 + (6\text{ m/s}^2)(3\text{ s})`],
        answer: r`$18 \text{ m/s}$`,
      },
      {
        id: "vf-and-d",
        title: r`Final speed and distance together`,
        prompt: r`A cyclist moving at 14 m/s accelerates at 3.5 m/s² for 3 s. Find the final speed and the distance covered.`,
        given: [r`$v_i = 14 \text{ m/s}$`, r`$a = 3.5 \text{ m/s}^2$`, r`$t = 3 \text{ s}$`],
        find: r`$v_f$ and $d$`,
        equation: r`v_f = v_i + at \qquad d = v_i t + \tfrac12 a t^2`,
        why: r`Two unknowns, two equations. Both use only what was given, so the order doesn't matter.`,
        work: [
          r`v_f = 14 + (3.5)(3) = 14 + 10.5 = 24.5\text{ m/s}`,
          r`d = (14)(3) + \tfrac12(3.5)(3)^2 = 42 + 15.75 = 57.75\text{ m}`,
        ],
        answer: r`$v_f = 24.5 \text{ m/s}$, $d = 57.75 \text{ m}$`,
      },
      {
        id: "stopping",
        title: r`Slowing to a stop`,
        prompt: r`A car moving at 22 m/s brakes and stops in 2 s. Find its acceleration and stopping distance.`,
        given: [r`$v_i = 22 \text{ m/s}$`, r`$v_f = 0$ (stops)`, r`$t = 2 \text{ s}$`],
        find: r`$a$ and $d$`,
        equation: r`a = \frac{v_f - v_i}{t}`,
        why: r`"Stops" hands you $v_f = 0$. Find $a$ first, then use it for $d$.`,
        work: [
          r`a = \frac{0 - 22}{2} = -11\text{ m/s}^2`,
          r`d = (22)(2) + \tfrac12(-11)(2)^2 = 44 - 22 = 22\text{ m}`,
        ],
        answer: r`$a = -11 \text{ m/s}^2$ (slowing down), $d = 22 \text{ m}$`,
      },
      {
        id: "graph-slope",
        title: r`Acceleration from a graph`,
        prompt: r`On a velocity-time graph, a line runs from $-2$ m/s at 5 s to $0$ m/s at 6 s. What is the acceleration?`,
        given: [r`$(t, v) = (5\text{ s}, -2\text{ m/s})$`, r`$(t, v) = (6\text{ s}, 0)$`],
        find: r`$a$, the slope`,
        equation: r`a = \frac{\Delta v}{\Delta t} = \frac{v_2 - v_1}{t_2 - t_1}`,
        work: [r`a = \frac{0 - (-2)}{6 - 5} = \frac{2}{1}`],
        answer: r`$2 \text{ m/s}^2$`,
        note: r`Subtracting a negative velocity is where most points get lost. Write the brackets.`,
      },
    ],
    checks: [
      {
        q: r`Can a car moving at a steady 50 km/h be accelerating?`,
        a: r`Yes, if it is turning. Its direction changes, so its velocity changes, so it accelerates.`,
      },
      {
        q: r`What does a car's speedometer show: average or instantaneous speed?`,
        a: r`Instantaneous speed, the speed at that moment.`,
      },
      {
        q: r`An object starts from rest and accelerates at 2 m/s² for 4 s. Fill in its speed and distance each second.`,
        a: r`Speed: 2, 4, 6, 8 m/s. Distance: 1, 4, 9, 16 m. Speed grows evenly; distance grows with $t^2$.`,
      },
      {
        q: r`What does a horizontal line on a velocity-time graph mean?`,
        a: r`Constant velocity. The slope is zero, so the acceleration is zero.`,
      },
    ],
    traps: [
      r`Mixing minutes with km/h. Convert 30 min to 0.5 h before multiplying.`,
      r`Missing the hidden values: "from rest" means $v_i = 0$; "stops" means $v_f = 0$.`,
      r`Using $d = vt$ while the speed is changing. With acceleration, use the three steady-acceleration equations.`,
      r`Dropping the minus sign on a slowing object. A negative $a$ is the answer, not a mistake.`,
    ],
    practice: [
      {
        q: r`A sprinter runs 100 m in 12.20 s. What is the average speed?`,
        work: [r`v = \frac{d}{t} = \frac{100\text{ m}}{12.20\text{ s}}`],
        answer: r`$8.20 \text{ m/s}$`,
      },
      {
        q: r`A train averages 227 km/h for 2.00 h between two cities. How far apart are they?`,
        work: [r`d = vt = (227\text{ km/h})(2.00\text{ h})`],
        answer: r`$454 \text{ km}$`,
      },
      {
        q: r`Winnie walks 2 km in 30 minutes. Find her average speed in km/h and in m/s.`,
        work: [r`v = \frac{2\text{ km}}{0.5\text{ h}} = 4\text{ km/h}`, r`v = \frac{2000\text{ m}}{1800\text{ s}} = 1.1\text{ m/s}`],
        answer: r`$4 \text{ km/h}$, about $1.1 \text{ m/s}$`,
      },
      {
        q: r`A driver moving at 4 m/s takes 0.3 s to react before braking. How far does the car go during the reaction time?`,
        work: [r`d = vt = (4\text{ m/s})(0.3\text{ s})`],
        answer: r`$1.2 \text{ m}$`,
      },
      {
        q: r`A toy car is at 8 cm at $t = 10$ s and at 32 cm at $t = 60$ s. What is its average speed?`,
        work: [r`v = \frac{32 - 8}{60 - 10} = \frac{24\text{ cm}}{50\text{ s}}`],
        answer: r`$0.48 \text{ cm/s}$`,
      },
      {
        q: r`A car accelerates from rest at 8 m/s² for 5 s. Find its final speed and the distance covered.`,
        work: [r`v_f = 0 + (8)(5) = 40\text{ m/s}`, r`d = 0 + \tfrac12(8)(5)^2 = 100\text{ m}`],
        answer: r`$40 \text{ m/s}$ and $100 \text{ m}$`,
      },
      {
        q: r`A car moving at 12 m/s accelerates at 5 m/s² for 4 s. Find $v_f$ and $d$.`,
        work: [r`v_f = 12 + (5)(4) = 32\text{ m/s}`, r`d = (12)(4) + \tfrac12(5)(4)^2 = 48 + 40 = 88\text{ m}`],
        answer: r`$32 \text{ m/s}$ and $88 \text{ m}$`,
      },
      {
        q: r`A trolley starts from rest and accelerates at 0.428 m/s² over 50 m. How fast is it going at the end, and how long did it take?`,
        work: [
          r`v_f^2 = 0 + 2(0.428)(50) = 42.8 \;\Rightarrow\; v_f = 6.54\text{ m/s}`,
          r`t = \frac{v_f - v_i}{a} = \frac{6.54}{0.428} = 15.3\text{ s}`,
        ],
        answer: r`$6.54 \text{ m/s}$ after $15.3 \text{ s}$`,
        note: r`No time was given, so $v_f^2 = v_i^2 + 2ad$ is the equation to start with.`,
      },
      {
        q: r`A plane moving at 21 m/s accelerates at 3 m/s² along a 535 m runway. How fast is it going at the end?`,
        work: [r`v_f^2 = 21^2 + 2(3)(535) = 441 + 3210 = 3651`, r`v_f = \sqrt{3651}`],
        answer: r`$60.4 \text{ m/s}$`,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "falling-objects",
    number: "02",
    title: "Falling objects and projectiles",
    short: r`Free fall at 10 m/s², throws straight up, and objects launched sideways off a cliff.`,
    lede: r`Falling is steady acceleration with $a = g$, so the unit 01 equations carry straight over. Projectiles add one idea: sideways and up-down motion happen at the same time but never affect each other.`,
    onTheFinal: [
      r`Find the time, speed or height for a dropped object or one thrown straight up.`,
      r`Split a sideways launch into a horizontal part and a vertical part, joined by time.`,
      r`Explain air resistance, terminal velocity and why Galileo was right.`,
    ],
    sources: [r`Slides: Falling Objects, Uniform Acceleration and Projectile Motion`, r`Textbook: Physics of Everyday Phenomena, falling objects chapter`],
    ideas: [
      {
        term: r`Free fall`,
        body: r`With only gravity acting, every object speeds up at $g = 9.8 \text{ m/s}^2$. Your class rounds this to $10 \text{ m/s}^2$, so a falling object gains 10 m/s every second.`,
      },
      {
        term: r`The sign convention`,
        body: r`Take the direction the object starts moving as positive. Dropped or thrown down: down is positive and $a = +10 \text{ m/s}^2$. Thrown up: up is positive and $a = -10 \text{ m/s}^2$, because gravity slows it.`,
      },
      {
        term: r`The fall table`,
        body: r`Dropped from rest with $g = 10$: after 1, 2, 3 and 4 s the speed is 10, 20, 30, 40 m/s and the distance fallen is 5, 20, 45, 80 m. Distance grows as $5t^2$.`,
      },
      {
        term: r`Thrown straight up`,
        body: r`The object slows by 10 m/s each second until $v = 0$ at the top. Going up takes the same time as coming back down to the same height, and it returns at the speed it was thrown.`,
      },
      {
        term: r`Air resistance`,
        body: r`Air drag grows as a falling object speeds up. When drag equals the object's weight, the net force is zero and it stops accelerating. That steady speed is terminal velocity.`,
      },
      {
        term: r`Aristotle and Galileo`,
        body: r`Aristotle taught that heavy objects fall faster, and everyday experience with air drag kept the idea alive. Galileo showed that without air resistance all objects fall at the same rate.`,
      },
      {
        term: r`Projectiles`,
        body: r`Horizontal velocity stays constant: $d_x = v_x t$. Vertical motion is free fall: $d_y = v_{iy} t + \tfrac12 g t^2$. The time in the air comes from the vertical side and is shared by both.`,
      },
      {
        term: r`Launch angle`,
        body: r`On level ground, 45° gives the longest range. Angles that add to 90° (like 30° and 60°) give equal ranges, but the higher one stays in the air longer.`,
      },
    ],
    examples: [
      {
        id: "drop-5s",
        title: r`A five-second drop`,
        prompt: r`A rock is dropped from a cliff and hits the ground 5 s later. How high is the cliff, and how fast is the rock going at impact?`,
        given: [r`$v_i = 0$ (dropped)`, r`$a = +10 \text{ m/s}^2$ (down is positive)`, r`$t = 5 \text{ s}$`],
        find: r`$d$ and $v_f$`,
        equation: r`d = v_i t + \tfrac12 a t^2 \qquad v_f = v_i + at`,
        why: r`"Dropped" means it starts from rest. Everything else is unit 01 with $a = g$.`,
        work: [r`d = 0 + \tfrac12(10)(5)^2 = 125\text{ m}`, r`v_f = 0 + (10)(5) = 50\text{ m/s}`],
        answer: r`$125 \text{ m}$ tall; $50 \text{ m/s}$ at impact`,
      },
      {
        id: "thrown-down",
        title: r`Thrown downward`,
        prompt: r`A ball is thrown straight down at 10 m/s from a 120 m tower. How fast is it moving when it lands, and how long does the fall take?`,
        given: [r`$v_i = 10 \text{ m/s}$ (down, positive)`, r`$a = +10 \text{ m/s}^2$`, r`$d = 120 \text{ m}$`],
        find: r`$v_f$, then $t$`,
        equation: r`v_f^2 = v_i^2 + 2ad`,
        why: r`Time isn't given, so use the equation without $t$. Once you have $v_f$, time is easy.`,
        work: [r`v_f^2 = 10^2 + 2(10)(120) = 100 + 2400 = 2500 \;\Rightarrow\; v_f = 50\text{ m/s}`, r`t = \frac{v_f - v_i}{a} = \frac{50 - 10}{10} = 4\text{ s}`],
        answer: r`$50 \text{ m/s}$, after $4 \text{ s}$`,
        note: r`Your slides do this one from 122.5 m with $g = 9.8$ and get the same 50 m/s and about 4 s.`,
      },
      {
        id: "thrown-up",
        title: r`Thrown straight up`,
        prompt: r`A ball is thrown straight up at 20 m/s. How high does it go, and how long until it is back in your hand?`,
        given: [r`$v_i = 20 \text{ m/s}$ (up, positive)`, r`$v_f = 0$ at the top`, r`$a = -10 \text{ m/s}^2$`],
        find: r`maximum height $d$ and total time`,
        equation: r`v_f^2 = v_i^2 + 2ad \qquad v_f = v_i + at`,
        why: r`At the very top the ball stops for an instant, so $v_f = 0$ there. That is the hidden given in every "how high" question.`,
        work: [
          r`0 = 20^2 + 2(-10)d \;\Rightarrow\; d = \frac{400}{20} = 20\text{ m}`,
          r`0 = 20 + (-10)t \;\Rightarrow\; t_{\text{up}} = 2\text{ s}, \quad t_{\text{total}} = 2 \times 2 = 4\text{ s}`,
        ],
        answer: r`$20 \text{ m}$ high, back in $4 \text{ s}$`,
      },
      {
        id: "rescue-plane",
        title: r`Dropping supplies from a plane`,
        prompt: r`A rescue plane flies level at 40 m/s, 125 m above the water, and drops a supply package. How long does it fall, and how far ahead of the drop point does it land?`,
        given: [r`$v_x = 40 \text{ m/s}$ (constant)`, r`$v_{iy} = 0$`, r`$d_y = 125 \text{ m}$`, r`$a_y = 10 \text{ m/s}^2$`],
        find: r`$t$, then $d_x$`,
        equation: r`d_y = \tfrac12 g t^2 \qquad d_x = v_x t`,
        why: r`The package leaves with the plane's sideways speed but no downward speed. Solve the vertical side for time, then use that time sideways.`,
        work: [r`125 = \tfrac12(10)t^2 \;\Rightarrow\; t^2 = 25 \;\Rightarrow\; t = 5\text{ s}`, r`d_x = (40)(5) = 200\text{ m}`],
        answer: r`$5 \text{ s}$ in the air; lands $200 \text{ m}$ ahead`,
      },
      {
        id: "cliff-stone",
        title: r`A stone thrown off a cliff`,
        prompt: r`A stone is thrown horizontally at 15 m/s from the top of a 44 m cliff. Find the time to land, how far out it lands, and its downward speed at impact.`,
        given: [r`$v_x = 15 \text{ m/s}$`, r`$v_{iy} = 0$`, r`$d_y = 44 \text{ m}$`],
        find: r`$t$, $d_x$, $v_y$`,
        equation: r`d_y = \tfrac12 g t^2 \qquad d_x = v_x t \qquad v_y = g t`,
        work: [
          r`44 = 5t^2 \;\Rightarrow\; t = \sqrt{8.8} = 2.97\text{ s}`,
          r`d_x = (15)(2.97) = 44.5\text{ m}`,
          r`v_y = (10)(2.97) = 29.7\text{ m/s}`,
        ],
        answer: r`about $3 \text{ s}$, $45 \text{ m}$ out, $30 \text{ m/s}$ downward`,
        note: r`The 15 m/s sideways speed never enters the vertical math.`,
      },
    ],
    checks: [
      {
        q: r`A bowling ball and a tennis ball are dropped together with no air resistance. Which lands first?`,
        a: r`Neither. They land together, because both accelerate at $g$.`,
      },
      {
        q: r`At the top of its flight, a ball thrown straight up has zero velocity. What is its acceleration there?`,
        a: r`Still $10 \text{ m/s}^2$ downward. Gravity never switches off; the ball is only stopped for an instant.`,
      },
      {
        q: r`One bullet is fired horizontally and another is dropped from the same height at the same moment. Which hits the ground first?`,
        a: r`They land together. Horizontal speed has no effect on how fast an object falls.`,
      },
      {
        q: r`Why does a skydiver stop speeding up?`,
        a: r`Air drag grows with speed until it equals the skydiver's weight. The net force is then zero, so the acceleration is zero: terminal velocity.`,
      },
      {
        q: r`Which launch angle gives the longest range? Which angle lands at the same spot as 30°?`,
        a: r`45° gives the longest range. 60° matches 30°, because they add to 90°.`,
      },
    ],
    traps: [
      r`Putting $v_f = 0$ on a dropped object. Dropped means $v_i = 0$; $v_f = 0$ only happens at the top of an upward throw.`,
      r`Saying the acceleration is zero at the top. The velocity is zero; the acceleration is still $g$.`,
      r`Using the horizontal speed in a vertical equation. Keep an $x$ column and a $y$ column, and share only $t$.`,
      r`Forgetting the sign on an upward throw: $a = -10 \text{ m/s}^2$ while it rises.`,
      r`Doubling the wrong thing. Total time for a throw up and back is twice the time to the top, not twice the height.`,
    ],
    practice: [
      {
        q: r`How fast must a ball be thrown straight up to reach 12 m?`,
        work: [r`0 = v_i^2 + 2(-10)(12) \;\Rightarrow\; v_i^2 = 240`, r`v_i = \sqrt{240}`],
        answer: r`$15.5 \text{ m/s}$`,
      },
      {
        q: r`An object is dropped and falls for 4 s. How far does it fall, and how fast is it going?`,
        work: [r`d = \tfrac12(10)(4)^2 = 80\text{ m}`, r`v_f = (10)(4) = 40\text{ m/s}`],
        answer: r`$80 \text{ m}$, $40 \text{ m/s}$`,
      },
      {
        q: r`A ball is thrown straight up at 10 m/s. How long until it comes back to the thrower's hand?`,
        work: [r`0 = 10 + (-10)t_{\text{up}} \;\Rightarrow\; t_{\text{up}} = 1\text{ s}`, r`t_{\text{total}} = 2 \times 1\text{ s}`],
        answer: r`$2 \text{ s}$`,
      },
      {
        q: r`A bullet fired straight up returns to the ground 20 s later. How fast was it fired, and how high did it go?`,
        work: [r`t_{\text{up}} = 10\text{ s} \;\Rightarrow\; v_i = (10)(10) = 100\text{ m/s}`, r`d = \tfrac12(10)(10)^2 = 500\text{ m}`],
        answer: r`$100 \text{ m/s}$; $500 \text{ m}$ high`,
        note: r`The way down from 500 m takes the same 10 s, so you can find the height from the fall alone.`,
      },
      {
        q: r`A ball is thrown down at 10 m/s. How fast is it moving after 1 s and after 2 s?`,
        work: [r`v = 10 + (10)(1) = 20\text{ m/s}`, r`v = 10 + (10)(2) = 30\text{ m/s}`],
        answer: r`$20 \text{ m/s}$, then $30 \text{ m/s}$`,
      },
      {
        q: r`What downward speed is needed to fall 120 m in 4.0 s?`,
        work: [r`120 = v_i(4) + \tfrac12(10)(4)^2 = 4v_i + 80`, r`v_i = \frac{40}{4}`],
        answer: r`$10 \text{ m/s}$`,
      },
      {
        q: r`A ball rolls off a 78.4 m cliff at 5.0 m/s. How long is it in the air, and how far from the base does it land?`,
        work: [r`78.4 = \tfrac12(9.8)t^2 \;\Rightarrow\; t = 4.0\text{ s}`, r`d_x = (5.0)(4.0) = 20\text{ m}`],
        answer: r`$4.0 \text{ s}$; $20 \text{ m}$ out`,
        note: r`These numbers were picked for $g = 9.8$ ($78.4 = \tfrac12 \cdot 9.8 \cdot 4^2$). With $g = 10$ you get 3.96 s and 19.8 m.`,
      },
      {
        q: r`A pitcher throws at 169.1 km/h, level, toward a plate 18.3 m away. How long does the ball take, and how far does it drop?`,
        work: [r`169.1\text{ km/h} \div 3.6 = 46.97\text{ m/s}`, r`t = \frac{18.3}{46.97} = 0.390\text{ s}`, r`d_y = \tfrac12(10)(0.390)^2 = 0.76\text{ m}`],
        answer: r`$0.39 \text{ s}$; it drops about $0.76 \text{ m}$`,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "newtons-laws",
    number: "03",
    title: "Newton's laws",
    short: r`Inertia, net force and $F = ma$, weight, free-body diagrams, action-reaction pairs and friction.`,
    lede: r`Unit 01 described motion. This unit explains it: a net force causes acceleration, and $F_{\text{net}} = ma$ connects the two. Most problems are solved by drawing a free-body diagram and adding the forces with signs.`,
    onTheFinal: [
      r`Add forces into a net force and find the acceleration with $a = F_{\text{net}}/m$.`,
      r`Switch between mass and weight, on Earth and on other worlds.`,
      r`Name action-reaction pairs and spot the pairs that aren't.`,
      r`Use $f = \mu N$ to find friction or the coefficient of friction.`,
    ],
    sources: [r`Slides: Laws of Motion`, r`Textbook: Physics of Everyday Phenomena, Newton's laws chapter`],
    ideas: [
      {
        term: r`First law: inertia`,
        body: r`An object at rest stays at rest, and a moving object keeps moving in a straight line at constant speed, unless a net force acts on it. Mass is a measure of inertia.`,
      },
      {
        term: r`Forces`,
        body: r`A force is a push or pull, measured in newtons, with a direction. Contact forces need touching: friction, tension, normal force, applied force. Non-contact forces act at a distance: gravity, magnetism, electric force.`,
      },
      {
        term: r`Net force`,
        body: r`Add forces with signs: right positive, left negative. Balanced forces ($F_{\text{net}} = 0$) mean no acceleration: the object is at rest or moving at constant velocity.`,
      },
      {
        term: r`Second law`,
        body: r`$F_{\text{net}} = ma$. Triple the force and the acceleration triples. Double the mass with the same force and the acceleration halves.`,
      },
      {
        term: r`Mass and weight`,
        body: r`Mass (kg) is the same everywhere. Weight is the force of gravity on that mass: $W = mg$, in newtons. On the Moon your mass is unchanged but your weight shrinks.`,
      },
      {
        term: r`Third law`,
        body: r`Forces come in pairs: if A pushes B, B pushes A equally hard in the opposite direction. The two forces act on different objects, so they never cancel each other.`,
      },
      {
        term: r`Friction`,
        body: r`$f = \mu N$, where $N$ is the normal force (on flat ground, $N = mg$). Static friction matches your push up to a maximum of $\mu_s N$; past that, the object slides and kinetic friction takes over.`,
      },
    ],
    examples: [
      {
        id: "net-force",
        title: r`Adding forces`,
        prompt: r`Two teams pull a rope. Team A pulls right with 300 N; team B pulls left with 200 N. Then team B is replaced by a team pulling left with 400 N. Find the net force each time.`,
        given: [r`right is positive`],
        find: r`$F_{\text{net}}$`,
        equation: r`F_{\text{net}} = \textstyle\sum F`,
        work: [r`F_{\text{net}} = 300 + (-200) = 100\text{ N}`, r`F_{\text{net}} = 300 + (-400) = -100\text{ N}`],
        answer: r`$100 \text{ N}$ right, then $100 \text{ N}$ left`,
      },
      {
        id: "fbd-accel",
        title: r`Free-body diagram to acceleration`,
        prompt: r`A 35 kg crate is pushed right by 50 N and 20 N, while friction pushes left with 25 N. Find its acceleration.`,
        given: [r`$m = 35 \text{ kg}$`, r`$+50 \text{ N}$, $+20 \text{ N}$, $-25 \text{ N}$`],
        find: r`$a$`,
        equation: r`a = \frac{F_{\text{net}}}{m}`,
        why: r`Draw the crate as a box with every horizontal force as an arrow. Add them, then divide by mass.`,
        work: [r`F_{\text{net}} = 50 + 20 - 25 = 45\text{ N}`, r`a = \frac{45}{35}`],
        answer: r`$1.29 \text{ m/s}^2$ to the right`,
      },
      {
        id: "weight-jupiter",
        title: r`Weight on another planet`,
        prompt: r`Jennifer weighs 150 lb. Find her weight in newtons, her mass, and her weight on Jupiter, where $g = 26.7 \text{ m/s}^2$.`,
        given: [r`$W = 150 \text{ lb}$`, r`$1 \text{ lb} = 4.45 \text{ N}$`, r`$g_{\text{Earth}} = 10 \text{ m/s}^2$`, r`$g_{\text{Jupiter}} = 26.7 \text{ m/s}^2$`],
        find: r`$W$ in N, $m$, $W_{\text{Jupiter}}$`,
        equation: r`W = mg`,
        why: r`Mass is the bridge. Find it from her Earth weight, then multiply by Jupiter's $g$.`,
        work: [r`W = 150 \times 4.45 = 667.5\text{ N}`, r`m = \frac{667.5}{10} = 66.75\text{ kg}`, r`W_{\text{Jupiter}} = (66.75)(26.7) = 1782\text{ N}`],
        answer: r`$667.5 \text{ N}$; $66.75 \text{ kg}$; about $1782 \text{ N}$ on Jupiter`,
      },
      {
        id: "two-blocks",
        title: r`Two blocks on a string`,
        prompt: r`A 30 N force pulls a 4 kg block (friction 8 N), which drags a 2 kg block (friction 6 N) behind it on a string. Find the acceleration and the tension in the string.`,
        given: [r`$F = 30 \text{ N}$`, r`$m_1 = 4 \text{ kg}$, $f_1 = 8 \text{ N}$`, r`$m_2 = 2 \text{ kg}$, $f_2 = 6 \text{ N}$`],
        find: r`$a$, then tension $T$`,
        equation: r`a = \frac{F_{\text{net}}}{m_{\text{total}}}`,
        why: r`Treat both blocks as one object to get $a$. Then look at the back block alone: only the string pulls it forward.`,
        work: [
          r`a = \frac{30 - 8 - 6}{4 + 2} = \frac{16}{6} = 2.67\text{ m/s}^2`,
          r`T - 6 = (2)(2.67) \;\Rightarrow\; T = 5.33 + 6 = 11.3\text{ N}`,
        ],
        answer: r`$a = 2.67 \text{ m/s}^2$, $T = 11.3 \text{ N}$`,
      },
      {
        id: "mu",
        title: r`Finding the coefficient of friction`,
        prompt: r`It takes 80 N to slide a 35 kg box across the floor at constant speed. What is the coefficient of kinetic friction?`,
        given: [r`$m = 35 \text{ kg}$`, r`push $= 80 \text{ N}$ at constant speed`],
        find: r`$\mu$`,
        equation: r`f = \mu N`,
        why: r`Constant speed means balanced forces, so friction equals the push: $f = 80 \text{ N}$. On flat ground $N = mg$.`,
        work: [r`N = (35)(10) = 350\text{ N}`, r`\mu = \frac{f}{N} = \frac{80}{350}`],
        answer: r`$\mu = 0.23$`,
      },
      {
        id: "static",
        title: r`Does it move?`,
        prompt: r`You push a 20 kg box with 35 N. The coefficient of static friction is 0.25. Does the box move, and how big is the friction force?`,
        given: [r`$m = 20 \text{ kg}$`, r`$\mu_s = 0.25$`, r`push $= 35 \text{ N}$`],
        find: r`whether it slides; $f$`,
        equation: r`f_{\max} = \mu_s N`,
        work: [r`N = (20)(10) = 200\text{ N}`, r`f_{\max} = (0.25)(200) = 50\text{ N} > 35\text{ N}`],
        answer: r`It doesn't move. Static friction matches your push: $35 \text{ N}$, not 50 N.`,
      },
    ],
    checks: [
      {
        q: r`A boy sits on the floor. Are his weight and the floor's normal force an action-reaction pair?`,
        a: r`No. Both act on the boy. The partner of his weight (Earth pulls boy down) is the boy pulling Earth up.`,
      },
      {
        q: r`Why does a small boat drift away when you step off it onto a dock?`,
        a: r`You push the boat backward; it pushes you forward with an equal force. The boat moves away because nothing holds it in place.`,
      },
      {
        q: r`The same force gives a cart 4 m/s². What happens with three times the mass?`,
        a: r`The acceleration drops to a third: $4/3 = 1.33 \text{ m/s}^2$.`,
      },
      {
        q: r`A car moves at a steady 25 m/s on a straight highway. What is the net force on it?`,
        a: r`Zero. Constant velocity means no acceleration, so the forces are balanced.`,
      },
    ],
    traps: [
      r`Putting mass where weight belongs. Friction and normal force use newtons: multiply kg by $g$ first.`,
      r`Leaving friction out of the net force.`,
      r`Thinking the bigger object pushes harder in a collision. Third-law forces are always equal.`,
      r`Calling weight and normal force a third-law pair. A pair acts on two different objects.`,
      r`Setting static friction to $\mu_s N$ every time. That is only its limit.`,
    ],
    practice: [
      {
        q: r`A 55 kg sled is pulled right with 70 N and 20 N while friction pulls left with 10 N. Find its acceleration.`,
        work: [r`F_{\text{net}} = 70 + 20 - 10 = 80\text{ N}`, r`a = \frac{80}{55}`],
        answer: r`$1.45 \text{ m/s}^2$`,
      },
      {
        q: r`A 25 kg box is pushed with 55 N against 25 N of friction. Find its acceleration.`,
        work: [r`F_{\text{net}} = 55 - 25 = 30\text{ N}`, r`a = \frac{30}{25}`],
        answer: r`$1.2 \text{ m/s}^2$`,
      },
      {
        q: r`A 20 kg rock is taken to the Moon, where $g = 1.6 \text{ m/s}^2$. What are its mass and weight there?`,
        work: [r`m = 20\text{ kg (unchanged)}`, r`W = (20)(1.6) = 32\text{ N}`],
        answer: r`$20 \text{ kg}$; $32 \text{ N}$`,
      },
      {
        q: r`An object weighs 196 N on Earth. What is its mass?`,
        work: [r`m = \frac{W}{g} = \frac{196}{10}`],
        answer: r`$19.6 \text{ kg}$ (exactly 20 kg if you use $g = 9.8$)`,
      },
      {
        q: r`A 50 N pull drags a 12 kg block (friction 12 N), tied to an 8 kg block (friction 6 N) behind it. Find $a$ and the string tension.`,
        work: [r`a = \frac{50 - 12 - 6}{12 + 8} = \frac{32}{20} = 1.6\text{ m/s}^2`, r`T - 6 = (8)(1.6) \;\Rightarrow\; T = 18.8\text{ N}`],
        answer: r`$1.6 \text{ m/s}^2$; $18.8 \text{ N}$`,
      },
      {
        q: r`What net force gives a 1500 kg car an acceleration of 2 m/s²?`,
        work: [r`F = ma = (1500)(2)`],
        answer: r`$3000 \text{ N}$`,
      },
      {
        q: r`A 15 kg crate slides at constant speed with $\mu_k = 0.3$. How hard are you pushing?`,
        work: [r`N = (15)(10) = 150\text{ N}`, r`f = (0.3)(150) = 45\text{ N} = \text{push}`],
        answer: r`$45 \text{ N}$`,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "circular-motion",
    number: "04",
    title: "Circular motion and gravity",
    short: r`Motion in a circle, centripetal force, and Newton's law of universal gravitation.`,
    lede: r`Anything moving in a circle is accelerating, even at constant speed, because its direction keeps changing. That acceleration points to the center, and something has to supply the force: a string, friction, or gravity itself.`,
    onTheFinal: [
      r`Find speed from radius and period, then centripetal acceleration and force.`,
      r`Name the real force that provides the centripetal force in a situation.`,
      r`Use $F = Gm_1m_2/r^2$, and reason about inverse-square changes without a calculator.`,
    ],
    sources: [r`Slides: Circular Motion`, r`Textbook: Physics of Everyday Phenomena, circular motion and gravity chapter`],
    ideas: [
      {
        term: r`Uniform circular motion`,
        body: r`Constant speed around a circle. The velocity points along the tangent, so its direction changes every instant. If the string breaks, the object flies off in a straight line along that tangent.`,
      },
      {
        term: r`Period and speed`,
        body: r`The period $T$ is the time for one trip around. One trip is a circumference, so $v = \frac{2\pi r}{T}$. Frequency is trips per second: $f = 1/T$.`,
      },
      {
        term: r`Centripetal acceleration and force`,
        body: r`$a_c = \frac{v^2}{r}$, pointing toward the center, and $F_c = m a_c = \frac{mv^2}{r}$. Centripetal force is not a new force: it is the job some real force is doing.`,
      },
      {
        term: r`Who supplies it`,
        body: r`A ball on a string: tension. A car on a flat curve: friction between tires and road. A banked curve: part of the normal force. The Moon: Earth's gravity.`,
      },
      {
        term: r`Universal gravitation`,
        body: r`Every two masses attract: $F = \frac{G m_1 m_2}{r^2}$ with $G = 6.67 \times 10^{-11}\ \text{N·m}^2/\text{kg}^2$. Your weight is this force between you and Earth.`,
      },
      {
        term: r`Inverse square`,
        body: r`Double the distance and the force drops to $\tfrac14$. Triple it: $\tfrac19$. Halve it: four times stronger. Doubling one mass doubles the force.`,
      },
    ],
    examples: [
      {
        id: "car-curve",
        title: r`A car on a curve`,
        prompt: r`A car drives at 20 m/s around a curve of radius 100 m. What is its centripetal acceleration?`,
        given: [r`$v = 20 \text{ m/s}$`, r`$r = 100 \text{ m}$`],
        find: r`$a_c$`,
        equation: r`a_c = \frac{v^2}{r}`,
        work: [r`a_c = \frac{20^2}{100} = \frac{400}{100}`],
        answer: r`$4 \text{ m/s}^2$ toward the center of the curve`,
      },
      {
        id: "ride-period",
        title: r`From period to acceleration`,
        prompt: r`A carnival ride has radius 5 m and takes 4 s per turn. Find the rider's speed and centripetal acceleration.`,
        given: [r`$r = 5 \text{ m}$`, r`$T = 4 \text{ s}$`],
        find: r`$v$, then $a_c$`,
        equation: r`v = \frac{2\pi r}{T} \qquad a_c = \frac{v^2}{r}`,
        why: r`You aren't given a speed, so find it from one lap: distance $2\pi r$ in time $T$.`,
        work: [r`v = \frac{2\pi(5)}{4} = 7.85\text{ m/s}`, r`a_c = \frac{7.85^2}{5} = 12.3\text{ m/s}^2`],
        answer: r`$7.85 \text{ m/s}$; $12.3 \text{ m/s}^2$`,
      },
      {
        id: "rock-string",
        title: r`Tension in a swinging string`,
        prompt: r`A 0.4 kg rock on a 1 m string is swung in a horizontal circle at 10 m/s. What force does the string exert?`,
        given: [r`$m = 0.4 \text{ kg}$`, r`$r = 1 \text{ m}$`, r`$v = 10 \text{ m/s}$`],
        find: r`$F_c$ (the tension)`,
        equation: r`F_c = \frac{mv^2}{r}`,
        work: [r`F_c = \frac{(0.4)(10)^2}{1}`],
        answer: r`$40 \text{ N}$`,
      },
      {
        id: "runner",
        title: r`Working backward to speed`,
        prompt: r`A 50 kg runner rounds a curve of radius 30 m. Friction provides a centripetal force of 68 N. How fast is she running?`,
        given: [r`$m = 50 \text{ kg}$`, r`$r = 30 \text{ m}$`, r`$F_c = 68 \text{ N}$`],
        find: r`$v$`,
        equation: r`F_c = \frac{mv^2}{r} \;\Rightarrow\; v = \sqrt{\frac{F_c\,r}{m}}`,
        work: [r`v = \sqrt{\frac{(68)(30)}{50}} = \sqrt{40.8}`],
        answer: r`$6.39 \text{ m/s}$`,
      },
      {
        id: "billiards-gravity",
        title: r`Gravity between billiard balls`,
        prompt: r`Two billiard balls of 0.3 kg and 0.4 kg sit 0.3 m apart. What is the gravitational force between them?`,
        given: [r`$m_1 = 0.3 \text{ kg}$, $m_2 = 0.4 \text{ kg}$`, r`$r = 0.3 \text{ m}$`, r`$G = 6.67 \times 10^{-11}$`],
        find: r`$F$`,
        equation: r`F = \frac{G m_1 m_2}{r^2}`,
        work: [r`F = \frac{(6.67 \times 10^{-11})(0.3)(0.4)}{(0.3)^2} = \frac{(6.67 \times 10^{-11})(0.12)}{0.09}`],
        answer: r`$8.9 \times 10^{-11} \text{ N}$, far too small to feel`,
      },
      {
        id: "earth-weight",
        title: r`Your weight is gravity`,
        prompt: r`Use universal gravitation to find the force between Earth ($5.98 \times 10^{24}$ kg, radius $6.37 \times 10^{6}$ m) and a 50 kg student on its surface.`,
        given: [r`$M = 5.98 \times 10^{24} \text{ kg}$`, r`$m = 50 \text{ kg}$`, r`$r = 6.37 \times 10^{6} \text{ m}$`],
        find: r`$F$`,
        equation: r`F = \frac{G M m}{r^2}`,
        work: [r`F = \frac{(6.67 \times 10^{-11})(5.98 \times 10^{24})(50)}{(6.37 \times 10^{6})^2} = 492\text{ N}`],
        answer: r`$492 \text{ N}$, the same as $mg = 50 \times 9.8 = 490 \text{ N}$`,
        note: r`That match is the point: $g$ on Earth's surface comes from this law.`,
      },
    ],
    checks: [
      {
        q: r`A ball on a string is swung in a circle and the string snaps. Which way does the ball go?`,
        a: r`Straight along the tangent, in the direction it was moving at that instant. Not outward, and not in a curve.`,
      },
      {
        q: r`Two objects attract with 0.36 N. The distance between them triples. What is the new force?`,
        a: r`$0.36 \times \tfrac19 = 0.04 \text{ N}$.`,
      },
      {
        q: r`Two objects attract with 0.14 N. The distance shrinks to a quarter. What is the new force?`,
        a: r`$0.14 \times 4^2 = 0.14 \times 16 = 2.24 \text{ N}$.`,
      },
      {
        q: r`Both masses triple and the distance stays the same. What happens to the force?`,
        a: r`It becomes $3 \times 3 = 9$ times as large.`,
      },
      {
        q: r`A car turns on a flat road. What force keeps it on the curve?`,
        a: r`Friction between the tires and the road, pointing toward the center of the curve.`,
      },
    ],
    traps: [
      r`Drawing the centripetal force pointing outward. It always points toward the center.`,
      r`Using the diameter instead of the radius.`,
      r`Forgetting to square $v$ in $v^2/r$, or $r$ in $Gm_1m_2/r^2$.`,
      r`Halving the force when the distance doubles. Inverse square means a quarter.`,
      r`Typing $G$ wrong. It is $6.67 \times 10^{-11}$, with a negative exponent.`,
    ],
    practice: [
      {
        q: r`A 0.20 kg ball on a 1.5 m string moves at 40 m/s. Find its centripetal acceleration and the string's tension.`,
        work: [r`a_c = \frac{40^2}{1.5} = 1067\text{ m/s}^2`, r`F_c = (0.20)(1067) = 213\text{ N}`],
        answer: r`$1067 \text{ m/s}^2$; $213 \text{ N}$`,
      },
      {
        q: r`A 1000 kg car rounds a curve of radius 50 m at 15 m/s. How much friction does it need?`,
        work: [r`F_c = \frac{(1000)(15)^2}{50} = \frac{225{,}000}{50}`],
        answer: r`$4500 \text{ N}$`,
      },
      {
        q: r`A toy spins on a 0.5 m arm, making 2 turns every second. How fast is it moving?`,
        work: [r`T = \frac{1}{2}\text{ s} = 0.5\text{ s}`, r`v = \frac{2\pi(0.5)}{0.5} = 6.28\text{ m/s}`],
        answer: r`$6.28 \text{ m/s}$`,
      },
      {
        q: r`An astronaut weighs 850 N on Earth. What does she weigh on the Moon, where $g = 1.67 \text{ m/s}^2$?`,
        work: [r`m = \frac{850}{10} = 85\text{ kg}`, r`W_{\text{Moon}} = (85)(1.67) = 142\text{ N}`],
        answer: r`about $142 \text{ N}$`,
      },
      {
        q: r`Two 1000 kg masses sit 2 m apart, centre to centre. How strongly does gravity pull each one toward the other?`,
        work: [r`F = \frac{(6.67 \times 10^{-11})(1000)(1000)}{2^2} = \frac{6.67 \times 10^{-5}}{4}`],
        answer: r`$1.67 \times 10^{-5} \text{ N}$`,
      },
      {
        q: r`A proton ($1.67 \times 10^{-27}$ kg) and an electron ($9.11 \times 10^{-31}$ kg) attract with a gravitational force of $1.02 \times 10^{-47}$ N. How far apart are they?`,
        work: [r`r^2 = \frac{G m_1 m_2}{F} = \frac{(6.67 \times 10^{-11})(1.67 \times 10^{-27})(9.11 \times 10^{-31})}{1.02 \times 10^{-47}} = 9.95 \times 10^{-21}`, r`r = \sqrt{9.95 \times 10^{-21}}`],
        answer: r`about $1.0 \times 10^{-10} \text{ m}$`,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "work-energy-power",
    number: "05",
    title: "Work, energy and power",
    short: r`Work done by a force, potential and kinetic energy, energy conservation, and power.`,
    lede: r`Energy is the shortcut through mechanics. Instead of tracking forces and accelerations moment by moment, you compare energy at the start and the end, and the in-between stops mattering.`,
    onTheFinal: [
      r`Find the work done by a force, and decide when a force does no work.`,
      r`Calculate gravitational, elastic and kinetic energy.`,
      r`Use energy conservation to find a speed or a height.`,
      r`Find power, and convert between watts, kilowatts and horsepower.`,
    ],
    sources: [r`Slides: Work, Energy and Power`, r`Textbook: Physics of Everyday Phenomena, energy chapter`],
    ideas: [
      {
        term: r`Work`,
        body: r`$W = Fd$, where $F$ is the part of the force along the motion. Units: joules, $1 \text{ J} = 1 \text{ N·m}$. A force at right angles to the motion does no work, like holding a tray while you walk.`,
      },
      {
        term: r`Gravitational potential energy`,
        body: r`Energy stored by height: $PE = mgh$. Lifting something gives it exactly the work you did.`,
      },
      {
        term: r`Elastic potential energy`,
        body: r`Energy stored in a stretched or squeezed spring: $PE = \tfrac12 kx^2$, with $k$ in N/m and $x$ in meters.`,
      },
      {
        term: r`Kinetic energy`,
        body: r`Energy of motion: $KE = \tfrac12 mv^2$. Because $v$ is squared, doubling the speed makes four times the kinetic energy.`,
      },
      {
        term: r`Conservation of energy`,
        body: r`Without friction, mechanical energy $PE + KE$ stays the same. A pendulum or roller coaster trades height for speed and back again.`,
      },
      {
        term: r`Work-energy theorem`,
        body: r`The net work done on an object equals its change in kinetic energy: $W_{\text{net}} = \Delta KE$.`,
      },
      {
        term: r`Power`,
        body: r`How fast work is done: $P = \frac{W}{t}$, in watts. $1 \text{ kW} = 1000 \text{ W}$ and $1 \text{ hp} = 746 \text{ W}$.`,
      },
    ],
    examples: [
      {
        id: "work-basic",
        title: r`Work by a push`,
        prompt: r`You push a box with 40 N across 2.5 m of floor. How much work do you do?`,
        given: [r`$F = 40 \text{ N}$`, r`$d = 2.5 \text{ m}$`],
        find: r`$W$`,
        equation: r`W = Fd`,
        work: [r`W = (40)(2.5)`],
        answer: r`$100 \text{ J}$`,
      },
      {
        id: "net-work",
        title: r`Work against friction`,
        prompt: r`A rope pulls a sled 2 m with 180 N while friction resists with 60 N. Find the work done by the rope, by friction, and in total.`,
        given: [r`$F_{\text{rope}} = 180 \text{ N}$`, r`$f = 60 \text{ N}$ (against motion)`, r`$d = 2 \text{ m}$`],
        find: r`$W_{\text{rope}}$, $W_{\text{friction}}$, $W_{\text{net}}$`,
        equation: r`W = Fd`,
        why: r`Friction points against the motion, so its work is negative. The total is what's left to speed the sled up.`,
        work: [r`W_{\text{rope}} = (180)(2) = 360\text{ J}`, r`W_{\text{friction}} = (-60)(2) = -120\text{ J}`, r`W_{\text{net}} = 360 - 120 = 240\text{ J}`],
        answer: r`$360 \text{ J}$, $-120 \text{ J}$, and $240 \text{ J}$ net (the sled's gain in kinetic energy)`,
      },
      {
        id: "pe-trampoline",
        title: r`Height energy`,
        prompt: r`A 40 kg gymnast reaches 3 m above a trampoline. How much gravitational potential energy does she have there?`,
        given: [r`$m = 40 \text{ kg}$`, r`$h = 3 \text{ m}$`, r`$g = 10 \text{ m/s}^2$`],
        find: r`$PE$`,
        equation: r`PE = mgh`,
        work: [r`PE = (40)(10)(3)`],
        answer: r`$1200 \text{ J}$`,
      },
      {
        id: "spring",
        title: r`A stretched spring`,
        prompt: r`A spring with $k = 35$ N/m is stretched 0.3 m. How much energy does it store?`,
        given: [r`$k = 35 \text{ N/m}$`, r`$x = 0.3 \text{ m}$`],
        find: r`elastic $PE$`,
        equation: r`PE = \tfrac12 k x^2`,
        work: [r`PE = \tfrac12(35)(0.3)^2 = \tfrac12(35)(0.09)`],
        answer: r`$1.6 \text{ J}$`,
      },
      {
        id: "ke",
        title: r`Energy of a thrown ball`,
        prompt: r`A 0.4 kg ball flies at 20 m/s. What is its kinetic energy?`,
        given: [r`$m = 0.4 \text{ kg}$`, r`$v = 20 \text{ m/s}$`],
        find: r`$KE$`,
        equation: r`KE = \tfrac12 m v^2`,
        work: [r`KE = \tfrac12(0.4)(20)^2 = (0.2)(400)`],
        answer: r`$80 \text{ J}$`,
      },
      {
        id: "coaster",
        title: r`Energy conservation on a coaster`,
        prompt: r`A roller coaster car starts at rest at the top of a 20 m drop. Ignoring friction, how fast is it going at the bottom?`,
        given: [r`$h = 20 \text{ m}$`, r`$v_i = 0$`],
        find: r`$v$ at the bottom`,
        equation: r`mgh = \tfrac12 m v^2`,
        why: r`All the height energy turns into motion energy. The mass is on both sides, so it cancels and you don't need it.`,
        work: [r`v = \sqrt{2gh} = \sqrt{2(10)(20)} = \sqrt{400}`],
        answer: r`$20 \text{ m/s}$, whatever the car's mass`,
      },
      {
        id: "elevator",
        title: r`Power of an elevator motor`,
        prompt: r`A 15 kW motor lifts a 1000 kg elevator 30 m. How long does it take?`,
        given: [r`$P = 15 \text{ kW} = 15{,}000 \text{ W}$`, r`$m = 1000 \text{ kg}$`, r`$h = 30 \text{ m}$`],
        find: r`$t$`,
        equation: r`P = \frac{W}{t} \;\Rightarrow\; t = \frac{W}{P}`,
        why: r`The work is the potential energy gained, $mgh$. Convert kW to W before dividing.`,
        work: [r`W = (1000)(10)(30) = 300{,}000\text{ J}`, r`t = \frac{300{,}000}{15{,}000}`],
        answer: r`$20 \text{ s}$`,
      },
    ],
    checks: [
      {
        q: r`You carry a heavy box across a room at a constant height. How much work does your upward holding force do on the box?`,
        a: r`None. Your force is straight up and the motion is sideways, so the force has no part along the motion.`,
      },
      {
        q: r`Where is a swinging pendulum fastest, and where does it have the most potential energy?`,
        a: r`Fastest at the bottom (most KE, least PE). Most PE at the ends of the swing, where it stops for an instant.`,
      },
      {
        q: r`A car doubles its speed. What happens to its kinetic energy?`,
        a: r`It becomes four times as large, because KE depends on $v^2$.`,
      },
      {
        q: r`Two students of the same weight climb the same stairs. One runs, one walks. Who does more work? Who uses more power?`,
        a: r`Same work (same weight, same height). The runner uses more power, doing that work in less time.`,
      },
    ],
    traps: [
      r`Using mass in kilograms as the force. Lifting work uses the weight $mg$.`,
      r`Forgetting the square in $\tfrac12 mv^2$ or $\tfrac12 kx^2$.`,
      r`Putting a spring stretch in centimeters. Convert to meters first.`,
      r`Dividing by kilowatts. Turn kW into W before you use $P = W/t$.`,
      r`Counting work for a force that is perpendicular to the motion.`,
    ],
    practice: [
      {
        q: r`A crane lifts a 10,000 N load 20 m in 150 s. How much work does it do, and at what power?`,
        work: [r`W = (10{,}000)(20) = 200{,}000\text{ J}`, r`P = \frac{200{,}000}{150} = 1333\text{ W}`],
        answer: r`$200{,}000 \text{ J}$ at about $1333 \text{ W}$ ($1.8 \text{ hp}$)`,
      },
      {
        q: r`Tomás weighs 700 N and climbs 10 m of stairs in 24 s. What is his power?`,
        work: [r`W = (700)(10) = 7000\text{ J}`, r`P = \frac{7000}{24}`],
        answer: r`$292 \text{ W}$`,
      },
      {
        q: r`A 60 N bowling ball sits on the floor. How much work does it take to lift it 0.5 m onto a rack?`,
        work: [r`W = (60)(0.5)`],
        answer: r`$30 \text{ J}$, now stored as potential energy`,
      },
      {
        q: r`A spring dart gun ($k = 250$ N/m) is compressed 0.05 m and fires a 0.1 kg dart. How fast does the dart leave?`,
        work: [r`PE = \tfrac12(250)(0.05)^2 = 0.3125\text{ J}`, r`\tfrac12(0.1)v^2 = 0.3125 \;\Rightarrow\; v^2 = 6.25`],
        answer: r`$2.5 \text{ m/s}$`,
      },
      {
        q: r`A 2 kg ball is dropped from 5 m. How fast is it going just before it lands, and what is its kinetic energy?`,
        work: [r`v = \sqrt{2(10)(5)} = 10\text{ m/s}`, r`KE = \tfrac12(2)(10)^2 = 100\text{ J}`],
        answer: r`$10 \text{ m/s}$; $100 \text{ J}$ (equal to its starting $mgh$)`,
      },
      {
        q: r`How many watts is a 3 hp engine?`,
        work: [r`3 \times 746`],
        answer: r`$2238 \text{ W}$`,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "momentum",
    number: "06",
    title: "Momentum and impulse",
    short: r`Momentum, impulse and safety design, conservation of momentum, and collisions.`,
    lede: r`Momentum is mass in motion, and in a collision the total doesn't change. That one rule solves crashes, recoil and explosions. Impulse explains why airbags and crumple zones work.`,
    onTheFinal: [
      r`Find momentum, impulse, and the force in a collision from $F\Delta t = m\Delta v$.`,
      r`Explain how airbags, seatbelts and crumple zones lower the force.`,
      r`Use conservation of momentum for sticking, bouncing and recoil.`,
      r`Classify a collision as elastic, inelastic or perfectly inelastic.`,
    ],
    sources: [r`Slides: Safety, Impulse-Momentum and Conservation of Momentum`, r`Textbook: Physics of Everyday Phenomena, momentum and impulse chapter`],
    ideas: [
      {
        term: r`Momentum`,
        body: r`$p = mv$, in kg·m/s. It is a vector, so direction matters: give one direction a minus sign.`,
      },
      {
        term: r`Impulse`,
        body: r`A force acting over a time: $J = F\Delta t$, in N·s. Impulse equals the change in momentum: $F\Delta t = m\Delta v$.`,
      },
      {
        term: r`Safety design`,
        body: r`Stopping a passenger takes the same change in momentum either way. Airbags, seatbelts and crumple zones stretch the stopping time, and a longer $\Delta t$ means a smaller force.`,
      },
      {
        term: r`Bouncing`,
        body: r`An object that bounces back changes its momentum more than one that just stops: up to $2mv$ instead of $mv$. That means a bigger impulse and a bigger force.`,
      },
      {
        term: r`Conservation of momentum`,
        body: r`When no outside force acts, total momentum before a collision equals total momentum after: $m_1v_1 + m_2v_2 = m_1v_1' + m_2v_2'$.`,
      },
      {
        term: r`Types of collision`,
        body: r`Elastic: objects bounce and kinetic energy is kept, like billiard balls. Inelastic: some kinetic energy turns into heat and sound. Perfectly inelastic: the objects stick together, losing the most kinetic energy.`,
      },
      {
        term: r`Recoil`,
        body: r`When two objects push apart from rest, total momentum stays zero, so they leave with equal and opposite momenta. A gun kicks back slowly because it is much heavier than the bullet.`,
      },
    ],
    examples: [
      {
        id: "p-car",
        title: r`Momentum of a car`,
        prompt: r`A 2250 kg car moves at 26 m/s. What is its momentum?`,
        given: [r`$m = 2250 \text{ kg}$`, r`$v = 26 \text{ m/s}$`],
        find: r`$p$`,
        equation: r`p = mv`,
        work: [r`p = (2250)(26)`],
        answer: r`$58{,}500 \text{ kg·m/s}$`,
      },
      {
        id: "impulse",
        title: r`Impulse from a kick`,
        prompt: r`A foot pushes a ball with 400 N for 0.04 s. What impulse does the ball receive?`,
        given: [r`$F = 400 \text{ N}$`, r`$\Delta t = 0.04 \text{ s}$`],
        find: r`$J$`,
        equation: r`J = F\Delta t`,
        work: [r`J = (400)(0.04)`],
        answer: r`$16 \text{ N·s}$ (equal to the ball's change in momentum, 16 kg·m/s)`,
      },
      {
        id: "golf",
        title: r`Speed from an impulse`,
        prompt: r`A golf club hits a 0.1 kg ball with an average force of 500 N for 0.01 s. How fast does the ball leave the tee?`,
        given: [r`$F = 500 \text{ N}$`, r`$\Delta t = 0.01 \text{ s}$`, r`$m = 0.1 \text{ kg}$`, r`$v_i = 0$`],
        find: r`$\Delta v$`,
        equation: r`F\Delta t = m\Delta v`,
        work: [r`(500)(0.01) = (0.1)\Delta v \;\Rightarrow\; \Delta v = \frac{5}{0.1}`],
        answer: r`$50 \text{ m/s}$`,
      },
      {
        id: "airbag",
        title: r`Why the airbag helps`,
        prompt: r`An air bag stops a 60 kg passenger moving at 18 m/s in 0.4 s. What average force acts on the passenger? Compare it with a stop that takes 0.01 s.`,
        given: [r`$m = 60 \text{ kg}$`, r`$\Delta v = 18 \text{ m/s}$`, r`$\Delta t = 0.4 \text{ s}$ or $0.01 \text{ s}$`],
        find: r`$F$ both ways`,
        equation: r`F = \frac{m\Delta v}{\Delta t}`,
        why: r`The change in momentum is the same either way. Only the time differs.`,
        work: [r`F = \frac{(60)(18)}{0.4} = 2700\text{ N}`, r`F = \frac{(60)(18)}{0.01} = 108{,}000\text{ N}`],
        answer: r`$2700 \text{ N}$ with the bag, 40 times less than the sudden stop`,
      },
      {
        id: "tackle",
        title: r`A tackle that sticks`,
        prompt: r`A 100 kg fullback running at 5 m/s is tackled head-on by a 75 kg player running at 4 m/s the other way. They hold on to each other. How fast and which way do they move?`,
        given: [r`$m_1 = 100 \text{ kg}$, $v_1 = +5 \text{ m/s}$`, r`$m_2 = 75 \text{ kg}$, $v_2 = -4 \text{ m/s}$`],
        find: r`shared $v'$`,
        equation: r`m_1 v_1 + m_2 v_2 = (m_1 + m_2)\,v'`,
        why: r`They stick, so it's perfectly inelastic: one mass, one velocity afterward. Give the tackler a minus sign.`,
        work: [r`(100)(5) + (75)(-4) = 500 - 300 = 200\text{ kg·m/s}`, r`v' = \frac{200}{175}`],
        answer: r`$1.14 \text{ m/s}$ in the fullback's direction`,
      },
      {
        id: "railcars",
        title: r`Coupling rail cars`,
        prompt: r`A 20,000 kg rail car at 15 m/s hits four identical cars at rest, and all five couple together. Find their speed, and compare kinetic energy before and after.`,
        given: [r`$m = 20{,}000 \text{ kg}$ each`, r`$v_1 = 15 \text{ m/s}$`, r`4 cars at rest`],
        find: r`$v'$; $KE$ before and after`,
        equation: r`m_1 v_1 = (5m)\,v'`,
        work: [
          r`(20{,}000)(15) = 300{,}000\text{ kg·m/s} = (100{,}000)\,v' \;\Rightarrow\; v' = 3\text{ m/s}`,
          r`KE_{\text{before}} = \tfrac12(20{,}000)(15)^2 = 2{,}250{,}000\text{ J}`,
          r`KE_{\text{after}} = \tfrac12(100{,}000)(3)^2 = 450{,}000\text{ J}`,
        ],
        answer: r`$3 \text{ m/s}$; kinetic energy drops from 2250 kJ to 450 kJ`,
        note: r`Momentum is conserved; kinetic energy is not. The missing 1800 kJ became heat, sound and bent metal.`,
      },
      {
        id: "skaters",
        title: r`Skaters pushing apart`,
        prompt: r`An 85 kg skater and a 34 kg skater stand still, then push off each other. The big skater glides away at 2 m/s. How fast does the small skater go?`,
        given: [r`total $p = 0$ before`, r`$m_1 = 85 \text{ kg}$, $v_1 = -2 \text{ m/s}$`, r`$m_2 = 34 \text{ kg}$`],
        find: r`$v_2$`,
        equation: r`0 = m_1 v_1 + m_2 v_2`,
        work: [r`0 = (85)(-2) + (34)v_2 \;\Rightarrow\; v_2 = \frac{170}{34}`],
        answer: r`$5 \text{ m/s}$ in the opposite direction`,
      },
      {
        id: "right-angle",
        title: r`A crash at right angles`,
        prompt: r`A 4000 kg truck going north at 10 m/s collides with a 1200 kg car going east at 20 m/s, and they lock together. Find their total momentum and speed.`,
        given: [r`$p_{\text{north}} = (4000)(10) = 40{,}000$`, r`$p_{\text{east}} = (1200)(20) = 24{,}000$`],
        find: r`total $p$, then $v'$`,
        equation: r`p = \sqrt{p_{\text{N}}^2 + p_{\text{E}}^2}`,
        why: r`The two momenta are at right angles, so they add like the sides of a right triangle.`,
        work: [r`p = \sqrt{40{,}000^2 + 24{,}000^2} = 46{,}648\text{ kg·m/s}`, r`v' = \frac{46{,}648}{5200} = 8.97\text{ m/s}`],
        answer: r`$46{,}648 \text{ kg·m/s}$; about $9 \text{ m/s}$, heading north-east`,
      },
    ],
    checks: [
      {
        q: r`A 7 kg bowling ball rolls at 2 m/s. A 0.07 kg tennis ball flies at 200 m/s. Which has more momentum?`,
        a: r`Neither. Both have $14 \text{ kg·m/s}$.`,
      },
      {
        q: r`Why do you bend your knees when you land from a jump?`,
        a: r`It stretches the stopping time. The same change in momentum over a longer time means a smaller force on your legs.`,
      },
      {
        q: r`A ball hits a wall. When is the impulse bigger: when it stops dead, or when it bounces back?`,
        a: r`When it bounces. Its velocity reverses, so its change in momentum (and the impulse) is larger.`,
      },
      {
        q: r`A rifle fires a bullet. Why does the bullet fly fast while the rifle only kicks back slowly?`,
        a: r`They get equal and opposite momentum. The rifle is far heavier, so the same momentum means a much lower speed.`,
      },
      {
        q: r`Two clay balls collide and stick. What kind of collision is it?`,
        a: r`Perfectly inelastic. Momentum is conserved, kinetic energy is not.`,
      },
    ],
    traps: [
      r`Forgetting the minus sign for something moving the other way.`,
      r`Assuming kinetic energy is conserved in every collision. Only momentum is guaranteed.`,
      r`Leaving grams as grams. A 6 g bullet is $0.006 \text{ kg}$.`,
      r`Dividing by only one mass after a sticking collision. Use the combined mass.`,
    ],
    practice: [
      {
        q: r`A 1.2 kg rifle fires a 6 g bullet at 600 m/s. What is the rifle's recoil speed?`,
        work: [r`p_{\text{bullet}} = (0.006)(600) = 3.6\text{ kg·m/s}`, r`v_{\text{rifle}} = \frac{3.6}{1.2}`],
        answer: r`$3 \text{ m/s}$ backward`,
      },
      {
        q: r`A 0.15 kg ball moving at 40 m/s is caught and stopped in 0.02 s. What average force does the glove feel?`,
        work: [r`F = \frac{m\Delta v}{\Delta t} = \frac{(0.15)(40)}{0.02}`],
        answer: r`$300 \text{ N}$`,
      },
      {
        q: r`A 1000 kg car at 20 m/s rear-ends a parked 1500 kg car, and they lock together. How fast do they move?`,
        work: [r`(1000)(20) = (2500)\,v'`, r`v' = \frac{20{,}000}{2500}`],
        answer: r`$8 \text{ m/s}$`,
      },
      {
        q: r`A 0.5 kg ball hits a wall at 6 m/s and bounces straight back at 6 m/s. What impulse does the wall give it?`,
        work: [r`\Delta p = m(v_f - v_i) = 0.5(-6 - 6) = -6\text{ kg·m/s}`],
        answer: r`$6 \text{ N·s}$, directed away from the wall ($2mv$)`,
      },
      {
        q: r`A 0.02 kg ball at 0.25 m/s meets a 0.04 kg ball moving at 0.15 m/s the other way. Afterward the small ball moves at 0.16 m/s backward. Find the large ball's velocity.`,
        work: [r`p_{\text{before}} = (0.02)(0.25) + (0.04)(-0.15) = 0.005 - 0.006 = -0.001`, r`-0.001 = (0.02)(-0.16) + (0.04)\,v \;\Rightarrow\; 0.04\,v = 0.0022`],
        answer: r`$0.055 \text{ m/s}$, in the small ball's original direction`,
      },
      {
        q: r`An 80 kg astronaut floating at rest throws a 2 kg wrench at 10 m/s. What happens to the astronaut?`,
        work: [r`0 = (2)(10) + (80)\,v`, r`v = -\frac{20}{80}`],
        answer: r`She drifts the opposite way at $0.25 \text{ m/s}$`,
      },
    ],
  },
];

export function getUnit(slug: string) {
  return units.find((u) => u.slug === slug);
}

export function unitNeighbors(slug: string) {
  const i = units.findIndex((u) => u.slug === slug);
  return { prev: i > 0 ? units[i - 1] : undefined, next: i < units.length - 1 ? units[i + 1] : undefined };
}

export const totals = {
  units: units.length,
  examples: units.reduce((n, u) => n + u.examples.length, 0),
  practice: units.reduce((n, u) => n + u.practice.length, 0),
  checks: units.reduce((n, u) => n + u.checks.length, 0),
};
