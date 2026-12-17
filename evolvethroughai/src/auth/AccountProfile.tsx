import { useEffect, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { UserRound, Settings2, BookOpen, Code2, Globe, MessageCircle, ArrowUpRight, LogOut, ShieldCheck, Pencil, Save } from 'lucide-react';

type ProfileGender = '' | 'female' | 'male' | 'prefer-not-to-say';
interface LocalProfileDetails { name: string; dateOfBirth: string; gender: ProfileGender; }
const emptyProfileDetails: LocalProfileDetails = { name: '', dateOfBirth: '', gender: '' };
const profileGenders = ['female', 'male', 'prefer-not-to-say'] as const;
const profileStorageKey = (uid: string) => `evolve-through-ai:profile:v1:${uid}`;

function readLocalProfileDetails(uid: string): LocalProfileDetails {
  try {
    if (typeof window === 'undefined') return { ...emptyProfileDetails };
    const stored = window.localStorage.getItem(profileStorageKey(uid));
    if (!stored) return { ...emptyProfileDetails };
    const parsed: unknown = JSON.parse(stored);
    if (!parsed || typeof parsed !== 'object') return { ...emptyProfileDetails };
    const value = parsed as Record<string, unknown>;
    const gender = typeof value.gender === 'string' && profileGenders.includes(value.gender as typeof profileGenders[number])
      ? value.gender as ProfileGender : '';
    return {
      name: typeof value.name === 'string' ? value.name.slice(0, 100) : '',
      dateOfBirth: typeof value.dateOfBirth === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.dateOfBirth) ? value.dateOfBirth : '',
      gender,
    };
  } catch {
    return { ...emptyProfileDetails };
  }
}

/** Only use the current user's provider photo, never derive an image from an email address. */
export function accountPhotoSources(user:User, tokenPicture='') {
  const googlePhoto=user.providerData.find(provider=>provider.providerId==='google.com')?.photoURL;
  return [...new Set([googlePhoto,user.photoURL,tokenPicture].filter((value):value is string=>typeof value==='string' && value.trim().startsWith('https://')).map(value=>value.trim()))];
}
export function AccountAvatar({user, compact=false}:{user:User;compact?:boolean}) {
  const [tokenPicture,setTokenPicture]=useState('');
  const [failedPhotos,setFailedPhotos]=useState<string[]>([]);
  useEffect(()=>{
    let active=true;
    // Cached Firebase ID-token profile data also covers restored Google sessions.
    // No forced token refresh, Google API scope, profile write or email lookup.
    if(user.providerData.some(provider=>provider.providerId==='google.com')) {
      void user.getIdTokenResult().then(result=>{
        if(active && typeof result.claims.picture==='string')setTokenPicture(result.claims.picture);
      }).catch(()=>{});
    }
    return ()=>{active=false;};
  },[user]);
  const photo=accountPhotoSources(user,tokenPicture).find(source=>!failedPhotos.includes(source));
  const initials=(user.displayName || user.email || '').trim().split(/\s+/).slice(0,2).map(part=>Array.from(part)[0]).join('').toUpperCase();
  return <span className={'account-avatar'+(compact?' account-avatar--compact':'')} aria-hidden="true">{photo ? <img key={photo} src={photo} width={64} height={64} alt="" referrerPolicy="no-referrer" onError={()=>setFailedPhotos(previous=>[...previous,photo])}/> : initials ? <span>{initials}</span> : <UserRound size={compact?16:28}/>}</span>;
}

export function AccountProfile({user,disabled,onClose,onEnquire,onLogout}:{user:User;disabled:boolean;onClose:()=>void;onEnquire:()=>void;onLogout:()=>Promise<void>}) {
  const [settings,setSettings]=useState(false);
  const [profile,setProfile]=useState(()=>readLocalProfileDetails(user.uid));
  const [draft,setDraft]=useState<LocalProfileDetails>(profile);
  const [editing,setEditing]=useState(false);
  const [profileNotice,setProfileNotice]=useState('');
  const google=user.providerData.some(provider=>provider.providerId==='google.com');
  const programsHref=location.pathname==='/about'?'/#programs':location.search?'./#programs':'#programs';
  const projectsHref='/?pathway=masterclass#projects';
  const solutionsHref='/#solutions';
  const today=new Date();
  const maxDate=`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
  const genderLabel=profile.gender==='female'?'Female':profile.gender==='male'?'Male':profile.gender==='prefer-not-to-say'?'Prefer not to say':'Not added';
  const beginEditing=()=>{setDraft({...profile,name:profile.name||user.displayName||''});setProfileNotice('');setEditing(true);};
  const saveProfile=(event:FormEvent<HTMLFormElement>)=>{
    event.preventDefault();
    const next={...draft,name:draft.name.trim()};
    try {
      if(next.name||next.dateOfBirth||next.gender) window.localStorage.setItem(profileStorageKey(user.uid),JSON.stringify(next));
      else window.localStorage.removeItem(profileStorageKey(user.uid));
    }
    catch { setProfileNotice('Could not save details in this browser. Check browser storage settings and try again.'); return; }
    setProfile(next);setDraft(next);setEditing(false);setProfileNotice(next.name||next.dateOfBirth||next.gender?'Profile details saved on this device.':'Saved profile details removed from this device.');
  };
  return <div className="account-profile">
    <div className="account-profile-identity"><AccountAvatar user={user}/><div><strong>{profile.name || user.displayName || 'Welcome to your account'}</strong><span>{user.email || user.phoneNumber || 'Signed in'}</span><small>{google?'Google account':'Phone account'}</small></div></div>
    <div className="account-profile-switch"><button type="button" aria-pressed={!settings} onClick={()=>setSettings(false)}><UserRound size={16}/>My profile</button><button type="button" aria-pressed={settings} onClick={()=>setSettings(true)}><Settings2 size={16}/>Account settings</button></div>
    {settings ? <section className="account-profile-details" aria-label="Account settings"><h3>Sign-in & security</h3><p>You are signed in with {google?'Google':'your phone number'}. Your account details are managed by your sign-in provider.</p>{google ? <a className="account-profile-row" href="https://myaccount.google.com/" target="_blank" rel="noopener noreferrer"><ShieldCheck size={19}/><span><strong>Manage Google account</strong><small>Profile photo, personal details and security ? opens a new tab</small></span><ArrowUpRight size={17}/></a> : <p className="conversation-access-note">Phone sign-in gives you pathway access. To send an enquiry, sign out and continue with Google.</p>}<button type="button" className="conversation-access-signout" disabled={disabled} onClick={onLogout}><LogOut size={16}/>Sign out of this browser</button></section> : <><section className="account-profile-details" aria-label="Profile details">{editing ? <form className="account-profile-edit" onSubmit={saveProfile}><label>Name<input type="text" autoComplete="name" maxLength={100} value={draft.name} onChange={event=>setDraft({...draft,name:event.target.value})}/></label><div className="account-profile-provider-detail"><span>{user.email?'Email':'Phone'}</span><strong>{user.email||user.phoneNumber||'Not provided'}</strong></div><label>Date of birth <span className="account-profile-optional">Optional</span><input type="date" max={maxDate} value={draft.dateOfBirth} onChange={event=>setDraft({...draft,dateOfBirth:event.target.value})}/></label><label>Gender <span className="account-profile-optional">Optional</span><select value={draft.gender} onChange={event=>setDraft({...draft,gender:event.target.value as ProfileGender})}><option value="">Not specified</option><option value="female">Female</option><option value="male">Male</option><option value="prefer-not-to-say">Prefer not to say</option></select></label><p className="account-profile-local-note">Saved only in this browser for this account. These details are not sent to Evolve Through AI or synced to other devices. Avoid saving them on a shared device.</p><div className="account-profile-edit-actions"><button type="submit" className="conversation-access-primary"><Save size={16}/>Save details</button></div></form> : <><div className="account-profile-details-heading"><h3>Profile details</h3><button type="button" className="account-profile-edit-trigger" aria-label="Edit profile details" title="Edit profile details" disabled={disabled} onClick={beginEditing}><Pencil size={16}/></button></div><dl className="account-profile-data"><div><dt>Name</dt><dd>{profile.name||user.displayName||'Not provided by sign-in provider'}</dd></div><div><dt>{user.email?'Email':'Phone'}</dt><dd>{user.email||user.phoneNumber||'Not provided'}</dd></div><div><dt>Date of birth</dt><dd>{profile.dateOfBirth||'Not added'}</dd></div><div><dt>Gender</dt><dd>{genderLabel}</dd></div><div><dt>Sign-in method</dt><dd>{google?'Google':'Phone OTP'}</dd></div></dl><p className="account-profile-local-note">Optional details are saved only in this browser for this account. They are not sent to Evolve Through AI or synced to other devices.</p></>}{profileNotice&&<p className="account-profile-notice" role="status">{profileNotice}</p>}</section><nav className="account-profile-links" aria-label="Account shortcuts"><a className="account-profile-row" href={programsHref} onClick={onClose}><BookOpen size={19}/><span><strong>Learning programs</strong><small>Explore your next learning pathway</small></span><ArrowUpRight size={17}/></a><a className="account-profile-row" href={projectsHref} onClick={onClose}><Code2 size={19}/><span><strong>Flagship projects</strong><small>Explore project work and the curriculum</small></span><ArrowUpRight size={17}/></a><a className="account-profile-row" href={solutionsHref} onClick={onClose}><Globe size={19}/><span><strong>Digital solutions</strong><small>Explore ways we can help your business</small></span><ArrowUpRight size={17}/></a><button type="button" className="account-profile-row" onClick={onEnquire} disabled={disabled}><MessageCircle size={19}/><span><strong>Contact the team</strong><small>{google?'Discuss learning or a business project':'Continue with Google to send an enquiry'}</small></span><ArrowUpRight size={17}/></button></nav><button type="button" className="conversation-access-signout" disabled={disabled} onClick={onLogout}>Sign out<LogOut size={16}/></button></>}
  </div>;
}
