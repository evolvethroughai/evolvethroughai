import type { User } from 'firebase/auth';
import type { FormEvent } from 'react';
import { ArrowUpRight, LogIn, Mail } from 'lucide-react';
import {
  BUSINESS_CONTACT_EMAIL,
  BUSINESS_STAGES,
  BUSINESS_YEARS,
  CONTACT_METHODS,
  DIGITAL_TIMELINES,
  ENQUIRY_CATEGORIES,
  EXPERIENCE_RANGES,
  LEARNING_BACKGROUNDS,
  LEARNING_STATUSES,
  LEARNING_TIMELINES,
  OPERATING_MODES,
  PRESENCE_CHOICES,
  PROGRAMME_OPTIONS,
  SERVICE_OPTIONS,
  type BusinessStage,
  type BusinessYears,
  type ContactMethod,
  type DigitalTimeline,
  type EnquiryCategory,
  type EnquiryDraft,
  type ExperienceRange,
  type LearningBackground,
  type LearningStatus,
  type LearningTimeline,
  type OperatingMode,
  type PresenceChoice,
} from './enquirySubmission';

interface EnquiryFormProps {
  draft: EnquiryDraft;
  topic: string;
  source: string;
  user: User | null;
  canEnquire: boolean;
  firebaseConfigured: boolean;
  authBusy: boolean;
  sending: boolean;
  profileLoading: boolean;
  validationError: string;
  onUpdate: (updater: (previous: EnquiryDraft) => EnquiryDraft, dirtyKey?: string) => void;
  onGoogleSignIn: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

function toggleOption(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter(item => item !== value) : [...list, value];
}

export function EnquiryForm({
  draft,
  topic,
  source,
  user,
  canEnquire,
  firebaseConfigured,
  authBusy,
  sending,
  profileLoading,
  validationError,
  onUpdate,
  onGoogleSignIn,
  onSubmit,
}: EnquiryFormProps) {
  const showLearning = draft.category === 'Learning Programmes' || draft.category === 'Both';
  const showDigital = draft.category === 'Digital Solutions' || draft.category === 'Both';

  const selectCategory = (category: EnquiryCategory) => {
    onUpdate(previous => {
      const nextPrograms = (category === 'Learning Programmes' || category === 'Both') && previous.selectedPrograms.length === 0
        ? ['Need Guidance'] : previous.selectedPrograms;
      const nextServices = (category === 'Digital Solutions' || category === 'Both') && previous.selectedServices.length === 0
        ? ['Need Consultation'] : previous.selectedServices;
      return { ...previous, category, selectedPrograms: nextPrograms, selectedServices: nextServices };
    }, 'category');
  };

  return (
    <form className="enquiry-form" onSubmit={onSubmit} noValidate>
      <div className="enquiry-meta-bar">
        <span className="conversation-access-topic">{topic || source}</span>
        <a className="enquiry-direct-mail" href={`mailto:${BUSINESS_CONTACT_EMAIL}`}>
          <Mail size={14} aria-hidden="true" />
          {BUSINESS_CONTACT_EMAIL}
        </a>
      </div>

      {!user || !canEnquire ? (
        <div className="enquiry-auth-banner" role="region" aria-label="Sign in to submit">
          <p>
            You can fill in your enquiry details below now. Sign in with your verified Google account to submit securely — your draft stays saved.
          </p>
          <button
            type="button"
            className="conversation-access-primary enquiry-auth-button"
            onClick={onGoogleSignIn}
            disabled={authBusy || !firebaseConfigured}
          >
            <LogIn size={16} aria-hidden="true" />
            {authBusy ? 'Opening Google sign-in...' : 'Continue with Google to submit'}
          </button>
          {!firebaseConfigured && (
            <p className="conversation-access-note">
              Online submission is not connected yet. You can reach us directly at{' '}
              <a href={`mailto:${BUSINESS_CONTACT_EMAIL}`}>{BUSINESS_CONTACT_EMAIL}</a>.
            </p>
          )}
        </div>
      ) : (
        <p className="conversation-access-note">
          Signed in with Google ({user.email}). {profileLoading ? 'Checking saved profile details...' : 'We do not send an automated confirmation email.'}
        </p>
      )}

      <fieldset className="enquiry-section" disabled={sending}>
        <legend>Contact details &amp; interest</legend>
        <div className="enquiry-grid">
          <label><span className="enquiry-field-label">Full name</span><input
              name="name"
              type="text"
              autoComplete="name"
              required
              maxLength={100}
              value={draft.name}
              onChange={event => onUpdate(prev => ({ ...prev, name: event.target.value }), 'name')}
            />
          </label>
          <label><span className="enquiry-field-label">Email address</span><input
              name="contactEmail"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              placeholder="you@example.com"
              value={draft.contactEmail}
              onChange={event => onUpdate(prev => ({ ...prev, contactEmail: event.target.value }), 'contactEmail')}
            />
          </label>
          <label><span className="enquiry-field-label">Phone number (with country code)</span><input
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              maxLength={30}
              placeholder="+91 9876543210"
              value={draft.phone}
              onChange={event => onUpdate(prev => ({ ...prev, phone: event.target.value }), 'phone')}
            />
            <span className="enquiry-field-hint">User-provided contact number (not OTP-verified).</span>
          </label>
          <label><span className="enquiry-field-label">City / location <span className="account-profile-optional">Optional</span></span><input
              name="location"
              type="text"
              autoComplete="address-level2"
              maxLength={100}
              placeholder="e.g. Bengaluru, India"
              value={draft.location}
              onChange={event => onUpdate(prev => ({ ...prev, location: event.target.value }), 'location')}
            />
          </label>
        </div>

        <div className="enquiry-choice-group" role="group" aria-label="Preferred contact method">
          <span className="enquiry-group-label">Preferred contact method</span>
          <div className="enquiry-pills">
            {CONTACT_METHODS.map(method => (
              <button
                key={method}
                type="button"
                className="enquiry-pill"
                aria-pressed={draft.preferredContact === method}
                onClick={() => onUpdate(prev => ({ ...prev, preferredContact: method as ContactMethod }), 'preferredContact')}
              >
                {method}
              </button>
            ))}
          </div>
        </div>

        <div className="enquiry-choice-group" role="group" aria-label="Interested in">
          <span className="enquiry-group-label">Interested in</span>
          <div className="enquiry-pills">
            {ENQUIRY_CATEGORIES.map(category => (
              <button
                key={category}
                type="button"
                className="enquiry-pill"
                aria-pressed={draft.category === category}
                onClick={() => selectCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </fieldset>

      {showLearning && (
        <fieldset className="enquiry-section" disabled={sending}>
          <legend>Learning Programmes</legend>
          <div className="enquiry-choice-group" role="group" aria-label="Programme selection">
            <span className="enquiry-group-label">Select programme(s)</span>
            <div className="enquiry-checklist">
              {PROGRAMME_OPTIONS.map(option => {
                const checked = draft.selectedPrograms.includes(option);
                return (
                  <label key={option} className="enquiry-check-item">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onUpdate(prev => ({ ...prev, selectedPrograms: toggleOption(prev.selectedPrograms, option) }), 'selectedPrograms')}
                    />
                    <span>{option}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="enquiry-grid">
            <label><span className="enquiry-field-label">Current status</span><select
                value={draft.learning.status}
                onChange={event => onUpdate(prev => ({ ...prev, learning: { ...prev.learning, status: event.target.value as LearningStatus } }))}
              >
                {LEARNING_STATUSES.map(item => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label><span className="enquiry-field-label">Background</span><select
                value={draft.learning.background}
                onChange={event => onUpdate(prev => ({ ...prev, learning: { ...prev.learning, background: event.target.value as LearningBackground } }))}
              >
                {LEARNING_BACKGROUNDS.map(item => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label><span className="enquiry-field-label">Years of experience</span><select
                value={draft.learning.experienceYears}
                onChange={event => onUpdate(prev => ({ ...prev, learning: { ...prev.learning, experienceYears: event.target.value as ExperienceRange } }))}
              >
                {EXPERIENCE_RANGES.map(item => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label><span className="enquiry-field-label">Preferred starting timeline</span><select
                value={draft.learning.timeline}
                onChange={event => onUpdate(prev => ({ ...prev, learning: { ...prev.learning, timeline: event.target.value as LearningTimeline } }))}
              >
                {LEARNING_TIMELINES.map(item => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
          </div>

          <label><span className="enquiry-field-label">Current role and skills <span className="account-profile-optional">Optional</span></span><input
              type="text"
              maxLength={300}
              placeholder="e.g. Support engineer, Linux, basic Git"
              value={draft.learning.roleAndSkills}
              onChange={event => onUpdate(prev => ({ ...prev, learning: { ...prev.learning, roleAndSkills: event.target.value } }), 'roleAndSkills')}
            />
          </label>
          <label><span className="enquiry-field-label">Career goal</span><textarea
              required
              rows={3}
              maxLength={1000}
              placeholder="Share what you want to learn, build or transition toward."
              value={draft.learning.careerGoal}
              onChange={event => onUpdate(prev => ({ ...prev, learning: { ...prev.learning, careerGoal: event.target.value } }))}
            />
          </label>
          <label><span className="enquiry-field-label">Additional requirements <span className="account-profile-optional">Optional</span></span><textarea
              rows={2}
              maxLength={1500}
              placeholder="Any specific questions, batch preferences or accessibility needs."
              value={draft.learning.notes}
              onChange={event => onUpdate(prev => ({ ...prev, learning: { ...prev.learning, notes: event.target.value } }))}
            />
          </label>
        </fieldset>
      )}

      {showDigital && (
        <fieldset className="enquiry-section" disabled={sending}>
          <legend>Digital Solutions</legend>
          <div className="enquiry-choice-group" role="group" aria-label="Service selection">
            <span className="enquiry-group-label">Select service(s)</span>
            <div className="enquiry-checklist">
              {SERVICE_OPTIONS.map(option => {
                const checked = draft.selectedServices.includes(option);
                return (
                  <label key={option} className="enquiry-check-item">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onUpdate(prev => ({ ...prev, selectedServices: toggleOption(prev.selectedServices, option) }), 'selectedServices')}
                    />
                    <span>{option}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="enquiry-grid">
            <label><span className="enquiry-field-label">Business / company name</span><input
                type="text"
                autoComplete="organization"
                required
                maxLength={150}
                value={draft.digital.companyName}
                onChange={event => onUpdate(prev => ({ ...prev, digital: { ...prev.digital, companyName: event.target.value } }))}
              />
            </label>
            <label><span className="enquiry-field-label">Industry / business type</span><input
                type="text"
                required
                maxLength={120}
                placeholder="e.g. Healthcare, Retail, SaaS, Education"
                value={draft.digital.industry}
                onChange={event => onUpdate(prev => ({ ...prev, digital: { ...prev.digital, industry: event.target.value } }))}
              />
            </label>
            <label><span className="enquiry-field-label">Business stage</span><select
                value={draft.digital.businessStage}
                onChange={event => onUpdate(prev => ({ ...prev, digital: { ...prev.digital, businessStage: event.target.value as BusinessStage } }))}
              >
                {BUSINESS_STAGES.map(item => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label><span className="enquiry-field-label">Years in business</span><select
                value={draft.digital.yearsInBusiness}
                onChange={event => onUpdate(prev => ({ ...prev, digital: { ...prev.digital, yearsInBusiness: event.target.value as BusinessYears } }))}
              >
                {BUSINESS_YEARS.map(item => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label><span className="enquiry-field-label">Online, Offline or Both</span><select
                value={draft.digital.operatingMode}
                onChange={event => onUpdate(prev => ({ ...prev, digital: { ...prev.digital, operatingMode: event.target.value as OperatingMode } }))}
              >
                {OPERATING_MODES.map(item => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label><span className="enquiry-field-label">Existing website or app?</span><select
                value={draft.digital.hasExistingPresence}
                onChange={event => onUpdate(prev => ({
                  ...prev,
                  digital: {
                    ...prev.digital,
                    hasExistingPresence: event.target.value as PresenceChoice,
                    existingUrl: event.target.value === 'No' ? '' : prev.digital.existingUrl,
                  },
                }))}
              >
                {PRESENCE_CHOICES.map(item => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
          </div>

          {draft.digital.hasExistingPresence === 'Yes' && (
            <label><span className="enquiry-field-label">Existing website or app URL <span className="account-profile-optional">Optional</span></span><input
                type="url"
                maxLength={300}
                placeholder="https://example.com"
                value={draft.digital.existingUrl}
                onChange={event => onUpdate(prev => ({ ...prev, digital: { ...prev.digital, existingUrl: event.target.value } }))}
              />
            </label>
          )}

          <label><span className="enquiry-field-label">Business challenges</span><textarea
              required
              rows={3}
              maxLength={2000}
              placeholder="Describe the workflow challenge or solution you want to build."
              value={draft.digital.challenges}
              onChange={event => onUpdate(prev => ({ ...prev, digital: { ...prev.digital, challenges: event.target.value } }))}
            />
          </label>

          <div className="enquiry-grid">
            <label><span className="enquiry-field-label">Estimated budget <span className="account-profile-optional">Optional</span></span><input
                type="text"
                maxLength={100}
                placeholder="e.g. INR 30,000 or To be discussed"
                value={draft.digital.budget}
                onChange={event => onUpdate(prev => ({ ...prev, digital: { ...prev.digital, budget: event.target.value } }))}
              />
            </label>
            <label><span className="enquiry-field-label">Expected timeline</span><select
                value={draft.digital.timeline}
                onChange={event => onUpdate(prev => ({ ...prev, digital: { ...prev.digital, timeline: event.target.value as DigitalTimeline } }))}
              >
                {DIGITAL_TIMELINES.map(item => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
          </div>

          <label><span className="enquiry-field-label">Additional requirements <span className="account-profile-optional">Optional</span></span><textarea
              rows={2}
              maxLength={1500}
              placeholder="Any integration, compliance or team constraints."
              value={draft.digital.notes}
              onChange={event => onUpdate(prev => ({ ...prev, digital: { ...prev.digital, notes: event.target.value } }))}
            />
          </label>
        </fieldset>
      )}

      <label className="conversation-access-consent">
        <input
          type="checkbox"
          name="consent"
          checked={draft.consent}
          disabled={sending}
          onChange={event => onUpdate(prev => ({ ...prev, consent: event.target.checked }))}
        />
        <span>
          I agree to share these enquiry details with Evolve Through AI so the team can review my request and follow up via my selected contact method. I will not include passwords or confidential customer data.
        </span>
      </label>

      {validationError && <p role="alert" className="conversation-access-error">{validationError}</p>}

      {user && canEnquire ? (
        <button type="submit" className="conversation-access-primary" disabled={sending || authBusy}>
          {sending ? 'Saving enquiry...' : 'Submit enquiry'}
          <ArrowUpRight size={17} aria-hidden="true" />
        </button>
      ) : (
        <button
          type="button"
          className="conversation-access-primary"
          disabled={authBusy || !firebaseConfigured}
          onClick={onGoogleSignIn}
        >
          <LogIn size={16} aria-hidden="true" />
          {authBusy ? 'Opening Google sign-in...' : 'Sign in with Google to submit'}
        </button>
      )}

      <p className="conversation-access-note">
        Saved securely to our enquiry database under your verified Google account. Submitting does not trigger an automated email; direct email:{' '}
        <a href={`mailto:${BUSINESS_CONTACT_EMAIL}`}>{BUSINESS_CONTACT_EMAIL}</a>.
      </p>
    </form>
  );
}
