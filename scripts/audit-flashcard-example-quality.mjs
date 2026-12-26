// Read-only triage. Input is a private JSON export, never a repository fixture.
// Output contains counts and card IDs only; a flag is not a linguistic verdict.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {sentenceUsesCardWord} from '../src/engine/sentence-bank.js';

const text=value=>typeof value==='string'?value.trim():'';
const encodingCandidate=value=>/[ÃÂ�]/u.test(text(value));
const polysemyCandidate=card=>/^\s*[a-z]\)/iu.test(text(card?.english));
const idOf=card=>String(card?.id??'');

export function auditFlashcardExamples(input,{sampleSize=12}={}){
 const cards=Array.isArray(input)?input:input?.cards;
 if(!Array.isArray(cards))throw new Error('Expected a cards array or an object with cards and optional cacheByCard.');
 const cache=input?.cacheByCard&&typeof input.cacheByCard==='object'?input.cacheByCard:{};
 const categories={missingOriginal:[],originalTargetForm:[],originalEncoding:[],labelledPolysemy:[],cachedTargetForm:[],cachedEncoding:[],invalidCachedPair:[]};
 let cachedPairs=0;
 for(const card of cards){
  const id=idOf(card);if(!id)continue;
  const nl=text(card.dutch_sentence),en=text(card.english_sentence);
  if(!nl||!en)categories.missingOriginal.push(id);
  if(nl&&!sentenceUsesCardWord(card,nl))categories.originalTargetForm.push(id);
  if(encodingCandidate(nl)||encodingCandidate(en))categories.originalEncoding.push(id);
  if(polysemyCandidate(card))categories.labelledPolysemy.push(id);
  const entry=cache[id],pairs=Array.isArray(entry)?entry:Array.isArray(entry?.sentences)?entry.sentences:[];
  for(const pair of pairs){
   cachedPairs++;
   const pairNl=text(pair?.nl??pair?.dutch),pairEn=text(pair?.en??pair?.english);
   if(!pairNl||!pairEn){categories.invalidCachedPair.push(id);continue;}
   if(!sentenceUsesCardWord(card,pairNl))categories.cachedTargetForm.push(id);
   if(encodingCandidate(pairNl)||encodingCandidate(pairEn))categories.cachedEncoding.push(id);
  }
 }
 return {method:'Mechanical review candidates only. Sense, grammar, naturalness and translation need independent human review; a clean result does not certify an example.',cards:cards.length,cachedPairs,categories:Object.fromEntries(Object.entries(categories).map(([name,ids])=>[name,{count:ids.length,cardIds:[...new Set(ids)].slice(0,sampleSize)}]))};
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const file=process.argv[2];
 if(!file)throw new Error('Provide a private JSON export path. The script will print counts and IDs only.');
 const input=JSON.parse(readFileSync(file,'utf8'));
 console.log(JSON.stringify(auditFlashcardExamples(input),null,2));
}
