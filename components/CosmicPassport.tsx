import {useState} from 'react';
import {Orbit,MapPin,Download,Sparkles,ShieldCheck,UserRound,ChevronDown} from 'lucide-react';
import {useAuth} from '../contexts/AuthContext';
import {makePassport,type BirthIdentity} from '../utils/cosmicPassport';
import './cosmicPassport.css';
import BirthLocationPicker from './BirthLocationPicker';
import PassportToday from './PassportToday';
import {jalaliToGregorian} from '../utils/dateConverter';
const empty:BirthIdentity={name:'',mother:'',date:'',time:'',city:'',latitude:'',longitude:'',zone:'Asia/Tehran'};
export default function CosmicPassport(){
 const {user}=useAuth();
 const [form,setForm]=useState<BirthIdentity>(()=>({...empty,name:user?.firstName||''}));
 const [result,setResult]=useState<{input:BirthIdentity;data:ReturnType<typeof makePassport>}|null>(null);
 const [error,setError]=useState('');
 const [calendar,setCalendar]=useState<'gregorian'|'persian'>('persian');
 const [persianDate,setPersianDate]=useState('');
 const displayPersian=(value:string)=>value?new Intl.DateTimeFormat('fa-IR-u-ca-persian',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'UTC'}).format(new Date(value+'T12:00:00Z')):'';
 function changePersian(value:string){setPersianDate(value);const d=jalaliToGregorian(value);setForm({...form,date:d?d.toISOString().slice(0,10):''});}

 const field=(key:keyof BirthIdentity,label:string,type='text',hint='')=><label key={key}>{label}<input type={type} value={form[key]} required maxLength={type==='text'?100:undefined} step={type==='number'?'any':undefined} onChange={e=>setForm({...form,[key]:e.target.value})} placeholder={hint} dir={['name','mother','city'].includes(key)?'rtl':'ltr'}/></label>;
 function download(){if(!result)return;const blob=new Blob([JSON.stringify({title:'شناسنامهٔ کیهانی — شخصی و غیررسمی',...result},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='my-cosmic-passport.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 return <section id="cosmic-passport" className="cosmic-passport" dir="rtl" aria-labelledby="passport-title">
 <header className="passport-heading"><span><Orbit size={28}/></span><div><small>پروندهٔ شخصی آسمان شما</small><h2 id="passport-title">شناسنامهٔ کیهانی {user?.firstName||'شما'}</h2><p>لحظه‌ای که به جهان آمدید، آسمان چه شکلی بود؟</p></div></header>
 <p className="passport-privacy"><ShieldCheck size={17}/>محاسبه روی همین دستگاه؛ بدون درخواست هوش مصنوعی و بدون ذخیرهٔ خودکار. با خروج از این صفحه اطلاعات فرم پاک می‌شود.</p>
 <details open={!result}><summary><UserRound size={18}/>مشخصات تولد و ساخت شناسنامه<ChevronDown size={17}/></summary>
 <form onSubmit={e=>{e.preventDefault();setError('');try{setResult({input:{...form},data:makePassport(form)});}catch(e){setError(e instanceof Error?e.message:'محاسبه انجام نشد.');}}}>
 <BirthLocationPicker onSelect={(lat,lon,city,zone)=>setForm(current=>({...current,latitude:String(lat),longitude:String(lon),...(city?{city}:{}),...(zone?{zone}:{})}))}/><div className="passport-form">{field('name','نام فرد')}{field('mother','نام مادر')}<div className="passport-date"><label>تقویم تاریخ تولد<select value={calendar} onChange={e=>{const next=e.target.value as 'persian'|'gregorian';if(next==='persian'&&form.date)setPersianDate(displayPersian(form.date));setCalendar(next);}}><option value="persian">شمسی</option><option value="gregorian">میلادی</option></select></label>{calendar==='persian'?<label>تاریخ تولد — شمسی<input required dir="ltr" value={persianDate} placeholder="۱۳۶۸/۰۱/۲۱" onChange={e=>changePersian(e.target.value)}/></label>:field('date','تاریخ تولد — میلادی','date')}<p role="status" className="passport-note">{form.date?(calendar==='persian'?`معادل میلادی: ${form.date}`:`معادل شمسی: ${displayPersian(form.date)}`):'تاریخ کامل و معتبر وارد کنید؛ نمونهٔ شمسی: ۱۳۶۸/۰۱/۲۱'}</p></div>{field('time','ساعت محلی تولد','time')}{field('city','شهر و کشور تولد','text','مثلاً قم، ایران')}{field('zone','منطقهٔ زمانی محل تولد','text','Asia/Tehran')}{field('latitude','عرض جغرافیایی','number','34.64')}{field('longitude','طول جغرافیایی','number','50.88')}</div>
 <p className="passport-note">با انتخاب تقویم، تاریخ شمسی یا میلادی را وارد کنید؛ معادل آن خودکار نمایش داده می‌شود. مختصات و منطقهٔ زمانی را از محل واقعی تولد بگیرید؛ موقعیت فعلی شما خودکار دریافت نمی‌شود. اگر ساعت تولد نامعلوم است، ساعت حدسی وارد نکنید. دقت نتایج وابسته به اطلاعات ورودی است.</p>
 {error&&<p role="alert" className="passport-error">{error}</p>}<button className="passport-primary" type="submit"><Sparkles size={18}/>ساخت شناسنامهٔ من</button>
 </form></details>
 {result&&<div aria-live="polite" className="passport-results"><div className="passport-identity"><div><small>شناسنامهٔ شخصی / غیررسمی</small><h3>{result.input.name}، فرزند {result.input.mother}</h3><p><MapPin size={16}/>{result.input.city} · {result.data.latitude.toFixed(3)}° / {result.data.longitude.toFixed(3)}°</p><p>{new Intl.DateTimeFormat('fa-IR',{dateStyle:'full',timeStyle:'short',timeZone:result.input.zone}).format(result.data.instant)}</p><small>منطقهٔ زمانی: {result.input.zone}</small></div><Orbit className="passport-emblem" size={100}/></div>
 <PassportToday name={result.input.name} zone={result.input.zone}/><h3>آسمان تولد · محاسبات نجومی</h3><div className="passport-grid"><article><small>خورشید در دایرةالبروج گرمسیری</small><strong>{result.data.sunSign}</strong><p>{(result.data.sun%30).toFixed(2)} درجه در برج</p></article><article><small>ماه در دایرةالبروج گرمسیری</small><strong>{result.data.moonSign}</strong><p>{(result.data.moon%30).toFixed(2)} درجه در برج</p></article><article><small>چهرهٔ ماه هنگام تولد</small><strong>{result.data.phase}</strong><p>{result.data.light}٪ روشنایی قرص ماه</p></article><article><small>از آغاز سفر شما</small><strong>{result.data.days.toLocaleString('fa-IR')} روز</strong><p>روزهای کامل سپری‌شده تا ساخت این شناسنامه</p></article></div>
 <p className="passport-note">موقعیت‌ها زمین‌مرکزی‌اند؛ «برج گرمسیری» با صورت فلکی واقعی یکسان نیست. مختصات محل به‌عنوان مشخصات تولد ثبت می‌شود؛ این نسخه طالعِ افق و خانه‌ها را محاسبه نمی‌کند و از آن شخصیت یا آینده استنتاج نمی‌شود.</p>
 <h3>میراث نام‌ها · محاسبهٔ سنتی، نه علم</h3><div className="passport-tradition"><p>ابجد نام: <b>{result.data.nameNumber}</b> · ابجد نام مادر: <b>{result.data.motherNumber}</b></p><p>برج منسوب در روش جمع ابجد و باقیماندهٔ ۱۲: <b>{result.data.traditional}</b></p><small>این نسبت، طالع نجومی تولد نیست؛ روشی فرهنگی است و اعتبار علمی برای پیش‌بینی سرنوشت، سلامت یا تصمیم مالی ندارد. حروف خارج از جدول ابجد ممکن است شمرده نشوند.</small></div>
 <div className="passport-actions"><button type="button" onClick={download}><Download size={17}/>دریافت نسخهٔ شخصی JSON</button><button type="button" onClick={()=>{setResult(null);setForm({...empty});setPersianDate('');setError('');}}>پاک‌کردن اطلاعات این شناسنامه</button></div><p className="passport-note">فایل خروجی حاوی اطلاعات شخصی است؛ فقط در محل امن نگه دارید.</p>
 </div>}
 </section>;
}
