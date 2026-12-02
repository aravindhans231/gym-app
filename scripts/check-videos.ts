// Checks that every demo video still exists, using YouTube's public oEmbed
// endpoint (returns 200 + title/channel for public videos, 401/404 otherwise).
// Run with: npm run check-videos
import { VIDEOS } from '../src/lib/videos.ts';

let failed = 0;
for (const [exercise, v] of Object.entries(VIDEOS)) {
  const url = `https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${v.id}`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as { title: string; author_name: string };
    console.log(`ok    ${exercise.padEnd(28)} ${data.author_name} — ${data.title}`);
  } catch (e) {
    failed++;
    console.log(`FAIL  ${exercise.padEnd(28)} ${v.id} (${(e as Error).message})`);
  }
}
console.log(failed ? `\n${failed} video(s) need replacing in src/lib/videos.ts` : '\nAll videos are available.');
process.exit(failed ? 1 : 0);
