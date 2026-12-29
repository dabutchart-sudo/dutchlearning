import assert from 'node:assert/strict';
import test from 'node:test';
import {createLearningEmailCode} from '../src/ui/learning-email-code.js';

test('Learning email codes use the existing account and establish a session without redirecting', async () => {
  const calls = [];
  const session = {user: {id: 'existing-learning-account'}};
  const auth = createLearningEmailCode({
    async signInWithOtp(input) { calls.push(input); return {}; },
    async verifyOtp(input) { calls.push(input); return {data: {session}}; },
  });
  await auth.request(' learner@example.com ');
  assert.equal(await auth.verify(' learner@example.com ', '012345'), session);
  assert.equal(await auth.verify(' learner@example.com ', '01234567'), session);
  assert.deepEqual(calls, [
    {email: 'learner@example.com', options: {shouldCreateUser: false}},
    {email: 'learner@example.com', token: '012345', type: 'email'},
    {email: 'learner@example.com', token: '01234567', type: 'email'},
  ]);
});

test('the code flow surfaces invalid codes and expired sessions without touching learner storage', async () => {
  const expired = new Error('Code expired.');
  let checks = 0;
  const auth = createLearningEmailCode({async verifyOtp() { checks++; return {error: expired}; }});
  await assert.rejects(auth.verify('learner@example.com', '12'), /code from your email/);
  assert.equal(checks, 0);
  await assert.rejects(auth.verify('learner@example.com', '000000'), expired);
  assert.equal(checks, 1);
});
