import { useEffect, useMemo, useState } from 'react';
import PersonalToolFrame from './common/PersonalToolFrame';
import { useZodiacRulers, useWeeklyRulers, usePlanetDetails } from '../data/rabAlTalehData';
import { useZodiacData } from '../data/zodiacData';
import type { ZodiacSignName } from '../types';
const glyphs=['♄','☉','☽','♂','☿','♃','♀'];
export default function RabAlTalehWeekly({calculatedSign}:{calculatedSign:ZodiacSignName|null}){
  const [sign,setSign]=useState<ZodiacSignName|''>(calculatedSign||'');
  const signs=useZodiacData(),rulers=useZodiacRulers(),week=useWeeklyRulers(),details=usePlanetDetails();
  useEffect(()=>{if(calculatedSign)setSign(calculatedSign);},[calculatedSign]);
  const info=useMemo(()=>{const z=signs.find(s=>s.modern===sign);return z?{...z,ruler:rulers.find(r=>r.sign===z.traditional)?.ruler}:null;},[sign,signs,rulers]);
  const special=week.find(d=>d.ruler===info?.ruler);
  return <PersonalToolFrame title="طالع هفتگی" eyebrow="WEEKLY SYMBOLISM / پیوند روز و طالع" description="مقایسهٔ حاکم سنتی برج انتخاب‌شده با حاکمان هفت روز هفته">
    <div className="pp-controls"><label>برج مورد بررسی<select aria-label="برج طالع هفتگی" value={sign} onChange={e=>setSign(e.target.value as ZodiacSignName|'')}><option value="">برج را انتخاب کنید</option>{signs.map(s=><option key={s.modern} value={s.modern}>{s.traditional} · {s.modern}</option>)}</select></label><span className="pp-note">انتخاب دستی است؛ این پنل برج تولد یا طالع صعودی را محاسبه نمی‌کند.</span></div>
    {!info?<div className="pp-empty"><span>☷</span><h3>یک برج انتخاب کنید</h3><p>پس از انتخاب، حاکم سنتی و روز هم‌نام آن نمایش داده می‌شود؛ بدون درخواست سرویس آنلاین.</p></div>:<><div className="pp-feature"><span className="pp-feature-symbol">{info.symbol}</span><div><span className="pp-kicker">نتیجهٔ تطبیق محلی</span><h3>{info.traditional} · حاکم سنتی: {info.ruler}</h3><p>{special?.day} روز منسوب به حاکم این برج است؛ نه روز تضمین‌شدهٔ موفقیت.</p></div></div><div className="pp-table-wrap"><table><caption>تطبیق هفتگی برای برج {info.traditional}</caption><thead><tr><th scope="col">روز</th><th scope="col">حاکم سنتی</th><th scope="col">نسبت با انتخاب شما</th><th scope="col">تعبیر تاریخی</th></tr></thead><tbody>{week.map((day,i)=><tr key={day.day} className={day.ruler===info.ruler?'is-highlighted':''}><th scope="row"><span className="pp-glyph">{glyphs[i]}</span>{day.day}</th><td>{day.ruler}</td><td>{day.ruler===info.ruler?'هم‌حاکم با برج انتخابی':'حاکم متفاوت'}</td><td>{day.type}</td></tr>)}</tbody></table></div><article className="pp-reading"><h3>خوانش در این سنت</h3><p>{special&&details[special.ruler as keyof typeof details]?.description}</p><small>این توصیهٔ تاریخی است؛ دربارهٔ نتیجهٔ واقعی روز یا زندگی شما داوری نمی‌کند.</small></article></>}
    <details className="pp-guide"><summary>روش تطبیق</summary><p>حاکم هر برج از جدول سنتی انتخاب و با حاکم هفت روز مقایسه می‌شود. دوشنبه در این جدول به «قمر» و یک‌شنبه به «شمس» منسوب‌اند. کیفیت‌ها روایت فرهنگی‌اند و با دادهٔ رصدی اشتباه گرفته نمی‌شوند.</p></details>
  </PersonalToolFrame>;
}
