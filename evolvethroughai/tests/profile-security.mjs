// Emulator only. Install test tools outside the app and set ENQUIRY_TEST_TOOLS.
// Run against a demo project; no production credentials or .env files are read.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const testRequire = process.env.ENQUIRY_TEST_TOOLS
  ? createRequire(resolve(process.env.ENQUIRY_TEST_TOOLS, 'package.json')) : require;
const { initializeTestEnvironment, assertFails, assertSucceeds } = testRequire('@firebase/rules-unit-testing');
const api = testRequire('firebase/firestore');
api.setLogLevel('silent');

const host = process.env.FIRESTORE_EMULATOR_HOST;
if (!host || !/^(127\.0\.0\.1|localhost):\d+$/.test(host)) throw new Error('Local FIRESTORE_EMULATOR_HOST required');
const [hostname, port] = host.split(':');

const { build } = require('esbuild');
const built = await build({
  entryPoints: [resolve('src/auth/profilePersistence.ts')],
  bundle: true, write: false, format: 'esm', platform: 'node',
});
const persistence = await import(`data:text/javascript;base64,${Buffer.from(built.outputFiles[0].text).toString('base64')}`);
const { loadUserProfile, saveUserProfile, clearProfileCache } = persistence;

const env = await initializeTestEnvironment({
  projectId: 'demo-evolve-step7b',
  firestore: {
    host: hostname, port: Number(port),
    rules: readFileSync('firestore.rules', 'utf8').replace(/^\uFEFF/, ''),
  },
});

const dbFor = (uid, claims = {}) => env.authenticatedContext(uid, {
  email: `${uid}@example.test`, email_verified: true, firebase: { sign_in_provider: 'google.com' }, ...claims,
}).firestore();

const validProfile = (uid = 'alice', overrides = {}) => ({
  uid,
  name: 'Alice Learner',
  dateOfBirth: '1998-05-14',
  gender: 'female',
  occupation: 'Cloud Engineer',
  location: 'Bengaluru, India',
  updatedAt: api.serverTimestamp(),
  ...overrides,
});

function withStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  globalThis.window = {
    localStorage: {
      getItem: key => (map.has(key) ? map.get(key) : null),
      setItem: (key, value) => { map.set(key, String(value)); },
      removeItem: key => { map.delete(key); },
    },
  };
  return map;
}

let passed = 0;
async function check(name, action) {
  await env.clearFirestore();
  clearProfileCache();
  delete globalThis.window;
  await action();
  passed++;
  console.log(`PASS ${name}`);
}

try {
  await test('userProfiles Firestore rules and persistence regressions', async () => {
    await check('verified Google owner can create, update and get own profile', async () => {
      const db = dbFor('alice');
      const ref = api.doc(db, 'userProfiles', 'alice');
      await assertSucceeds(api.setDoc(ref, validProfile('alice')));
      await assertSucceeds(api.setDoc(ref, validProfile('alice', { name: '', occupation: 'Architect', location: 'Hyderabad' })));
      const snap = await assertSucceeds(api.getDoc(ref));
      assert.equal(snap.data().occupation, 'Architect');
      assert.equal(snap.data().location, 'Hyderabad');
    });

    for (const [name, dbFactory] of [
      ['anonymous', () => env.unauthenticatedContext().firestore()],
      ['unverified Google', () => dbFor('alice', { email_verified: false })],
      ['phone provider', () => dbFor('alice', { firebase: { sign_in_provider: 'phone' } })],
      ['password provider', () => dbFor('alice', { firebase: { sign_in_provider: 'password' } })],
      ['other verified Google user', () => dbFor('bob')],
    ]) {
      await check(`deny read and write for ${name}`, async () => {
        await assertSucceeds(api.setDoc(api.doc(dbFor('alice'), 'userProfiles', 'alice'), validProfile('alice')));
        const attacker = dbFactory();
        await assertFails(api.getDoc(api.doc(attacker, 'userProfiles', 'alice')));
        await assertFails(api.setDoc(api.doc(attacker, 'userProfiles', 'alice'), validProfile('alice', { name: 'Tampered' })));
      });
    }

    await check('deny profile collection listing and profile deletion', async () => {
      const alice = dbFor('alice');
      await assertSucceeds(api.setDoc(api.doc(alice, 'userProfiles', 'alice'), validProfile('alice')));
      await assertFails(api.getDocs(api.collection(alice, 'userProfiles')));
      await assertFails(api.deleteDoc(api.doc(alice, 'userProfiles', 'alice')));
      await assertFails(api.getDocs(api.collection(env.unauthenticatedContext().firestore(), 'userProfiles')));
    });

    for (const [name, payload] of [
      ['forged uid', validProfile('alice', { uid: 'bob' })],
      ['extra field', validProfile('alice', { admin: true })],
      ['missing location key', (() => { const d = validProfile('alice'); delete d.location; return d; })()],
      ['invalid date format', validProfile('alice', { dateOfBirth: '14-05-1998' })],
      ['invalid gender', validProfile('alice', { gender: 'other' })],
      ['oversized name', validProfile('alice', { name: 'x'.repeat(101) })],
      ['oversized occupation', validProfile('alice', { occupation: 'x'.repeat(101) })],
      ['oversized location', validProfile('alice', { location: 'x'.repeat(101) })],
      ['forged updatedAt', validProfile('alice', { updatedAt: api.Timestamp.fromMillis(0) })],
    ]) {
      await check(`reject invalid schema: ${name}`, async () => {
        await assertFails(api.setDoc(api.doc(dbFor('alice'), 'userProfiles', 'alice'), payload));
      });
    }

    await check('persistence retrieves cloud profile across cache clear without localStorage overwrite', async () => {
      const alice = dbFor('alice');
      await saveUserProfile(alice, api, 'alice', {
        name: 'Cloud Name', dateOfBirth: '1997-01-02', gender: 'male',
        occupation: 'DevOps Engineer', location: 'Pune, India',
      });
      clearProfileCache();
      const storage = withStorage({
        'evolve-through-ai:profile:v1:alice': JSON.stringify({ name: 'Older Local Name', dateOfBirth: '1990-01-01', gender: 'female' }),
      });
      const loaded = await loadUserProfile(alice, api, 'alice');
      assert.equal(loaded.source, 'cloud');
      assert.equal(loaded.details.name, 'Cloud Name');
      assert.equal(loaded.details.occupation, 'DevOps Engineer');
      assert.equal(storage.has('evolve-through-ai:profile:v1:alice'), false);
    });

    await check('unchanged save skips write and cache clears isolate accounts', async () => {
      const alice = dbFor('alice');
      const bob = dbFor('bob');
      await saveUserProfile(alice, api, 'alice', {
        name: 'Alice', dateOfBirth: '', gender: '', occupation: 'SRE', location: 'Chennai',
      });
      const repeat = await saveUserProfile(alice, api, 'alice', {
        name: 'Alice', dateOfBirth: '', gender: '', occupation: 'SRE', location: 'Chennai',
      });
      assert.equal(repeat.saved, false);
      clearProfileCache('alice');
      const bobLoaded = await loadUserProfile(bob, api, 'bob');
      assert.equal(bobLoaded.source, 'empty');
      assert.equal(bobLoaded.details.name, '');
      assert.equal(bobLoaded.details.occupation, '');
    });
  });
} finally {
  delete globalThis.window;
  clearProfileCache();
  await env.cleanup();
  console.log(`Completed ${passed} profile security and persistence cases.`);
}
