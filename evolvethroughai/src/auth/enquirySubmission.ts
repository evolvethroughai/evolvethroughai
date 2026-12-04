import type { Firestore } from 'firebase/firestore/lite';

type StoreApi = typeof import('firebase/firestore/lite');
export interface ConversationInput {
  id: string; kind: 'learning' | 'business'; topic: string; name: string;
  organization: string; message: string; experience: string; budget: number | null;
}
interface Identity { uid: string; email: string; }

// The dialog keeps one request ID; retries must confirm the exact same payload.
export async function submitEnquiry(db: Firestore, api: StoreApi, input: ConversationInput, user: Identity) {
  const payload = {
    uid: user.uid, email: user.email, name: input.name.trim(), organization: input.organization.trim(),
    kind: input.kind, topic: input.topic.trim(), message: input.message.trim(),
    experience: input.experience, budget: input.budget, consent: true, status: 'new',
  };
  if (!/^[A-Za-z0-9_-]{20,128}$/.test(input.id) || !payload.name || input.name.length > 100
    || !payload.message || input.message.length > 3000 || !payload.topic || input.topic.length > 200
    || input.organization.length > 150 || input.experience.length > 100
    || !['learning', 'business'].includes(input.kind)
    || (input.budget !== null && (!Number.isInteger(input.budget) || input.budget < 10000 || input.budget > 100000))) {
    throw new Error('Please check the enquiry fields and try again.');
  }
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(['enquiry-v1', payload])));
  const requestHash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  const receiptRef = api.doc(db, 'enquiryReceipts', user.uid, 'requests', input.id);
  const confirmed = async () => {
    const receipt = await api.getDoc(receiptRef);
    if (!receipt.exists()) return false;
    if (receipt.data().uid !== user.uid || receipt.data().requestHash !== requestHash) {
      throw new Error('An earlier version of this enquiry was already sent. Close this window and start a new enquiry for changes.');
    }
    return true;
  };
  // Firestore Lite reads are server reads, never a cached success acknowledgement.
  if (await confirmed()) return;
  const batch = api.writeBatch(db);
  batch.set(api.doc(db, 'conversations', input.id), { ...payload, requestHash, createdAt: api.serverTimestamp() });
  batch.set(receiptRef, { uid: user.uid, requestHash, createdAt: api.serverTimestamp() });
  batch.set(api.doc(db, 'enquiryLimits', user.uid), { uid: user.uid, conversationId: input.id, lastAt: api.serverTimestamp() });
  try {
    await batch.commit();
  } catch (error) {
    // A committed write may lose its acknowledgement; same-ID concurrency is safe too.
    let recovered: boolean;
    try { recovered = await confirmed(); }
    catch (receiptError) {
      if (receiptError instanceof Error && !('code' in receiptError)) throw receiptError;
      throw error;
    }
    if (recovered) return;
    throw error;
  }
}
