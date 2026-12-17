import { AccountAvatar, AccountProfile } from './AccountProfile';
import { canSendEnquiry } from './authPolicy';
import {
  BUSINESS_CONTACT_EMAIL,
  createInitialEnquiryDraft,
  validateAndBuildEnquiryPayload,
  type EnquiryDraft,
} from './enquirySubmission';
import { EnquiryForm } from './EnquiryForm';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { ArrowUpRight, LogIn, UserRound, X } from 'lucide-react';
import {
  accountError,
  clearProfileSessionCache,
  firebaseConfigured,
  firebaseServices,
  loadProfile,
  saveConversation,
} from './firebaseClient';
import './ConversationAccess.css';

export interface ConversationRequest {
  kind?: 'learning' | 'business';
  topic: string;
  budget?: number | null;
  source?: string;
}

interface AccountContextValue {
  user: User | null;
  ready: boolean;
  requestConversation: (request: ConversationRequest) => void;
  openLogin: () => void;
  logout: () => Promise<void>;
  requireLogin: (action: () => void) => void;
}

const DRAFT_STORAGE_KEY = 'evolve-through-ai:enquiry-draft:v1';

interface StoredDraftRecord {
  topic: string;
  source: string;
  draft: EnquiryDraft;
}

function readStoredEnquiryDraft(topic: string, source: string): EnquiryDraft | null {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return null;
    const raw = window.sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const record = parsed as Partial<StoredDraftRecord>;
    if (record.topic !== topic || record.source !== source || !record.draft || typeof record.draft !== 'object') return null;
    return record.draft as EnquiryDraft;
  } catch {
    return null;
  }
}

function writeStoredEnquiryDraft(topic: string, source: string, draft: EnquiryDraft): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    window.sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify({ topic, source, draft }));
  } catch {
    // Ignore browser storage restrictions.
  }
}

function clearStoredEnquiryDraft(): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    window.sessionStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // Ignore browser storage restrictions.
  }
}

const AccountContext = createContext<AccountContextValue | null>(null);

export function useAccount() {
  const context = useContext(AccountContext);
  if (!context) throw new Error('AccountProvider is required.');
  return context;
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(!firebaseConfigured);
  const [request, setRequest] = useState<ConversationRequest | null>(null);
  const [draft, setDraft] = useState<EnquiryDraft>(() => createInitialEnquiryDraft());
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [canEnquire, setCanEnquire] = useState(false);
  const [sessionAttempt, setSessionAttempt] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [profilePrefilling, setProfilePrefilling] = useState(false);

  const authLock = useRef(false);
  const lastUid = useRef<string | null>(null);
  const dirtyFields = useRef<Set<string>>(new Set());
  const dialog = useRef<HTMLDialogElement>(null);
  const pendingId = useRef('');
  const alive = useRef(true);
  const pendingAccess = useRef<(() => void) | null>(null);

  useEffect(() => {
    alive.current = true;
    let stop: (() => void) | undefined;
    let cancelled = false;
    let version = 0;
    const failed = () => {
      clearProfileSessionCache();
      lastUid.current = null;
      if (!cancelled) {
        setUser(null);
        setCanEnquire(false);
        setReady(true);
        setError('Account access could not be loaded. Please try again.');
      }
    };
    if (firebaseConfigured) {
      setReady(false);
      firebaseServices().then(({ auth, authApi }) => {
        if (cancelled) return;
        stop = authApi.onIdTokenChanged(auth, async next => {
          const current = ++version;
          setReady(false);
          if (!next) {
            clearProfileSessionCache();
            lastUid.current = null;
            setUser(null);
            setCanEnquire(false);
            setReady(true);
            return;
          }
          try {
            const eligible = await canSendEnquiry(next);
            if (cancelled || current !== version) return;
            if (eligible) {
              if (lastUid.current && lastUid.current !== next.uid) clearProfileSessionCache(lastUid.current);
              lastUid.current = next.uid;
              setUser(next);
              setCanEnquire(true);
            } else {
              clearProfileSessionCache();
              lastUid.current = null;
              setUser(null);
              setCanEnquire(false);
              setError('This site only supports verified Google sign-in. Please continue with your Google account.');
              // Clear only the local browser session; never delete accounts or user data.
              void authApi.signOut(auth).catch(() => {});
            }
          } catch {
            if (cancelled || current !== version) return;
            clearProfileSessionCache();
            lastUid.current = null;
            setUser(null);
            setCanEnquire(false);
            setError('Your sign-in could not be verified. Please sign in with Google again.');
          } finally {
            if (!cancelled && current === version) setReady(true);
          }
        }, () => { version++; failed(); });
      }).catch(failed);
    }
    return () => { alive.current = false; cancelled = true; stop?.(); };
  }, [sessionAttempt]);

  const beginAuth = () => {
    if (authLock.current || sending) return false;
    authLock.current = true;
    setBusy(true);
    setError('');
    return true;
  };
  const endAuth = () => {
    authLock.current = false;
    if (alive.current) setBusy(false);
  };
  const signedIn = () => {
    if (alive.current) setSessionAttempt(value => value + 1);
  };

  const applyPrefill = (profile?: { name: string; location: string; occupation: string }, authUser?: User) => {
    setDraft(previous => {
      const nextName = !dirtyFields.current.has('name') && !previous.name.trim()
        ? (profile?.name || authUser?.displayName || previous.name)
        : previous.name;
      const nextEmail = !dirtyFields.current.has('contactEmail') && !previous.contactEmail.trim()
        ? (authUser?.email || previous.contactEmail)
        : previous.contactEmail;
      const nextLocation = !dirtyFields.current.has('location') && !previous.location.trim()
        ? (profile?.location || previous.location)
        : previous.location;
      const nextRole = !dirtyFields.current.has('roleAndSkills') && !previous.learning.roleAndSkills.trim()
        ? (profile?.occupation || previous.learning.roleAndSkills)
        : previous.learning.roleAndSkills;
      if (
        nextName === previous.name
        && nextEmail === previous.contactEmail
        && nextLocation === previous.location
        && nextRole === previous.learning.roleAndSkills
      ) {
        return previous;
      }
      return {
        ...previous,
        name: nextName,
        contactEmail: nextEmail,
        location: nextLocation,
        learning: { ...previous.learning, roleAndSkills: nextRole },
      };
    });
  };

  // Prefill empty untouched enquiry fields once authenticated, without overwriting user edits.
  useEffect(() => {
    if (!dialogOpen || !request || sent || !user || !canEnquire) return;
    applyPrefill(undefined, user);
    if (!firebaseConfigured) return;
    let cancelled = false;
    setProfilePrefilling(true);
    void loadProfile(user).then(result => {
      if (!cancelled) applyPrefill(result.details, user);
    }).catch(() => {
      // Keep enquiry form usable even if optional profile lookup is unavailable.
    }).finally(() => {
      if (!cancelled) setProfilePrefilling(false);
    });
    return () => { cancelled = true; };
  }, [canEnquire, dialogOpen, request, sent, user]);

  const show = (next: ConversationRequest | null) => {
    pendingAccess.current = null;
    setRequest(next);
    setSent(false);
    setError('');
    pendingId.current = crypto.randomUUID();
    if (next) {
      const source = next.source ?? 'Website enquiry';
      const restored = readStoredEnquiryDraft(next.topic, source);
      dirtyFields.current = new Set();
      setDraft(restored ?? createInitialEnquiryDraft(next));
    }
    setDialogOpen(true);
    dialog.current?.showModal();
  };

  const requireLogin = (action: () => void) => {
    if (user && ready) { action(); return; }
    show(null);
    pendingAccess.current = action;
  };

  useEffect(() => {
    if (user && ready && pendingAccess.current) {
      const action = pendingAccess.current;
      pendingAccess.current = null;
      dialog.current?.close();
      action();
    }
  }, [user, ready]);

  const updateDraft = (updater: (previous: EnquiryDraft) => EnquiryDraft, dirtyKey?: string) => {
    if (dirtyKey) dirtyFields.current.add(dirtyKey);
    if (error) setError('');
    setDraft(previous => {
      const next = updater(previous);
      if (request) writeStoredEnquiryDraft(request.topic, request.source ?? 'Website enquiry', next);
      return next;
    });
  };

  const login = async () => {
    if (!firebaseConfigured || !beginAuth()) return;
    try {
      const { auth, authApi } = await firebaseServices();
      const provider = new authApi.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await authApi.signInWithPopup(auth, provider);
      signedIn();
    } catch (cause) {
      if (alive.current) setError(accountError(cause));
    } finally {
      endAuth();
    }
  };

  const logout = async () => {
    if (!beginAuth()) return;
    try {
      const { auth, authApi } = await firebaseServices();
      await authApi.signOut(auth);
      clearProfileSessionCache();
      lastUid.current = null;
      pendingAccess.current = null;
      if (alive.current) {
        setUser(null);
        setCanEnquire(false);
        setRequest(null);
        setSent(false);
      }
    } catch (cause) {
      if (alive.current) { show(null); setError(accountError(cause)); }
    } finally {
      endAuth();
    }
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!request || sending || authLock.current) return;
    if (!user || !ready || !canEnquire) {
      setError('Sign in with your verified Google account above to submit — your draft is preserved.');
      return;
    }
    const source = request.source ?? 'Website enquiry';
    const payload: import('./enquirySubmission').ConversationInput = {
      ...draft,
      id: pendingId.current,
      source,
      topic: request.topic,
    };
    try {
      validateAndBuildEnquiryPayload(payload, { uid: user.uid, email: user.email ?? '' });
    } catch (validationCause) {
      setError(validationCause instanceof Error ? validationCause.message : 'Please check the enquiry fields and try again.');
      return;
    }
    setSending(true);
    setError('');
    try {
      await saveConversation(payload, user);
      clearStoredEnquiryDraft();
      if (alive.current) setSent(true);
    } catch (cause) {
      if (alive.current) setError(cause instanceof Error && !('code' in cause) ? cause.message : accountError(cause));
    } finally {
      if (alive.current) setSending(false);
    }
  };

  const enquiryActive = Boolean(request && !sent);
  const heading = sent
    ? 'Your enquiry has been saved.'
    : request
      ? 'Tell us what you have in mind.'
      : !user
        ? 'Login to continue'
        : 'Your account';

  return (
    <AccountContext.Provider value={{ user, ready, requestConversation: next => show(next), openLogin: () => show(null), logout, requireLogin }}>
      {children}
      <dialog
        ref={dialog}
        className={`conversation-access${enquiryActive ? ' conversation-access--enquiry' : ''}`}
        onClose={() => { pendingAccess.current = null; setDialogOpen(false); }}
        aria-labelledby="conversation-access-heading"
        onCancel={event => { if (busy || sending) event.preventDefault(); }}
        onClick={event => { if (event.target === event.currentTarget && !busy && !sending) dialog.current?.close(); }}
      >
        <div className="conversation-access-top">
          <span>EVOLVE THROUGH AI</span>
          <button type="button" aria-label="Close account dialog" disabled={busy || sending} onClick={() => dialog.current?.close()}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <h2 id="conversation-access-heading">{heading}</h2>
        {sent ? (
          <div role="status" className="enquiry-confirmation">
            <p>
              Your enquiry has been saved to our enquiry database for team review. Submitting this form does not send an automated confirmation email and does not promise a specific response time.
            </p>
            <p className="conversation-access-note">
              Need to add something directly? Email{' '}
              <a href={`mailto:${BUSINESS_CONTACT_EMAIL}`}>{BUSINESS_CONTACT_EMAIL}</a>.
            </p>
            <button type="button" className="conversation-access-primary" onClick={() => dialog.current?.close()}>
              Done
            </button>
          </div>
        ) : request ? (
          <EnquiryForm
            draft={draft}
            topic={request.topic}
            source={request.source ?? 'Website enquiry'}
            user={user}
            canEnquire={canEnquire}
            firebaseConfigured={firebaseConfigured}
            authBusy={busy}
            sending={sending}
            profileLoading={profilePrefilling}
            validationError={error}
            onUpdate={updateDraft}
            onGoogleSignIn={login}
            onSubmit={submit}
          />
        ) : !ready ? (
          <p role="status">Checking account access...</p>
        ) : !user ? (
          <>
            <p>Sign in with your verified Google account to explore learning pathways and manage your profile.</p>
            <button type="button" className="conversation-access-primary" onClick={login} disabled={busy || !firebaseConfigured}>
              <GoogleSignInIcon />
              {busy ? 'Opening Google sign-in...' : 'Continue with Google'}
              <LogIn size={17} aria-hidden="true" />
            </button>
            {!firebaseConfigured && (
              <p className="conversation-access-note">
                Google sign-in is not connected yet. For enquiries, write to{' '}
                <a href={`mailto:${BUSINESS_CONTACT_EMAIL}`}>{BUSINESS_CONTACT_EMAIL}</a>.
              </p>
            )}
            {error && <p role="alert" className="conversation-access-error">{error}</p>}
          </>
        ) : (
          <AccountProfile
            key={user.uid}
            user={user}
            active={dialogOpen}
            disabled={busy || sending}
            onClose={() => dialog.current?.close()}
            onEnquire={() => show({ kind: 'learning', topic: 'Account enquiry', source: 'Account profile' })}
            onLogout={logout}
          />
        )}
      </dialog>
    </AccountContext.Provider>
  );
}

export function AccountButton() {
  const { user, ready, openLogin } = useAccount();
  return (
    <button type="button" className="portal-control" onClick={openLogin} disabled={!ready} aria-haspopup="dialog">
      {user ? <AccountAvatar key={user.uid} user={user} compact /> : <UserRound size={16} aria-hidden="true" />}
      <span>{user ? 'My profile' : 'Login'}</span>
      <ArrowUpRight size={13} aria-hidden="true" />
    </button>
  );
}

function GoogleSignInIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.24c1.9-1.75 2.98-4.33 2.98-7.36Z" />
      <path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.62-2.41l-3.24-2.51c-.9.6-2.05.96-3.38.96-2.6 0-4.8-1.76-5.59-4.12H3.07v2.59A10 10 0 0 0 12 22Z" />
      <path fill="#FBBC05" d="M6.41 13.92a6 6 0 0 1 0-3.84V7.49H3.07a10 10 0 0 0 0 9.02l3.34-2.59Z" />
      <path fill="#EA4335" d="M12 5.96c1.47 0 2.79.51 3.82 1.51l2.87-2.87A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.93 5.49l3.34 2.59A5.99 5.99 0 0 1 12 5.96Z" />
    </svg>
  );
}
