import { CalculatorMode } from '../types';
import { Compass, Orbit, Hash, Layers3, UserRound, CalendarClock, BookOpen, ScanEye, Telescope, HeartHandshake, BrainCircuit, ChartNoAxesCombined, Scale, Sparkles, LibraryBig, type LucideIcon } from 'lucide-react';
export type PersonalCategory='self'|'timing'|'esoteric'|'analysis'|'sky';
export type PersonalTool={id:CalculatorMode;category:PersonalCategory;label:string;description:string;icon:LucideIcon;kind:'traditional'|'hybrid'|'science'|'ai'|'experimental';profile:boolean};
export const toolKinds={traditional:'محاسبه / روایت سنتی',hybrid:'سنتی + هوش مصنوعی',science:'محاسبهٔ نجومی',ai:'گزارش هوش مصنوعی',experimental:'بازار · آزمایشی'};
export const personalCategories=[
  {id:'self',label:'شناخت و طالع',icon:UserRound,description:'محاسبات وابسته به نام و مشخصات شخصی'},
  {id:'timing',label:'زمان و کواکب',icon:CalendarClock,description:'مفاهیم زمان‌بندی در سنت طالع‌بینی'},
  {id:'esoteric',label:'حروف و متون',icon:Hash,description:'ابجد و روش‌های تاریخی'},
  {id:'analysis',label:'تحلیل و گزارش',icon:BrainCircuit,description:'روایت‌ها و خروجی‌های تحلیلی'},
  {id:'sky',label:'رصد و موقعیت',icon:Telescope,description:'مشاهده و بررسی جایگاه اجرام'},
] as const;
export const personalTools:PersonalTool[]=[
  {id:CalculatorMode.Astrological,category:'self',label:'رب‌الطالع',description:'محاسبهٔ حروف نام و بررسی تعبیر سنتی طالع',icon:Compass,kind:'hybrid',profile:true},
  {id:CalculatorMode.OccultMatrix,category:'self',label:'ماتریس باطنی',description:'مرور نسبت‌های نمادین نام در یک چارچوب سنتی',icon:Layers3,kind:'hybrid',profile:true},
  {id:CalculatorMode.Qarin,category:'self',label:'محاسبهٔ قرین',description:'مطالعهٔ محاسبه و نام‌گذاری در باورهای تاریخی',icon:ScanEye,kind:'hybrid',profile:true},
  {id:CalculatorMode.TalehSaadNahs,category:'self',label:'سعد و نحس طالع',description:'مرور نسبت‌های سنتی بر اساس مشخصات شما',icon:Scale,kind:'traditional',profile:true},
  {id:CalculatorMode.PersonalDignities,category:'self',label:'شرف و وبال شخصی',description:'تحلیل سنتی جایگاه‌ها و نسبت آن‌ها با پروفایل',icon:Orbit,kind:'hybrid',profile:true},
  {id:CalculatorMode.Nadi,category:'self',label:'راهنمای نادی',description:'آشنایی و خوانش در سنت نادی',icon:BookOpen,kind:'hybrid',profile:false},
  {id:CalculatorMode.Electional,category:'timing',label:'علم اختیارات',description:'تفسیر زمان‌بندی در چارچوب باورهای سنتی',icon:CalendarClock,kind:'hybrid',profile:false},
  {id:CalculatorMode.Dignities,category:'timing',label:'شرف و وبال کواکب',description:'راهنمای جایگاه سیاره‌ها در طالع‌بینی تاریخی',icon:Orbit,kind:'traditional',profile:false},
  {id:CalculatorMode.Ramal,category:'esoteric',label:'رمل',description:'آشنایی تعاملی با روش تاریخیِ نقش‌ها',icon:Layers3,kind:'traditional',profile:false},
  {id:CalculatorMode.Abjad,category:'esoteric',label:'محاسبه‌گر ابجد',description:'محاسبهٔ ارزش عددی حروف و نام‌ها',icon:Hash,kind:'traditional',profile:false},
  {id:CalculatorMode.Jafar,category:'esoteric',label:'جفر',description:'خوانش حروف و اعداد در روایتی سنتی',icon:LibraryBig,kind:'hybrid',profile:false},
  {id:CalculatorMode.RabAlTalehAnalysis,category:'esoteric',label:'تحلیل طالع ابجدی',description:'بررسی تعبیرهای نام بر پایهٔ ابجد',icon:Compass,kind:'hybrid',profile:true},
  {id:CalculatorMode.Horoscope,category:'analysis',label:'زایچهٔ تولد',description:'بررسی چارت و تفسیر طالع‌بینی تولد',icon:Orbit,kind:'hybrid',profile:true},
  {id:CalculatorMode.Dream,category:'analysis',label:'تعبیر خواب',description:'خوانش روایی خواب؛ نه تشخیص روان‌شناختی',icon:Sparkles,kind:'ai',profile:false},
  {id:CalculatorMode.Relationship,category:'analysis',label:'تحلیل رابطه',description:'روایت مقایسه‌ای دو پروفایل شخصی',icon:HeartHandshake,kind:'ai',profile:true},
  {id:CalculatorMode.Compatibility,category:'analysis',label:'سنجش سازگاری',description:'تعبیر نمادین شباهت‌ها و تفاوت‌ها',icon:HeartHandshake,kind:'hybrid',profile:false},
  {id:CalculatorMode.Horary,category:'analysis',label:'سؤالات ساعتی',description:'تفسیر پرسش در چارچوب طالع‌بینی ساعتی',icon:CalendarClock,kind:'hybrid',profile:false},
  {id:CalculatorMode.Scientific,category:'analysis',label:'گزارش علمی',description:'تولید متن آموزشی با هوش مصنوعی؛ نیازمند راستی‌آزمایی',icon:BrainCircuit,kind:'ai',profile:false},
  {id:CalculatorMode.VipSignals,category:'analysis',label:'نمای آزمایشی بازار',description:'شاخص‌های آزمایشی؛ نه توصیهٔ خرید یا فروش',icon:ChartNoAxesCombined,kind:'experimental',profile:false},
  {id:CalculatorMode.Transit,category:'sky',label:'رهگیری سیارات',description:'بررسی گذر سیاره‌ها و تفسیر نسبت با پروفایل',icon:Telescope,kind:'hybrid',profile:true},
  {id:CalculatorMode.Ephemeris,category:'sky',label:'موقعیت سیارات',description:'مختصات محاسبه‌شده، نقشهٔ افق و اوقات طلوع و غروب',icon:Telescope,kind:'science',profile:false},
];
export function normalizeToolText(value:string){return value.replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\u200c\u200f]/g,' ').replace(/\s+/g,' ').trim().toLowerCase();}
export function filterPersonalTools(query:string,category:string,favourites:CalculatorMode[],onlyFavourites:boolean){
  const term=normalizeToolText(query);
  return personalTools.filter(tool=>(category==='all'||tool.category===category)&&(!onlyFavourites||favourites.includes(tool.id))&&normalizeToolText(`${tool.label} ${tool.description} ${toolKinds[tool.kind]}`).includes(term));
}
