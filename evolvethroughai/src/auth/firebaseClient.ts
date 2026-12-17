import type { User } from 'firebase/auth';
import { canSendEnquiry } from './authPolicy';
import { clearProfileCache, loadUserProfile, saveUserProfile } from './profilePersistence';
const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};
export const firebaseConfigured = Boolean(config.apiKey && config.authDomain && config.projectId && config.appId);
async function initializeServices() {
  if (!firebaseConfigured) throw new Error('Sign-in is not connected yet. Please try again once account access is available.');
  const [apps, authApi, storeApi] = await Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/firestore/lite')]);
  const app = apps.getApps().length ? apps.getApp() : apps.initializeApp(config);
  return { auth: authApi.getAuth(app), db: storeApi.getFirestore(app), authApi, storeApi };
}
let services: ReturnType<typeof initializeServices> | undefined;
export function firebaseServices() { return services ??= initializeServices().catch(error => { services = undefined; throw error; }); }
import { submitEnquiry } from './enquirySubmission';
export type { ConversationInput } from './enquirySubmission';
export type { ProfileGender, ProfileLoadResult, ProfileSaveResult, UserProfileDetails } from './profilePersistence';
export function clearProfileSessionCache(uid?: string) { clearProfileCache(uid); }
export async function loadProfile(user: User) {
  const { auth, db, storeApi } = await firebaseServices();
  const currentUser = auth.currentUser;
  if (!currentUser || currentUser.uid !== user.uid || !(await canSendEnquiry(currentUser))) {
    throw new Error('Please sign in with your verified Google account to view your profile.');
  }
  return loadUserProfile(db, storeApi, currentUser.uid);
}
export async function saveProfile(input: import('./profilePersistence').UserProfileDetails, user: User) {
  const { auth, db, storeApi } = await firebaseServices();
  const currentUser = auth.currentUser;
  if (!currentUser || currentUser.uid !== user.uid || !(await canSendEnquiry(currentUser))) {
    throw new Error('Please sign in with your verified Google account before saving.');
  }
  return saveUserProfile(db, storeApi, currentUser.uid, input);
}
export async function saveConversation(input: import('./enquirySubmission').ConversationInput, user: User) {
  const { auth, db, storeApi } = await firebaseServices();
  const currentUser = auth.currentUser;
  if (!currentUser || currentUser.uid !== user.uid || !(await canSendEnquiry(currentUser))) throw new Error('Please sign in with your verified Google account before sending.');
  await submitEnquiry(db, storeApi, input, { uid: currentUser.uid, email: currentUser.email! });
}
export function accountError(error:unknown):string {
  const code=typeof error==='object'&&error!==null&&'code' in error?String(error.code):'';
  if(code==='auth/popup-closed-by-user'||code==='auth/cancelled-popup-request')return 'Sign-in was cancelled. You can try again when ready.';
  if(code==='auth/popup-blocked')return 'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.';
  if(code==='auth/unauthorized-domain')return 'Sign-in is not enabled for this website address yet.';
  if(code==='permission-denied')return 'Your enquiry could not be accepted. Use your verified Google account and wait at least 60 seconds between new enquiries, then retry. Sending has not been confirmed.';
  if(code==='auth/network-request-failed'||code==='unavailable')return 'The connection failed. Check your network and try again.';
  return 'The request could not be completed. Please try again. Your enquiry has not been confirmed as sent.';
}
