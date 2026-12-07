import { useState } from 'react';
import PersonalToolFrame from './common/PersonalToolFrame';
import { useCosmicStore, type CosmicState } from '../store/useCosmicStore';
import useStore from '../hooks/useStore';
import { useZodiacData } from '../data/zodiacData';
import type { ZodiacSignName } from '../types';
export default function TalehSaadNahsSection(){
  const saved=useStore(useCosmicStore,(s:CosmicState)=>s.calculatedZodiacSign);
  const abjad=useStore(useCosmicStore,(s:CosmicState)=>s.calculatedAbjad);
  const signs=useZodiacData();
  const [manual,setManual]=useState<ZodiacSignName|''>('');
  const selected=signs.find(s=>s.modern===(manual||saved));
  return <PersonalToolFrame title="طالع و سعد و نحس" eyebrow="PERSONAL SYMBOLISM / خوانش نسبت‌های سنتی" description="نمایش منبع نتیجه و تعبیر جدول؛ بدون ساختن نتیجه در نبود محاسبه">
    <div className="pp-controls"><label>برج برای مطالعهٔ دستی<select aria-label="برج سعد و نحس" value={manual} onChange={e=>setManual(e.target.value as ZodiacSignName|'')}><option value="">استفاده از نتیجهٔ محاسبات شخصی</option>{signs.map(s=><option key={s.modern} value={s.modern}>{s.traditional}</option>)}</select></label><span className="pp-note">{manual?'منبع: انتخاب دستی؛ پروفایل شما تغییر نمی‌کند.':saved?'منبع: آخرین نتیجهٔ مشترک محاسبات شخصی.':'هنوز نتیجهٔ محاسبه‌شده‌ای ثبت نشده است.'}</span></div>
    {!selected?<div className="pp-empty"><span>◌</span><h3>هنوز نتیجه‌ای برای نمایش نیست</h3><p>در «ابزارهای شخصی»، رب‌الطالع را محاسبه کنید یا برای مطالعه، یک برج را دستی انتخاب کنید. نبود نتیجه به معنی سعد یا نحس نیست.</p></div>:<><div className="pp-feature"><span className="pp-feature-symbol">{selected.symbol}</span><div><span className="pp-kicker">توصیف در جدول سنتی</span><h3>{selected.traditional} · {selected.auspiciousness}</h3><p>{manual?'پیش‌نمایش دستی':'نتیجهٔ محاسبات شخصی'}؛ نه حکم دربارهٔ سرنوشت یا آینده</p></div></div><div className="pp-metrics"><div><span>حاکم سنتی</span><strong>{selected.planet}</strong></div><div><span>عنصر نمادین</span><strong>{selected.element}</strong></div><div><span>طبع در روایت</span><strong>{selected.nature}</strong></div><div><span>ابجد ثبت‌شده</span><strong>{!manual&&typeof abjad==='number'?abjad.toLocaleString('fa-IR'):'—'}</strong></div></div><article className="pp-reading"><h3>این نتیجه چه معنایی دارد؟</h3><p>برچسب «{selected.auspiciousness}» از نسبت سنتیِ برج {selected.traditional} و حاکم آن، {selected.planet}، آمده است. این خروجی تحلیل علمی شخصیت، تشخیص سلامت یا پیش‌بینی موفقیت و شکست نیست.</p></article></>}
    <details className="pp-guide"><summary>تفاوت طالع نامی و چارت تولد</summary><p>برج حاصل از حساب حروف یک قرارداد سنتی است و با برج خورشیدی یا طالع صعودیِ محاسبه‌شده از زمان و مکان تولد یکی نیست. نتیجهٔ مشترک ممکن است از ابزارهای متفاوت آمده باشد؛ برای جزئیات روش به همان ابزار برگردید.</p></details>
  </PersonalToolFrame>;
}
