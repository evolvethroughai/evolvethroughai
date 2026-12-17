// Installed Firebase SDK against loopback Auth/Firestore emulators only.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRequire } from 'node:module';
import { randomUUID } from 'node:crypto';
const require=createRequire(import.meta.url),{build}=require('esbuild');
const tools=createRequire(process.env.ENQUIRY_TEST_TOOLS+'/package.json');
const {JSDOM}=tools('jsdom');
const dom=new JSDOM('',{url:'http://localhost:3000'});
for(const key of ['window','document','navigator','location','self'])Object.defineProperty(globalThis,key,{value:key==='self'?dom.window:dom.window[key],configurable:true});
for(const name of ['FIREBASE_AUTH_EMULATOR_HOST','FIRESTORE_EMULATOR_HOST'])if(!/^(127\.0\.0\.1|localhost):\d+$/.test(process.env[name]??''))throw Error('Local emulator required: '+name);
const project='demo-evolve-step7b';
const define={};for(const [key,value] of Object.entries({API_KEY:'emulator-only',AUTH_DOMAIN:project+'.firebaseapp.com',PROJECT_ID:project,STORAGE_BUCKET:'',MESSAGING_SENDER_ID:'',APP_ID:'emulator-only'}))define['import.meta.env.VITE_FIREBASE_'+key]=JSON.stringify(value);
const output=await build({stdin:{contents:"export * from './src/auth/firebaseClient';export {canSendEnquiry} from './src/auth/authPolicy';export {deleteApp} from 'firebase/app';",resolveDir:process.cwd()},bundle:true,write:false,platform:'browser',format:'cjs',define});
const module={exports:{}};new Function('require','module','exports',output.outputFiles[0].text)(require,module,module.exports);
const client=module.exports, {auth,authApi,db,storeApi}=await client.firebaseServices();
authApi.connectAuthEmulator(auth,'http://'+process.env.FIREBASE_AUTH_EMULATOR_HOST,{disableWarnings:true});
const [host,port]=process.env.FIRESTORE_EMULATOR_HOST.split(':');storeApi.connectFirestoreEmulator(db,host,Number(port));
const states=[];const stop=authApi.onIdTokenChanged(auth,user=>states.push(user?.uid??null));
const b64=value=>Buffer.from(JSON.stringify(value)).toString('base64url');
const token=b64({alg:'none',typ:'JWT'})+'.'+b64({iss:'https://accounts.google.com',sub:'step7c-google',aud:project,email:'step7c@example.test',email_verified:true,iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+3600})+'.';
const enquiry=()=>({
  id:randomUUID(),name:'Local Test',contactEmail:'step7c@example.test',phone:'+91 9876543210',location:'Bengaluru',
  preferredContact:'Email',category:'Learning Programmes',selectedPrograms:['Need Guidance'],selectedServices:[],
  learning:{status:'Working Professional',background:'Technical',experienceYears:'1-3 years',roleAndSkills:'',careerGoal:'Local emulator fixture only',timeline:'Within 1 month',notes:''},
  digital:{companyName:'',businessStage:'Startup',yearsInBusiness:'1-3 years',industry:'',operatingMode:'Both',hasExistingPresence:'No',existingUrl:'',challenges:'',budget:'',timeline:'Within 1 month',notes:''},
  consent:true,source:'Emulator',topic:'Emulator enquiry',
});
let cases=0;
async function check(name, action){await action();cases++;console.log('PASS '+name);}
try{await test('Step 7C installed Auth SDK/emulator integration',async()=>{
  await auth.authStateReady();
  await check('Google credential produces verified google.com token',async()=>{
    await authApi.signInWithCredential(auth,authApi.GoogleAuthProvider.credential(token));
    const result=await auth.currentUser.getIdTokenResult();assert.equal(result.claims.firebase.sign_in_provider,'google.com');assert.equal(result.claims.email_verified,true);
  });
  const googleUser=auth.currentUser;
  await check('Google enquiry wrapper preserves atomic submission and receipt',async()=>{
    const item=enquiry();await client.saveConversation(item,googleUser);await client.saveConversation(item,googleUser);
    assert.equal((await storeApi.getDoc(storeApi.doc(db,'enquiryReceipts',googleUser.uid,'requests',item.id))).exists(),true);
  });
  await check('wrapper rejects a stale/different UID',async()=>{
    await assert.rejects(client.saveConversation(enquiry(),{...googleUser,uid:'not-current-user'}),/verified Google/);
  });
  await check('Google profile persists and loads across cache clear',async()=>{
    await client.saveProfile({name:'Emulator User',dateOfBirth:'1995-04-20',gender:'prefer-not-to-say',occupation:'Cloud Architect',location:'Pune'},googleUser);
    client.clearProfileSessionCache();
    const loaded=await client.loadProfile(googleUser);
    assert.equal(loaded.source,'cloud');assert.equal(loaded.details.occupation,'Cloud Architect');assert.equal(loaded.details.location,'Pune');
  });
  await check('token refresh and logout update SDK session',async()=>{
    await googleUser.getIdToken(true);await authApi.signOut(auth);await new Promise(resolve=>setTimeout(resolve,10));
    assert.equal(auth.currentUser,null);assert.ok(states.includes(googleUser.uid));assert.equal(states.at(-1),null);
    await assert.rejects(client.saveConversation(enquiry(),googleUser),/verified Google/);
  });
  await check('legacy phone session fails Google-only policy, profile wrapper and enquiry wrapper; logout clears session',async()=>{
    auth.settings.appVerificationDisabledForTesting=true;
    const confirmation=await authApi.signInWithPhoneNumber(auth,'+16505550128',{type:'recaptcha',verify:async()=>'emulator-only',_reset:()=>{}});
    const response=await fetch('http://'+process.env.FIREBASE_AUTH_EMULATOR_HOST+'/emulator/v1/projects/'+project+'/verificationCodes');
    assert.equal(response.status,200);const {verificationCodes}=await response.json();const entry=verificationCodes.find(x=>x.sessionInfo===confirmation.verificationId);assert.ok(entry);
    await confirmation.confirm(entry.code);assert.equal(auth.currentUser.phoneNumber,'+16505550128');
    assert.equal((await auth.currentUser.getIdTokenResult()).claims.firebase.sign_in_provider,'phone');
    assert.equal(await client.canSendEnquiry(auth.currentUser),false);
    await assert.rejects(client.loadProfile(auth.currentUser),/verified Google/);
    await assert.rejects(client.saveProfile({name:'',dateOfBirth:'',gender:'',occupation:'',location:''},auth.currentUser),/verified Google/);
    await assert.rejects(client.saveConversation(enquiry(),auth.currentUser),/verified Google/);
    await authApi.signOut(auth);assert.equal(auth.currentUser,null);
  });
});}finally{stop();await authApi.signOut(auth);await storeApi.terminate(db);await client.deleteApp(auth.app);dom.window.close();console.log('Completed '+cases+' Auth SDK/emulator cases.');}
