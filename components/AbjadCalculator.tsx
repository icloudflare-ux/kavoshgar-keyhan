import { useMemo, useState } from 'react';
import { abjadMap, calculateAbjad, calculateAbjadSaghir } from '../utils/abjad';
import PersonalToolFrame from './common/PersonalToolFrame';
export default function AbjadCalculator(){
 const [text,setText]=useState(''),[submitted,setSubmitted]=useState<string|null>(null);
 const letters=useMemo(()=>Array.from((submitted||'').normalize('NFC')).filter(c=>abjadMap[c]),[submitted]);
 return <PersonalToolFrame title="محاسبه‌گر ابجد" eyebrow="LETTER VALUES / آزمایشگاه حروف" description="حساب محلی و شفاف ارزش عددی حروف؛ بدون ارسال متن به سرویس آنلاین">
 <form onSubmit={e=>{e.preventDefault();setSubmitted(text.trim());}}><label htmlFor="abjad-text">نام یا عبارت</label><textarea id="abjad-text" value={text} onChange={e=>{setText(e.target.value);setSubmitted(null);}} maxLength={5000} rows={4} placeholder="عبارت فارسی یا عربی را بنویسید" style={{width:'100%',marginTop:10,padding:16,background:'#0c1826',border:'1px solid #344c62',borderRadius:12}}/><div className="pp-controls"><button type="submit" disabled={!text.trim()}>محاسبهٔ ارزش حروف</button><span className="pp-note">حداکثر ۵۰۰۰ نویسه · اعراب، فاصله و اعداد محاسبه نمی‌شوند.</span></div></form>
 {submitted!==null&&(letters.length?<section aria-live="polite"><div className="pp-metrics"><div><span>ابجد کبیر</span><strong>{calculateAbjad(submitted).toLocaleString('fa-IR')}</strong></div><div><span>ابجد صغیر</span><strong>{calculateAbjadSaghir(submitted).toLocaleString('fa-IR')}</strong></div><div><span>حروف محاسبه‌شده</span><strong>{letters.length.toLocaleString('fa-IR')}</strong></div></div><details className="pp-guide"><summary>ریز محاسبهٔ حروف</summary><p>{letters.slice(0,200).map((c,i)=><span key={i}>{c} = {abjadMap[c]}{i<Math.min(letters.length,200)-1?' + ':''}</span>)}{letters.length>200?' … (نمایش ۲۰۰ حرف نخست)':''}</p></details></section>:<p role="alert" className="pp-error">هیچ حرف قابل محاسبه‌ای پیدا نشد؛ یک عبارت فارسی یا عربی وارد کنید.</p>)}
 <details className="pp-guide"><summary>روش و محدودیت‌ها</summary><p>کبیر مجموع ارزش هر حرف است. صغیر مجموع باقیماندهٔ ارزش هر حرف بر ۹ است؛ باقیماندهٔ صفر، ۹ شمرده می‌شود. پ، چ، ژ و گ به‌ترتیب مانند ب، ج، ز و ک‌اند. کاف عربی و فارسی هم‌ارز هستند.</p><p>این خروجی یک جمع عددی بر اساس قرارداد تاریخی است؛ به‌خودی‌خود تحلیل شخصیت یا پیش‌بینی آینده ارائه نمی‌کند.</p></details>
 </PersonalToolFrame>;
}
