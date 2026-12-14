import {readFileSync,writeFileSync} from 'node:fs';
import {f2VariationCandidates} from '../src/content/f2-variation-pilot.js';

const output=process.argv[2];
if(!output)throw new Error('Provide an absolute output HTML path.');
const source=readFileSync(new URL('../preview/variation-pilot.html',import.meta.url),'utf8');
const importLine="import {f2VariationCandidates as cards} from '../src/content/f2-variation-pilot.js';";
if(source.split(importLine).length!==2)throw new Error('Pilot import marker changed.');
const html=source.replace(importLine,`const cards=${JSON.stringify(f2VariationCandidates)};`)
 .replace('<p class="small"><a href="../index.html">Return to development Zin</a></p>','');
writeFileSync(output,html);
