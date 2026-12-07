import React, { lazy, Suspense, useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Compass, Orbit, Grid3X3, Moon, Search, Sparkles, TrendingUp } from 'lucide-react';
import Spinner from './common/Spinner';
import './workspace.css';

const ZodiacSignsTable = lazy(() => import('./ZodiacSignsTable'));
const RabAlTalehWeekly = lazy(() => import('./RabAlTalehWeekly'));
const tools = [
  { id: 'hours', category: 'sky', title: 'ساعت‌های سیاره‌ای', description: 'جدول ساعت‌ها بر اساس موقعیت مکانی شما', component: lazy(() => import('./PlanetaryHours')) },
  { id: 'moon', category: 'sky', title: 'وضعیت ماه', description: 'بررسی فاز ماه و چرخهٔ ماهانه', component: lazy(() => import('./MoonPhase')) },
  { id: 'ephemeris', category: 'sky', title: 'موقعیت سیارات', description: 'نمایش جدول موقعیت اجرام آسمانی', component: lazy(() => import('./CelestialEphemeris')) },
  { id: 'orrery', category: 'sky', title: 'منظومهٔ شمسی', description: 'کاوش تصویری در سیاره‌های منظومهٔ شمسی', component: lazy(() => import('./SolarSystemOrrery')) },
  { id: 'calendar', category: 'sky', title: 'تقویم ماهانه', description: 'مرور روزها و مناسبت‌های تقویم', component: () => { const C = MonthlyCalendar; return <C calculatedSign={null} />; } },
  { id: 'calculators', category: 'personal', title: 'ابزارهای شخصی', description: 'پروفایل، چارت تولد و محاسبه‌گرهای شخصی', component: lazy(() => import('./CalculatorSection')) },
  { id: 'qamar', category: 'personal', title: 'قمر در عقرب', description: 'بررسی بازه‌ها بر اساس دیدگاه سنتی', component: lazy(() => import('./QamarDarAghrabSection')) },
  { id: 'weekly', category: 'personal', title: 'تقویم سنتی هفته', description: 'آشنایی با تعبیرهای سنتی روزهای هفته', component: lazy(() => import('./WeeklyAuspices')) },
  { id: 'library', category: 'learn', title: 'کتابخانهٔ کیهانی', description: 'مقاله‌ها و فصل‌های آموزشی دسته‌بندی‌شده', component: lazy(() => import('./CosmicLibrarySection')) },
  { id: 'terms', category: 'learn', title: 'واژه‌نامهٔ نجوم', description: 'توضیح اصطلاح‌ها و مفاهیم پایه', component: lazy(() => import('./AstronomicalTerms')) },
  { id: 'history', category: 'learn', title: 'تاریخ نجوم', description: 'از رصدهای باستانی تا شناخت آسمان', component: lazy(() => import('./HistorySection')) },
  { id: 'sources', category: 'learn', title: 'منابع و متون', description: 'آشنایی با منابع و روایت‌های سنتی', component: lazy(() => import('./TraditionalSources')) },
  { id: 'depth', category: 'learn', title: 'مطالعهٔ تکمیلی', description: 'مطالعهٔ مفاهیم طالع‌بینی و پیشینهٔ آن‌ها', component: lazy(() => import('./AstrologyInDepth')) },
  { id: 'astrolabe', category: 'learn', title: 'اسطرلاب', description: 'آشنایی با ابزار تاریخی رصد آسمان', component: lazy(() => import('./AstrolabeSection')) },
  { id: 'zodiac', category: 'personal', title: 'برج‌های دوازده‌گانه', description: 'مرور ویژگی‌های برج‌ها در طالع‌بینی سنتی', component: () => <ZodiacSignsTable calculatedSign={null}/> },
  { id: 'rulers', category: 'personal', title: 'طالع هفتگی', description: 'مرور تعبیرهای هفتگی بر اساس دیدگاه سنتی', component: () => <RabAlTalehWeekly calculatedSign={null}/> },
  { id: 'taleh', category: 'personal', title: 'طالع و سعد و نحس', description: 'بررسی نتیجهٔ محاسبه‌های پروفایل شخصی', component: lazy(() => import('./TalehSaadNahsSection')) },
  { id: 'verse', category: 'learn', title: 'متن آیت‌الکرسی', description: 'متن مذهبی برای مطالعه', component: lazy(() => import('./AyatAlKursi')) },
  { id: 'article', category: 'learn', title: 'راهنمای برج‌ها', description: 'مقالهٔ آشنایی با برج‌ها و مفاهیم آن‌ها', component: lazy(() => import('./seo/ZodiacArticle')) },
  { id: 'about', category: 'learn', title: 'دربارهٔ مجموعه', description: 'آشنایی با رویکرد کاوشگر کیهان', component: lazy(() => import('./WhyUsSection')) },
  { id: 'forum', category: 'learn', title: 'تجربه‌های کاربران', description: 'مرور روایت‌ها و تجربه‌های جامعه', component: lazy(() => import('./ExperiencesForum')) },
  { id: 'signals', category: 'market', title: 'نمای بازار', description: 'نمایش شاخص‌های آزمایشی مرتبط با سیارات', component: lazy(() => import('./TraderVIPSignals')) },
  { id: 'trading', category: 'market', title: 'تقویم بازار', description: 'دیدگاه‌های طالع‌بینی مالی در تقویم', component: lazy(() => import('./TradingAstrologyCalendar')) },
];
const MonthlyCalendar = lazy(() => import('./MonthlyCalendar'));
const categories = [
  { id: 'all', title: 'همهٔ ابزارها', icon: Grid3X3 },
  { id: 'sky', title: 'آسمان و تقویم', icon: Moon },
  { id: 'personal', title: 'خودشناسی و محاسبات', icon: Sparkles },
  { id: 'learn', title: 'آموزش و کتابخانه', icon: BookOpen },
  { id: 'market', title: 'بازار • آزمایشی', icon: TrendingUp },
];

class ToolBoundary extends React.Component<{ children: React.ReactNode; onBack: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return <div className="workspace-empty" role="alert"><h2>این ابزار فعلاً در دسترس نیست</h2><p>ممکن است بارگیری یا اتصال سرویس با مشکل روبه‌رو شده باشد. ابزارهای دیگر همچنان قابل استفاده‌اند.</p><button onClick={this.props.onBack}>بازگشت به ابزارها</button></div>;
    return this.props.children;
  }
}

export default function Workspace() {
  const [category, setCategory] = useState('all');
  const [isBrowsing, setIsBrowsing] = useState(false);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const tool = tools.find(item => item.id === selected);
  const filtered = useMemo(() => {
    const normalize = (value: string) => value.replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\u200c/g, ' ').toLowerCase();
    const term = normalize(query.trim());
    return tools.filter(item => (category === 'all' || item.category === category) && normalize(item.title + ' ' + item.description).includes(term));
  }, [category, query]);
  const activeCategory = categories.find(item => item.id === category)!;
  const chooseCategory = (id: string) => { setIsBrowsing(true); setCategory(id); setSelected(null); setQuery(''); };
  const Component = tool?.component;
  if (!isBrowsing) return <section className="observatory-paths" dir="rtl" aria-label="مسیرهای کاوش">
    <div className="observatory-section-heading"><span>۰۱ — آغاز کاوش</span><h2>از کجا شروع کنیم؟</h2><p>یک مسیر را انتخاب کنید؛ بقیه را به کنجکاوی بسپارید.</p></div>
    <div className="observatory-path-grid">
      {[
        { id: 'sky', title: 'رصد آسمان', subtitle: 'ماه، سیارات و گذر زمان', icon: Orbit, number: '۰۱' },
        { id: 'personal', title: 'ابزارهای شخصی', subtitle: 'محاسبه، شناخت و کشف', icon: Compass, number: '۰۲' },
        { id: 'learn', title: 'دانشنامه', subtitle: 'خواندن، آموختن و عمیق‌تر دیدن', icon: BookOpen, number: '۰۳' },
      ].map(path => <button key={path.id} className="observatory-path" onClick={() => chooseCategory(path.id)}>
        <div className="observatory-path-top"><path.icon size={30} strokeWidth={1}/><span>{path.number}</span></div>
        <h3>{path.title}</h3><p>{path.subtitle}</p><div className="observatory-path-action">شروع کاوش <ArrowLeft size={17}/></div>
      </button>)}
    </div>
    <div className="observatory-secondary"><span>هر کشف، با یک پرسش شروع می‌شود.</span><button onClick={() => chooseCategory('all')}>همهٔ مطالب و ابزارها <ArrowLeft size={14}/></button><button onClick={() => chooseCategory('market')}>بازار آزمایشی</button></div>
    <p className="observatory-disclaimer">محتوای سنتی و ابزارهای آزمایشی از دانش نجومی تفکیک می‌شوند و جایگزین توصیهٔ علمی، پزشکی یا مالی نیستند.</p>
  </section>;
  return <div className="workspace" dir="rtl">
    <aside className="workspace-sidebar" aria-label="دسته‌بندی ابزارها">
      <div className="workspace-brand"><span><Compass size={26} /></span><div><strong>کاوشگر کیهان</strong><small>مطالب و ابزارهای کیهانی</small></div></div>
      <p className="workspace-nav-label">دسته‌بندی موضوعات</p>
      <nav>{categories.map(item => <button key={item.id} aria-current={category === item.id ? 'page' : undefined} onClick={() => chooseCategory(item.id)}><item.icon size={19}/><span>{item.title}</span><small>{item.id === 'all' ? tools.length : tools.filter(tool => tool.category === item.id).length}</small></button>)}</nav>
      <div className="workspace-note"><Sparkles size={20}/><strong>با آگاهی کاوش کنید</strong><p>بخشی از محتوای این مجموعه سنتی یا آزمایشی است؛ آن را جایگزین توصیهٔ علمی، پزشکی یا مالی نکنید.</p></div>
    </aside>
    <section className="workspace-main" aria-label="محتوای میز کار">
      <div className="workspace-topline"><button className="observatory-back" onClick={() => { setSelected(null); setIsBrowsing(false); }}>بازگشت به مسیرهای کاوش</button><span>موضوعات / {tool ? tool.title : activeCategory.title}</span><span className="workspace-tag">نسخهٔ آزمایشی</span></div>
      {!tool ? <>
        <div className="workspace-toolbar"><div><h2>{activeCategory.title}</h2><span>{filtered.length} بخش در دسترس</span></div><label className="workspace-search"><Search size={19}/><input aria-label="جست‌وجوی ابزارها" value={query} onChange={event => setQuery(event.target.value)} placeholder="جست‌وجوی ابزار یا موضوع…" type="search"/></label></div>
        <div className="workspace-grid">{filtered.map((item, index) => { const group = categories.find(c => c.id === item.category)!; return <button className={`workspace-card workspace-card-${item.category}`} key={item.id} onClick={() => setSelected(item.id)}><div className="workspace-card-top"><span className="workspace-card-icon"><group.icon size={23}/></span><span className="workspace-card-number">{String(index + 1).padStart(2, '0')}</span></div><small>{group.title}</small><h3>{item.title}</h3><p>{item.description}</p><div className="workspace-card-link">باز کردن ابزار <ArrowLeft size={17}/></div></button>; })}</div>
        {filtered.length === 0 && <div className="workspace-empty"><Search/><h3>نتیجه‌ای پیدا نشد</h3><p>عبارت کوتاه‌تری بنویسید یا دسته‌بندی دیگری انتخاب کنید.</p><button onClick={() => { setQuery(''); setCategory('all'); }}>نمایش همهٔ ابزارها</button></div>}
      </> : <>
        <div className="workspace-tool-header"><div><small>{categories.find(c => c.id === tool.category)?.title}</small><h1>{tool.title}</h1><p>{tool.description}</p></div><button onClick={() => setSelected(null)}>همهٔ ابزارهای این بخش <ArrowLeft size={17}/></button></div>
        {tool.category === 'market' && <p className="workspace-warning" role="note">این بخش آزمایشی است و توصیهٔ خرید یا فروش نیست. محاسبات و خروجی هوش مصنوعی ممکن است نادرست باشند.</p>}
        <div className="workspace-tool-content"><ToolBoundary key={tool.id} onBack={() => setSelected(null)}><Suspense fallback={<div className="workspace-empty" role="status"><Spinner/><p>در حال بارگیری ابزار…</p></div>}>{Component && <Component/>}</Suspense></ToolBoundary></div>
      </>}
    </section>
  </div>;
}
