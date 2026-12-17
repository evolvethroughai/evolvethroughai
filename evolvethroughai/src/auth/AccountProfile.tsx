import { useEffect, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { UserRound, Settings2, BookOpen, Code2, Globe, MessageCircle, ArrowUpRight, LogOut, ShieldCheck, Pencil, Save, Mail } from 'lucide-react';
import { firebaseConfigured, loadProfile, saveProfile, type ProfileGender, type UserProfileDetails } from './firebaseClient';
import { BUSINESS_CONTACT_EMAIL } from './enquirySubmission';
import { emptyProfileDetails } from './profilePersistence';

function profileErrorMessage(error: unknown): string {
  const code = typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : '';
  if (code === 'permission-denied') return 'Profile persistence is not enabled on the server yet. Your signed-in session is unchanged.';
  if (code === 'auth/network-request-failed' || code === 'unavailable') return 'The connection failed. Check your network and try again.';
  if (error instanceof Error && !('code' in error)) return error.message;
  return 'Could not sync profile details right now. Please try again.';
}

/** Only use the current user's provider photo, never derive an image from an email address. */
export function accountPhotoSources(user: User, tokenPicture = '') {
  const googlePhoto = user.providerData.find(provider => provider.providerId === 'google.com')?.photoURL;
  return [...new Set([googlePhoto, user.photoURL, tokenPicture].filter((value): value is string => typeof value === 'string' && value.trim().startsWith('https://')).map(value => value.trim()))];
}

export function AccountAvatar({ user, compact = false }: { user: User; compact?: boolean }) {
  const [tokenPicture, setTokenPicture] = useState('');
  const [failedPhotos, setFailedPhotos] = useState<string[]>([]);
  useEffect(() => {
    let active = true;
    // Cached Firebase ID-token profile data also covers restored Google sessions.
    // No forced token refresh, Google API scope, profile write or email lookup.
    if (user.providerData.some(provider => provider.providerId === 'google.com')) {
      void user.getIdTokenResult().then(result => {
        if (active && typeof result.claims.picture === 'string') setTokenPicture(result.claims.picture);
      }).catch(() => {});
    }
    return () => { active = false; };
  }, [user]);
  const photo = accountPhotoSources(user, tokenPicture).find(source => !failedPhotos.includes(source));
  const initials = (user.displayName || user.email || '').trim().split(/\s+/).slice(0, 2).map(part => Array.from(part)[0]).join('').toUpperCase();
  return <span className={'account-avatar' + (compact ? ' account-avatar--compact' : '')} aria-hidden="true">{photo ? <img key={photo} src={photo} width={64} height={64} alt="" referrerPolicy="no-referrer" onError={() => setFailedPhotos(previous => [...previous, photo])} /> : initials ? <span>{initials}</span> : <UserRound size={compact ? 16 : 28} />}</span>;
}

export function AccountProfile({
  user, active = true, disabled, onClose, onEnquire, onLogout,
}: {
  user: User; active?: boolean; disabled: boolean; onClose: () => void; onEnquire: () => void; onLogout: () => Promise<void>;
}) {
  const [settings, setSettings] = useState(false);
  const [profile, setProfile] = useState<UserProfileDetails>(emptyProfileDetails);
  const [draft, setDraft] = useState<UserProfileDetails>(emptyProfileDetails);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [source, setSource] = useState<'cloud' | 'legacy-local' | 'empty'>('empty');
  const [profileNotice, setProfileNotice] = useState('');
  const [profileError, setProfileError] = useState('');

  useEffect(() => {
    if (!active || !firebaseConfigured || loaded) return;
    let cancelled = false;
    setLoading(true);
    setProfileError('');
    void loadProfile(user).then(result => {
      if (cancelled) return;
      setProfile(result.details);
      setDraft(result.details);
      setSource(result.source);
      setLoaded(true);
    }).catch(cause => {
      if (cancelled) return;
      setProfileError(profileErrorMessage(cause));
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => { cancelled = true; };
  }, [active, loaded, user]);

  const programsHref = location.pathname === '/about' ? '/#programs' : location.search ? './#programs' : '#programs';
  const projectsHref = '/?pathway=masterclass#projects';
  const solutionsHref = '/#solutions';
  const today = new Date();
  const maxDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const genderLabel = profile.gender === 'female' ? 'Female' : profile.gender === 'male' ? 'Male' : profile.gender === 'prefer-not-to-say' ? 'Prefer not to say' : 'Not added';

  const beginEditing = () => {
    setDraft({ ...profile, name: profile.name || user.displayName || '' });
    setProfileNotice('');
    setProfileError('');
    setEditing(true);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving || disabled || !loaded) return;
    setSaving(true);
    setProfileNotice('');
    setProfileError('');
    try {
      const result = await saveProfile(draft, user);
      setProfile(result.details);
      setDraft(result.details);
      setSource('cloud');
      setEditing(false);
      setProfileNotice(result.saved ? 'Profile details saved to your account.' : 'No changes to save.');
    } catch (cause) {
      setProfileError(profileErrorMessage(cause));
    } finally {
      setSaving(false);
    }
  };

  return <div className="account-profile">
    <div className="account-profile-identity"><AccountAvatar user={user} /><div><strong>{profile.name || user.displayName || 'Welcome to your account'}</strong><span>{user.email || 'Signed in'}</span><small>Google account</small></div></div>
    <div className="account-profile-switch"><button type="button" aria-pressed={!settings} disabled={saving} onClick={() => setSettings(false)}><UserRound size={16} />My profile</button><button type="button" aria-pressed={settings} disabled={saving} onClick={() => setSettings(true)}><Settings2 size={16} />Account settings</button></div>
    {settings ? <section className="account-profile-details" aria-label="Account settings"><h3>Sign-in & security</h3><p>You are signed in with Google. Your Google account credentials and security are managed by Google.</p><a className="account-profile-row" href="https://myaccount.google.com/" target="_blank" rel="noopener noreferrer"><ShieldCheck size={19} /><span><strong>Manage Google account</strong><small>Profile photo, personal details and security · opens a new tab</small></span><ArrowUpRight size={17} /></a><button type="button" className="conversation-access-signout" disabled={disabled || saving} onClick={onLogout}><LogOut size={16} />Sign out of this browser</button></section> : <>
      <section className="account-profile-details" aria-label="Profile details">
        {editing ? <form className="account-profile-edit" onSubmit={handleSave}>
          <label>Full name <span className="account-profile-optional">Optional</span><input type="text" autoComplete="name" maxLength={100} disabled={saving} value={draft.name} onChange={event => setDraft({ ...draft, name: event.target.value })} /></label>
          <div className="account-profile-provider-detail"><span>Email</span><strong>{user.email || 'Not provided'}</strong></div>
          <label>Date of birth <span className="account-profile-optional">Optional</span><input type="date" max={maxDate} disabled={saving} value={draft.dateOfBirth} onChange={event => setDraft({ ...draft, dateOfBirth: event.target.value })} /></label>
          <label>Gender <span className="account-profile-optional">Optional</span><select disabled={saving} value={draft.gender} onChange={event => setDraft({ ...draft, gender: event.target.value as ProfileGender })}><option value="">Not specified</option><option value="female">Female</option><option value="male">Male</option><option value="prefer-not-to-say">Prefer not to say</option></select></label>
          <label>Occupation <span className="account-profile-optional">Optional</span><input type="text" autoComplete="organization-title" maxLength={100} placeholder="e.g. Cloud engineer, student" disabled={saving} value={draft.occupation} onChange={event => setDraft({ ...draft, occupation: event.target.value })} /></label>
          <label>City / location <span className="account-profile-optional">Optional</span><input type="text" autoComplete="address-level2" maxLength={100} placeholder="e.g. Bengaluru, India" disabled={saving} value={draft.location} onChange={event => setDraft({ ...draft, location: event.target.value })} /></label>
          <p className="account-profile-local-note">Saved to your Evolve Through AI account in Firebase Firestore so your profile stays available across browsers and devices. Only your signed-in Google account can read or update it.</p>
          <div className="account-profile-edit-actions"><button type="submit" className="conversation-access-primary" disabled={saving || disabled}><Save size={16} />{saving ? 'Saving details...' : 'Save details'}</button></div>
        </form> : <>
          <div className="account-profile-details-heading"><h3>Profile details</h3><button type="button" className="account-profile-edit-trigger" aria-label="Edit profile details" title="Edit profile details" disabled={disabled || loading || saving || !loaded} onClick={beginEditing}><Pencil size={16} /></button></div>
          {loading ? <p className="account-profile-notice" role="status">Loading saved profile details...</p> : <>
            <dl className="account-profile-data">
              <div><dt>Full name</dt><dd>{profile.name || user.displayName || 'Not provided by sign-in provider'}</dd></div>
              <div><dt>Email</dt><dd>{user.email || 'Not provided'}</dd></div>
              <div><dt>Date of birth</dt><dd>{profile.dateOfBirth || 'Not added'}</dd></div>
              <div><dt>Gender</dt><dd>{genderLabel}</dd></div>
              <div><dt>Occupation</dt><dd>{profile.occupation || 'Not added'}</dd></div>
              <div><dt>City / location</dt><dd>{profile.location || 'Not added'}</dd></div>
              <div><dt>Sign-in method</dt><dd>Google</dd></div>
            </dl>
            <p className="account-profile-local-note">{source === 'legacy-local' ? 'Loaded previous details saved on this device. Edit and save to store them in your Evolve Through AI account.' : 'Optional details are stored in your Evolve Through AI account so they stay available across browsers and devices.'}</p>
          </>}
        </>}
        {profileNotice && <p className="account-profile-notice" role="status">{profileNotice}</p>}
        {profileError && <p className="conversation-access-error" role="alert">{profileError}</p>}
      </section>
      <nav className="account-profile-links" aria-label="Account shortcuts">
        <a className="account-profile-row" href={programsHref} onClick={onClose}><BookOpen size={19} /><span><strong>Learning programs</strong><small>Explore your next learning pathway</small></span><ArrowUpRight size={17} /></a>
        <a className="account-profile-row" href={projectsHref} onClick={onClose}><Code2 size={19} /><span><strong>Flagship projects</strong><small>Explore project work and the curriculum</small></span><ArrowUpRight size={17} /></a>
        <a className="account-profile-row" href={solutionsHref} onClick={onClose}><Globe size={19} /><span><strong>Digital solutions</strong><small>Explore ways we can help your business</small></span><ArrowUpRight size={17} /></a>
        <button type="button" className="account-profile-row" onClick={onEnquire} disabled={disabled || saving}><MessageCircle size={19} /><span><strong>Contact the team</strong><small>Discuss learning or a business project</small></span><ArrowUpRight size={17} /></button>
        <a className="account-profile-row" href={`mailto:${BUSINESS_CONTACT_EMAIL}`}><Mail size={19} /><span><strong>Email us directly</strong><small>{BUSINESS_CONTACT_EMAIL}</small></span><ArrowUpRight size={17} /></a>
      </nav>
      <button type="button" className="conversation-access-signout" disabled={disabled || saving} onClick={onLogout}>Sign out<LogOut size={16} /></button>
    </>}
  </div>;
}
