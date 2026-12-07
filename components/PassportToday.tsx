import {useEffect,useState} from 'react';
import {Crown,Moon,Lightbulb} from 'lucide-react';
import {passportToday} from '../utils/passportToday';
export default function PassportToday({name,zone}:{name:string;zone:string}){
 const [now,setNow]=useState(()=>new Date());
 useEffect(()=>{const timer=setInterval(()=>setNow(new Date()),60000);return()=>clearInterval(timer);},[]);
 const today=passportToday(now,zone);
 return <section className="passport-today" aria-labelledby="passport-today-title"><div className="passport-today-heading"><h3 id="passport-today-title">داشبورد کیهانی امروزِ {name}</h3><small>{new Intl.DateTimeFormat('fa-IR',{dateStyle:'full',timeStyle:'short',timeZone:zone}).format(now)} · {zone}</small></div><div className="passport-today-grid">
 <article><h4><Crown size={20}/>کوکب منسوب به روز</h4><strong>{today.ruler}</strong><p>در سنت احکام نجوم، این روز هفته به {today.ruler} نسبت داده می‌شود.</p><small>نسبت فرهنگی، نه اثر علمی اثبات‌شده؛ روز از نیمه‌شب در منطقهٔ زمانی انتخاب‌شده محاسبه می‌شود، نه طلوع خورشید.</small></article>
 <article><h4><Moon size={20}/>وضعیت فعلی ماه در عقرب</h4><strong>{today.sign?'در برج عقرب است':'در برج عقرب نیست'}</strong><p>برج گرمسیری: {today.sign?'بله':'خیر'} · صورت فلکی عقرب: {today.constellation?'بله':'خیر'}</p><small>محاسبهٔ موقعیت فعلی ماه، به‌روزرسانی هر دقیقه. این دو معیار متفاوت‌اند؛ این وضعیت به معنی سعد یا نحس‌بودن روز نیست.</small></article>
 <article><h4><Lightbulb size={20}/>پند امروز برای تأمل</h4><p className="passport-reflection">{today.reflection}</p><small>متن تأملی منتخب روز؛ بدون هوش مصنوعی و بدون ادعای پیش‌بینی شخصی یا توصیهٔ پزشکی و مالی.</small></article>
 </div></section>;
}
