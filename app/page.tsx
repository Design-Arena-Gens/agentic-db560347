'use client';

import { useMemo, useState } from 'react';
import { generatePrompt, type GeneratedOutput } from './lib/promptGenerator';
import { clsx } from 'clsx';

const moods = [
  'Hopeful', 'Melancholy', 'Dreamy', 'Epic', 'Romantic', 'Gritty', 'Warm', 'Noir'
];

const styles = [
  'Cinematic', 'Dramatic', 'Soft', 'Documentary', 'Dreamy', 'Surreal'
];

export default function Page() {
  const [topic, setTopic] = useState('A lone cyclist in a sleeping city');
  const [mood, setMood] = useState('Cinematic Hope');
  const [style, setStyle] = useState('Cinematic');
  const [sceneCount, setSceneCount] = useState(5);
  const [addVoiceover, setAddVoiceover] = useState(true);
  const [addDialogue, setAddDialogue] = useState(false);
  const [addThumbnail, setAddThumbnail] = useState(true);
  const [addCaptions, setAddCaptions] = useState(true);
  const [musicStyle, setMusicStyle] = useState('Ambient piano with subtle strings');

  const [clarifyEmotion, setClarifyEmotion] = useState('');
  const ideaUnclear = useMemo(() => topic.trim().split(/\s+/).length < 3, [topic]);

  const [output, setOutput] = useState<GeneratedOutput | null>(null);

  function handleGenerate() {
    const effectiveMood = ideaUnclear && clarifyEmotion.trim() ? `${mood} ? ${clarifyEmotion.trim()}` : mood;
    setOutput(
      generatePrompt({
        topic: topic.trim(),
        mood: effectiveMood.trim(),
        style,
        sceneCount,
        addVoiceover,
        addDialogue,
        addThumbnail,
        addCaptions,
        musicStyle,
      })
    );
  }

  function copy(text: string) {
    navigator.clipboard.writeText(text);
  }

  return (
    <main className="container py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Cinematic Text-to-Video Prompt Builder</h1>
        <p className="text-gray-300 mt-1">Turn simple ideas into complete, film-grade instructions.</p>
      </header>

      <section className="card p-6 mb-8">
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="label">Topic / Simple Idea</label>
            <input className="input" value={topic} onChange={e => setTopic(e.target.value)} placeholder="e.g., A lighthouse in a storm" />
            {ideaUnclear && (
              <div className="mt-3 p-3 rounded-lg bg-white/5 border border-yellow-500/20">
                <p className="text-sm text-yellow-200 mb-2">This idea is brief. One helpful question:</p>
                <label className="label">What core emotion should the video carry?</label>
                <input className="input" value={clarifyEmotion} onChange={e => setClarifyEmotion(e.target.value)} placeholder="e.g., quiet resolve, longing, wonder" />
              </div>
            )}
          </div>

          <div className="grid gap-4">
            <div>
              <label className="label">Mood & Emotion</label>
              <input className="input" value={mood} onChange={e => setMood(e.target.value)} placeholder="e.g., Hopeful melancholy" />
            </div>
            <div>
              <label className="label">Style</label>
              <select className="select" value={style} onChange={e => setStyle(e.target.value)}>
                {styles.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Number of Scenes: {sceneCount}</label>
              <input className="w-full" type="range" min={3} max={8} value={sceneCount} onChange={e => setSceneCount(parseInt(e.target.value))} />
            </div>
          </div>
        </div>

        <div className="mt-6 grid md:grid-cols-2 gap-6">
          <div className="grid gap-4">
            <label className="label">Music Style (optional)</label>
            <input className="input" value={musicStyle} onChange={e => setMusicStyle(e.target.value)} placeholder="e.g., Minimalist piano, low pads" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <label className="inline-flex items-center gap-2 text-sm text-gray-200"><input type="checkbox" checked={addVoiceover} onChange={e => setAddVoiceover(e.target.checked)} /> Voiceover</label>
            <label className="inline-flex items-center gap-2 text-sm text-gray-200"><input type="checkbox" checked={addDialogue} onChange={e => setAddDialogue(e.target.checked)} /> Dialogue</label>
            <label className="inline-flex items-center gap-2 text-sm text-gray-200"><input type="checkbox" checked={addThumbnail} onChange={e => setAddThumbnail(e.target.checked)} /> Thumbnail</label>
            <label className="inline-flex items-center gap-2 text-sm text-gray-200"><input type="checkbox" checked={addCaptions} onChange={e => setAddCaptions(e.target.checked)} /> Captions & tags</label>
          </div>
        </div>

        <div className="mt-6">
          <button className="button-primary" onClick={handleGenerate}>Generate</button>
        </div>
      </section>

      {output && (
        <section className="space-y-6">
          <article className="card p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">{output.title}</h2>
                <p className="text-gray-300 mt-1">{output.oneLiner}</p>
                <p className="text-gray-400 text-sm mt-1">Mood: {output.mood} ? Style: {output.style}</p>
              </div>
              <button className="button-primary" onClick={() => copy(`${output.title} ? ${output.oneLiner}`)}>Copy</button>
            </div>
          </article>

          <article className="card p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-medium">Scene Breakdown</h3>
              <button className="button-primary" onClick={() => copy(output.scenes.map(s => `Scene ${s.number}: ${s.setting} | ${s.cameraAngle} | ${s.cameraMovement} | ${s.characterActions} | Lighting: ${s.lighting} | Colors: ${s.colors} | Atmosphere: ${s.atmosphere} | Objects: ${s.importantObjects}`).join('\n'))}>Copy</button>
            </div>
            <div className="grid gap-4">
              {output.scenes.map(scene => (
                <div key={scene.number} className="border border-white/10 rounded-lg p-4 bg-white/5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">Scene {scene.number} ? {scene.setting}</h4>
                    <span className="kbd">{scene.cameraAngle}</span>
                  </div>
                  <ul className="text-sm text-gray-300 grid sm:grid-cols-2 gap-x-6 gap-y-1 mt-2">
                    <li><span className="text-gray-400">Movement:</span> {scene.cameraMovement}</li>
                    <li><span className="text-gray-400">Actions:</span> {scene.characterActions}</li>
                    <li><span className="text-gray-400">Lighting:</span> {scene.lighting}</li>
                    <li><span className="text-gray-400">Colors:</span> {scene.colors}</li>
                    <li><span className="text-gray-400">Atmosphere:</span> {scene.atmosphere}</li>
                    <li><span className="text-gray-400">Objects:</span> {scene.importantObjects}</li>
                  </ul>
                </div>
              ))}
            </div>
          </article>

          <article className="card p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-medium">Full Text-to-Video Prompt</h3>
              <button className="button-primary" onClick={() => copy(output.fullPrompt)}>Copy</button>
            </div>
            <p className="whitespace-pre-wrap text-gray-200 leading-relaxed">{output.fullPrompt}</p>
          </article>

          {(output.voiceoverScript || output.dialogue || output.thumbnailPrompt || output.captionsAndTags) && (
            <article className="card p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-medium">Optional Add-ons</h3>
                <button className="button-primary" onClick={() => copy([
                  output.voiceoverScript, output.dialogue, output.thumbnailPrompt, output.captionsAndTags
                ].filter(Boolean).join('\n\n'))}>Copy</button>
              </div>

              <div className="space-y-4 text-gray-200">
                {output.voiceoverScript && (
                  <section>
                    <h4 className="font-medium mb-1">Voiceover Script</h4>
                    <pre className="whitespace-pre-wrap text-sm text-gray-300">{output.voiceoverScript}</pre>
                  </section>
                )}
                {output.dialogue && (
                  <section>
                    <h4 className="font-medium mb-1">Dialogue</h4>
                    <pre className="whitespace-pre-wrap text-sm text-gray-300">{output.dialogue}</pre>
                  </section>
                )}
                {output.thumbnailPrompt && (
                  <section>
                    <h4 className="font-medium mb-1">Thumbnail / Poster Prompt</h4>
                    <p className="text-sm text-gray-300">{output.thumbnailPrompt}</p>
                  </section>
                )}
                {output.captionsAndTags && (
                  <section>
                    <h4 className="font-medium mb-1">Captions & Tags</h4>
                    <p className="text-sm text-gray-300">{output.captionsAndTags}</p>
                  </section>
                )}
              </div>
            </article>
          )}
        </section>
      )}

      <footer className="mt-10 text-center text-gray-500 text-sm">
        Built for consistent, cinematic prompt outputs. Keep sentences short. Focus on what the camera sees.
      </footer>
    </main>
  );
}
