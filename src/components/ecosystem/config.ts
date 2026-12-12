/**
 * Every tunable value of the 3D ecosystem, in one place.
 *
 * These are the default slider values of the prototype generator
 * (reference/organic-sphere/index.html). Change a number here to change the
 * look; the names match the prototype's panel labels in the comments.
 */

export type EcosystemView = 'sphere' | 'terrain';

/** Plant colours: each plant takes one at random, weighted by `weight`. */
export const PLANT_COLORS = [
  { hex: 0x4bd600, weight: 1 },
  { hex: 0x99d100, weight: 1 },
  { hex: 0x407d5d, weight: 1 },
  { hex: 0x14a800, weight: 1 },
  { hex: 0x1a9900, weight: 1 },
  { hex: 0xf6d0a9, weight: 1 },
];

export const ECOSYSTEM_CONFIG = {
  /** Seed: same seed + settings = same garden. 1337 matches the Figma render. */
  seed: 1337,

  // Data points. In the real platform these become the number of entries.
  nLogs: 55, // Logs (branching plants)
  nMems: 45, // Memories (lichen)
  nRefs: 40, // Reflections (mushrooms)
  sizeVar: 65, // Plant size variety, %
  heightEven: 70, // Evens out stem heights so no plant towers over the rest, %
  radius: 100, // Sphere radius

  // Terrain
  tSize: 2.4, // Terrain size
  tClump: 65, // Clumping, %
  tGrid: 30, // Ground grid, %

  // Logs
  logSize: 1.3,
  // Plant shape, after Sophie's umbellifer / sea-holly references: a tall
  // arcing stem topped by an umbel (rays fanning into a flat-topped dome),
  // with side stems that leave at leafy nodes and curve back up.
  logHeight: 0.085, // Main stem height (share of the sphere radius)
  logLean: 18, // Most the stem leans off upright, degrees
  logBend: 22, // How much the stem arcs over its height, degrees
  logWobble: 10, // Small random kinks along stems, degrees
  sideStems: 3, // Side stems per plant (average)
  sideAngle: 62, // Angle side stems leave at, degrees (they curve back up)
  sideLength: 1.1, // Side stem length, relative to the main stem
  sideRise: 45, // How strongly side stems curve back upward, %
  nodeLeaves: 75, // Chance of a small leaf where a side stem leaves, %
  umbelSize: 0.052, // Umbel ray length (share of the sphere radius)
  rays: 9, // Rays per umbel
  umbelOpen: 76, // How wide the rays fan out, degrees from upright
  compound: 60, // Chance an umbel's rays end in little umbels of their own, %
  umbellet: 0.28, // Little umbel ray length, relative to the umbel rays
  // The prototype's branching settings below no longer change the look; they
  // stay so the random sequence (and so every other plant) is unchanged.
  flat: 80, // Canopy flatness, %
  length: 0.1, // Canopy width
  stem: 0.06, // Stem height
  depth: 3, // Branch depth
  branchiness: 3.6,
  spread: 45, // Branch spread, degrees
  curve: 10, // Curviness, degrees
  // Branch tips: thistle-like heads (a knobbly bud in a collar of spiky bracts),
  // after Sophie's sea-holly reference. They replaced the prototype's flat disks.
  tip: 0.75, // Tip size (overall scale of each head)
  tipHead: 1, // Bud size, relative to the tip
  tipBract: 1.3, // Spiky collar length, relative to the tip
  tipVar: 35, // Size variety between tips, %
  tipLean: 22, // Most a head leans off upright, degrees
  lift: 2.5, // Prototype tip lift (only keeps the random sequence; see above)
  mix: 12, // Tip colour mixing, %

  // Memories
  memSize: 1,
  lobes: 11,
  ruffle: 55, // %
  rise: 28, // degrees
  cups: 16,
  cupSize: 1,

  // Reflections
  refSize: 1,
  stalkH: 0.22,
  stalkScale: 0.6, // Mushroom stalk height, relative to the prototype's (caps keep their size)
  caps: 9,
  capSize: 1,
  capWave: 45, // %
  gills: 55, // %
  capRim: 80, // %

  // Twigs & webbing
  thick: 0.3, // Twig thickness
  twigTint: 45, // Twig fade, %
  web: 60, // Webbing amount, %
  webOp: 60, // Webbing opacity, %
  webCurve: 35, // Webbing scallop, %

  // Surface web
  sCov: 55, // Coverage, %
  sHole: 50, // Hole size, %
  sScale: 3.4, // Pattern scale
  sOp: 60, // Opacity, %
  sLines: 40, // Mesh lines, %
  sCol: 0x689284, // Web colour (R104 G146 B132)

  // Particles
  pCount: 1400,
  pSize: 2.2,
  pOp: 90, // %
  pDrift: 0.6,
  pSpread: 1.9,
  pPush: 60, // Cursor push, %
  pCol: 0xb9b2aa,

  // Motion
  speed: 0.55, // Rotation speed

  // Hover + click on a plant
  hoverHitScale: 0.5, // How much of a plant's outer bounds counts as "on" it (0–1)
  zoomFraming: 4.2, // Camera distance on click, in plant radii (smaller = closer)
  zoomDuration: 900, // Zoom in/out time, ms

  // Focus on the selected plant
  glowColor: 0xffe27a, // Soft yellow glow around the selected plant
  glowStrength: 0.55, // How strong the glow is (0–1)
  glowSize: 14, // How far the glow spreads, in screen pixels
  dimOthers: 0.9, // Opacity of all other plants while one is selected (1 = no fade)
  focusFade: 500, // Time for the glow and fade to come in/out, ms

  // Render resolution. The canvas is drawn at the real on-screen pixel size
  // (so it stays crisp when the stage is scaled up on a big screen), capped at
  // this many pixels in total to keep the frame rate smooth (16M ≈ a 5K screen).
  maxRenderPixels: 16_000_000,

  /**
   * The prototype paints a light background and terrain fog. On the home page
   * the Figma gradient sits behind the scene instead, so the canvas is clear
   * (like the prototype's "Save transparent PNG"). Set to true to bring back
   * the prototype's own background and fog.
   */
  ownBackground: false,
  bg: 96, // Background lightness, % (only used when ownBackground is true)
};

export type EcosystemConfig = typeof ECOSYSTEM_CONFIG;
