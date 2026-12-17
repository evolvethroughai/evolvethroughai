import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from 'react';
import { ArrowRight, ArrowUpRight, Check, Quote, Sparkles } from 'lucide-react';
import { achievements, communityReviews, illustrativeReviews, growthAreas, storyChapters, values, type CommunityReview } from '../data/brandStory';
import { useAccount } from '../auth/ConversationAccess';
import Header from './Header';
import { BrandLogo } from './BrandLogo';
import './BrandJourney.css';
import { CommunityVoices } from './CommunityVoices';

export function Reveal({children,className=''}:{children:ReactNode;className?:string}){
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{const el=ref.current;if(!el)return;const media=matchMedia('(prefers-reduced-motion: reduce)');if(media.matches)return;const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){el.classList.add('bj-visible');observer.disconnect();}}),{threshold:.08});el.classList.add('bj-ready');observer.observe(el);return()=>observer.disconnect();},[]);
 return <div ref={ref} className={'bj-reveal '+className}>{children}</div>;
}
export function Counter({value,label}:{value:number;label:string}){
 const ref=useRef<HTMLDivElement>(null);const [number,setNumber]=useState(value);
 useEffect(()=>{const el=ref.current;if(!el||matchMedia('(prefers-reduced-motion: reduce)').matches)return;let frame=0;const observer=new IntersectionObserver(entries=>{if(!entries.some(e=>e.isIntersecting))return;observer.disconnect();const start=performance.now();const tick=(now:number)=>{const t=Math.min(1,(now-start)/1100);setNumber(Math.round(value*(1-Math.pow(1-t,3))));if(t<1)frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);},{threshold:.4});observer.observe(el);return()=>{observer.disconnect();cancelAnimationFrame(frame);};},[value]);
 return <div ref={ref} className="bj-counter"><strong aria-hidden="true">{number}+</strong><span className="sr-only">{value}+</span><span>{label}</span></div>;
}
export { CommunityVoices } from './CommunityVoices';
export function StoryIntroduction(){return <section id="about" className="bj-home bj-surface" aria-labelledby="bj-home-title"><div className="bj-container"><Reveal className="bj-home-grid"><div><span className="bj-kicker">OUR JOURNEY · YOUR GROWTH</span><h2 id="bj-home-title">Built through challenges.<br/><em>Driven by transformation.</em></h2><p className="bj-lead">Every meaningful transformation begins with a challenge. Our purpose is to help people turn uncertainty into confidence, knowledge into capability, and ambition into meaningful progress.</p><a className="bj-action" href="/about">Discover Our Story <ArrowUpRight size={20}/></a></div><div className="bj-home-composition"><span className="bj-orbit" aria-hidden="true"/><p className="bj-manifesto">Knowledge.<br/>Confidence.<br/><em>Possibility.</em></p><p>Learning a tool is a beginning. Applying it, explaining your decisions and building something useful is the next step.</p><div className="bj-focus-tags"><span>Practical mentoring</span><span>Professional growth</span><span>Shared learning</span></div>{achievements.filter(a=>a.verified).map(a=><Counter key={a.label} {...a}/>)}</div></Reveal><Reveal><CommunityVoices compact/></Reveal></div></section>;}
