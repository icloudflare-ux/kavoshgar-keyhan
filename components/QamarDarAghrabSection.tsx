import { useMemo, useState } from 'react';
import { Moon, Clock3, MapPin } from 'lucide-react';
import PersonalToolFrame from './common/PersonalToolFrame';
import { moonInScorpio, scorpioWindows, type ScorpioMethod } from '../utils/scorpioWindows';
import { civilDate, DEFAULT_OBSERVER, localNoon } from '../utils/planetarySchedule';
import { zonedInput } from '../utils/planetEphemeris';
function readZone(){try{const z=JSON.parse(localStorage.getItem('planetary_observer_v1')||'null')?.zone;if(typeof z==='string'){new Intl.DateTimeFormat('fa',{timeZone:z});return z;}}catch{/* Optional settings. */}return DEFAULT_OBSERVER.zone;}
export default function QamarDarAghrabSection(){
  const [zone,setZone]=useState(readZone),[zoneInput,setZoneInput]=useState(zone),[method,setMethod]=useState<ScorpioMethod>('constellation');
  const [date,setDate]=useState(''),[clock,setClock]=useState(()=>new Date()),[error,setError]=useState('');
  const instant=useMemo(()=>date?localNoon(date,zone):clock,[date,zone,clock]);
  const inside=useMemo(()=>moonInScorpio(instant,method),[instant,method]);
  const windows=useMemo(()=>scorpioWindows(instant,method),[instant,method]);
  const format=(d:Date)=>new Intl.DateTimeFormat('fa-IR',{timeZone:zone,dateStyle:'medium',timeStyle:'short'}).format(d);
  return <PersonalToolFrame title="قمر در عقرب" eyebrow="LUNAR BOUNDARIES / هندسهٔ ماه" description="محاسبهٔ جایگاه ماه و بازه‌های بعدی؛ بدون اتکا به جدول تاریخ‌گذشته">
    <div className="pp-controls"><label>تعریف محدوده<select value={method} onChange={e=>setMethod(e.target.value as ScorpioMethod)}><option value="constellation">صورت فلکی رسمی عقرب (IAU)</option><option value="sign">برج اعتدالی عقرب (۲۱۰ تا ۲۴۰ درجه)</option></select></label><label>تاریخ میلادی<input type="date" aria-label="تاریخ قمر در عقرب" value={date||civilDate(clock,zone)} min="1900-01-01" max="2100-12-31" onChange={e=>setDate(e.target.value)}/></label><button type="button" onClick={()=>{setDate('');setClock(new Date());}}>بررسی اکنون</button></div>
    <form className="pp-controls" onSubmit={e=>{e.preventDefault();try{zonedInput('2026-01-01T12:00',zoneInput);setZone(zoneInput);setError('');}catch{setError('شناسهٔ منطقهٔ زمانی معتبر نیست؛ مثلاً Asia/Tehran.');}}}><label>منطقهٔ زمانی نمایش<input dir="ltr" aria-label="منطقهٔ زمانی عقرب" value={zoneInput} onChange={e=>setZoneInput(e.target.value.trim())}/></label><button type="submit">اعمال زمان</button><span className="pp-note"><MapPin size={14}/>این بررسی زمین‌مرکزی است؛ منطقهٔ زمانی فقط نمایش تاریخ را عوض می‌کند.</span></form>{error&&<p className="pp-error" role="alert">{error}</p>}
    <div className="pp-feature"><span className="pp-feature-symbol"><Moon size={42}/></span><div><span className="pp-kicker">{date?'در ظهر محلیِ تاریخ انتخابی':'در زمان آخرین بررسی'}</span><h3>{inside?'ماه در محدودهٔ انتخاب‌شده است':'ماه خارج از محدودهٔ انتخاب‌شده است'}</h3><p>{format(instant)} · {method==='sign'?'برج اعتدالی':'صورت فلکی IAU'}</p></div></div>
    <section className="pp-section"><h3><Clock3 size={18}/> بازه‌های ۴۰ روز پس از زمان بررسی</h3><div className="pp-window-list">{windows.map(w=><article key={w.start.toISOString()}><div><span>{w.clippedStart?'از آغاز زمان بررسی؛ ورود پیش‌تر رخ داده':'ورود تقریبی'}</span><strong>{format(w.start)}</strong></div><div><span>{w.clippedEnd?'تا پایان بازهٔ جست‌وجو':'خروج تقریبی'}</span><strong>{format(w.end)}</strong></div><small>{((w.end.getTime()-w.start.getTime())/3600000).toLocaleString('fa-IR',{maximumFractionDigits:1})} ساعت در محدودهٔ جست‌وجو</small></article>)}</div>{!windows.length&&<p role="status">بازه‌ای در محدودهٔ جست‌وجو یافت نشد.</p>}</section>
    <details className="pp-guide"><summary>روش محاسبه و تفاوت دو تعریف</summary><p>موقعیت ماه با Astronomy Engine محاسبه و تغییر وضعیت در گام‌های دوساعته جست‌وجو و سپس با نصف‌کردن بازه دقیق‌تر می‌شود. زمان‌ها تقریبی‌اند. صورت فلکی رسمی اندازه و مرز نامساوی دارد؛ برج اعتدالی بخشی ثابت از دایرةالبروج است و با آن یکی نیست.</p><p>قرارگرفتن ماه در یک محدودهٔ آسمان، دلیل علمی برای وقوع اتفاق بد یا پرهیز از درمان، سفر یا تصمیم‌های ضروری نیست. این پنل دادهٔ نجومی می‌دهد، نه پیش‌گویی.</p></details>
  </PersonalToolFrame>;
}
