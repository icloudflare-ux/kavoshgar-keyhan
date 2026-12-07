import {useEffect,useRef,useState} from 'react';
import {Compass,Sparkles,Calculator,ShieldCheck} from 'lucide-react';
import {generateRabAlTalehAnalysis} from '../services/geminiService';
import {calculateAbjad} from '../utils/abjad';
import {useZodiacRulers} from '../data/rabAlTalehData';
import {useZodiacData} from '../data/zodiacData';
import {useAuth} from '../contexts/AuthContext';
import type {Profile,ZodiacSignName} from '../types';
import FormattedReading from './common/FormattedReading';
import ResultActions from './common/ResultActions';
import AbjadTable from './AbjadTable';
import './rabReading.css';
interface Props{onZodiacSignCalculate:(sign:ZodiacSignName|null)=>void;onAbjadCalculate:(n:number|null)=>void;activeProfile:Profile|null}
export default function AstrologicalCalculator({activeProfile,onZodiacSignCalculate,onAbjadCalculate}:Props){
 const [name,setName]=useState(activeProfile?.name||'');const [mother,setMother]=useState(activeProfile?.motherName||'');
 const [reading,setReading]=useState('');const [pending,setPending]=useState(false);const [error,setError]=useState('');
 const [numbers,setNumbers]=useState<{total:number;index:number;sign:string;element:string}|null>(null);
 const request=useRef(0);const rulers=useZodiacRulers();const signs=useZodiacData();const {isAuthenticated,openAuthModal}=useAuth();
 useEffect(()=>{request.current++;setName(activeProfile?.name||'');setMother(activeProfile?.motherName||'');setReading('');setError('');setPending(false);setNumbers(null);},[activeProfile]);
 useEffect(()=>()=>{request.current++;},[]);
 function clear(){request.current++;setNumbers(null);setReading('');setError('');setPending(false);onAbjadCalculate(null);onZodiacSignCalculate(null);}
 function calculate(){
  if(!name.trim()||!mother.trim())throw Error('نام فرد و نام مادر را وارد کنید.');
  const total=calculateAbjad(name)+calculateAbjad(mother);if(!total)throw Error('نام‌ها باید شامل حروف قابل محاسبه در جدول ابجد باشند.');
  const index=((total-1)%12)+1;const ruler=rulers.find(r=>r.id===index);const sign=signs.find(s=>s.traditional===ruler?.sign);if(!ruler||!sign)throw Error('جدول نسبت سنتی در دسترس نیست.');
  const result={total,index,sign:ruler.sign,element:sign.element};setNumbers(result);onAbjadCalculate(total);onZodiacSignCalculate(sign.modern as ZodiacSignName);return result;
 }
 async function analyze(){if(!isAuthenticated){openAuthModal();return;}setError('');setReading('');let data;try{data=calculate();}catch(e){setError((e as Error).message);return;}const id=++request.current;setPending(true);try{const text=await generateRabAlTalehAnalysis(name.trim(),mother.trim(),data.index,data.sign,data.element);if(id===request.current)setReading(text);}catch(e){if(id===request.current)setError(e instanceof Error?e.message:'دریافت تحلیل ناموفق بود.');}finally{if(id===request.current)setPending(false);}}
 return <section className="rab-reading" dir="rtl" aria-labelledby="rab-title"><header><span className="rab-icon"><Compass size={30}/></span><div><small>حساب ابجد · خوانش نمادین</small><h2 id="rab-title">رب‌الطالع؛ روایت نام شما</h2><p>نام خود و مادرتان را وارد کنید؛ ابتدا نسبت ابجد را ببینید و در صورت تمایل، خوانش ادبی هوش مصنوعی دریافت کنید.</p></div></header>
 <div className="rab-layout"><form onSubmit={e=>{e.preventDefault();void analyze();}}><h3>مشخصات خوانش</h3><label>نام فرد<input value={name} maxLength={80} required onChange={e=>{clear();setName(e.target.value);}} autoComplete="given-name" placeholder="نام خود را وارد کنید"/></label><label>نام مادر<input value={mother} maxLength={80} required onChange={e=>{clear();setMother(e.target.value);}} placeholder="نام مادر را وارد کنید"/></label><p className="rab-help">املای نام روی عدد ابجد اثر دارد. محاسبهٔ محلی به ورود نیاز ندارد.</p><button type="button" disabled={pending} onClick={()=>{setError('');try{calculate();}catch(e){setError((e as Error).message);}}}><Calculator size={18}/>محاسبهٔ ابجد</button><button className="rab-primary" type="submit" disabled={pending}><Sparkles size={18}/>{pending?'در حال دریافت از سرویس…':isAuthenticated?'دریافت تحلیل از هوش مصنوعی':'ورود برای تحلیل آنلاین'}</button><p className="rab-help">با درخواست تحلیل، نام فرد و مادر برای پردازش به سرویس هوش مصنوعی ارسال می‌شود. پاسخ خودکار در پروفایل ذخیره نمی‌شود؛ سهمیهٔ حساب اعمال می‌شود.</p></form>
 <div className="rab-output" aria-live="polite">{numbers&&<div className="rab-metrics"><div><small>مجموع ابجد</small><strong>{numbers.total.toLocaleString('fa-IR')}</strong></div><div><small>باقیماندهٔ سنتی</small><strong>{numbers.index.toLocaleString('fa-IR')}</strong></div><div><small>برج منسوب</small><strong>{numbers.sign}</strong></div><div><small>عنصر نمادین</small><strong>{numbers.element}</strong></div></div>}{error&&<p className="rab-error" role="alert">{error}</p>}{pending&&<p role="status">در حال انتظار برای پاسخ API؛ لطفاً چند لحظه صبر کنید…</p>}{reading?<><small>خوانش تولیدشده توسط هوش مصنوعی</small><FormattedReading text={reading}/><ResultActions textToCopy={reading}/></>:!pending&&<div className="rab-placeholder"><Compass size={44}/><h3>از عدد تا روایت</h3><p>محاسبهٔ ابجد در دستگاه شما انجام می‌شود. تحلیل متنی فقط پس از درخواست و دریافت پاسخ واقعی از سرور نمایش داده می‌شود.</p></div>}</div></div>
 <p className="rab-disclaimer"><ShieldCheck size={18}/>این روش یک سنت فرهنگی است، نه محاسبهٔ طالعِ افق، تحلیل علمی شخصیت یا پیش‌بینی آینده. خروجی هوش مصنوعی ممکن است خطا داشته باشد و مبنای تصمیم پزشکی، مالی یا حقوقی نیست.</p>
 <details><summary>روش محاسبه و جدول ابجد</summary><p>ابجد نام فرد و مادر جمع می‌شود؛ باقیماندهٔ تقسیم بر ۱۲، با جایگزینی صفر با ۱۲، به جدول سنتی نسبت داده می‌شود. حروف خارج از جدول ممکن است شمرده نشوند.</p><AbjadTable/></details></section>;
}
