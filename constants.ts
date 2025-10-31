import { Preset, RigData, AspectRatio } from './types';

export const ART_STYLE_PRESETS: Preset[] = [
  { name: "PC-98 Dither 16c" }, { name: "1990s VN Clean" }, { name: "Flat Vector" },
  { name: "Soft Anime Shader" }, { name: "Ink & Wash" }, { name: "Cel-2Tone" },
  { name: "Cel-3Tone" }, { name: "Pastel Soft" }, { name: "Noir High Contrast" },
  { name: "CRT Scanline" }, { name: "Watercolour Paper" }, { name: "Pixel Hi-Res Indexed" },
  { name: "Retro RPG 32c" }, { name: "Sepia Vintage" }, { name: "Neon Cyberpunk" },
  { name: "Dystopian Industrial" }, { name: "Cozy Cottagecore" }, { name: "Tech Minimal" },
  { name: "Filmic Photobash" }, { name: "Low-poly Posterised" },
  { name: "360p Pixel Art" }, { name: "180p Pixel Art" }
];

export const LINE_TREATMENT_PRESETS: Preset[] = [
  { name: "Hairline AA" }, { name: "1px Hard" }, { name: "2px Hard" }, { name: "2px + AA" },
  { name: "Thick Contour / Thin Inner" }, { name: "Coloured Inks" }, { name: "No Outline" },
  { name: "Halftone Edge" }, { name: "Variable Width (simulated)" }, { name: "Pencil Grain" },
  { name: "Marker Felt" }, { name: "Brush Calligraphy" }, { name: "Glow Outline" },
  { name: "Rim-Only" }, { name: "Inner Line Shading" }, { name: "Crosshatch" },
  { name: "Dotted" }, { name: "Vector Scalable" }, { name: "Soft Darken" }, { name: "Multiply Ink" }
];

export const SHADING_PRESETS: Preset[] = [
  { name: "Flat" }, { name: "2-Tone Hard" }, { name: "3-Tone" }, { name: "2-Tone + Rim" },
  { name: "AO Pass" }, { name: "Soft Gradient" }, { name: "Halftone Dots" },
  { name: "Crosshatch" }, { name: "Toon + Bounce" }, { name: "Rim-Light Only" },
  { name: "Specular Pop" }, { name: "Warm/Cool Split" }, { name: "Overcast Soft" },
  { name: "Night Moon Key" }, { name: "Neon Underlight" }, { name: "SSS Warm Skin" },
  { name: "Metallic Hard" }, { name: "Fabric Matte" }, { name: "Emissive Bloom" }, { name: "Filmic LUT" }
];

export const OUTFIT_SETS: Preset[] = [
  { name: "Casual A" }, { name: "Casual B" }, { name: "School Uniform A" }, { name: "School Uniform B" },
  { name: "Office Formal" }, { name: "Lab Coat" }, { name: "Streetwear Neon" }, { name: "Cyberpunk Gear" },
  { name: "Fantasy Adventurer" }, { name: "Light Armour" }, { name: "Kimono/Yukata" }, { name: "Winter Coat" },
  { name: "Summer Dress" }, { name: "Hoodie + Jeans" }, { name: "Sports Tracksuit" }, { name: "Café Uniform" },
  { name: "Detective Trench" }, { name: "Punk Leather" }, { name: "Raincoat + Umbrella" }, { name: "Maid-style" }
];

export const POSE_LIBRARY: Preset[] = [
  { name: "Idle Neutral" }, { name: "Talk A (one hand)" }, { name: "Talk B (both)" }, { name: "Point Left" },
  { name: "Point Right" }, { name: "Arms Crossed" }, { name: "Hands on Hips" }, { name: "Facepalm" },
  { name: "Shrug" }, { name: "Wave" }, { name: "Hold Item Left" }, { name: "Hold Item Right" },
  { name: "Lean Forward" }, { name: "Lean Back" }, { name: "Sit Straight" }, { name: "Sit Relaxed" },
  { name: "Walk Base (contact)" }, { name: "Run Base (contact)" }, { name: "Kneel" }, { name: "Bow" }
];

export const CAMERA_ANGLE_PRESETS: Preset[] = [
    { name: "Eye-level View" },
    { name: "Wide Shot" },
    { name: "First-person POV" },
    { name: "Low Angle" },
    { name: "High Angle" },
    { name: "Dutch Angle (canted)" },
    { name: "Isometric" },
    { name: "Top-down" },
    { name: "Fish-eye Lens" },
];

export const SHOT_TYPE_PRESETS: Preset[] = [
    { name: "Establishing Shot" },
    { name: "Medium Shot" },
    { name: "Close-up" },
    { name: "Over-the-shoulder" },
    { name: "Point of View" },
];

export const RESOLUTION_PRESETS: Preset[] = [
  { name: "1280x720 (16:9)" }, { name: "1920x1080 (16:9)" }, { name: "1024x768 (4:3)" },
  { name: "640x360 (16:9 Retro)" }, { name: "320x180 (16:9 Retro)" }
];

export const LIGHTING_PRESETS: Preset[] = [
  { name: "Day Neutral" }, { name: "Morning Warm" }, { name: "Golden Hour" }, { name: "Sunset Orange" },
  { name: "Blue Hour" }, { name: "Night Moonlight" },
];

export const PALETTE_PRESETS: Preset[] = [
    { name: 'Vaporwave' }, { name: 'Autumn' }, { name: 'Ocean' }, { name: 'Forest' },
    { name: 'Sunset' }, { name: 'Retro Gaming' }, { name: 'Noir' }, { name: 'Pastel Dream' },
    { name: 'Cyberpunk Neon' }, { name: 'Muted Earth' }, { name: 'Royal Gold' }, { name: 'Industrial' },
    { name: 'Candy' }, { name: 'Arctic' }, { name: 'Desert' }, { name: 'Jungle' },
    { name: 'Sakura' }, { name: 'Vintage' }, { name: 'Monochrome' }, { name: 'Coral Reef' },
    { name: 'Fire' }, { name: 'Lavender' }, { name: 'Coffee Shop' }, { name: 'Starlight' },
    { name: 'Toxic' }
];

export const DITHERING_PRESETS: Preset[] = [
    { name: 'None' }, { name: 'Floyd-Steinberg' }, { name: 'Bayer 2x2' }, { name: 'Bayer 4x4' },
    { name: 'Bayer 8x8' }, { name: 'Halftone' }
];

export const UI_THEME_PRESETS: Preset[] = [
  { name: "VN Neutral" }, { name: "Dark Minimal" }, { name: "Pastel Cream" }, { name: "Cyber Neon" },
  { name: "Retro PC-98" }, { name: "Paper Notebook" }
];

export const INITIAL_RIG_DATA: RigData = {
  joints: {
    root: { x: 256, y: 430 }, spine: { x: 256, y: 360 }, neck: { x: 256, y: 320 }, head: { x: 256, y: 280 },
    clav_l: { x: 228, y: 330 }, shoulder_l: { x: 216, y: 336 }, elbow_l: { x: 196, y: 360 }, wrist_l: { x: 186, y: 392 },
    clav_r: { x: 284, y: 330 }, shoulder_r: { x: 296, y: 336 }, elbow_r: { x: 316, y: 360 }, wrist_r: { x: 326, y: 392 },
    hip_l: { x: 236, y: 440 }, knee_l: { x: 236, y: 492 }, ankle_l: { x: 236, y: 542 },
    hip_r: { x: 276, y: 440 }, knee_r: { x: 276, y: 492 }, ankle_r: { x: 276, y: 542 }
  },
  bones: [
    ['root', 'spine'], ['spine', 'neck'], ['neck', 'head'],
    ['spine', 'clav_l'], ['clav_l', 'shoulder_l'], ['shoulder_l', 'elbow_l'], ['elbow_l', 'wrist_l'],
    ['spine', 'clav_r'], ['clav_r', 'shoulder_r'], ['shoulder_r', 'elbow_r'], ['elbow_r', 'wrist_r'],
    ['root', 'hip_l'], ['hip_l', 'knee_l'], ['knee_l', 'ankle_l'],
    ['root', 'hip_r'], ['hip_r', 'knee_r'], ['knee_r', 'ankle_r']
  ],
};

export const ASPECT_RATIOS: AspectRatio[] = [
    { label: "Square", value: "1:1" },
    { label: "Portrait (3:4)", value: "3:4" },
    { label: "Landscape (4:3)", value: "4:3" },
    { label: "Portrait (9:16)", value: "9:16" },
    { label: "Landscape (16:9)", value: "16:9" },
];

export const FILE_FORMATS: Preset[] = [
    { name: "PNG" },
    { name: "JPEG" },
];