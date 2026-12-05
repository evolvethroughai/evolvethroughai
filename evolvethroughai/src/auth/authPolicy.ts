import type { IdTokenResult, User } from 'firebase/auth';

// Match the current token provider used by Firestore rules, not linked providers.
export function hasGoogleEnquiryIdentity(user: User | null, claims: IdTokenResult['claims']): boolean {
  const firebase = claims.firebase as { sign_in_provider?: unknown } | undefined;
  return Boolean(user?.email && user.emailVerified && claims.email_verified === true
    && claims.email === user.email && firebase?.sign_in_provider === 'google.com');
}
export async function canSendEnquiry(user: User | null): Promise<boolean> {
  if (!user?.email || !user.emailVerified) return false;
  return hasGoogleEnquiryIdentity(user, (await user.getIdTokenResult()).claims);
}
