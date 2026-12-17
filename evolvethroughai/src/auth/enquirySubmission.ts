import type { Firestore } from 'firebase/firestore/lite';
import { programs } from '../data/websiteContent';

type StoreApi = typeof import('firebase/firestore/lite');

export const BUSINESS_CONTACT_EMAIL = 'evolvethroughai@gmail.com';
export const ENQUIRY_CATEGORIES = ['Learning Programmes', 'Digital Solutions', 'Both'] as const;
export const CONTACT_METHODS = ['Email', 'Phone', 'WhatsApp'] as const;
export const PROGRAMME_OPTIONS = [
  ...programs.map(item => item.title),
  'Need Guidance',
] as const;
export const SERVICE_OPTIONS = [
  'Business Websites',
  'Mobile Applications',
  'AI Agents & Assistants',
  'Business Automation',
  'Digital Growth Systems',
  'Need Consultation',
] as const;
export const LEARNING_STATUSES = ['Student', 'Fresher', 'Working Professional', 'Career Break', 'Business Owner'] as const;
export const LEARNING_BACKGROUNDS = ['Technical', 'Non-Technical'] as const;
export const EXPERIENCE_RANGES = ['0 / Fresher', 'Under 1 year', '1-3 years', '3-5 years', '5-10 years', '10+ years'] as const;
export const LEARNING_TIMELINES = ['Immediately', 'Within 1 month', '1-3 months', '3+ months', 'Exploring options'] as const;
export const BUSINESS_STAGES = ['Idea Stage', 'Startup', 'Established'] as const;
export const BUSINESS_YEARS = ['Pre-launch / Idea', 'Under 1 year', '1-3 years', '3-5 years', '5-10 years', '10+ years'] as const;
export const OPERATING_MODES = ['Online', 'Offline', 'Both'] as const;
export const PRESENCE_CHOICES = ['Yes', 'No'] as const;
export const DIGITAL_TIMELINES = ['Urgent (within 2 weeks)', 'Within 1 month', '1-3 months', '3+ months', 'Flexible / Exploring'] as const;

export type EnquiryCategory = typeof ENQUIRY_CATEGORIES[number];
export type ContactMethod = typeof CONTACT_METHODS[number];
export type LearningStatus = typeof LEARNING_STATUSES[number];
export type LearningBackground = typeof LEARNING_BACKGROUNDS[number];
export type ExperienceRange = typeof EXPERIENCE_RANGES[number];
export type LearningTimeline = typeof LEARNING_TIMELINES[number];
export type BusinessStage = typeof BUSINESS_STAGES[number];
export type BusinessYears = typeof BUSINESS_YEARS[number];
export type OperatingMode = typeof OPERATING_MODES[number];
export type PresenceChoice = typeof PRESENCE_CHOICES[number];
export type DigitalTimeline = typeof DIGITAL_TIMELINES[number];

export interface LearningEnquiryFields {
  status: LearningStatus;
  background: LearningBackground;
  experienceYears: ExperienceRange;
  roleAndSkills: string;
  careerGoal: string;
  timeline: LearningTimeline;
  notes: string;
}

export interface DigitalEnquiryFields {
  companyName: string;
  businessStage: BusinessStage;
  yearsInBusiness: BusinessYears;
  industry: string;
  operatingMode: OperatingMode;
  hasExistingPresence: PresenceChoice;
  existingUrl: string;
  challenges: string;
  budget: string;
  timeline: DigitalTimeline;
  notes: string;
}

export interface EnquiryDraft {
  name: string;
  contactEmail: string;
  phone: string;
  location: string;
  preferredContact: ContactMethod;
  category: EnquiryCategory | '';
  selectedPrograms: string[];
  selectedServices: string[];
  learning: LearningEnquiryFields;
  digital: DigitalEnquiryFields;
  consent: boolean;
}

export interface ConversationInput extends EnquiryDraft {
  id: string;
  source: string;
  topic: string;
}

interface Identity {
  uid: string;
  email: string;
}

export function createInitialEnquiryDraft(options?: {
  kind?: 'learning' | 'business';
  topic?: string;
  budget?: number | null;
}): EnquiryDraft {
  const category: EnquiryCategory | '' = options?.kind === 'business' ? 'Digital Solutions' : options?.kind === 'learning' ? 'Learning Programmes' : '';
  const matchedProgram = PROGRAMME_OPTIONS.find(item => item === options?.topic);
  const matchedService = SERVICE_OPTIONS.find(item => item === options?.topic);
  return {
    name: '',
    contactEmail: '',
    phone: '',
    location: '',
    preferredContact: 'Email',
    category,
    selectedPrograms: category === 'Learning Programmes' ? [matchedProgram ?? 'Need Guidance'] : [],
    selectedServices: category === 'Digital Solutions' ? [matchedService ?? 'Need Consultation'] : [],
    learning: {
      status: 'Working Professional',
      background: 'Technical',
      experienceYears: '1-3 years',
      roleAndSkills: '',
      careerGoal: '',
      timeline: 'Within 1 month',
      notes: '',
    },
    digital: {
      companyName: '',
      businessStage: 'Startup',
      yearsInBusiness: '1-3 years',
      industry: '',
      operatingMode: 'Both',
      hasExistingPresence: 'No',
      existingUrl: '',
      challenges: '',
      budget: options?.budget != null ? `INR ${options.budget.toLocaleString('en-IN')}` : '',
      timeline: 'Within 1 month',
      notes: '',
    },
    consent: false,
  };
}

export function normalizePhoneNumber(raw: string): string {
  return raw.trim().replace(/[\s().-]/g, '');
}

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function uniqueAllowed(values: readonly string[], allowed: readonly string[]): string[] {
  const set = new Set<string>();
  for (const value of values) {
    if (allowed.includes(value)) set.add(value);
  }
  return Array.from(set);
}

export function validateAndBuildEnquiryPayload(input: ConversationInput, user: Identity) {
  if (!/^[A-Za-z0-9_-]{20,128}$/.test(input.id)) {
    throw new Error('Could not prepare this enquiry reference. Reopen the enquiry window and try again.');
  }
  const name = input.name.trim();
  const contactEmail = input.contactEmail.trim();
  const phone = normalizePhoneNumber(input.phone);
  const location = input.location.trim();
  const source = input.source.trim();
  const topic = input.topic.trim();

  if (!name || name.length > 100) {
    throw new Error('Enter your full name (up to 100 characters).');
  }
  if (!contactEmail || contactEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
    throw new Error('Enter a valid email address.');
  }
  if (!/^\+[1-9]\d{6,14}$/.test(phone)) {
    throw new Error('Enter your phone number with country code, for example +91 9876543210.');
  }
  if (location.length > 100) {
    throw new Error('Keep city/location within 100 characters.');
  }
  if (!CONTACT_METHODS.includes(input.preferredContact)) {
    throw new Error('Select a valid preferred contact method.');
  }
  if (!ENQUIRY_CATEGORIES.some(category => category === input.category)) {
    throw new Error('Select what you are interested in.');
  }
  if (!source || source.length > 120 || !topic || topic.length > 200) {
    throw new Error('Could not determine the enquiry context. Please try reopening the enquiry form.');
  }
  if (!input.consent) {
    throw new Error('Please confirm the enquiry consent box before submitting.');
  }

  const includesLearning = input.category === 'Learning Programmes' || input.category === 'Both';
  const includesDigital = input.category === 'Digital Solutions' || input.category === 'Both';

  const selectedPrograms = includesLearning ? uniqueAllowed(input.selectedPrograms, PROGRAMME_OPTIONS) : [];
  if (includesLearning && selectedPrograms.length === 0) {
    throw new Error('Select at least one learning programme or choose Need Guidance.');
  }

  const selectedServices = includesDigital ? uniqueAllowed(input.selectedServices, SERVICE_OPTIONS) : [];
  if (includesDigital && selectedServices.length === 0) {
    throw new Error('Select at least one digital solution or choose Need Consultation.');
  }

  let learning: LearningEnquiryFields | null = null;
  if (includesLearning) {
    const roleAndSkills = input.learning.roleAndSkills.trim();
    const careerGoal = input.learning.careerGoal.trim();
    const notes = input.learning.notes.trim();
    if (!LEARNING_STATUSES.includes(input.learning.status)) {
      throw new Error('Select your current status.');
    }
    if (!LEARNING_BACKGROUNDS.includes(input.learning.background)) {
      throw new Error('Select Technical or Non-Technical background.');
    }
    if (!EXPERIENCE_RANGES.includes(input.learning.experienceYears)) {
      throw new Error('Select your years of experience.');
    }
    if (roleAndSkills.length > 300) {
      throw new Error('Keep current role and skills within 300 characters.');
    }
    if (!careerGoal || careerGoal.length > 1000) {
      throw new Error('Share your career goal (up to 1,000 characters).');
    }
    if (!LEARNING_TIMELINES.includes(input.learning.timeline)) {
      throw new Error('Select your preferred starting timeline.');
    }
    if (notes.length > 1500) {
      throw new Error('Keep learning additional requirements within 1,500 characters.');
    }
    learning = {
      status: input.learning.status,
      background: input.learning.background,
      experienceYears: input.learning.experienceYears,
      roleAndSkills,
      careerGoal,
      timeline: input.learning.timeline,
      notes,
    };
  }

  let digital: DigitalEnquiryFields | null = null;
  if (includesDigital) {
    const companyName = input.digital.companyName.trim();
    const industry = input.digital.industry.trim();
    const existingUrl = input.digital.hasExistingPresence === 'Yes' ? normalizeUrl(input.digital.existingUrl) : '';
    const challenges = input.digital.challenges.trim();
    const budget = input.digital.budget.trim();
    const notes = input.digital.notes.trim();
    if (!companyName || companyName.length > 150) {
      throw new Error('Enter your business or company name (up to 150 characters).');
    }
    if (!BUSINESS_STAGES.includes(input.digital.businessStage)) {
      throw new Error('Select your business stage.');
    }
    if (!BUSINESS_YEARS.includes(input.digital.yearsInBusiness)) {
      throw new Error('Select years in business.');
    }
    if (!industry || industry.length > 120) {
      throw new Error('Enter your industry or business type (up to 120 characters).');
    }
    if (!OPERATING_MODES.includes(input.digital.operatingMode)) {
      throw new Error('Select whether your business operates Online, Offline or Both.');
    }
    if (!PRESENCE_CHOICES.includes(input.digital.hasExistingPresence)) {
      throw new Error('Indicate whether you have an existing website or app.');
    }
    if (existingUrl.length > 300 || (existingUrl !== '' && !/^https?:\/\/[^\s]+$/i.test(existingUrl))) {
      throw new Error('Enter a valid website or app URL (or leave the URL field blank).');
    }
    if (!challenges || challenges.length > 2000) {
      throw new Error('Describe your business challenges (up to 2,000 characters).');
    }
    if (budget.length > 100) {
      throw new Error('Keep estimated budget within 100 characters.');
    }
    if (!DIGITAL_TIMELINES.includes(input.digital.timeline)) {
      throw new Error('Select your expected project timeline.');
    }
    if (notes.length > 1500) {
      throw new Error('Keep digital solutions additional requirements within 1,500 characters.');
    }
    digital = {
      companyName,
      businessStage: input.digital.businessStage,
      yearsInBusiness: input.digital.yearsInBusiness,
      industry,
      operatingMode: input.digital.operatingMode,
      hasExistingPresence: input.digital.hasExistingPresence,
      existingUrl,
      challenges,
      budget,
      timeline: input.digital.timeline,
      notes,
    };
  }

  return {
    uid: user.uid,
    accountEmail: user.email,
    contactEmail,
    name,
    phone,
    location,
    preferredContact: input.preferredContact,
    category: input.category,
    selectedPrograms,
    selectedServices,
    learning,
    digital,
    source,
    topic,
    consent: true as const,
    status: 'new' as const,
  };
}

// The dialog keeps one request ID; retries must confirm the exact same payload.
export async function submitEnquiry(db: Firestore, api: StoreApi, input: ConversationInput, user: Identity) {
  const payload = validateAndBuildEnquiryPayload(input, user);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(['enquiry-v2', payload])));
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
