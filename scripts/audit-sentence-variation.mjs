import {readFileSync} from 'node:fs';
import {registerPacks} from '../src/content/registry.js';
import {normalize,tokens} from '../src/engine/util.js';
import {a122PracticeCandidates} from '../src/content/a122-practice-candidates.js';

const requested=process.argv[2];
const includeCandidates=process.argv.includes('--with-candidates');
const foundation=JSON.parse(readFileSync(new URL('../src/content/foundation-a1.json',import.meta.url),'utf8'));
const content=registerPacks([foundation]);
if(requested&&!content.conceptById[requested])throw new Error(`Unknown concept: ${requested}`);

const seen=new Map(),collisions=[];
for(const row of content.sentences){
 const key=normalize(row.nl),earlier=seen.get(key);
 if(earlier)collisions.push({id:row.id,concept:row.concept,pool:row.pool,earlierId:earlier.id,earlierConcept:earlier.concept,earlierPool:earlier.pool});
 else seen.set(key,row);
}

const concepts=content.concepts.filter(row=>!requested||row.id===requested).map(concept=>{
 const position=content.concepts.findIndex(row=>row.id===concept.id);
 const earlier=new Set(content.concepts.slice(0,position+1).map(row=>row.id));
 const practice=content.sentences.filter(row=>earlier.has(row.concept)&&row.pool==='practice');
 const familiar=new Set(practice.flatMap(row=>tokens(row.nl)));
 const proof=content.sentences.filter(row=>row.concept===concept.id&&row.pool==='proof');
 const lexicalCandidates=proof.map(row=>({id:row.id,missing:[...new Set(tokens(row.nl).filter(word=>!familiar.has(word)))]})).filter(row=>row.missing.length);
 const candidatePractice=includeCandidates&&concept.id==='A1.22'?a122PracticeCandidates:[];
 const after=new Set([...familiar,...candidatePractice.flatMap(row=>tokens(row.nl))]);
 return {id:concept.id,practiceRows:content.sentences.filter(row=>row.concept===concept.id&&row.pool==='practice').length,proofRows:proof.length,lexicalCandidateCount:lexicalCandidates.length,lexicalCandidates,...(candidatePractice.length?{candidateEffect:{addedPracticeRows:candidatePractice.length,lexicalCandidateCountAfter:proof.filter(row=>tokens(row.nl).some(word=>!after.has(word))).length}}:{})};
});

console.log(JSON.stringify({method:'Exact Dutch tokens in registered practice through each concept; inflections and personal familiarity are not inferred.',totalSentences:content.sentences.length,exactTextCollisions:collisions.length,collisions:requested?collisions.filter(row=>row.concept===requested):collisions,concepts},null,2));
