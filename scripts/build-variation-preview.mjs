import {readFileSync,writeFileSync} from 'node:fs';
import {f2VariationCandidates} from '../src/content/f2-variation-pilot.js';
import {a122PracticeCandidates} from '../src/content/a122-practice-candidates.js';

const output=process.argv[2];
if(!output)throw Error('Provide an output HTML path.');
let html=readFileSync(new URL('../preview/variation-pilot.html',import.meta.url),'utf8');
const imports=[
 ['f2VariationCandidates','f2-variation-pilot',f2VariationCandidates],
 ['a122PracticeCandidates','a122-practice-candidates',a122PracticeCandidates],
];
for(const [name,module,rows] of imports){
 const marker="import {"+name+"} from '../src/content/"+module+".js';";
 if(html.split(marker).length!==2)throw Error('Pilot import marker changed for '+name+'.');
 html=html.replace(marker,()=> 'const '+name+'='+JSON.stringify(rows).replaceAll('<','\\u003c')+';');
}
const contextImport="import {sentenceVarietyContext} from './variation-release.js';";
if(html.split(contextImport).length!==2)throw Error('Pilot release import marker changed.');
html=html.replace(contextImport,"const sentenceVarietyContext=()=> 'preview';");
writeFileSync(output,html);
