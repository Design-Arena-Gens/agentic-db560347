export type GeneratorOptions = {
  topic: string;
  mood: string;
  style: string; // cinematic, dramatic, soft, documentary, dreamy, surreal
  sceneCount: number; // 3-8 recommended
  addVoiceover: boolean;
  addDialogue: boolean;
  addThumbnail: boolean;
  addCaptions: boolean;
  musicStyle?: string;
};

export type Scene = {
  number: number;
  setting: string;
  cameraAngle: string;
  cameraMovement: string;
  characterActions: string;
  lighting: string;
  colors: string;
  atmosphere: string;
  importantObjects: string;
};

export type GeneratedOutput = {
  title: string;
  oneLiner: string;
  mood: string;
  style: string;
  scenes: Scene[];
  fullPrompt: string;
  voiceoverScript?: string;
  dialogue?: string;
  thumbnailPrompt?: string;
  captionsAndTags?: string;
};

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
  }
  return h >>> 0;
}

function seededPick<T>(seed: number, list: T[]): T {
  const idx = Math.abs(seed % list.length);
  return list[idx];
}

function paletteForMood(mood: string) {
  const lower = mood.toLowerCase();
  if (lower.includes('warm') || lower.includes('hope') || lower.includes('love')) {
    return 'warm ambers, soft golds, muted terracotta, gentle teal accents';
  }
  if (lower.includes('dark') || lower.includes('grit') || lower.includes('sad') || lower.includes('melancholy')) {
    return 'deep blues, charcoal blacks, cold cyan highlights, desaturated skin tones';
  }
  if (lower.includes('dream') || lower.includes('romance')) {
    return 'pastel lavenders, pale pinks, creamy whites, soft haze overlays';
  }
  if (lower.includes('epic') || lower.includes('hero') || lower.includes('adventure')) {
    return 'rich teal-and-orange, high-contrast gold highlights, cinematic blacks';
  }
  return 'balanced neutral contrast with gentle teal and soft amber highlights';
}

function lensForStyle(style: string) {
  const lower = style.toLowerCase();
  if (lower.includes('cinematic') || lower.includes('dramatic')) return 'anamorphic 35mm lens, shallow depth of field, filmic bokeh';
  if (lower.includes('documentary')) return '35mm handheld lens, naturalistic depth, light rolling shutter';
  if (lower.includes('soft') || lower.includes('dreamy')) return 'vintage 50mm lens with soft diffusion, lifted blacks';
  if (lower.includes('surreal')) return '28mm wide with slight barrel distortion, dreamy DOF, chromatic shift';
  return 'cinema 35mm lens, controlled DOF';
}

function movementsPool(style: string) {
  const lower = style.toLowerCase();
  const base = [
    'slow push-in',
    'gentle dolly left-to-right',
    'steady tracking forward',
    'locked-off with subtle breathing',
    'slow arc around subject',
    'low glide forward at knee height'
  ];
  if (lower.includes('documentary')) return ['handheld following action', 'observational static frame', 'over-shoulder follow', 'medium handheld push'];
  if (lower.includes('surreal')) return ['floating crane drift', 'impossible parallax orbit', 'tilted dreamlike track', 'slow anti-gravity rise'];
  if (lower.includes('dramatic')) return ['measured push-in', 'tight over-shoulder drift', 'deliberate dolly back', 'whip to reveal'];
  return base;
}

function anglesPool() {
  return [
    'eye-level',
    'slight low-angle hero shot',
    'over-shoulder',
    'wide establishing',
    'close-up with shallow DOF',
    'profile medium'
  ];
}

function atmospheresPool(mood: string) {
  const lower = mood.toLowerCase();
  if (lower.includes('rain') || lower.includes('sad') || lower.includes('noir')) return ['light rain mist', 'wet asphalt sheen', 'neon reflections', 'distant thunder'];
  if (lower.includes('hope') || lower.includes('warm')) return ['soft sun haze', 'floating dust motes', 'calm morning air', 'gentle breeze'];
  if (lower.includes('epic') || lower.includes('adventure')) return ['wind-swept air', 'distant birds', 'rolling clouds', 'low sun rays'];
  return ['quiet air', 'subtle ambient haze', 'soft room tone', 'distant city hum'];
}

function settingsPool(topic: string) {
  const t = topic.toLowerCase();
  if (t.includes('city')) return ['rooftop at dusk', 'empty subway car', 'rainy street corner', 'neon alley'];
  if (t.includes('forest')) return ['misty clearing at dawn', 'riverbank with fallen logs', 'sunlit canopy path', 'ancient stone ruins under moss'];
  if (t.includes('space') || t.includes('galaxy')) return ['observation deck window', 'airlock corridor', 'sterile lab bay', 'asteroid mining field'];
  if (t.includes('ocean') || t.includes('sea')) return ['cliffside overlook', 'rocky shoreline', 'stormy pier', 'submerged reef edge'];
  return ['intimate room interior', 'open field at golden hour', 'quiet street at dawn', 'hilltop overlooking town'];
}

function lightingForMood(mood: string) {
  const lower = mood.toLowerCase();
  if (lower.includes('dark') || lower.includes('noir')) return 'low-key lighting, hard shadows, single motivated practicals';
  if (lower.includes('soft') || lower.includes('dream') || lower.includes('romance')) return 'soft key through diffusion, lifted blacks, gentle rim light';
  if (lower.includes('epic') || lower.includes('adventure')) return 'golden-hour key, strong backlight, volumetric god rays';
  return 'natural motivated lighting, gentle contrast';
}

function importantObjectsFromTopic(topic: string) {
  const words = topic.split(/\s+/).filter(Boolean);
  const picks = [words[0], words[words.length - 1]].filter(Boolean);
  return picks.length ? picks.join(', ') : 'a personal keepsake, a weather element, background signage';
}

export function generatePrompt(opts: GeneratorOptions): GeneratedOutput {
  const seed = hashString(opts.topic + '|' + opts.mood + '|' + opts.style + '|' + opts.sceneCount);
  const palette = paletteForMood(opts.mood);
  const lens = lensForStyle(opts.style);
  const movementChoices = movementsPool(opts.style);
  const angleChoices = anglesPool();
  const atmosChoices = atmospheresPool(opts.mood);
  const settingChoices = settingsPool(opts.topic);
  const baseLighting = lightingForMood(opts.mood);
  const objects = importantObjectsFromTopic(opts.topic);

  const scenes: Scene[] = Array.from({ length: Math.max(3, Math.min(8, opts.sceneCount)) }).map((_, i) => {
    const localSeed = seed + i * 2654435761;
    return {
      number: i + 1,
      setting: seededPick(localSeed, settingChoices),
      cameraAngle: seededPick(localSeed >> 1, angleChoices),
      cameraMovement: seededPick(localSeed >> 2, movementChoices),
      characterActions: seededPick(localSeed >> 3, [
        'quiet contemplation, slow breath',
        'hesitant step forward, glance to horizon',
        'hands brush across surface, subtle tremor',
        'steady exhale, resolve forming',
        'turn to reveal emotion, eyes glistening'
      ]),
      lighting: baseLighting,
      colors: palette,
      atmosphere: seededPick(localSeed >> 4, atmosChoices),
      importantObjects: objects,
    };
  });

  const title = `${opts.topic.trim().replace(/\s+/g, ' ').replace(/^\w/, c => c.toUpperCase())} ? ${opts.style.toLowerCase()}`;
  const oneLiner = `A ${opts.style.toLowerCase()} piece about ${opts.topic.toLowerCase()}, evoking ${opts.mood.toLowerCase()}.`;

  const sceneLines = scenes
    .map(s => `Scene ${s.number}: ${s.setting}. ${s.cameraAngle} with ${s.cameraMovement}. ${s.characterActions}. Lighting: ${s.lighting}. Colors: ${s.colors}. Atmosphere: ${s.atmosphere}. Key objects: ${s.importantObjects}.`)
    .join(' ');

  const fullPrompt = [
    `Text-to-video cinematic sequence. Aspect 16:9, 24fps, ${lens}. Consistent palette: ${palette}.`,
    `Mood: ${opts.mood}. Style: ${opts.style}. Maintain visual continuity across scenes (same lens, palette, grain, contrast).`,
    sceneLines,
    'Add subtle film grain, gentle bloom on highlights, natural motion blur. Prioritize emotion on faces and environment storytelling. Avoid abrupt cuts; use motivated transitions.'
  ].join(' ');

  const voiceover = opts.addVoiceover
    ? [
        'Voiceover (measured, intimate):',
        `"${opts.topic}... we carry it like a quiet flame."`,
        '"In the soft hours, we remember what we almost forgot."',
        '"We step forward?together or alone?but always toward the light."'
      ].join('\n')
    : undefined;

  const dialogue = opts.addDialogue
    ? [
        'Dialogue (brief, naturalistic):',
        'A: "You feel it too?"',
        'B: "I always did."',
        'A: "Then let?s not run this time."'
      ].join('\n')
    : undefined;

  const thumbnail = opts.addThumbnail
    ? `Poster/Thumbnail: centered subject in ${seededPick(seed, ['three-quarter', 'profile', 'frontal'])} angle, ${palette}. ${lens}. One iconic prop: ${objects}. Clean negative space for title. High contrast, soft rim light.`
    : undefined;

  const capsAndTags = opts.addCaptions
    ? `Captions: clean sans-serif, lower-third, subtle shadow, ${opts.mood.toLowerCase()} tone. Tags: #cinematic #${opts.style.replace(/\s+/g, '')} #textToVideo #${opts.topic.split(' ').slice(0,2).join('')}`
    : undefined;

  return {
    title,
    oneLiner,
    mood: opts.mood,
    style: opts.style,
    scenes,
    fullPrompt,
    voiceoverScript: voiceover,
    dialogue,
    thumbnailPrompt: thumbnail,
    captionsAndTags: capsAndTags,
  };
}
