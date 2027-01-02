// The living grid behind the home page: an invented transmission network drawn with Three.js. Substations
// with their busbars and transformers stand on the ground, overhead lines in three voltage levels hang from
// pylons between them, and wind turbines turn at the edges. Energy runs along the conductors, a lens wanders
// over the network and names what it finds, and the camera flies over the network as the page scrolls. The other
// pages carry the same network as a band behind their title. Nothing here is a real grid: the layout comes
// from a seeded random generator.
//
// The scene is drawn at no more than about two million pixels and sixty frames a second, and it stops
// while nobody can see it. Its glow is the scene once more at a quarter of the size, blurred in a few
// small steps and laid over the picture: a blur at the display's full resolution kept fans running.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  LinearFilter,
  LineSegments,
  Mesh,
  OrthographicCamera,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  WebGLRenderer,
} from "three";

interface Node {
  position: Vector3;
  level: number;
  label: [string, string];
  /** A lower voltage level starts here, so the station has a transformer. */
  transforms: boolean;
  turn: number;
}

interface Edge {
  a: Node;
  b: Node;
  level: number;
  colour: Color;
  seed: number;
  speed: number;
  active: boolean;
}

/** A pylon: its height, the distance to the next one, half the width of its foot (none: a single pole),
 *  its cross-arms as [half width, height as a share of the pylon's] and where the conductors hang. */
interface Tower {
  height: number;
  span: number;
  foot: number;
  arms: number[][];
  wires: number[][];
}

const levels: { name: string; count: number; radius: number; size: number; station: number; colour: Color; kinds: string[]; tower: Tower }[] = [
  {
    name: "380 kV",
    count: 22,
    radius: 56,
    size: 24,
    station: 2.6,
    colour: new Color("#ffb347"),
    kinds: ["cim:Substation", "cim:SynchronousMachine", "cim:PowerTransformer"],
    tower: { height: 3.6, span: 5.5, foot: 0.55, arms: [[1.05, 0.6], [0.75, 0.8]], wires: [[-1.05, 0.6], [1.05, 0.6], [-0.75, 0.8], [0.75, 0.8]] },
  },
  {
    name: "220 kV",
    count: 42,
    radius: 62,
    size: 16,
    station: 1.8,
    colour: new Color("#a9f3e3"),
    kinds: ["cim:Substation", "cim:BusbarSection", "cim:PowerTransformer", "cim:Breaker"],
    tower: { height: 2.6, span: 4.4, foot: 0.38, arms: [[0.8, 0.72]], wires: [[-0.8, 0.72], [0.8, 0.72], [0, 1]] },
  },
  {
    name: "110 kV",
    count: 78,
    radius: 68,
    size: 10,
    station: 1.15,
    colour: new Color("#3fbfa8"),
    kinds: ["cim:EnergyConsumer", "cim:ConnectivityNode", "cim:Disconnector", "cim:ACLineSegment"],
    tower: { height: 1.7, span: 3.4, foot: 0, arms: [[0.5, 0.86]], wires: [[-0.5, 0.86], [0.5, 0.86]] },
  },
];
const pale = new Color("#cfe9e4");
const coral = new Color("#ff6f6a");

/** A random generator that gives the same network on every visit. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function network(scale: number) {
  const random = seeded(61970);
  const nodes: Node[] = [];
  const byLevel: Node[][] = [];
  levels.forEach((level, index) => {
    const own: Node[] = [];
    const count = Math.round(level.count * scale);
    const apart = (level.radius * 1.45) / Math.sqrt(count);
    for (let tries = 0; own.length < count && tries < count * 60; tries++) {
      const angle = random() * Math.PI * 2;
      const distance = Math.sqrt(random()) * level.radius;
      const position = new Vector3(Math.cos(angle) * distance, 0, Math.sin(angle) * distance);
      if (own.some((other) => other.position.distanceTo(position) < apart)) continue;
      if (nodes.some((other) => other.position.distanceTo(position) < 6)) continue;
      const id = Math.floor(random() * 0xffffff).toString(16).padStart(6, "0");
      own.push({
        position,
        level: index,
        label: [level.kinds[Math.floor(random() * level.kinds.length)], `${level.name} · _${id}`],
        transforms: false,
        turn: random() * Math.PI,
      });
    }
    byLevel.push(own);
    nodes.push(...own);
  });

  const edges: Edge[] = [];
  const seen = new Set<string>();
  const connect = (from: Node, to: Node, level: number, colour: Color) => {
    const a = nodes.indexOf(from);
    const b = nodes.indexOf(to);
    const key = a < b ? `${a}-${b}` : `${b}-${a}`;
    if (a === b || seen.has(key)) return;
    seen.add(key);
    const flip = random() < 0.5;
    edges.push({ a: flip ? to : from, b: flip ? from : to, level, colour, seed: random(), speed: 0.1 + random() * 0.22, active: random() < 0.62 });
  };
  const nearest = (from: Node, among: Node[], count: number) =>
    among
      .filter((other) => other !== from)
      .sort((x, y) => x.position.distanceToSquared(from.position) - y.position.distanceToSquared(from.position))
      .slice(0, count);

  byLevel.forEach((own, index) => {
    const colour = index === 0 ? levels[0].colour.clone().lerp(coral, 0.25) : levels[index].colour;
    // A voltage level starts at some stations of the level above it: those have the transformers.
    const feeding = (byLevel[index - 1] ?? []).filter(() => random() < 0.6);
    for (const node of feeding) node.transforms = true;
    const ends = [...own, ...feeding];
    for (const node of ends) for (const other of nearest(node, ends, random() < 0.35 ? 3 : 2)) connect(node, other, index, colour);
  });

  // Wind farms stand beside some of the stations of the lowest level.
  const turbines: Vector3[] = [];
  for (const node of byLevel[2]) {
    if (random() > 0.16) continue;
    const around = random() * Math.PI * 2;
    for (let i = 0, many = 3 + Math.floor(random() * 3); i < many; i++) {
      const far = 2.6 + i * 1.5;
      turbines.push(new Vector3(node.position.x + Math.cos(around + i * 0.5) * far, 0, node.position.z + Math.sin(around + i * 0.5) * far));
    }
  }
  return { nodes, edges, turbines };
}

const lensed = /* glsl */ `
  uniform vec2 uLens;
  uniform float uLensR;
  uniform float uAspect;
  float lens(vec4 clip) {
    vec2 d = clip.xy / clip.w - uLens;
    d.x *= uAspect;
    return 1.0 - smoothstep(uLensR * 0.5, uLensR, length(d));
  }
  float depth(vec4 mv) {
    return 1.0 - smoothstep(60.0, 175.0, -mv.z);
  }
`;

/** Starts the scene on a canvas: as the world behind the home page, or as the band behind a page's title. */
export function start(canvas: HTMLCanvasElement, banner = false) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = matchMedia("(max-width: 48rem)").matches;
  const root = document.documentElement;
  const holder = canvas.parentElement!;
  const ring = holder.querySelector<HTMLElement>(".lens");
  const labels = [...holder.querySelectorAll<HTMLElement>(".lens-label")];

  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "low-power" });
    let ratio = 1;

  const scene = new Scene();
  const camera = new PerspectiveCamera(42, 1, 1, 400);
  const { nodes, edges, turbines } = network(small || banner ? 0.6 : 1);
  const shared = {
    uTime: { value: 0 },
    uFlow: { value: 0 },
    uLens: { value: new Vector2(0, 0) },
    uLensR: { value: 0.3 },
    uAspect: { value: 1 },
    uScale: { value: 1 },
  };

  // Everything made of lines goes into one set: the conductors in short pieces, so that they sag between
  // their pylons and carry a streak of light, and the pylons, stations and turbine towers, which stand still.
  const pieces = 5;
  const portal = 0.7;
  const linePositions: number[] = [];
  const lineAlong: number[] = [];
  const lineEdge: number[] = [];
  const lineColour: number[] = [];
  const segment = (p: Vector3, q: Vector3, colour: Color, light: number, from = 0, to = 0, edge?: Edge) => {
    linePositions.push(p.x, p.y, p.z, q.x, q.y, q.z);
    lineAlong.push(from, to);
    for (let i = 0; i < 2; i++) {
      lineEdge.push(edge?.seed ?? 0, edge?.speed ?? 0, edge?.active ? 1 : 0);
      lineColour.push(colour.r * light, colour.g * light, colour.b * light);
    }
  };
  const at = (base: Vector3, side: Vector3, across: number, high: number) => base.clone().addScaledVector(side, across).setY(base.y + high);
  const pylon = (base: Vector3, side: Vector3, tower: Tower, colour: Color) => {
    const h = tower.height;
    const f = tower.foot;
    const P = (across: number, high: number) => at(base, side, across, high);
    if (f) {
      // A lattice mast: two legs that meet at the top, with crossed braces between them.
      const leg = (high: number) => f + (0.08 - f) * Math.min(high / (0.55 * h), 1);
      for (const s of [-1, 1]) {
        segment(P(s * f, 0), P(s * 0.08, 0.55 * h), colour, 1.2);
        segment(P(s * 0.08, 0.55 * h), P(0, h), colour, 1.2);
        segment(P(s * leg(0), 0), P(-s * leg(0.28 * h), 0.28 * h), colour, 0.7);
        segment(P(s * leg(0.28 * h), 0.28 * h), P(-s * leg(0.55 * h), 0.55 * h), colour, 0.7);
      }
    } else segment(P(0, 0), P(0, h), colour, 1.2);
    for (const [wide, high] of tower.arms) {
      segment(P(-wide, high * h), P(wide, high * h), colour, 1.2);
      if (f) for (const s of [-1, 1]) segment(P(s * wide, high * h), P(0, (high + 0.09) * h), colour, 0.7);
    }
  };
  const hung: { edge: Edge; from: Vector3; to: Vector3; side: Vector3; spans: number; high: number; sag: number }[] = [];
  for (const edge of edges) {
    const tower = levels[edge.level].tower;
    const along = edge.b.position.clone().sub(edge.a.position);
    const length = along.length();
    along.normalize();
    const side = new Vector3(-along.z, 0, along.x);
    // The line starts and ends at the stations' gantries, a little inside their fences.
    const from = edge.a.position.clone().addScaledVector(along, Math.min(levels[edge.a.level].station * 0.8, length * 0.2));
    const to = edge.b.position.clone().addScaledVector(along, -Math.min(levels[edge.b.level].station * 0.8, length * 0.2));
    const spans = Math.max(2, Math.round(from.distanceTo(to) / tower.span));
    const sag = (from.distanceTo(to) / spans) * 0.055;
    const foot = (i: number) => from.clone().lerp(to, i / spans);
    for (let i = 1; i < spans; i++) pylon(foot(i), side, tower, edge.colour);
    for (const [across, high] of tower.wires) {
      for (let i = 0; i < spans; i++) {
        const first = i === 0;
        const last = i === spans - 1;
        const p = at(foot(i), side, across * (first ? 0.5 : 1), first ? portal : high * tower.height);
        const q = at(foot(i + 1), side, across * (last ? 0.5 : 1), last ? portal : high * tower.height);
        const droop = sag * (first || last ? 0.4 : 1);
        let before = p;
        for (let j = 1; j <= pieces; j++) {
          const u = j / pieces;
          const next = p.clone().lerp(q, u);
          next.y -= droop * 4 * u * (1 - u);
          segment(before, next, edge.colour, 1, (i + (j - 1) / pieces) / spans, (i + u) / spans, edge);
          before = next;
        }
      }
    }
    if (edge.active) hung.push({ edge, from, to, side: side.clone().multiplyScalar(tower.wires[0][0]), spans, high: tower.wires[0][1] * tower.height, sag });
  }

  // Stations, as a single-line diagram would lay them out: a fence, two busbars on posts, the bays
  // across them, and the two rings of a transformer where a lower voltage level starts.
  for (const node of nodes) {
    const level = levels[node.level];
    const s = level.station;
    const x = new Vector3(Math.cos(node.turn), 0, Math.sin(node.turn));
    const z = new Vector3(-x.z, 0, x.x);
    const P = (across: number, deep: number, high: number) => node.position.clone().addScaledVector(x, across).addScaledVector(z, deep).setY(high);
    const fence = [P(-s, -0.7 * s, 0.03), P(s, -0.7 * s, 0.03), P(s, 0.7 * s, 0.03), P(-s, 0.7 * s, 0.03)];
    fence.forEach((corner, i) => segment(corner, fence[(i + 1) % 4], level.colour, 0.8));
    for (const deep of [-0.24 * s, 0.24 * s]) {
      segment(P(-0.8 * s, deep, 0.5), P(0.8 * s, deep, 0.5), level.colour, 3);
      for (const across of [-0.8 * s, 0.8 * s]) segment(P(across, deep, 0), P(across, deep, 0.5), level.colour, 1.2);
    }
    for (let bay = -2; bay <= 2; bay++) segment(P(bay * 0.32 * s, -0.55 * s, 0.5), P(bay * 0.32 * s, 0.55 * s, 0.5), level.colour, 1.4);
    if (node.transforms) {
      const below = levels[node.level + 1];
      [level.colour, below.colour].forEach((colour, which) => {
        const r = 0.3 * s;
        const centre = P(1.45 * s + which * r * 1.1, 0, 0.06);
        for (let i = 0; i < 14; i++) {
          const a0 = (i / 14) * Math.PI * 2;
          const a1 = ((i + 1) / 14) * Math.PI * 2;
          segment(
            centre.clone().addScaledVector(x, Math.cos(a0) * r).addScaledVector(z, Math.sin(a0) * r),
            centre.clone().addScaledVector(x, Math.cos(a1) * r).addScaledVector(z, Math.sin(a1) * r),
            colour,
            3,
          );
        }
      });
    }
  }
  const mast = 2.6;
  for (const turbine of turbines) segment(turbine, turbine.clone().setY(mast), pale, 1.6);

  const lineGeometry = new BufferGeometry();
  lineGeometry.setAttribute("position", new BufferAttribute(new Float32Array(linePositions), 3));
  lineGeometry.setAttribute("aT", new BufferAttribute(new Float32Array(lineAlong), 1));
  lineGeometry.setAttribute("aEdge", new BufferAttribute(new Float32Array(lineEdge), 3));
  lineGeometry.setAttribute("aColour", new BufferAttribute(new Float32Array(lineColour), 3));
  const lines = new LineSegments(
    lineGeometry,
    new ShaderMaterial({
      uniforms: shared,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: /* glsl */ `
        attribute float aT;
        attribute vec3 aEdge;
        attribute vec3 aColour;
        uniform float uFlow;
        varying float vT;
        varying vec3 vEdge;
        varying vec3 vColour;
        varying float vLens;
        varying float vDepth;
        ${lensed}
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          vT = aT;
          vEdge = aEdge;
          vColour = aColour;
          vLens = lens(gl_Position);
          vDepth = depth(mv);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uFlow;
        varying float vT;
        varying vec3 vEdge;
        varying vec3 vColour;
        varying float vLens;
        varying float vDepth;
        void main() {
          float head = fract(uFlow * vEdge.y + vEdge.x);
          float behind = fract(head - vT);
          float streak = exp(-behind * 11.0) * vEdge.z;
          float light = 0.065 + streak * 1.1 + vLens * 0.4;
          gl_FragColor = vec4(min(mix(vColour, vec3(1.0), streak * 0.45) * light * vDepth, vec3(1.0)), 1.0);
          #include <colorspace_fragment>
        }
      `,
    }),
  );
  scene.add(lines);

  // Sparks: the bright head of each streak, on the first conductor of its line.
  const sparkGeometry = new BufferGeometry();
  sparkGeometry.setAttribute("position", new BufferAttribute(new Float32Array(hung.flatMap((h) => h.from.toArray())), 3));
  sparkGeometry.setAttribute("aEnd", new BufferAttribute(new Float32Array(hung.flatMap((h) => h.to.toArray())), 3));
  sparkGeometry.setAttribute("aEdge", new BufferAttribute(new Float32Array(hung.flatMap((h) => [h.edge.seed, h.edge.speed, h.sag])), 3));
  sparkGeometry.setAttribute("aHang", new BufferAttribute(new Float32Array(hung.flatMap((h) => [h.spans, h.high, portal])), 3));
  sparkGeometry.setAttribute("aSide", new BufferAttribute(new Float32Array(hung.flatMap((h) => h.side.toArray())), 3));
  sparkGeometry.setAttribute("aColour", new BufferAttribute(new Float32Array(hung.flatMap((h) => h.edge.colour.toArray())), 3));
  const dot = /* glsl */ `
    varying vec3 vColour;
    varying float vLight;
    void main() {
      float d = length(gl_PointCoord - 0.5) * 2.0;
      float core = smoothstep(0.42, 0.0, d);
      float halo = pow(max(1.0 - d, 0.0), 2.4) * 0.5;
      gl_FragColor = vec4(min(mix(vColour, vec3(1.0), core * 0.7) * (core + halo) * vLight, vec3(1.0)), 1.0);
      #include <colorspace_fragment>
    }
  `;
  const sparks = new Points(
    sparkGeometry,
    new ShaderMaterial({
      uniforms: shared,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: /* glsl */ `
        attribute vec3 aEnd;
        attribute vec3 aEdge;
        attribute vec3 aHang;
        attribute vec3 aSide;
        attribute vec3 aColour;
        uniform float uFlow;
        uniform float uScale;
        varying vec3 vColour;
        varying float vLight;
        ${lensed}
        void main() {
          float t = fract(uFlow * aEdge.y + aEdge.x);
          // Which span the spark is in, and how far along it: the first and last lead down to a station.
          float span = min(floor(t * aHang.x), aHang.x - 1.0);
          float u = t * aHang.x - span;
          float first = step(span, 0.5);
          float last = step(aHang.x - 1.5, span);
          vec3 p = mix(position, aEnd, t) + aSide * mix(1.0 - 0.5 * first, 1.0 - 0.5 * last, u);
          p.y += mix(mix(aHang.y, aHang.z, first), mix(aHang.y, aHang.z, last), u);
          p.y -= aEdge.z * (1.0 - 0.6 * max(first, last)) * 4.0 * u * (1.0 - u);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          float inLens = lens(gl_Position);
          gl_PointSize = uScale * 13.0 * (1.0 + inLens) / -mv.z;
          vColour = aColour;
          vLight = depth(mv) * (0.9 + inLens) * smoothstep(0.0, 0.06, t) * smoothstep(1.0, 0.94, t);
        }
      `,
      fragmentShader: dot,
    }),
  );
  scene.add(sparks);

  // Stations.
  const stationGeometry = new BufferGeometry();
  stationGeometry.setAttribute("position", new BufferAttribute(new Float32Array(nodes.flatMap((n) => [n.position.x, 0.5, n.position.z])), 3));
  stationGeometry.setAttribute("aSize", new BufferAttribute(new Float32Array(nodes.map((n) => levels[n.level].size)), 1));
  stationGeometry.setAttribute("aSeed", new BufferAttribute(new Float32Array(nodes.map((_, i) => (i * 0.618) % 1)), 1));
  stationGeometry.setAttribute("aColour", new BufferAttribute(new Float32Array(nodes.flatMap((n) => levels[n.level].colour.toArray())), 3));
  const stations = new Points(
    stationGeometry,
    new ShaderMaterial({
      uniforms: shared,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: /* glsl */ `
        attribute float aSize;
        attribute float aSeed;
        attribute vec3 aColour;
        uniform float uTime;
        uniform float uScale;
        varying vec3 vColour;
        varying float vLight;
        varying float vLens;
        ${lensed}
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          vLens = lens(gl_Position);
          gl_PointSize = uScale * aSize * 1.35 * (1.0 + vLens * 1.1) / -mv.z;
          vColour = aColour;
          vLight = depth(mv) * (0.62 + 0.2 * sin(uTime * 1.4 + aSeed * 40.0) + vLens * 0.9);
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vColour;
        varying float vLight;
        varying float vLens;
        void main() {
          float d = length(gl_PointCoord - 0.5) * 2.0;
          float core = smoothstep(0.26, 0.08, d);
          float ring = smoothstep(0.08, 0.0, abs(d - 0.5)) * (0.35 + vLens * 0.65);
          float halo = pow(max(1.0 - d, 0.0), 3.0) * 0.3;
          gl_FragColor = vec4(min(mix(vColour, vec3(1.0), core * 0.55) * (core + ring + halo) * vLight, vec3(1.0)), 1.0);
          #include <colorspace_fragment>
        }
      `,
    }),
  );
  scene.add(stations);

  // The turbines' rotors: three blades each, turned in the vertex shader.
  const hubs: number[] = [];
  const blades: number[] = [];
  turbines.forEach((turbine, index) => {
    for (let blade = 0; blade < 3; blade++) {
      for (const reach of [0, 1.05]) {
        hubs.push(turbine.x, mast, turbine.z);
        blades.push(index * 1.7 + (blade * Math.PI * 2) / 3, reach, 0.9 + ((index * 0.37) % 0.5));
      }
    }
  });
  const rotorGeometry = new BufferGeometry();
  rotorGeometry.setAttribute("position", new BufferAttribute(new Float32Array(hubs), 3));
  rotorGeometry.setAttribute("aBlade", new BufferAttribute(new Float32Array(blades), 3));
  const rotors = new LineSegments(
    rotorGeometry,
    new ShaderMaterial({
      uniforms: shared,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: /* glsl */ `
        attribute vec3 aBlade;
        uniform float uTime;
        varying float vLight;
        ${lensed}
        void main() {
          float turned = aBlade.x + uTime * aBlade.z;
          vec3 p = position + (vec3(0.8, 0.0, 0.6) * cos(turned) + vec3(0.0, 1.0, 0.0) * sin(turned)) * aBlade.y;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          vLight = depth(mv) * (0.2 + lens(gl_Position) * 0.5);
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vLight;
        void main() {
          gl_FragColor = vec4(vec3(0.81, 0.91, 0.89) * vLight, 1.0);
          #include <colorspace_fragment>
        }
      `,
    }),
  );
  rotors.frustumCulled = false;
  scene.add(rotors);

  // The ground: a faint raster that fades towards the horizon.
  const ground: number[] = [];
  for (let line = -120; line <= 120; line += 8) ground.push(line, -0.05, -120, line, -0.05, 120, -120, -0.05, line, 120, -0.05, line);
  const groundGeometry = new BufferGeometry();
  groundGeometry.setAttribute("position", new BufferAttribute(new Float32Array(ground), 3));
  scene.add(
    new LineSegments(
      groundGeometry,
      new ShaderMaterial({
        transparent: true,
        depthTest: false,
        depthWrite: false,
        blending: AdditiveBlending,
        vertexShader: /* glsl */ `
          varying vec3 vWorld;
          void main() {
            vWorld = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          varying vec3 vWorld;
          void main() {
            float fade = 1.0 - smoothstep(25.0, 115.0, length(vWorld.xz));
            gl_FragColor = vec4(vec3(0.25, 0.62, 0.58) * 0.1 * fade, 1.0);
            #include <colorspace_fragment>
          }
        `,
      }),
    ),
  );

  // The glow: the scene at a quarter of the size, blurred down and up again through ever smaller pictures
  // (a dual Kawase blur), which costs a few percent of what drawing the scene itself does.
  const steps = 3;
  const targets = Array.from({ length: steps + 1 }, () => {
    const target = new WebGLRenderTarget(1, 1, { depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter });
    target.texture.colorSpace = SRGBColorSpace;
    return target;
  });
  const triangle = new BufferGeometry();
  triangle.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const pass = (fragment: string, additive = false) =>
    new ShaderMaterial({
      uniforms: { tMap: { value: null }, uHalf: { value: new Vector2() }, uStrength: { value: 1 } },
      depthTest: false,
      depthWrite: false,
      transparent: additive,
      blending: additive ? AdditiveBlending : undefined,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = position.xy * 0.5 + 0.5;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D tMap;
        uniform vec2 uHalf;
        uniform float uStrength;
        varying vec2 vUv;
        void main() {
          ${fragment}
        }
      `,
    });
  const smaller = pass(/* glsl */ `
    vec4 sum = texture2D(tMap, vUv) * 4.0;
    sum += texture2D(tMap, vUv - uHalf) + texture2D(tMap, vUv + uHalf);
    sum += texture2D(tMap, vUv + vec2(uHalf.x, -uHalf.y)) + texture2D(tMap, vUv - vec2(uHalf.x, -uHalf.y));
    gl_FragColor = sum / 8.0;
  `);
  const wider = /* glsl */ `
    vec4 sum = texture2D(tMap, vUv + vec2(-uHalf.x * 2.0, 0.0)) + texture2D(tMap, vUv + vec2(uHalf.x * 2.0, 0.0));
    sum += texture2D(tMap, vUv + vec2(0.0, uHalf.y * 2.0)) + texture2D(tMap, vUv + vec2(0.0, -uHalf.y * 2.0));
    sum += (texture2D(tMap, vUv + uHalf) + texture2D(tMap, vUv - uHalf)) * 2.0;
    sum += (texture2D(tMap, vUv + vec2(uHalf.x, -uHalf.y)) + texture2D(tMap, vUv - vec2(uHalf.x, -uHalf.y))) * 2.0;
    sum /= 12.0;
  `;
  const larger = pass(wider + "gl_FragColor = sum;");
  // Laid over the picture, with a little noise against steps in the dark gradients.
  const glowOver = pass(
    wider +
      /* glsl */ `
      float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
      gl_FragColor = vec4(max(sum.rgb * uStrength + grain * 0.004, 0.0), 1.0);
      #include <colorspace_fragment>
    `,
    true,
  );
  const sheet = new Mesh(triangle, smaller);
  sheet.frustumCulled = false;
  const flat = new Scene();
  flat.add(sheet);
  const straight = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const backdrop = new Color("#0b0d10");
  const black = new Color(0);
  renderer.autoClear = false;
  let scale = 1;
  const blur = (material: ShaderMaterial, from: WebGLRenderTarget, to: WebGLRenderTarget | null) => {
    sheet.material = material;
    material.uniforms.tMap.value = from.texture;
    material.uniforms.uHalf.value.set(0.5 / from.width, 0.5 / from.height);
    renderer.setRenderTarget(to);
    if (to) renderer.clear();
    renderer.render(flat, straight);
  };
  const draw = (heat: number) => {
    shared.uScale.value = scale / 4;
    renderer.setRenderTarget(targets[0]);
    renderer.setClearColor(black, 1);
    renderer.clear();
    renderer.render(scene, camera);
    for (let i = 0; i < steps; i++) blur(smaller, targets[i], targets[i + 1]);
    for (let i = steps; i > 1; i--) blur(larger, targets[i], targets[i - 1]);

    shared.uScale.value = scale;
    renderer.setRenderTarget(null);
    renderer.setClearColor(backdrop, 1);
    renderer.clear();
    renderer.render(scene, camera);
    glowOver.uniforms.uStrength.value = 0.42 + heat * 0.25;
    blur(glowOver, targets[1], null);
  };

  let width = 1;
  let height = 1;
  const resize = () => {
    width = Math.max(holder.clientWidth, 1);
    height = Math.max(holder.clientHeight, 1);
    ratio = Math.max(0.75, Math.min(devicePixelRatio, 1.5, Math.sqrt(2.2e6 / (width * height))));
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // A narrow window sees the network from further away, so that it still reads as a network.
    camera.fov = width < height ? 58 : banner ? 30 : 42;
    camera.updateProjectionMatrix();
    shared.uAspect.value = camera.aspect;
    scale = height * ratio * (banner ? 0.075 : 0.05);
    targets.forEach((target, index) =>
      target.setSize(Math.max(Math.round((width * ratio) / (4 << index)), 2), Math.max(Math.round((height * ratio) / (4 << index)), 2)),
    );
    if (still) frame(performance.now());
  };

  const pointer = { x: 0, y: 0, moved: -1e9, inside: false };
  addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "touch") return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.moved = performance.now();
      pointer.inside = true;
    },
    { passive: true },
  );
  document.addEventListener("pointerleave", () => (pointer.inside = false));

  let moved = 0;
  let scroll = 0;
  let progress = 0;
  let veil = 0;
  const scrolled = () => {
    if (banner) return;
    const most = Math.max(document.documentElement.scrollHeight - innerHeight, 1);
    scroll = scrollY;
    moved = performance.now();
    progress = Math.min(scrollY / most, 1);
    // The page text needs a calm ground: the scene is dimmed behind it, and comes back at the very end.
    const intoPage = Math.min(scrollY / (innerHeight * 0.85), 1);
    const nearEnd = Math.max(0, 1 - (most - scrollY) / (innerHeight * 0.9));
    veil = intoPage * (0.84 - 0.5 * nearEnd * nearEnd);
    root.style.setProperty("--veil", veil.toFixed(3));
    if (still) frame(performance.now());
  };
  addEventListener("scroll", scrolled, { passive: true });

  // Sections can ask the grid to run hot while they are on screen: the speed section does.
  let boost = 0;
  const hot = document.querySelectorAll("[data-grid-boost]");
  if (hot.length) {
    const watching = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) (entry.target as HTMLElement).dataset.gridOn = entry.isIntersecting ? "1" : "";
        boost = [...hot].some((el) => (el as HTMLElement).dataset.gridOn) ? 1 : 0;
      },
      { threshold: 0.35 },
    );
    hot.forEach((el) => watching.observe(el));
  }

  const ease = (t: number) => t * t * (3 - 2 * t);
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  const eye = { progress: 0, x: 0, y: 0, lensX: 0, lensY: 0.1, heat: 0, lensOn: 0 };
  const target = new Vector3();
  const projected = new Vector3();
  const named = nodes.filter((node) => node.level < 2);
  const words = document.querySelectorAll(
    banner
      ? ".page-head h1, .page-head .lead, .crumbs, main .shot, main .cards"
      : ".hero h1, .hero .eyebrow, .hero .lead, .hero .download, .hero .figures, .showcase .shot",
  );
  // Every page looks at the network from its own side.
  const turn = [...location.pathname].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 628, 7) / 100;
  let last = performance.now();
  let count = 0;

  function frame(now: number) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const time = still ? 12 : now / 1000;
    const follow = still ? 1 : 1 - Math.exp(-dt * 3.2);

    eye.progress += (progress - eye.progress) * follow;
    eye.heat += (boost - eye.heat) * (1 - Math.exp(-dt * 2));
    shared.uTime.value = time;
    shared.uFlow.value += dt * (1 + eye.heat * 3.5);

    const box = canvas.getBoundingClientRect();
    const px = pointer.x - box.left;
    const py = pointer.y - box.top;
    const over = px >= 0 && py >= 0 && px <= width && py <= height;

    // The camera circles the network, comes down into it as the page scrolls, and rises above it at the end.
    const p = eye.progress;
    const dive = ease(Math.min(p * 2.6, 1));
    const rise = ease(Math.max((p - 0.78) / 0.22, 0));
    const angle = -0.55 + p * 2.7 + (still ? 0 : time * 0.018);
    const radius = mix(mix(88, 46, dive), 30, rise);
    const above = mix(mix(24, 9, dive), 118, rise);
    const active = !still && pointer.inside && over;
    eye.x += ((active ? px / width - 0.5 : 0) - eye.x) * follow * 0.6;
    eye.y += ((active ? py / height - 0.5 : 0) - eye.y) * follow * 0.6;
    if (banner) {
      const around = turn + (still ? 0 : time * 0.02) + eye.x * 0.2;
      camera.position.set(Math.sin(around) * 74, 13 - eye.y * 4, Math.cos(around) * 74);
      target.set(0, 3, 0);
    } else {
      camera.position.set(Math.sin(angle + eye.x * 0.16) * radius, above - eye.y * 6, Math.cos(angle + eye.x * 0.16) * radius);
      // Looking above the network puts it in the lower part of the window, below the headline.
      target.set(0, mix(mix(19, 2, dive), 0, rise), 0);
    }
    camera.lookAt(target);

    // The lens wanders over the network by itself, slowly. It does not follow the pointer.
    const inHero = banner || scroll < height * 0.55;
    const wantX = (banner ? 0.45 : 0) + Math.sin(time * 0.21) * (banner ? 0.35 : 0.5);
    const wantY = (banner ? 0.05 : -0.42) + Math.sin(time * 0.33 + 1) * 0.22;
    eye.lensX += (wantX - eye.lensX) * (still ? 1 : 1 - Math.exp(-dt * 2));
    eye.lensY += (wantY - eye.lensY) * (still ? 1 : 1 - Math.exp(-dt * 2));
    eye.lensOn += ((inHero && !still ? 1 : 0) - eye.lensOn) * follow;
    const radiusPx = Math.min(width, height) * (banner ? 0.3 : small ? 0.2 : 0.17);
    shared.uLens.value.set(eye.lensX, eye.lensY);
    shared.uLensR.value = (radiusPx / (height / 2)) * eye.lensOn;

    const lensPx = { x: (eye.lensX * 0.5 + 0.5) * width, y: (-eye.lensY * 0.5 + 0.5) * height };
    if (ring) {
      ring.style.opacity = String(eye.lensOn);
      ring.style.transform = `translate3d(${lensPx.x - radiusPx}px, ${lensPx.y - radiusPx}px, 0)`;
      ring.style.width = ring.style.height = `${radiusPx * 2}px`;
    }
    // Every few frames, name the stations the lens is over.
    if (labels.length && count++ % 4 === 0) {
      const found: { node: Node; x: number; y: number; far: number }[] = [];
      if (eye.lensOn > 0.5) {
        // No label goes behind the words of the page.
        const taken = [...words].map((el) => el.getBoundingClientRect());
        const free = (localX: number, localY: number, x = localX + box.left, y = localY + box.top) =>
          taken.every((box) => x + 200 < box.left - 12 || x > box.right + 12 || y + 30 < box.top - 8 || y - 12 > box.bottom + 8);
        for (const node of named) {
          projected.copy(node.position).project(camera);
          if (projected.z > 1) continue;
          const x = (projected.x * 0.5 + 0.5) * width;
          const y = (-projected.y * 0.5 + 0.5) * height;
          const far = Math.hypot(x - lensPx.x, y - lensPx.y);
          if (far < radiusPx * 0.86 && free(x, y)) found.push({ node, x, y, far });
        }
        found.sort((a, b) => a.far - b.far);
        // Labels that would lie on top of each other: the nearer station keeps its label.
        for (let i = 0; i < found.length; i++) {
          const clear = found.slice(0, i).every((kept) => Math.abs(kept.y - found[i].y) > 44 || Math.abs(kept.x - found[i].x) > 190);
          if (!clear) found.splice(i--, 1);
        }
      }
      labels.forEach((label, index) => {
        const hit = found[index];
        label.classList.toggle("on", !!hit);
        if (!hit) return;
        label.style.transform = `translate3d(${hit.x}px, ${hit.y}px, 0)`;
        if (label.dataset.for !== hit.node.label[1]) {
          label.dataset.for = hit.node.label[1];
          label.innerHTML = `<b>${hit.node.label[0]}</b><span>${hit.node.label[1]}</span>`;
        }
      });
    }

    draw(eye.heat);
  }

  // The loop runs only while the scene can be seen: not in a hidden tab, not in a window that is not in
  // front, not when the band has been scrolled away. Behind the text of the page, half the rate is enough.
  let handle = 0;
  let drawn = 0;
  let visible = true;
  const loop = (now: number) => {
    handle = requestAnimationFrame(loop);
    // Sixty frames a second at most, also on displays that offer more, and half of that behind the text of
    // the page and whenever the visitor has neither moved the pointer nor scrolled for a moment.
    const lively = veil < 0.7 && now - Math.max(pointer.moved, moved) < 2500;
    if (now - drawn < (lively ? 15 : 30)) return;
    drawn = now;
    frame(now);
  };
  const run = () => {
    cancelAnimationFrame(handle);
    last = performance.now();
    if (!still && visible && !document.hidden && document.hasFocus()) handle = requestAnimationFrame(loop);
  };
  document.addEventListener("visibilitychange", run);
  addEventListener("focus", run);
  addEventListener("blur", run);
  new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    run();
  }).observe(holder);
  new ResizeObserver(resize).observe(holder);
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    cancelAnimationFrame(handle);
    canvas.classList.remove("ready");
  });

  resize();
  scrolled();
  frame(performance.now());
  canvas.classList.add("ready");
  run();
}
