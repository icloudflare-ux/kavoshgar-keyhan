import { useState } from 'react';
import { CalendarDays } from 'lucide-react';
import PersonalToolFrame from './common/PersonalToolFrame';
import { useWeeklyAuspicesData } from '../data/weeklyAuspicesData';
const glyphs=['♄','☉','☽','♂','☿','♃','♀'];
export default function WeeklyAuspices(){
  const data=useWeeklyAuspicesData(),[selected,setSelected]=useState(0),day=data[selected];
  return <PersonalToolFrame title="تقویم سنتی هفته" eyebrow="SEVEN DAYS / هفت روز و هفت کوکب" description="راهنمای تعاملی نسبت روزها و سیاره‌ها در روایت‌های تاریخی">
    <div className="pp-day-tabs" role="group" aria-label="انتخاب روز هفته">{data.map((d,i)=><button key={d.day} type="button" aria-pressed={selected===i} onClick={()=>setSelected(i)}><span>{glyphs[i]}</span>{d.day}</button>)}</div>
    <div className="pp-feature"><span className="pp-feature-symbol">{glyphs[selected]}</span><div><span className="pp-kicker">روایت سنتی / نه پیش‌بینی</span><h3>{day.day} · {day.planet}</h3><p>توصیف در این مکتب: <strong>{day.type}</strong></p></div></div>
    <article className="pp-reading" aria-live="polite"><h3><CalendarDays size={18}/> خوانش روز انتخاب‌شده</h3><p>{day.description}</p><small>این متن بازتاب باور سنتی است؛ «مناسب» در آن به معنی توصیهٔ علمی یا پزشکی نیست.</small></article>
    <section className="pp-section"><h3>نمای هفتگی</h3><div className="pp-mini-grid">{data.map((d,i)=><button key={d.day} type="button" onClick={()=>setSelected(i)} aria-pressed={selected===i}><b>{glyphs[i]}</b><strong>{d.day}</strong><span>{d.planet}</span><small>{d.type}</small></button>)}</div></section>
    <details className="pp-guide"><summary>این ابزار چه تحلیلی ارائه می‌کند؟</summary><p>این ابزار راهنمای محلی و ثابت است و برای نمایش مطالب به اینترنت یا هوش مصنوعی نیاز ندارد. انتخاب روز، متن مرتبط را نشان می‌دهد؛ پیش‌بینی رویداد شخصی یا تعیین زمان پزشکی و سرمایه‌گذاری انجام نمی‌شود.</p><p>روزهای هفته ذاتاً خوب یا بد نیستند. از این دسته‌بندی می‌توان برای مطالعهٔ تاریخ فرهنگ استفاده کرد، نه تعویق درمان یا تصمیم‌های ضروری.</p></details>
  </PersonalToolFrame>;
}
