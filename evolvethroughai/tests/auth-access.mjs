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
    export async function saveConversation(input,user){globalThis.__authFixture.saved.push({input,user});}
  ` }));
} };
const components = await compile(`export {AccountProvider,useAccount,AccountButton} from './src/auth/ConversationAccess';export {usePathwayNavigation,readPathway,pathwaySlugs} from './src/components/usePathwayNavigation';export {canSendEnquiry,hasGoogleEnquiryIdentity} from './src/auth/authPolicy';`, [fixturePlugin]);
const { AccountProvider, useAccount, AccountButton, usePathwayNavigation, canSendEnquiry, hasGoogleEnquiryIdentity } = components;
const pause = () => new Promise(resolve => setTimeout(resolve, 5));
const google = (uid='google-user') => ({ uid, email: uid+'@example.test', emailVerified: true, displayName: 'Test User',
  getIdTokenResult: async () => ({ claims: { email: uid+'@example.test', email_verified: true, firebase: { sign_in_provider: 'google.com' } } }) });
const phone = (uid='phone-user', linked=false) => ({ ...google(uid), email: linked ? uid+'@example.test' : null, emailVerified: linked,
  phoneNumber: '+16505550123', providerData: [{ providerId: 'google.com' },{ providerId:'phone' }],
  getIdTokenResult: async () => ({ claims: { email: uid+'@example.test', email_verified: true, firebase: { sign_in_provider: 'phone' } } }) });
let context, root, route, f, count=0;
function Probe(){context=useAccount();route=usePathwayNavigation();return React.createElement(React.Fragment,null,
  React.createElement(AccountButton),React.createElement('a',{id:'path',href:'/?pathway=masterclass'},'Pathway'),
  React.createElement('a',{id:'invalid-path',href:'/?pathway=unknown'},'Invalid'),React.createElement('div',{'data-route':route??'home'}));}
async function act(action){await React.act(async()=>{await action();await pause();});}
async function emit(user){f.auth.currentUser=user;await act(async()=>{for(const listener of f.listeners)listener(user);});}
async function mount(user=null, initFailures=0){
  history.replaceState(null,'','/');
  f={auth:{currentUser:user},listeners:new Set(),initializations:0,initFailures,saved:[],popupCount:0,smsCount:0,verifyCount:0,clearCount:0,signoutCount:0};
  f.authApi={onIdTokenChanged:(_auth,next,error)=>{f.listeners.add(next);f.observerError=error;queueMicrotask(()=>next(f.auth.currentUser));return ()=>f.listeners.delete(next);},
    GoogleAuthProvider: class{setCustomParameters(value){assert.equal(value.prompt,'select_account');}},
    signInWithPopup:async()=>{f.popupCount++;if(f.popup)return f.popup();const user=google();f.auth.currentUser=user;for(const listener of f.listeners)listener(user);return {user};},
    signOut:async()=>{f.signoutCount++;if(f.logoutError)throw f.logoutError;f.auth.currentUser=null;for(const listener of f.listeners)listener(null);},
    RecaptchaVerifier:class{constructor(_auth,element,options){assert.ok(element);assert.equal(options.size,'normal');}clear(){f.clearCount++;}},
    signInWithPhoneNumber:async(_auth,number,verifier)=>{f.smsCount++;assert.equal(number,'+16505550123');assert.ok(verifier);if(f.smsError)throw f.smsError;return {confirm:async(code)=>{
      f.verifyCount++;if(f.codeError)throw f.codeError;if(code!=='123456')throw {code:'auth/invalid-verification-code'};
      const user=phone();f.auth.currentUser=user;for(const listener of f.listeners)listener(user);return {user};
    }};},
  };
  globalThis.__authFixture=f;root=createRoot(document.getElementById('root'));await act(()=>root.render(React.createElement(AccountProvider,null,React.createElement(Probe))));
}
async function unmount(){if(root)await act(()=>root.unmount());root=null;}
async function check(name, action){try{await action();count++;console.log('PASS '+name);}finally{await unmount();}}
const text=()=>document.body.textContent;
const button=label=>[...document.querySelectorAll('button')].find(x=>x.textContent.includes(label));
const click=element=>act(()=>element.click());
async function openRequest(){await act(()=>context.requestConversation({kind:'learning',topic:'Cloud engineering'}));}
async function type(selector,value){await act(()=>{const el=document.querySelector(selector);Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,value);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));});}
const submit=selector=>act(()=>document.querySelector(selector).dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})));
async function phoneStart(){await act(()=>context.openLogin());document.querySelector('details').open=true;await type('input[type=tel]','+1 (650) 555-0123');await click(document.querySelector('.phone-signin input[type=checkbox]'));}
try{
  await test('Step 7C actual component and SDK-wrapper regressions',async()=>{
    await check('Google eligibility checks actual token provider, not linked providers',async()=>{
      assert.equal(await canSendEnquiry(google()),true);assert.equal(await canSendEnquiry(phone()),false);assert.equal(await canSendEnquiry(phone('linked',true)),false);
      assert.equal(hasGoogleEnquiryIdentity(google(),{email:'other@example.test',email_verified:true,firebase:{sign_in_provider:'google.com'}}),false);
      assert.equal(await canSendEnquiry({...google(),emailVerified:false}),false);
      await assert.rejects(canSendEnquiry({...google(),getIdTokenResult:async()=>{throw Error('offline');}}),/offline/);
    });
    await check('restored Google session enables enquiry; consent required',async()=>{
      await mount(google());assert.equal(context.ready,true);await openRequest();assert.ok(document.querySelector('textarea[name=message]'));
      await submit('dialog form');assert.equal(f.saved.length,0);
    });
    await check('linked phone session gets Google guidance, no enquiry form',async()=>{
      await mount(phone('linked',true));await openRequest();assert.match(text(),/Phone sign-in can open learning pathways/);assert.equal(document.querySelector('textarea'),null);
    });
    await check('phone session resumes pathway once; logout removes access',async()=>{
      await mount();await click(document.getElementById('path'));assert.equal(route,null);
      await emit(phone());assert.equal(route,0);await act(()=>context.logout());assert.equal(route,null);assert.equal(context.user,null);assert.equal(f.signoutCount,1);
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
      assert.ok(context.user);assert.equal(context.ready,true);await openRequest();assert.ok(document.querySelector('textarea'));
    });
    await check('token refresh/provider change withdraws Google eligibility',async()=>{
      await mount(google('same'));await openRequest();assert.ok(document.querySelector('textarea'));await emit(phone('same',true));assert.equal(document.querySelector('textarea'),null);assert.match(text(),/verified Google account/);
    });
    await check('late Google token result cannot override a newer phone session',async()=>{
      await mount();let finish;const user={...google(),getIdTokenResult:()=>new Promise(resolve=>{finish=resolve;})};
      await emit(user);await emit(phone('linked',true));await act(()=>finish({claims:{email:user.email,email_verified:true,firebase:{sign_in_provider:'google.com'}}}));
      await openRequest();assert.equal(document.querySelector('textarea'),null);assert.match(text(),/Phone sign-in can open learning pathways/);
    });
    await check('token lookup failure keeps enquiries unavailable',async()=>{
      await mount({...google(),getIdTokenResult:async()=>{throw Error('offline');}});await openRequest();assert.equal(document.querySelector('textarea'),null);assert.match(text(),/verified Google account/);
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
    await check('auth operation lock prevents overlapping Google, phone and logout',async()=>{
      await mount();await phoneStart();let finish;f.popup=()=>new Promise(resolve=>{finish=resolve;});await click(button('Continue with Google'));
      await submit('.phone-signin form');await act(()=>context.logout());assert.equal(f.smsCount,0);assert.equal(f.signoutCount,0);assert.ok(document.querySelector('[aria-label="Close account dialog"]').disabled);
      await act(()=>finish({user:google()}));
    });
    await check('phone requires SMS consent and normalizes E.164',async()=>{
      await mount();await act(()=>context.openLogin());await type('input[type=tel]','+1 (650) 555-0123');await submit('.phone-signin form');assert.equal(f.smsCount,0);
      await click(document.querySelector('.phone-signin input[type=checkbox]'));await submit('.phone-signin form');assert.equal(f.smsCount,1);assert.match(text(),/Verification code sent/);
    });
    await check('invalid phone rejected before SDK',async()=>{
      await mount();await phoneStart();await type('input[type=tel]','123');await submit('.phone-signin form');assert.equal(f.smsCount,0);assert.match(text(),/country code/);
    });
    await check('OTP wrong-code feedback then correct OTP signs in',async()=>{
      await mount();await phoneStart();await submit('.phone-signin form');await type('input[autocomplete=one-time-code]','111111');await submit('.phone-signin form');assert.match(text(),/incorrect/);
      await type('input[autocomplete=one-time-code]','123456');await submit('.phone-signin form');assert.ok(context.user?.phoneNumber);assert.ok(f.clearCount>0);
      await openRequest();assert.equal(document.querySelector('textarea'),null);assert.match(text(),/Phone sign-in can open learning pathways/);
    });
    await check('expired OTP resets verifier and allows a fresh request',async()=>{
      await mount();await phoneStart();await submit('.phone-signin form');f.codeError={code:'auth/code-expired'};await type('input[autocomplete=one-time-code]','123456');await submit('.phone-signin form');assert.match(text(),/expired/);assert.ok(document.querySelector('input[type=tel]'));assert.ok(f.clearCount>0);
    });
    for(const code of ['auth/quota-exceeded','auth/billing-not-enabled','auth/operation-not-allowed','auth/too-many-requests'])await check('SMS failure '+code,async()=>{
      await mount();await phoneStart();f.smsError={code};await submit('.phone-signin form');assert.ok(document.querySelector('.phone-signin [role=alert]'));assert.equal(context.user,null);assert.ok(f.clearCount>0);
    });
    await check('observer error fails closed and successful login reconnects',async()=>{
      await mount(google());await act(()=>f.observerError({code:'auth/network-request-failed'}));assert.equal(context.user,null);await act(()=>context.openLogin());await click(button('Continue with Google'));assert.ok(context.user);
    });
    await check('invalid pathway does not prompt sign-in; valid route parsing unchanged',async()=>{
      await mount();await click(document.getElementById('invalid-path'));assert.equal(document.querySelector('dialog').open,false);assert.equal(route,null);
      components.pathwaySlugs.forEach((slug,i)=>assert.equal(components.readPathway('?pathway='+slug),i));
    });
  });
}finally{await unmount();dom.window.close();console.log(`Completed ${count} local auth/component cases.`);}
