import {PRODUCTION_HOST} from '../src/engine/study-origin.js';

export const SENTENCE_VARIETY_PATH='./preview/variation-pilot.html';
export const SENTENCE_VARIETY_ENABLED=true;

// Keep the Learn link and direct production route behind the same switch.
export function sentenceVarietyContext({hostname,protocol,pathname},enabled=SENTENCE_VARIETY_ENABLED){
 if(hostname!==PRODUCTION_HOST)return 'preview';
 return enabled&&protocol==='https:'&&pathname===`/dutchlearning/${SENTENCE_VARIETY_PATH.slice(2)}`?'practice':null;
}
