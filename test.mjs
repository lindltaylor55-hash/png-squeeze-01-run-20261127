// Verify a run's outputs: decode each with the kit's checker decoder and
// compare pixel-for-pixel with the input; print bytes and points per instance.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const KIT_DIR = process.env.KIT_DIR;
const OUT_DIR = process.env.OUT_DIR;
const { decodePng } = await import(pathToFileURL(join(KIT_DIR, 'program/scorer/checker/png.mjs')).href);
const manifest = JSON.parse(readFileSync(join(KIT_DIR, 'practice/reference/manifest.json'), 'utf8'));
let totalPoints = 0;
let allLossless = true;
for (const inst of manifest.instances) {
  const input = new Uint8Array(readFileSync(join(KIT_DIR, 'practice/input', inst.id, 'image.png')));
  const output = new Uint8Array(readFileSync(join(OUT_DIR, inst.id, 'image.png')));
  const decIn = decodePng(input);
  const decOut = decodePng(output);
  if (!decOut.ok) {
    console.log(`${inst.id}: DECODE FAIL ${decOut.why}`);
    allLossless = false;
    continue;
  }
  const same = decOut.width === 1280 && decOut.height === 720 && decOut.rgba.length === decIn.rgba.length && decOut.rgba.every((v, i) => v === decIn.rgba[i]);
  if (!same) allLossless = false;
  const points = 1000 * Math.min(1, Math.max(0, (inst.key.floor_bytes - output.length) / (inst.key.floor_bytes - inst.key.target_bytes)));
  totalPoints += points;
  console.log(`${inst.id}: input=${input.length} output=${output.length} scale=${inst.key.scale_bytes} points=${points.toFixed(1)} lossless=${same} colourType=${decOut.colourType}`);
}
console.log(`TOTAL points=${totalPoints.toFixed(1)} avg=${(totalPoints / 8).toFixed(1)} score=${Math.round(1000 * (totalPoints / 8))}`);
console.log(`ALL LOSSLESS: ${allLossless}`);
if (!allLossless) process.exit(1);
