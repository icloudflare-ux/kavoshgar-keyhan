import type { ReactNode } from 'react';
import { Compass, ShieldCheck } from 'lucide-react';
import '../personalPanels.css';
export default function PersonalToolFrame({title,eyebrow,description,children}:{title:string;eyebrow:string;description:string;children:ReactNode}){
  return <section className="personal-panel" dir="rtl" aria-label={title}><header className="pp-header"><div><span className="pp-kicker">{eyebrow}</span><h2><Compass size={25}/>{title}</h2><p>{description}</p></div><span className="pp-emblem" aria-hidden="true">✧</span></header><div className="pp-disclaimer"><ShieldCheck size={17}/><p>اطلاعات هندسی آسمان از باورهای سنتی جداست. نسبت‌های سعد و نحس، طالع و شخصیت‌پردازی برج‌ها شواهد علمی برای پیش‌بینی سرنوشت ندارند و مبنای تصمیم پزشکی، مالی یا ایمنی نیستند.</p></div>{children}</section>;
}
