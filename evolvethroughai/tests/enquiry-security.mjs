// Emulator only. Install test tools outside the app and set ENQUIRY_TEST_TOOLS.
// Run against a demo project; no production credentials or .env files are read.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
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
const built = await build({ entryPoints: [resolve('src/auth/enquirySubmission.ts')], bundle: true, write: false, format: 'esm', platform: 'node' });
const { submitEnquiry } = await import(`data:text/javascript;base64,${Buffer.from(built.outputFiles[0].text).toString('base64')}`);
const env = await initializeTestEnvironment({ projectId: 'demo-evolve-step7b', firestore: {
  host: hostname, port: Number(port), rules: readFileSync('firestore.rules', 'utf8').replace(/^\uFEFF/, ''),
} });
const email = uid => `${uid}@example.test`;
const dbFor = (uid, claims = {}) => env.authenticatedContext(uid, {
  email: email(uid), email_verified: true, firebase: { sign_in_provider: 'google.com' }, ...claims,
}).firestore();
const hash = 'a'.repeat(64);
const input = () => ({ id: randomUUID(), kind: 'learning', topic: 'Cloud engineering', name: 'Test Learner', organization: '', message: 'Please explain the program.', experience: 'Working professional', budget: null });
function batchFor(db, uid, item = input(), options = {}) {
  const conv = { uid, email: email(uid), name: item.name, organization: item.organization,
    kind: item.kind, topic: item.topic, message: item.message, experience: item.experience,
    budget: item.budget, consent: true, status: 'new', createdAt: api.serverTimestamp(), requestHash: hash, ...options.conv };
  const receipt = { uid, requestHash: hash, createdAt: api.serverTimestamp(), ...options.receipt };
  const limit = { uid, conversationId: item.id, lastAt: api.serverTimestamp(), ...options.limit };
  const batch = api.writeBatch(db);
  const parts = options.parts ?? ['conversation', 'receipt', 'limit'];
  if (parts.includes('conversation')) batch.set(api.doc(db, 'conversations', item.id), conv);
  if (parts.includes('receipt')) batch.set(api.doc(db, 'enquiryReceipts', options.receiptOwner ?? uid, 'requests', item.id), receipt);
  if (parts.includes('limit')) batch.set(api.doc(db, 'enquiryLimits', options.limitOwner ?? uid), limit);
  return { commit: () => batch.commit(), item };
}
async function admin(action) { let result; await env.withSecurityRulesDisabled(async context => { result = await action(context.firestore()); }); return result; }
async function count() { return admin(async db => (await api.getDocs(api.collection(db, 'conversations'))).size); }
async function ageLimit(uid, seconds) {
  await admin(db => api.updateDoc(api.doc(db, 'enquiryLimits', uid), { lastAt: api.Timestamp.fromMillis(Date.now() - seconds * 1000) }));
}
let passed = 0;
async function check(name, action) {
  await env.clearFirestore();
  await action();
  passed++;
  console.log(`PASS ${name}`);
}
try {
  await test('Step 7B emulator security and recovery', async () => {
    await check('valid atomic Google enquiry and owner-only receipt', async () => {
      const db = dbFor('alice'), item = input();
      await assertSucceeds(batchFor(db, 'alice', item).commit());
      const receipt = await api.getDoc(api.doc(db, 'enquiryReceipts', 'alice', 'requests', item.id));
      assert.deepEqual(Object.keys(receipt.data()).sort(), ['createdAt', 'requestHash', 'uid']);
      assert.equal(await count(), 1);
    });
    for (const [name, dbFactory] of [
      ['anonymous', () => env.unauthenticatedContext().firestore()],
      ['unverified Google', () => dbFor('alice', { email_verified: false })],
      ['phone', () => dbFor('alice', { firebase: { sign_in_provider: 'phone' } })],
      ['password', () => dbFor('alice', { firebase: { sign_in_provider: 'password' } })],
    ]) await check(`deny ${name}`, () => assertFails(batchFor(dbFactory(), 'alice').commit()));
    for (const [name, options] of [
      ['conversation alone', { parts: ['conversation'] }],
      ['receipt alone', { parts: ['receipt'] }],
      ['limiter alone', { parts: ['limit'] }],
      ['missing limiter', { parts: ['conversation', 'receipt'] }],
      ['missing receipt', { parts: ['conversation', 'limit'] }],
      ['missing enquiry', { parts: ['receipt', 'limit'] }],
      ['forged uid', { conv: { uid: 'bob' } }],
      ['forged email', { conv: { email: 'bob@example.test' } }],
      ['forged receipt uid', { receipt: { uid: 'bob' } }],
      ['another owner receipt', { receiptOwner: 'bob' }],
      ['another owner limiter', { limitOwner: 'bob' }],
      ['mismatched receipt hash', { receipt: { requestHash: 'b'.repeat(64) } }],
      ['malformed hash', { conv: { requestHash: 'bad' }, receipt: { requestHash: 'bad' } }],
      ['extra receipt data', { receipt: { message: 'not allowed' } }],
      ['extra enquiry field', { conv: { admin: true } }],
      ['extra limiter field', { limit: { bypass: true } }],
      ['wrong limiter reference', { limit: { conversationId: randomUUID() } }],
      ['forged enquiry time', { conv: { createdAt: api.Timestamp.fromMillis(0) } }],
      ['forged receipt time', { receipt: { createdAt: api.Timestamp.fromMillis(0) } }],
      ['forged limiter time', { limit: { lastAt: api.Timestamp.fromMillis(0) } }],
      ['no consent', { conv: { consent: false } }],
      ['wrong status', { conv: { status: 'approved' } }],
      ['wrong kind', { conv: { kind: 'admin' } }],
      ['invalid budget', { conv: { budget: 1 } }],
      ['fractional budget', { conv: { budget: 10000.5 } }],
    ]) await check(`deny ${name}`, async () => {
      await assertFails(batchFor(dbFor('alice'), 'alice', input(), options).commit());
      assert.equal(await count(), 0);
    });
    for (const field of ['name', 'topic', 'message']) {
      for (const blank of ['', ' \t\r\n ', '\u00a0\u2003\u202f\ufeff']) {
        await check(`deny blank ${field} ${JSON.stringify(blank)}`, () =>
          assertFails(batchFor(dbFor('alice'), 'alice', input(), { conv: { [field]: blank } }).commit()));
      }
    }
    for (const [field, size] of [['name', 101], ['topic', 201], ['message', 3001], ['organization', 151], ['experience', 101]]) {
      await check(`deny oversized ${field}`, () => assertFails(batchFor(dbFor('alice'), 'alice', input(), { conv: { [field]: 'x'.repeat(size) } }).commit()));
    }
    await check('valid multiline and Unicode content', () => assertSucceeds(batchFor(dbFor('alice'), 'alice', input(), {
      conv: { name: 'A'.repeat(100), topic: 'B'.repeat(200), message: '\nनमस्ते\n', budget: 100000 },
    }).commit()));
    await check('no read/list/update/delete access to enquiries or limiter; receipt isolation', async () => {
      const db = dbFor('alice'), item = input();
      await batchFor(db, 'alice', item).commit();
      for (const ref of [api.doc(db, 'conversations', item.id), api.doc(db, 'enquiryLimits', 'alice')]) {
        await assertFails(api.getDoc(ref)); await assertFails(api.updateDoc(ref, { status: 'changed' })); await assertFails(api.deleteDoc(ref));
      }
      await assertFails(api.getDocs(api.collection(db, 'conversations')));
      await assertFails(api.getDocs(api.collection(db, 'enquiryLimits')));
      const receipt = api.doc(db, 'enquiryReceipts', 'alice', 'requests', item.id);
      await assertFails(api.updateDoc(receipt, { requestHash: 'b'.repeat(64) }));
      await assertFails(api.deleteDoc(receipt));
      await assertFails(api.getDocs(api.collection(db, 'enquiryReceipts', 'alice', 'requests')));
      for (const otherDb of [dbFor('bob'), env.unauthenticatedContext().firestore(), dbFor('alice', { firebase: { sign_in_provider: 'phone' } })]) {
        await assertFails(api.getDoc(api.doc(otherDb, 'enquiryReceipts', 'alice', 'requests', item.id)));
      }
    });
    await check('immediate second enquiry denied; another UID independent', async () => {
      const db = dbFor('alice'); await batchFor(db, 'alice').commit();
      await assertFails(batchFor(db, 'alice').commit());
      await assertSucceeds(batchFor(dbFor('bob'), 'bob').commit()); assert.equal(await count(), 2);
    });
    await check('59-second cooldown denied; 61-second cooldown accepted using server time', async () => {
      const db = dbFor('alice'); await batchFor(db, 'alice').commit();
      await ageLimit('alice', 59); await assertFails(batchFor(db, 'alice').commit());
      await ageLimit('alice', 61); await assertSucceeds(batchFor(db, 'alice').commit());
    });
    await check('receipt cannot be forged from an existing enquiry', async () => {
      const db = dbFor('alice'), item = input(); await batchFor(db, 'alice', item).commit();
      await admin(x => api.deleteDoc(api.doc(x, 'enquiryReceipts', 'alice', 'requests', item.id)));
      await ageLimit('alice', 61);
      await assertFails(batchFor(db, 'alice', item, { parts: ['receipt', 'limit'] }).commit());
    });
    await check('two enquiries in one batch cannot share limiter', async () => {
      const db = dbFor('alice'), a = input(), b = input();
      const writes = []; const realBatch = api.writeBatch(db);
      const recorder = { ...api, writeBatch: () => ({ set: (...args) => writes.push(args), commit: async () => {} }) };
      // Record real client writes to try a malicious multi-enquiry batch.
      await submitEnquiry(db, { ...recorder, getDoc: api.getDocFromServer }, a, { uid: 'alice', email: email('alice') });
      await submitEnquiry(db, { ...recorder, getDoc: api.getDocFromServer }, b, { uid: 'alice', email: email('alice') });
      for (const [ref, data] of writes.filter(([ref]) => ref.path !== 'enquiryLimits/alice')) realBatch.set(ref, data);
      realBatch.set(api.doc(db, 'enquiryLimits', 'alice'), { uid: 'alice', conversationId: b.id, lastAt: api.serverTimestamp() });
      await assertFails(realBatch.commit()); assert.equal(await count(), 0);
    });
    await check('six simultaneous new submissions: exactly one accepted', async () => {
      const results = await Promise.allSettled(Array.from({ length: 6 }, () => batchFor(dbFor('alice'), 'alice').commit()));
      assert.equal(results.filter(x => x.status === 'fulfilled').length, 1); assert.equal(await count(), 1);
    });
    const clientApi = { ...api, getDoc: api.getDocFromServer };
    await check('client same-ID retries do not duplicate; changed payload cannot be acknowledged', async () => {
      const db = dbFor('alice'), item = input(), user = { uid: 'alice', email: email('alice') };
      await submitEnquiry(db, clientApi, item, user); await submitEnquiry(db, clientApi, item, user);
      await assert.rejects(submitEnquiry(db, clientApi, { ...item, message: 'Edited request' }, user), /earlier version/);
      assert.equal(await count(), 1);
    });
    await check('client concurrent same-ID submissions recover to one enquiry', async () => {
      const item = input(), user = { uid: 'alice', email: email('alice') };
      await Promise.all(Array.from({ length: 4 }, () => submitEnquiry(dbFor('alice'), clientApi, item, user)));
      assert.equal(await count(), 1);
    });
    await check('lost acknowledgement after actual emulator commit recovers from receipt', async () => {
      const db = dbFor('alice'), item = input();
      const lostAckApi = { ...clientApi, writeBatch: db => {
        const batch = api.writeBatch(db);
        return { set: (...args) => batch.set(...args), commit: async () => {
          await batch.commit(); throw Object.assign(new Error('Simulated lost acknowledgement'), { code: 'unavailable' });
        } };
      } };
      await submitEnquiry(db, lostAckApi, item, { uid: 'alice', email: email('alice') });
      assert.equal(await count(), 1);
    });
    await check('commit and receipt network failure never show success; later retry confirms once', async () => {
      const db = dbFor('alice'), item = input(), user = { uid: 'alice', email: email('alice') }; let committed = false;
      const offline = () => Object.assign(new Error('Simulated network failure'), { code: 'unavailable' });
      const failingApi = { ...clientApi,
        getDoc: ref => committed ? Promise.reject(offline()) : api.getDocFromServer(ref),
        writeBatch: db => { const batch = api.writeBatch(db); return { set: (...args) => batch.set(...args), commit: async () => {
          await batch.commit(); committed = true; throw offline();
        } }; },
      };
      await assert.rejects(submitEnquiry(db, failingApi, item, user), /network/);
      await submitEnquiry(db, clientApi, item, user); assert.equal(await count(), 1);
    });
    await check('failure before commit permits same-ID retry without duplicate', async () => {
      const db = dbFor('alice'), item = input(), user = { uid: 'alice', email: email('alice') };
      const failingApi = { ...clientApi, writeBatch: () => ({ set: () => {}, commit: async () => {
        throw Object.assign(new Error('Before commit'), { code: 'unavailable' });
      } }) };
      await assert.rejects(submitEnquiry(db, failingApi, item, user), /Before commit/);
      assert.equal(await count(), 0); await submitEnquiry(db, clientApi, item, user); assert.equal(await count(), 1);
    });
    await check('client rate-limit denial remains failure with no receipt', async () => {
      const db = dbFor('alice'), user = { uid: 'alice', email: email('alice') };
      await submitEnquiry(db, clientApi, input(), user);
      await assert.rejects(submitEnquiry(db, clientApi, input(), user), { code: 'permission-denied' });
      assert.equal(await count(), 1);
    });
    await check('installed app Firestore Lite SDK submits and recovers lost acknowledgement', async () => {
      const apps = require('firebase/app'), lite = require('firebase/firestore/lite');
      const app = apps.initializeApp({ projectId: 'demo-evolve-step7b', apiKey: 'emulator-only' }, 'enquiry-lite-test');
      const db = lite.getFirestore(app);
      lite.connectFirestoreEmulator(db, hostname, Number(port), { mockUserToken: {
        sub: 'alice', email: email('alice'), email_verified: true, firebase: { sign_in_provider: 'google.com' },
      } });
      try {
        const item = input(), user = { uid: 'alice', email: email('alice') };
        const lostAck = { ...lite, writeBatch: db => { const batch = lite.writeBatch(db); return {
          set: (...args) => batch.set(...args), commit: async () => {
            await batch.commit(); throw Object.assign(new Error('Lost Lite acknowledgement'), { code: 'unavailable' });
          },
        }; } };
        await submitEnquiry(db, lostAck, item, user);
        await submitEnquiry(db, lite, item, user);
        await assert.rejects(submitEnquiry(db, lite, { ...item, topic: 'Edited topic' }, user), /earlier version/);
        assert.equal(await count(), 1);
      } finally { await lite.terminate(db); await apps.deleteApp(app); }
    });
    await check('client rejects blank fields before writing', async () => {
      for (const field of ['name', 'topic', 'message']) await assert.rejects(submitEnquiry(dbFor('alice'), clientApi, {
        ...input(), [field]: '\n\u00a0 ',
      }, { uid: 'alice', email: email('alice') }), /check the enquiry/);
      assert.equal(await count(), 0);
    });
  });
} finally { await env.cleanup(); console.log(`Completed ${passed} isolated security/recovery cases.`); }
