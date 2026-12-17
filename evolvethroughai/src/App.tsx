import { OurStory } from './components/OurStory';
import { FinishAtmosphere } from './components/FinishAtmosphere';
import { SectionVideo } from './components/EngineeringJourney';
import { useAccount } from './auth/ConversationAccess';
import { SiteFAQ } from './components/SiteFAQ';
import { BusinessSolutions } from './components/BusinessSolutions';

import { lazy, Suspense, startTransition } from 'react';
const PathwayContent = lazy(() => import('./components/PathwayContent')); 
import { usePathwayNavigation, pathwaySlugs } from './components/usePathwayNavigation';
import { LearningPathSection } from './components/LearningPathSection';
import { Layout } from './components/Layout';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUpRight, ArrowRight, ArrowDown, Check, Plus, Minus, Search, Menu, X, GitBranch, Box, Cloud, Sparkles, Layers, Code2, Workflow, ShieldCheck, Activity, Download, ChevronRight, Command, MoveUpRight, Play, Pause } from 'lucide-react';
import { programs } from './data/websiteContent';

import { CinematicHero } from './components/VisualExperience';
import Header from './components/Header';
import { BrandLogo } from './components/BrandLogo';
import { SiteFooter } from './components/SiteActions';

const Arrow = () => <ArrowUpRight size={18} aria-hidden="true" />;

const money = (value: number) => new Intl.NumberFormat('en-IN').format(value);


function SectionLabel({ children }: { children: React.ReactNode; number: string }) {
  return <div className="eyebrow"><span className="tiny-cross" aria-hidden="true">+</span>{children}</div>;
}

function RollingNumber({ value }: { value: number }) {
  return <span className="rolling-number"><span className="sr-only">{money(value)}</span>{money(value).split('').map((char, i) => char === ',' ? <span key={`comma-${i}`} aria-hidden="true">,</span> : <span className="digit-window" key={i} aria-hidden="true"><span className="digit-reel" style={{ transform: `translateY(-${Number(char) * 10}%)` }}>{Array.from({ length: 10 }, (_, n) => <span key={n}>{n}</span>)}</span></span>)}</span>;
}

export default function App() {
  const { user, requestConversation } = useAccount();
  const pathway = usePathwayNavigation();
  const [audience, setAudience] = useState(0);
  const [budget, setBudget] = useState(30000);
  const [includeBudget, setIncludeBudget] = useState(false);

  const openEnquiry = (title = programs[0].title, source = 'Website enquiry') => requestConversation({ kind: 'learning', topic: title, budget: includeBudget ? budget : null, source });
  const chooseAudience = (index: number) => { setAudience(index); };

  useEffect(() => {
    if (pathway !== null) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const elements = Array.from(document.querySelectorAll<HTMLElement>('.reveal, .learning-screen-layout .dual-track-card, .solutions-screen-layout .dual-track-card, .business-solutions-grid article, .business-workflow, .faq-list, .footer-invitation'));
    const belowHero = elements.filter(element => !element.closest('.cinematic-hero'));
    belowHero.forEach(element => element.classList.add('scroll-reveal-once'));
    if (reduced.matches || !('IntersectionObserver' in window)) { belowHero.forEach(element => element.dataset.reveal = 'visible'); return; }
    belowHero.forEach(element => {
      if (element.dataset.reveal === 'visible') return;
      if (element.getBoundingClientRect().top > window.innerHeight * .98) element.dataset.reveal = 'pending';
    });
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { (entry.target as HTMLElement).dataset.reveal = 'visible'; observer.unobserve(entry.target); }
    }), { threshold: .05, rootMargin: '0px 0px -20px 0px' });
    belowHero.forEach(element => { if (element.dataset.reveal !== 'visible') observer.observe(element); });
    const showAll = () => { if (reduced.matches) { observer.disconnect(); belowHero.forEach(element => element.dataset.reveal = 'visible'); } };
    reduced.addEventListener('change', showAll);
    return () => { observer.disconnect(); reduced.removeEventListener('change', showAll); };
  }, [pathway]);

  return <Layout>
    <a className="skip-link" href="#main">Skip to content</a>
    <Header onEnquire={() => requestConversation({ topic: 'General enquiry', source: 'Header' })} />
    <main id="main" data-pathway={pathway === null ? undefined : pathwaySlugs[pathway]}>
      <Suspense fallback={<div role="status" aria-live="polite" style={{minHeight:"100svh",padding:"calc(var(--header-height, 80px) + 32px) 5vw"}}>Loading learning pathway?</div>}>{pathway === null ? <>
        <CinematicHero />
        <LearningPathSection selected={audience} onSelect={chooseAudience} />
        <section className="programs-section section pathway-catalogue pathway-video-screen" id="programs"><div className="learning-route-video-media"><SectionVideo manualPlay src="/videos/thread-colour-pour-hd.mp4" poster="/videos/thread-colour-pour.webp" /></div><div className="container"><div className="section-heading reveal"><div><div className="eyebrow"><span className="tiny-cross" aria-hidden="true">+</span>THE LEARNING PATHWAYS</div><h2>Go deeper.<br /><em>Build what matters.</em></h2></div><p>Explore practical learning paths built around real projects, modern tools and your career goals.</p></div><div className="program-list">{programs.map((item,i)=><a className="pathway-title-link" key={item.title} href={'?pathway='+pathwaySlugs[i]}><span>PATHWAY 0{i+1}</span><span className="pathway-row-title">{item.title}</span><Arrow /></a>)}</div></div></section>
        <BusinessSolutions />
      </> : <PathwayContent pathway={pathway} openEnquiry={title => openEnquiry(title ?? programs[pathway].title, `Pathway: ${title ?? programs[pathway].title}`)} />}</Suspense>
      {pathway === null && <>
      <OurStory />
      <SiteFAQ />
      </>}
    </main>
    {pathway === null && <SiteFooter onEnquire={() => openEnquiry(programs[0].title, 'Footer')} brand={<BrandLogo tone="dark" footer />} />}
    <div className="page-progress" aria-hidden="true" />
  </Layout>;
}

function BookIcon() { return <Layers size={24} strokeWidth={1.5} aria-hidden="true" />; }
