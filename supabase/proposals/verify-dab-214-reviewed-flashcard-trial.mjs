import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {fingerprintFlashcardExample} from '../../src/ui/flashcard-example-trial.js';

// Run with the path to a pinned local PGlite dist/index.js. Uses an in-memory database only.
if (!process.argv[2]) throw new Error('Provide the local PGlite dist/index.js path.');
const {PGlite}=await import(pathToFileURL(process.argv[2]).href);
const db=await PGlite.create();
const owner='10000000-0000-0000-0000-000000000001';
const other='10000000-0000-0000-0000-000000000002';
const card={id:4,dutch:'lopen',english:'to walk',partofword:null,dutch_sentence:'Ik loop naar café.',english_sentence:'I walk to the café.'};
const digest=await fingerprintFlashcardExample(card);
const schema=await readFile(new URL('./dab-214-reviewed-flashcard-trial.sql',import.meta.url),'utf8');
const template=await readFile(new URL('./dab-214-reviewed-flashcard-seed.sql',import.meta.url),'utf8');
const sqlValue=value=>`'${value.replaceAll("'","''")}'`;
const approved={card_id:4,pair_digest:digest,rubric_digest:'b'.repeat(64),model:'gpt-6-luna',reviewed_at:'2026-12-28T18:00:00Z'};
const seed=pairs=>template.replaceAll(":'owner_id'",sqlValue(owner)).replace(":'approved_pairs'",sqlValue(JSON.stringify(pairs)));
const snapshot=async()=> (await db.query('select public.zin_flashcard_example_trial_snapshot() as snapshot')).rows[0].snapshot;

try {
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid; $$;
    insert into auth.users values ('${owner}'), ('${other}');
    create table public.cards (id bigint primary key, dutch text, english text, partofword text, dutch_sentence text, english_sentence text, due_date date);
    create table public.reviewhistory (card_id bigint, rating text);
    alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
    insert into public.cards values (4,'lopen','to walk',null,'Ik loop naar café.','I walk to the café.','2027-01-01');
    insert into public.reviewhistory values (4,'good');
  `);
  await db.exec(schema);
  const before=(await db.query('select * from public.cards left join public.reviewhistory on card_id=id')).rows;
  await assert.rejects(db.exec(seed([{...approved,pair_digest:'a'.repeat(64)}])),/No exact current pairs/);
  await db.exec('rollback');
  assert.equal((await db.query('select * from zin_flashcard_trial.enrollment')).rows.length,0);
  await db.exec(seed([approved,{...approved,card_id:5}]));
  assert.equal((await db.query('select * from zin_flashcard_trial.approvals')).rows.length,1);
  assert.deepEqual((await db.query('select * from public.cards left join public.reviewhistory on card_id=id')).rows,before);

  await db.exec(`set role authenticated; set request.jwt.claim.sub = '${owner}'`);
  assert.equal(await snapshot(),null);
  await assert.rejects(db.query('select * from zin_flashcard_trial.approvals'),/permission denied/);
  await assert.rejects(db.query('update zin_flashcard_trial.enrollment set starts_at=now()'),/permission denied/);
  await db.exec('reset role; update zin_flashcard_trial.enrollment set starts_at=now()');
  await db.exec(`set role authenticated; set request.jwt.claim.sub = '${owner}'`);
  assert.deepEqual((await snapshot()).approvals,[{card_id:'4',digest}]);
  await db.exec(`set request.jwt.claim.sub = '${other}'`);
  assert.equal(await snapshot(),null);
  await db.exec('reset role; set role anon');
  await assert.rejects(snapshot(),/permission denied/);

  await db.exec('reset role; update public.cards set partofword = \'verb\'');
  await db.exec(`set role authenticated; set request.jwt.claim.sub = '${owner}'`);
  assert.deepEqual((await snapshot()).approvals,[{card_id:'4',digest:null}]);
  await db.exec("reset role; update public.cards set partofword=null; update zin_flashcard_trial.approvals set withdrawn_at=now()");
  await db.exec('set role authenticated');
  assert.deepEqual((await snapshot()).approvals,[{card_id:'4',digest:null}]);
  await db.exec("reset role; update zin_flashcard_trial.enrollment set starts_at=now()-interval '336 hours'; set role authenticated");
  assert.equal(await snapshot(),null);
  await db.exec('reset role; update zin_flashcard_trial.enrollment set starts_at=now(), disabled_at=now(); set role authenticated');
  assert.equal(await snapshot(),null);
  console.log('PASS: exact seed and rollback, protected card/history data, role grants, owner-only read, changed/withdrawn pairs, expiry and disable.');
} finally {
  await db.close();
}
