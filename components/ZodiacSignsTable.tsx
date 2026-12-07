import { useContext, useEffect, useRef, useState } from 'react';
import { Search, Sparkles } from 'lucide-react';
import PersonalToolFrame from './common/PersonalToolFrame';
import AIStatusNotice from './common/AIStatusNotice';
import { useZodiacData } from '../data/zodiacData';
import { CosmicLibraryContext } from '../contexts/CosmicLibraryContext';
import { useAuth } from '../contexts/AuthContext';
import { generateZodiacSignDetails } from '../services/geminiService';
import type { ZodiacSignName } from '../types';
type Details={generalAnalysis:string;strengths:{title:string;description:string}[];weaknesses:{title:string;description:string}[];career:string;relationships:string;recommendations:{men:string;women:string}};
function validDetails(value:unknown):value is Details{
  if(!value||typeof value!=='object')return false;const d=value as Details;
  return ['generalAnalysis','career','relationships'].every(key=>typeof d[key as keyof Details]==='string')&&['strengths','weaknesses'].every(key=>Array.isArray(d[key as 'strengths'])&&d[key as 'strengths'].every(item=>item&&typeof item.title==='string'&&typeof item.description==='string'))&&!!d.recommendations&&typeof d.recommendations.men==='string'&&typeof d.recommendations.women==='string';
}
export default function ZodiacSignsTable({calculatedSign}:{calculatedSign:ZodiacSignName|null}){
  const signs=useZodiacData(),library=useContext(CosmicLibraryContext),{user}=useAuth();
  const [selected,setSelected]=useState(calculatedSign||'Aries'),[query,setQuery]=useState(''),[element,setElement]=useState('all');
  const [details,setDetails]=useState<Details|null>(null),[loading,setLoading]=useState(false),[error,setError]=useState('');
  const request=useRef(0),alive=useRef(true),busy=useRef(false);
  useEffect(()=>{alive.current=true;return()=>{alive.current=false;request.current++;};},[]);
  useEffect(()=>{request.current++;busy.current=false;setDetails(null);setError('');setLoading(false);},[selected]);
  const sign=signs.find(s=>s.modern===selected)||signs[0];
  const filtered=signs.filter(s=>(element==='all'||s.element===element)&&`${s.traditional} ${s.modern} ${s.planet}`.toLowerCase().includes(query.trim().toLowerCase()));
  async function analyse(){if(busy.current)return;if(!user){setError('برای تحلیل متنی وارد حساب شوید. مشخصات پایه بدون ورود قابل مطالعه‌اند.');return;}const id=++request.current;busy.current=true;setLoading(true);setError('');setDetails(null);try{const result=await generateZodiacSignDetails(sign);if(!alive.current||id!==request.current)return;if(!validDetails(result))throw new Error('تحلیل معتبر دریافت نشد. وضعیت سرویس را بررسی و دوباره تلاش کنید.');setDetails(result);}catch(e){if(alive.current&&id===request.current)setError(e instanceof Error?e.message:'دریافت تحلیل ناموفق بود.');}finally{if(alive.current&&id===request.current){busy.current=false;setLoading(false);}}}
  return <PersonalToolFrame title="برج‌های دوازده‌گانه" eyebrow="ZODIAC ATLAS / اطلس نمادهای دایرةالبروج" description="مشخصات سنتی دوازده برج؛ با جداسازی مطالعهٔ محلی از تحلیل آنلاین">
    <div className="pp-controls"><label><Search size={14}/>جست‌وجوی برج<input aria-label="جست‌وجوی برج" value={query} placeholder="نام فارسی، انگلیسی یا حاکم…" onChange={e=>setQuery(e.target.value)}/></label><label>عنصر در روایت<select aria-label="فیلتر عنصر برج" value={element} onChange={e=>setElement(e.target.value)}><option value="all">همهٔ عناصر</option>{['آتش','خاک','هوا','آب'].map(e=><option key={e}>{e}</option>)}</select></label><span className="pp-note">برج‌های قراردادی با صورت‌های فلکی رسمی یکی نیستند.</span></div>
    <div className="pp-zodiac-grid">{filtered.map(s=><button key={s.modern} type="button" aria-pressed={selected===s.modern} onClick={()=>{setSelected(s.modern as ZodiacSignName);library?.unlockChapter('greeks');}}><b>{s.symbol}</b><strong>{s.traditional}</strong><small>{s.modern}</small><span>{s.element} · {s.planet}</span>{calculatedSign===s.modern&&<em>نتیجهٔ محاسبات شما</em>}</button>)}</div>{!filtered.length&&<p className="pp-empty" role="status">برجی با این جست‌وجو یافت نشد.</p>}
    <section className="pp-section" aria-label="جزئیات برج"><div className="pp-feature"><span className="pp-feature-symbol">{sign.symbol}</span><div><span className="pp-kicker">{sign.modern}</span><h3>{sign.traditional}</h3><p>مشخصات زیر از جدول سنتی‌اند، نه تحلیل علمی شخصیت شما.</p></div></div><div className="pp-metrics"><div><span>حاکم سنتی</span><strong>{sign.planet}</strong></div><div><span>عنصر نمادین</span><strong>{sign.element}</strong></div><div><span>طبع</span><strong>{sign.nature}</strong></div><div><span>کیفیت در این روایت</span><strong>{sign.auspiciousness}</strong></div></div><p className="pp-note">نوع کوکب در جدول تاریخی: {sign.planetType} · انتخاب این برج، محاسبهٔ برج تولد یا طالع صعودی نیست.</p></section>
    <section className="pp-section"><h3><Sparkles size={17}/> خوانش متنی اختیاری</h3><AIStatusNotice/><p className="pp-note">فقط نام برج، حاکم و عنصر برای تولید متن به سرویس فرستاده می‌شود. این متن باورمحور است و صحت علمی یا پیش‌بینی قطعی ندارد.</p><div className="pp-controls"><button type="button" disabled={loading} onClick={analyse}>{loading?'در حال دریافت…':details?'بازنویسی خوانش':'دریافت خوانش آنلاین'}</button></div>{error&&<p className="pp-error" role="alert">{error}</p>}{details&&<div className="pp-reading"><h3>خوانش {sign.traditional}</h3><p>{details.generalAnalysis}</p>{[['نقاط قوت در روایت',details.strengths],['چالش‌ها در روایت',details.weaknesses]].map(([title,items])=><div key={String(title)}><h4>{String(title)}</h4>{(items as Details['strengths']).map((item,i)=><p key={i}><strong>{item.title}: </strong>{item.description}</p>)}</div>)}<h4>حرفه و روابط در این خوانش</h4><p>{details.career}</p><p>{details.relationships}</p><details><summary>توصیه‌های جنسیتیِ تولیدشده در روایت</summary><p>این تفکیک بازتاب متن تولیدشده است و تفاوت ذاتی یا قطعی بین افراد را اثبات نمی‌کند.</p><p>{details.recommendations.men}</p><p>{details.recommendations.women}</p></details></div>}</section>
  </PersonalToolFrame>;
}
