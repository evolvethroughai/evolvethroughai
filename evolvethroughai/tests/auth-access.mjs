// Local DOM/SDK fixtures only: no Firebase credentials, Google popup or real SMS.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const require = createRequire(import.meta.url);
const tools = process.env.ENQUIRY_TEST_TOOLS ? createRequire(resolve(process.env.ENQUIRY_TEST_TOOLS, 'package.json')) : require;
const { JSDOM } = tools('jsdom');
const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost:3000/' });
for (const key of ['window','document','HTMLElement','HTMLInputElement','Element','MouseEvent','Event','FormData','location','history']) Object.defineProperty(globalThis, key, { value: dom.window[key], configurable: true });
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.requestAnimationFrame = callback => setTimeout(callback, 0);
globalThis.cancelAnimationFrame = clearTimeout;
dom.window.scrollTo = () => {};
dom.window.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
dom.window.HTMLDialogElement.prototype.close = function () { this.open = false; this.dispatchEvent(new Event('close')); };
const React = require('react'), { createRoot } = require('react-dom/client'), { build } = require('esbuild');
async function compile(contents, plugins = [], define = {}) {
  const output = await build({ stdin: { contents, resolveDir: process.cwd(), loader: 'tsx' }, bundle: true, write: false,
    format: 'cjs', platform: 'node', jsx: 'automatic', external: ['react','react/jsx-runtime'], loader: { '.css': 'empty' }, plugins, define });
  const module = { exports: {} }; new Function('require','module','exports', output.outputFiles[0].text)(require,module,module.exports); return module.exports;
}
const fixturePlugin = { name: 'auth-fixtures', setup(build) {
  build.onResolve({ filter: /\/firebaseClient$/ }, () => ({ path: 'client', namespace: 'fixture' }));
  build.onLoad({ filter: /.*/, namespace: 'fixture' }, () => ({ contents: `
    export const firebaseConfigured=true;
    export async function firebaseServices(){const f=globalThis.__authFixture;f.initializations++;if(f.initFailures-->0)throw new Error('fixture init failed');return {auth:f.auth,authApi:f.authApi};}
    export const accountError=e=>e.code==='auth/popup-closed-by-user'?'Sign-in was cancelled.': 'Fixture account failure';
    export function clearProfileSessionCache(){globalThis.__authFixture.profileCacheCleared++;}
    export async function loadProfile(user){const f=globalThis.__authFixture;f.profileLoads++;if(f.profileLoadError)throw f.profileLoadError;return f.profiles[user.uid]??{details:{name:'',dateOfBirth:'',gender:'',occupation:'',location:''},source:'empty',hasCloudRecord:false};}
    export async function saveProfile(input,user){const f=globalThis.__authFixture;f.profileSaves++;if(f.profileSaveError)throw f.profileSaveError;const prev=f.profiles[user.uid];const unchanged=prev?.hasCloudRecord&&JSON.stringify(prev.details)===JSON.stringify(input);if(!unchanged)f.profiles[user.uid]={details:{...input},source:'cloud',hasCloudRecord:true};return {saved:!unchanged,details:{...input}};}
    export async function saveConversation(input,user){globalThis.__authFixture.saved.push({input,user});}
  ` }));
} };
const components = await compile(`export {AccountProvider,useAccount,AccountButton} from './src/auth/ConversationAccess';export {usePathwayNavigation,readPathway,pathwaySlugs} from './src/components/usePathwayNavigation';export {canSendEnquiry,hasGoogleEnquiryIdentity} from './src/auth/authPolicy';`, [fixturePlugin]);
const { AccountProvider, useAccount, AccountButton, usePathwayNavigation, canSendEnquiry, hasGoogleEnquiryIdentity } = components;
const pause = () => new Promise(resolve => setTimeout(resolve, 5));
const google = (uid='google-user') => ({ uid, email: uid+'@example.test', emailVerified: true, displayName: 'Test User',
  providerData: [{ providerId: 'google.com' }],
  getIdTokenResult: async () => ({ claims: { email: uid+'@example.test', email_verified: true, firebase: { sign_in_provider: 'google.com' } } }) });
const phone = (uid='phone-user', linked=false) => ({ ...google(uid), email: linked ? uid+'@example.test' : null, emailVerified: linked,
  phoneNumber: '+16505550123', providerData: linked ? [{ providerId: 'google.com' }, { providerId:'phone' }] : [{ providerId:'phone' }],
  getIdTokenResult: async () => ({ claims: { ...(linked ? { email: uid+'@example.test', email_verified: true } : {}), firebase: { sign_in_provider: 'phone' } } }) });
let context, root, route, f, count=0;
function Probe(){context=useAccount();route=usePathwayNavigation();return React.createElement(React.Fragment,null,
  React.createElement(AccountButton),React.createElement('a',{id:'path',href:'/?pathway=masterclass'},'Pathway'),
  React.createElement('a',{id:'invalid-path',href:'/?pathway=unknown'},'Invalid'),React.createElement('div',{'data-route':route??'home'}));}
async function act(action){await React.act(async()=>{await action();await pause();});}
async function emit(user){f.auth.currentUser=user;await act(async()=>{for(const listener of f.listeners)listener(user);});}
async function mount(user=null, initFailures=0){
  history.replaceState(null,'','/');
  f={auth:{currentUser:user},listeners:new Set(),initializations:0,initFailures,saved:[],popupCount:0,signoutCount:0,profileLoads:0,profileSaves:0,profileCacheCleared:0,profiles:{}};
  f.authApi={onIdTokenChanged:(_auth,next,error)=>{f.listeners.add(next);f.observerError=error;queueMicrotask(()=>next(f.auth.currentUser));return ()=>f.listeners.delete(next);},
    GoogleAuthProvider: class{setCustomParameters(value){assert.equal(value.prompt,'select_account');}},
    signInWithPopup:async()=>{f.popupCount++;if(f.popup)return f.popup();const user=google();f.auth.currentUser=user;for(const listener of f.listeners)listener(user);return {user};},
    signOut:async()=>{f.signoutCount++;if(f.logoutError)throw f.logoutError;f.auth.currentUser=null;for(const listener of f.listeners)listener(null);},
  };
  globalThis.__authFixture=f;root=createRoot(document.getElementById('root'));await act(()=>root.render(React.createElement(AccountProvider,null,React.createElement(Probe))));
}
async function unmount(){if(root)await act(()=>root.unmount());root=null;}
async function check(name, action){dom.window.localStorage.clear();try{await action();count++;console.log('PASS '+name);}finally{await unmount();dom.window.localStorage.clear();}}
const text=()=>document.body.textContent;
const button=label=>[...document.querySelectorAll('button')].find(x=>x.textContent.includes(label));
const click=element=>act(()=>element.click());
async function openRequest(){await act(()=>context.requestConversation({kind:'learning',topic:'Cloud engineering'}));}
async function type(selector,value){await act(()=>{const el=document.querySelector(selector);const proto=el.tagName==='SELECT'?dom.window.HTMLSelectElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(proto,'value').set.call(el,value);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));});}
const submit=selector=>act(()=>document.querySelector(selector).dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})));
try{
  await test('Google-only auth component and policy regressions',async()=>{
    await check('Google eligibility checks actual token provider, not linked providers',async()=>{
      assert.equal(await canSendEnquiry(google()),true);assert.equal(await canSendEnquiry(phone()),false);assert.equal(await canSendEnquiry(phone('linked',true)),false);
      assert.equal(hasGoogleEnquiryIdentity(google(),{email:'other@example.test',email_verified:true,firebase:{sign_in_provider:'google.com'}}),false);
      assert.equal(await canSendEnquiry({...google(),emailVerified:false}),false);
      await assert.rejects(canSendEnquiry({...google(),getIdTokenResult:async()=>{throw Error('offline');}}),/offline/);
    });
    await check('login dialog uses Google-only flow without phone OTP or reCAPTCHA UI',async()=>{
      await mount();await act(()=>context.openLogin());
      assert.ok(button('Continue with Google'));
      assert.equal(document.querySelector('.phone-signin'),null);
      assert.equal(document.querySelector('input[type=tel]'),null);
      assert.equal(document.querySelector('input[autocomplete=one-time-code]'),null);
      assert.doesNotMatch(text(),/Continue with phone|verification SMS|phone OTP/i);
    });
    await check('restored Google session enables enquiry; consent required and email link present',async()=>{
      await mount(google());assert.equal(context.ready,true);await openRequest();
      assert.ok(document.querySelector('input[name=phone]'));
      assert.ok(document.querySelector('a[href="mailto:evolvethroughai@gmail.com"]'));
      await submit('.enquiry-form');assert.equal(f.saved.length,0);
    });
    await check('visitor can interact with conditional form before login and draft survives sign-in without prefill overwrite',async()=>{
      await mount();
      await openRequest();
      await type('input[name=name]','Custom Visitor Name');
      await type('input[name=phone]','+91 9876543210');
      await click(button('Both'));
      assert.ok(document.querySelector('input[autocomplete="organization"]'));
      assert.match(text(),/Forward Deployed Engineering & Applied AI/);
      assert.match(text(),/AI Agents & Assistants/);
      await click(button('Continue with Google to submit'));
      assert.ok(context.user);
      assert.equal(document.querySelector('input[name=name]').value,'Custom Visitor Name');
      assert.equal(document.querySelector('input[name=contactEmail]').value,'google-user@example.test');
    });
    await check('existing phone-only session is blocked without deleting stored user data',async()=>{
      dom.window.localStorage.setItem('evolve-through-ai:profile:v1:phone-user',JSON.stringify({name:'Existing User',dateOfBirth:'',gender:''}));
      await mount(phone('phone-user',false));
      assert.equal(context.user,null);assert.equal(f.signoutCount,1);
      await click(document.getElementById('path'));assert.equal(route,null);
      await openRequest();assert.equal(document.querySelector('button[type=submit]'),null);
      assert.ok(dom.window.localStorage.getItem('evolve-through-ai:profile:v1:phone-user')?.includes('Existing User'));
    });
    await check('linked phone session is blocked from pathways and enquiries and signs out locally',async()=>{
      await mount(phone('linked',true));
      assert.equal(context.user,null);assert.equal(f.signoutCount,1);
      await click(document.getElementById('path'));assert.equal(route,null);
      await openRequest();assert.equal(document.querySelector('button[type=submit]'),null);
      await click(button('Continue with Google'));assert.ok(context.user);
    });
    await check('unverified Google session is blocked and signed out locally',async()=>{
      await mount({...google('unverified'),emailVerified:false});
      assert.equal(context.user,null);assert.equal(f.signoutCount,1);
      await click(document.getElementById('path'));assert.equal(route,null);
    });
    await check('Google session resumes pathway once; logout removes access',async()=>{
      await mount();await click(document.getElementById('path'));assert.equal(route,null);
      await emit(google());assert.equal(route,0);await act(()=>context.logout());assert.equal(route,null);assert.equal(context.user,null);assert.equal(f.signoutCount,1);
    });
    await check('Google popup resumes pending pathway and updates session',async()=>{
      await mount();await click(document.getElementById('path'));await click(button('Continue with Google'));assert.equal(route,0);assert.equal(f.popupCount,1);assert.equal(context.ready,true);
    });
    await check('cancelled popup preserves guest and allows retry',async()=>{
      await mount();await act(()=>context.openLogin());f.popup=async()=>{throw {code:'auth/popup-closed-by-user'};};await click(button('Continue with Google'));
      assert.equal(context.user,null);assert.match(text(),/cancelled/);f.popup=null;await click(button('Continue with Google'));assert.ok(context.user);
    });
    await check('initial SDK failure recovers after successful sign-in',async()=>{
      await mount(null,1);assert.equal(context.ready,true);await act(()=>context.openLogin());await click(button('Continue with Google'));
      assert.ok(context.user);assert.equal(context.ready,true);await openRequest();assert.ok(document.querySelector('button[type=submit]'));
    });
    await check('token refresh/provider change to phone revokes session, pathway and enquiry form',async()=>{
      await mount(google('same'));await click(document.getElementById('path'));assert.equal(route,0);
      await openRequest();assert.ok(document.querySelector('button[type=submit]'));
      await emit(phone('same',true));
      assert.equal(context.user,null);assert.equal(route,null);assert.equal(document.querySelector('button[type=submit]'),null);
      assert.equal(f.signoutCount,1);assert.match(text(),/verified Google/i);
    });
    await check('late Google token result cannot override a newer phone session',async()=>{
      await mount();let finish;const user={...google(),getIdTokenResult:()=>new Promise(resolve=>{finish=resolve;})};
      await emit(user);await emit(phone('linked',true));await act(()=>finish({claims:{email:user.email,email_verified:true,firebase:{sign_in_provider:'google.com'}}}));
      assert.equal(context.user,null);await openRequest();assert.equal(document.querySelector('button[type=submit]'),null);
    });
    await check('token lookup failure fails closed for pathways and enquiries without wiping session',async()=>{
      await mount({...google(),getIdTokenResult:async()=>{throw Error('offline');}});
      assert.equal(context.user,null);assert.equal(f.signoutCount,0);
      await click(document.getElementById('path'));assert.equal(route,null);
      await openRequest();assert.equal(document.querySelector('button[type=submit]'),null);
    });
    await check('remote session removal removes pathway access',async()=>{
      await mount(google());await click(document.getElementById('path'));assert.equal(route,0);await emit(null);assert.equal(route,null);
    });
    await check('logout failure does not claim signed out',async()=>{
      await mount(google());f.logoutError={code:'auth/network-request-failed'};await act(()=>context.logout());assert.ok(context.user);assert.match(text(),/Fixture account failure/);
    });
    await check('closed login dialog cancels pending action',async()=>{
      await mount();let ran=0;await act(()=>context.requireLogin(()=>ran++));await click(document.querySelector('[aria-label="Close account dialog"]'));await emit(google());assert.equal(ran,0);
    });
    await check('auth operation lock prevents overlapping Google and logout',async()=>{
      await mount();await act(()=>context.openLogin());let finish;f.popup=()=>new Promise(resolve=>{finish=resolve;});await click(button('Continue with Google'));
      await act(()=>context.logout());assert.equal(f.signoutCount,0);assert.ok(document.querySelector('[aria-label="Close account dialog"]').disabled);
      await act(()=>finish({user:google()}));assert.ok(context.user);
    });
    await check('observer error fails closed and successful login reconnects',async()=>{
      await mount(google());await act(()=>f.observerError({code:'auth/network-request-failed'}));assert.equal(context.user,null);await act(()=>context.openLogin());await click(button('Continue with Google'));assert.ok(context.user);
    });
    await check('AccountProfile displays Google-only account info without phone-OTP text',async()=>{
      await mount(google());
      assert.equal(f.profileLoads,0);
      await act(()=>context.openLogin());
      assert.equal(f.profileLoads,1);
      assert.match(text(),/Google account/);
      await click(button('Account settings'));
      assert.match(text(),/Manage Google account/);
      assert.doesNotMatch(text(),/Phone OTP|Phone account|Phone sign-in/i);
    });
    await check('AccountProfile loads once, saves all 5 fields, skips unchanged save, and isolates accounts',async()=>{
      await mount(google('alice'));
      await act(()=>context.openLogin());
      assert.equal(f.profileLoads,1);
      await click(document.querySelector('[aria-label="Close account dialog"]'));
      await act(()=>context.openLogin());
      assert.equal(f.profileLoads,1);
      await click(document.querySelector('[aria-label="Edit profile details"]'));
      await type('input[autocomplete="name"]','Alice Cloud');
      await type('input[type="date"]','1996-08-15');
      await type('select','female');
      await type('input[autocomplete="organization-title"]','Platform Engineer');
      await type('input[autocomplete="address-level2"]','Bengaluru');
      await submit('.account-profile-edit');
      assert.equal(f.profileSaves,1);
      assert.match(text(),/Profile details saved to your account/);
      assert.match(text(),/Platform Engineer/);
      assert.match(text(),/Bengaluru/);
      await click(document.querySelector('[aria-label="Edit profile details"]'));
      await submit('.account-profile-edit');
      assert.match(text(),/No changes to save/);
      assert.equal(f.profiles.alice.details.occupation,'Platform Engineer');
      await act(()=>context.logout());
      assert.ok(f.profileCacheCleared>0);
      await emit(google('bob'));
      await act(()=>context.openLogin());
      assert.doesNotMatch(text(),/Platform Engineer|Bengaluru|Alice Cloud/);
    });
    await check('AccountProfile shows load/save errors safely and prevents overwriting unreadable cloud data',async()=>{
      await mount(google('alice'));
      f.profileLoadError={code:'permission-denied'};
      await act(()=>context.openLogin());
      assert.match(text(),/not enabled on the server yet/);
      assert.equal(document.querySelector('[aria-label="Edit profile details"]').disabled,true);
      await unmount();
      await mount(google('alice'));
      await act(()=>context.openLogin());
      await click(document.querySelector('[aria-label="Edit profile details"]'));
      await type('input[autocomplete="organization-title"]','SRE');
      f.profileSaveError={code:'unavailable'};
      await submit('.account-profile-edit');
      assert.match(text(),/connection failed/i);
      assert.ok(document.querySelector('.account-profile-edit'));
    });
    await check('invalid pathway does not prompt sign-in; valid route parsing unchanged',async()=>{
      await mount();await click(document.getElementById('invalid-path'));assert.equal(document.querySelector('dialog').open,false);assert.equal(route,null);
      components.pathwaySlugs.forEach((slug,i)=>assert.equal(components.readPathway('?pathway='+slug),i));
    });
  });
}finally{await unmount();dom.window.close();console.log(`Completed ${count} local auth/component cases.`);}
