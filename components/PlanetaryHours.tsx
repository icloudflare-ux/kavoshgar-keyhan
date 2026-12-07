import { useEffect, useMemo, useRef, useState } from 'react';
import { LocateFixed, MapPin, Settings2, Sunrise, Sunset, Orbit, Clock3, ChevronLeft, ChevronRight } from 'lucide-react';
import tzLookup from 'tz-lookup';
import { usePlanetaryHoursData, generateHoursForDay } from '../data/planetaryHoursData';
import { activeSolarDate, DEFAULT_OBSERVER, localNoon, shiftDate, solarDay, validObserver, type Observer } from '../utils/planetarySchedule';
import './planetaryHours.css';

const symbols: Record<string,string> = {Sun:'☉',Moon:'☽',Mars:'♂',Mercury:'☿',Jupiter:'♃',Venus:'♀',Saturn:'♄'};
const cities: Observer[] = [DEFAULT_OBSERVER,
  {name:'بروکسل',latitude:50.8503,longitude:4.3517,zone:'Europe/Brussels'},
  {name:'بندرعباس',latitude:27.1832,longitude:56.2666,zone:'Asia/Tehran'},
  {name:'دبی',latitude:25.2048,longitude:55.2708,zone:'Asia/Dubai'},
  {name:'لندن',latitude:51.5074,longitude:-.1278,zone:'Europe/London'},
  {name:'نیویورک',latitude:40.7128,longitude:-74.006,zone:'America/New_York'},
  {name:'سیدنی',latitude:-33.8688,longitude:151.2093,zone:'Australia/Sydney'}];
function initialObserver(): Observer {
  try { const data = JSON.parse(localStorage.getItem('planetary_observer_v1') || 'null'); if (data && typeof data.zone === 'string' && typeof data.name === 'string' && validObserver(data)) return data; } catch { /* Storage is optional. */ }
  return DEFAULT_OBSERVER;
}
export default function PlanetaryHours() {
  const { planets, dayNames } = usePlanetaryHoursData();
  const [observer,setObserver] = useState(initialObserver);
  const [latitude,setLatitude] = useState(String(observer.latitude));
  const [longitude,setLongitude] = useState(String(observer.longitude));
  const [zone,setZone] = useState(observer.zone);
  const [zoneAuto,setZoneAuto] = useState(true);
  const [date,setDate] = useState('');
  const [now,setNow] = useState(()=>new Date());
  const [error,setError] = useState('');
  const [status,setStatus] = useState('');
  const [locating,setLocating] = useState(false);
  const [detail,setDetail] = useState<number|null>(null);
  const alive = useRef(true);
  const request = useRef(0);
  useEffect(()=>{alive.current=true;const timer=setInterval(()=>setNow(new Date()),1000);return()=>{alive.current=false;request.current++;clearInterval(timer);};},[]);
  function apply(next: Observer) {
    if(!validObserver(next)){setError('مختصات یا منطقهٔ زمانی معتبر نیست. عرض: ۹۰− تا ۹۰؛ طول: ۱۸۰− تا ۱۸۰.');return;}
    setObserver(next);setLatitude(String(next.latitude));setLongitude(String(next.longitude));setZone(next.zone);setError('');setDate('');setDetail(null);
    try{localStorage.setItem('planetary_observer_v1',JSON.stringify(next));}catch{setStatus('تنظیمات اعمال شد؛ ذخیره‌سازی مرورگر در دسترس نیست.');}
  }
  function locate() {
    if(!navigator.geolocation){setError('این مرورگر موقعیت‌یابی ندارد؛ شهر یا مختصات را دستی انتخاب کنید.');return;}
    const id=++request.current;setLocating(true);setError('');setStatus('در انتظار اجازهٔ موقعیت‌یابی…');
    navigator.geolocation.getCurrentPosition(position=>{
      if(!alive.current||id!==request.current)return;
      const {latitude:lat,longitude:lon,accuracy}=position.coords;
      try{apply({latitude:lat,longitude:lon,zone:zoneAuto?tzLookup(lat,lon):zone,name:'موقعیت دستگاه'});setStatus(`موقعیت دریافت شد؛ دقت اعلام‌شده حدود ${Math.round(accuracy).toLocaleString('fa-IR')} متر.`);}catch{setError('تشخیص منطقهٔ زمانی ممکن نشد؛ آن را دستی وارد کنید.');setStatus('');}setLocating(false);
    },failure=>{if(!alive.current||id!==request.current)return;setLocating(false);setStatus('');setError(failure.code===1?'اجازهٔ موقعیت‌یابی داده نشد. موقعیت فعلی تنظیمات تغییر نکرد؛ شهر یا مختصات را دستی انتخاب کنید.':'موقعیت‌یابی ناموفق بود. دوباره تلاش کنید یا موقعیت را دستی وارد کنید.');}, {enableHighAccuracy:true,timeout:15000,maximumAge:60000});
  }
  // Recalculate on a local calendar-day change or sunrise, not on every second.
  const solarDate = activeSolarDate(now,observer);
  const selectedDate = date || solarDate;
  const schedule = useMemo(()=>solarDay(selectedDate,observer),[selectedDate,observer]);
  const rulers = useMemo(()=>{const h=generateHoursForDay(schedule.dayIndex,planets);return [...h.dayHours,...h.nightHours];},[schedule.dayIndex,planets]);
  const formatter = useMemo(()=>new Intl.DateTimeFormat('fa-IR',{timeZone:observer.zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}),[observer.zone]);
  const time=(d:Date)=>Number.isFinite(d.getTime())?formatter.format(d):'—';
  const current=schedule.hours.find(h=>now>=h.start&&now<h.end);
  const ruler=current?rulers[current.index]:undefined;
  const progress=current?(now.getTime()-current.start.getTime())/current.duration:0;
  const remaining=current?Math.max(0,Math.ceil((current.end.getTime()-now.getTime())/1000)):0;
  const countdown=`${Math.floor(remaining/60).toLocaleString('fa-IR')}:${String(remaining%60).padStart(2,'0')}`;
  const dateLabel=new Intl.DateTimeFormat('fa-IR',{timeZone:observer.zone,dateStyle:'full'}).format(localNoon(selectedDate,observer.zone));
  return <section className="planet-hours" dir="rtl" aria-label="رصدخانهٔ ساعات سیاره‌ای">
    <header className="ph-heading"><div><span className="ph-eyebrow">PLANETARY HOURS / زمان‌سنج خورشیدی</span><h2><Orbit/> ساعت سیاره‌ای</h2><p>ریتم طلوع و غروب، بر افقِ موقعیت شما</p></div><div className="ph-location"><MapPin size={16}/><strong>{observer.name}</strong><span dir="ltr">{observer.zone}</span></div></header>
    <details className="ph-settings" open><summary><Settings2 size={17}/> موقعیت و منطقهٔ زمانی <span>دستی / خودکار</span></summary>
      <div className="ph-settings-body"><div className="ph-location-actions"><label>انتخاب سریع شهر<select aria-label="انتخاب شهر" value="" disabled={locating} onChange={e=>{const city=cities[Number(e.target.value)];if(city){apply(city);setStatus('موقعیت شهر انتخاب‌شده اعمال شد.');}}}><option value="" disabled>انتخاب شهر…</option>{cities.map((city,i)=><option key={city.zone+city.name} value={i}>{city.name}</option>)}</select></label><button type="button" disabled={locating} onClick={locate}><LocateFixed size={16}/>{locating?'در حال موقعیت‌یابی…':'تشخیص موقعیت من'}</button></div>
      <form onSubmit={e=>{e.preventDefault();if(!latitude.trim()||!longitude.trim()){setError('عرض و طول جغرافیایی را وارد کنید.');return;}try{const lat=Number(latitude),lon=Number(longitude);apply({latitude:lat,longitude:lon,zone:zoneAuto?tzLookup(lat,lon):zone,name:'موقعیت دستی'});}catch{setError('مختصات یا شناسهٔ منطقهٔ زمانی نامعتبر است.');}}}>
        <label>عرض جغرافیایی<input aria-label="عرض جغرافیایی" dir="ltr" type="number" min="-90" max="90" step="any" required value={latitude} disabled={locating} onChange={e=>setLatitude(e.target.value)}/></label>
        <label>طول جغرافیایی<input aria-label="طول جغرافیایی" dir="ltr" type="number" min="-180" max="180" step="any" required value={longitude} disabled={locating} onChange={e=>setLongitude(e.target.value)}/></label>
        <label>منطقهٔ زمانی (IANA)<input aria-label="منطقهٔ زمانی" dir="ltr" disabled={zoneAuto||locating} value={zone} placeholder="Asia/Tehran" onChange={e=>setZone(e.target.value.trim())}/></label>
        <button disabled={locating} type="submit">اعمال تنظیمات</button>
        <label className="ph-check"><input type="checkbox" checked={zoneAuto} disabled={locating} onChange={e=>setZoneAuto(e.target.checked)}/>تشخیص منطقهٔ زمانی از مختصات</label>
        <button type="button" disabled={locating} onClick={()=>{setZoneAuto(false);setZone(Intl.DateTimeFormat().resolvedOptions().timeZone);setStatus('منطقهٔ زمانی دستگاه در فرم قرار گرفت؛ برای تأیید «اعمال تنظیمات» را بزنید.');}}>استفاده از منطقهٔ زمانی دستگاه</button>
      </form><p className="ph-hint">طلوع و غروب به مختصات وابسته‌اند؛ منطقهٔ زمانی فقط نمایش ساعت و تاریخ محلی را تعیین می‌کند. ساعت تابستانی خودکار لحاظ می‌شود. موقعیت فقط با اجازهٔ شما دریافت و در همین مرورگر ذخیره می‌شود.</p>
      {error&&<p className="ph-error" role="alert">{error}</p>}{status&&<p className="ph-status" role="status">{status}</p>}</div>
    </details>
    <div className="ph-datebar"><button type="button" aria-label="روز قبل" onClick={()=>setDate(shiftDate(selectedDate,-1))}><ChevronRight size={18}/></button><div><strong>{dateLabel}</strong><span>{dayNames[schedule.dayIndex]} · روز سیاره‌ای از طلوع شروع می‌شود</span></div><button type="button" aria-label="روز بعد" onClick={()=>setDate(shiftDate(selectedDate,1))}><ChevronLeft size={18}/></button><label>تاریخ میلادی<input type="date" aria-label="تاریخ میلادی" value={selectedDate} min="1900-01-01" max="2100-12-31" onChange={e=>{if(e.target.value)setDate(e.target.value);}}/></label><button type="button" onClick={()=>{setDate('');setDetail(null);}}>اکنون</button></div>
    <div className="ph-observatory"><div className="ph-dial"><svg viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="133" fill="none" stroke="#a8c9e41a"/>{Array.from({length:24},(_,i)=>{const a=i/24*Math.PI*2-Math.PI/2,b=(i+.83)/24*Math.PI*2-Math.PI/2;return <path key={i} d={`M ${150+116*Math.cos(a)} ${150+116*Math.sin(a)} A 116 116 0 0 1 ${150+116*Math.cos(b)} ${150+116*Math.sin(b)}`} fill="none" stroke={i===current?.index?'#d7ba7d':i<12?'#9f8650':'#527593'} strokeWidth={i===current?.index?12:5}/>;})}<circle cx="150" cy="150" r="91" fill="none" stroke="#b8d9ef15" strokeDasharray="2 6"/></svg><div><span>حاکم ساعت جاری</span><b>{ruler?symbols[ruler.name]:'◌'}</b><strong>{ruler?.persian||'بدون ساعت جاری'}</strong><small>{current?`${current.index<12?'روز':'شب'} · ساعت ${(current.index%12+1).toLocaleString('fa-IR')}`:'تاریخ انتخاب‌شده / افق ویژه'}</small></div></div>
      <div className="ph-live"><span className="ph-eyebrow">LOCAL SOLAR RHYTHM</span><h3>{current?'لحظه‌ای میان دو افق':'جدول روز انتخاب‌شده'}</h3><div className="ph-sun-times"><div><Sunrise/><span>طلوع خورشید</span><strong>{time(schedule.sunrise)}</strong></div><div><Sunset/><span>غروب خورشید</span><strong>{time(schedule.sunset)}</strong></div></div>{current&&<div className="ph-countdown"><div><span><Clock3 size={14}/> تا ساعت بعد</span><strong dir="ltr">{countdown}</strong></div><progress max={1} value={progress} aria-label="پیشرفت ساعت سیاره‌ای جاری"/><small>{time(current.start)} تا {time(current.end)} · طول این ساعت: {(current.duration/60000).toLocaleString('fa-IR',{maximumFractionDigits:1})} دقیقه</small></div>}<p>۱۲ بخش از طلوع تا غروب و ۱۲ بخش از غروب تا طلوع فردا؛ طول ساعت‌ها با فصل و عرض جغرافیایی تغییر می‌کند.</p></div>
    </div>
    {!schedule.valid?<p role="status" className="ph-polar">در این تاریخ و مختصات، یک چرخهٔ کامل طلوع–غروب–طلوع در دسترس نیست (مانند روز یا شب قطبی). جدول ۲۴ ساعت سیاره‌ای قابل محاسبه نیست؛ تاریخ یا موقعیت دیگری انتخاب کنید.</p>:<div className="ph-tables">{[0,1].map(period=><section key={period}><h3>{period?<Sunset size={18}/>:<Sunrise size={18}/>} {period?'ساعت‌های شب':'ساعت‌های روز'}<span>{period?'SUNSET → SUNRISE':'SUNRISE → SUNSET'}</span></h3>{schedule.hours.slice(period*12,period*12+12).map(h=>{const p=rulers[h.index];if(!p)return null;return <div key={h.index} className={`ph-hour ${current?.index===h.index?'is-current':''}`}><button type="button" aria-expanded={detail===h.index} onClick={()=>setDetail(detail===h.index?null:h.index)}><span className="ph-number">{(h.index%12+1).toLocaleString('fa-IR')}</span><span className="ph-symbol">{symbols[p.name]}</span><strong>{p.persian}</strong><time>{time(h.start)} — {time(h.end)}</time><span>{current?.index===h.index?'اکنون':'جزئیات'}</span></button>{detail===h.index&&<div className="ph-hour-detail"><b>در روایت سنتی: {p.auspiciousness}</b><p>{p.recommendation}</p><small>این نسبت‌ها باورهای تاریخی‌اند، نه توصیهٔ علمی، پزشکی یا مالی.</small></div>}</div>;})}</section>)}</div>}
    <p className="ph-disclaimer">محاسبهٔ طلوع و غروب تقریبی و برای افق هموار است؛ ارتفاع، کوه‌ها و وضعیت جو می‌توانند زمان مشاهده را تغییر دهند. «حاکم سیاره‌ای» و احکام آن نظامی تاریخی و نمادین‌اند، نه اثر اثبات‌شده بر رویدادها.</p>
  </section>;
}
