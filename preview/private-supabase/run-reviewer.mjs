import {closeSync, mkdirSync, openSync, readFileSync, renameSync, unlinkSync, writeFileSync, fsyncSync} from 'node:fs';
import {join} from 'node:path';
import {homedir} from 'node:os';
import {sentenceUsesCardWord} from '../../src/engine/sentence-bank.js';
import {calibrationResult, prepareReview, requestReview, requireReservation, reserveMicros, rubricDigest} from './reviewer.mjs';

const [command, cohortFile] = process.argv.slice(2);
if (!['calibrate', 'review', 'summary'].includes(command)) throw new Error('Use calibrate, review <private cohort file>, or summary.');
const fixtures = JSON.parse(readFileSync(new URL('./reviewer-calibration.json', import.meta.url), 'utf8'));
const directory = join(process.env.LOCALAPPDATA ?? homedir(), 'ZinPrivateReviewerTrial');
const ledger = join(directory, 'dab-214-review-ledger.json');
const lock = join(directory, 'dab-214-review.lock');
mkdirSync(directory, {recursive: true, mode: 0o700});

function readLedger() {
  try {
    const existing = JSON.parse(readFileSync(ledger, 'utf8'));
    if (!Array.isArray(existing) || existing.some(item => !item.at || !item.id || !item.fingerprint ||
      item.costMicros != null && (!Number.isSafeInteger(item.costMicros) || item.costMicros < 0 || item.costMicros > reserveMicros))) {
      throw new Error('The reviewer ledger needs reconciliation.');
    }
    return existing;
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

function saveLedger(entries) {
  const temp = ledger + '.tmp';
  const file = openSync(temp, 'w', 0o600);
  try {
    writeFileSync(file, JSON.stringify(entries));
    fsyncSync(file);
  } finally {
    closeSync(file);
  }
  renameSync(temp, ledger);
}

function showSummary(entries) {
  const spentMicros = entries.reduce((sum, item) => sum + (item.costMicros ?? 0), 0);
  const reservedMicros = entries.filter(item => item.costMicros == null).length * reserveMicros;
  const review = entries.filter(item => item.stage === 'review' && item.decision);
  const outcomes = Object.fromEntries(['approved','uncertain','rejected'].map(status =>
    [status, review.filter(item => item.decision.status === status).length]));
  console.log(JSON.stringify({
    calibration: calibrationResult(fixtures, entries),
    review: outcomes, requests: entries.length, spentMicros, reservedMicros,
  }));
}

if (command === 'summary') {
  showSummary(readLedger());
} else {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('The authorized local OpenAI API key is unavailable.');
  // One private Windows runner owns the approved trial. A leftover lock
  // requires operator reconciliation before another process can send a call.
  const lease = openSync(lock, 'wx', 0o600);
  try {
    const entries = readLedger();
    if (entries.some(entry => !entry.decision || entry.costMicros == null)) {
      throw new Error('A prior reviewer charge is unresolved. No automatic retry is allowed.');
    }
    const stage = command === 'calibrate' ? 'calibration' : 'review';
    if (stage === 'review' && !calibrationResult(fixtures, entries).passed) {
      throw new Error('Calibration did not pass. No private card text was sent.');
    }
    const cohort = stage === 'calibration' ? fixtures : JSON.parse(readFileSync(cohortFile, 'utf8'));
    if (stage === 'review' && (!Array.isArray(cohort) || cohort.length !== 24 ||
      new Set(cohort.map(item => item.id)).size !== 24 ||
      cohort.some(item => !/^trial-\d{2}$/.test(item.id) || !/^[0-9a-f-]{36}$/i.test(item.sentenceId) || item.revision !== 1))) {
      throw new Error('The file must contain the 24 staged private trial revisions.');
    }

    for (const item of cohort) {
      const prepared = prepareReview(item);
      const existing = entries.find(entry => entry.id === item.id && entry.stage === stage);
      if (existing) {
        if (existing.fingerprint !== prepared.fingerprint || existing.sentenceId !== item.sentenceId ||
          existing.revision !== item.revision) throw new Error('A previously reviewed revision or rubric changed.');
        continue;
      }
      const at = new Date().toISOString();
      if (at.slice(11, 16) >= '23:57') throw new Error('Wait for the UTC-day rollover before reserving another call.');
      requireReservation(entries, at);
      const entry = {id: item.id, stage, at, sentenceId: item.sentenceId, revision: item.revision,
        fingerprint: prepared.fingerprint, rubricDigest};
      entries.push(entry);
      saveLedger(entries);
      try {
        Object.assign(entry, await requestReview(prepared, apiKey));
        if (stage === 'review' && entry.decision.status === 'approved' &&
            !sentenceUsesCardWord({dutch: item.target, partofword: item.wordType}, item.nl)) {
          entry.decision.status = 'uncertain';
          entry.decision.reason = 'The deterministic target-word check could not verify the intended Dutch form.';
        }
        saveLedger(entries);
        console.log(`${stage} ${item.id}: ${entry.decision.status}`);
      } catch (error) {
        // Leave the amount reserved when the provider outcome is unknown.
        console.error(error instanceof TypeError ? 'The reviewer connection failed. The reservation was retained.' : error.message);
        process.exitCode = 1;
        break;
      }
    }
    showSummary(entries);
    if (stage === 'calibration' && !calibrationResult(fixtures, entries).passed) process.exitCode = 1;
  } finally {
    closeSync(lease);
    unlinkSync(lock);
  }
}
