// Generates placeholder footage and music with FFmpeg so a fresh clone can render without any downloads.
// It does nothing if the footage library already contains clips.
import { mkdir, readdir, access } from 'node:fs/promises';
import path from 'node:path';
import { runFfmpeg } from '../src/services/ffmpeg.js';

const LIBRARY = path.resolve(process.env.FOOTAGE_LIBRARY_DIR || 'storage/library');
const MUSIC = path.resolve(process.env.MUSIC_DIR || 'storage/music');
const exists = (file) => access(file).then(() => true, () => false);

await mkdir(LIBRARY, { recursive: true });
await mkdir(MUSIC, { recursive: true });

const existing = (await readdir(LIBRARY)).filter((f) => /\.mp4$/i.test(f));
if (existing.length > 0) {
  console.log(`The library already has ${existing.length} clip(s), nothing to generate.`);
} else {
  const clips = [
    ['abstract-blue-gradient', 200],
    ['abstract-orange-glow', 30],
    ['abstract-green-waves', 120],
    ['abstract-purple-night', 270],
    ['abstract-red-sunrise', 0],
    ['abstract-teal-city', 170],
  ];
  for (const [name, hue] of clips) {
    await runFfmpeg(
      [
        '-f', 'lavfi', '-i', `testsrc2=size=1080x1920:rate=30:duration=12,hue=h=${hue}`,
        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28', '-pix_fmt', 'yuv420p', '-an',
        path.join(LIBRARY, `${name}.mp4`),
      ],
      { timeoutMs: 120000 }
    );
    console.log(`created ${name}.mp4`);
  }
}

const musicFile = path.join(MUSIC, 'ambient-pad.mp3');
if (!(await exists(musicFile))) {
  await runFfmpeg(
    [
      '-f', 'lavfi', '-i', 'sine=frequency=220:duration=60',
      '-f', 'lavfi', '-i', 'sine=frequency=277:duration=60',
      '-f', 'lavfi', '-i', 'sine=frequency=330:duration=60',
      '-filter_complex', '[0][1][2]amix=inputs=3,tremolo=f=0.3:d=0.4,lowpass=f=800,volume=2',
      '-c:a', 'libmp3lame', musicFile,
    ],
    { timeoutMs: 120000 }
  );
  console.log('created ambient-pad.mp3');
}