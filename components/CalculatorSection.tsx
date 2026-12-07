import AIStatusNotice from './common/AIStatusNotice';
import './personalPanels.css';
import React, { useCallback, useEffect, useRef, useState, lazy, Suspense } from 'react';
import { CalculatorMode, type Profile } from '../types';
import ProfileManager, { useProfiles } from './common/ProfileManager';
import Spinner from './common/Spinner';
import useStore from '../hooks/useStore';
import { useCosmicStore, type CosmicState } from '../store/useCosmicStore';
import { ArrowRight, ArrowUpLeft, Calculator, Check, Compass, Grid3X3, Search, ShieldCheck, Star, UserRound, X } from 'lucide-react';
import { filterPersonalTools, personalCategories, personalTools, toolKinds } from '../data/personalTools';
import './calculatorSection.css';

// Lazy load all calculator components
const AstrologicalCalculator = lazy(() => import('./AstrologicalCalculator'));
const OccultMatrix = lazy(() => import('./OccultMatrix'));
const ScientificCalculator = lazy(() => import('./ScientificCalculator'));
const QarinCalculator = lazy(() => import('./QarinCalculator'));
const QarinNadiGuide = lazy(() => import('./QarinNadiGuide'));
const TalehCalculator = lazy(() => import('./TalehCalculator'));
const HoroscopeCalculator = lazy(() => import('./HoroscopeCalculator'));
const ElectionalCalculator = lazy(() => import('./ElectionalCalculator'));
const HoraryCalculator = lazy(() => import('./HoraryCalculator'));
const DignitiesCalculator = lazy(() => import('./DignitiesCalculator'));
const PersonalDignitiesCalculator = lazy(() => import('./PersonalDignitiesCalculator'));
const DreamInterpreter = lazy(() => import('./DreamInterpreter'));
const RelationshipCalculator = lazy(() => import('./RelationshipCalculator'));
const ZodiacCompatibility = lazy(() => import('./ZodiacCompatibility'));
const JafarCalculator = lazy(() => import('./JafarCalculator'));
const RabAlTalehAnalysis = lazy(() => import('./JafriNameAnalysis'));
const AbjadCalculator = lazy(() => import('./AbjadCalculator'));
const RamalCalculator = lazy(() => import('./RamalCalculator'));
const FamousMatchSection = lazy(() => import('./FamousMatchSection'));
const TransitTracker = lazy(() => import('./TransitTracker'));
const CelestialEphemeris = lazy(() => import('./CelestialEphemeris'));
const PersonalDashboard = lazy(() => import('./PersonalDashboard'));
const DashboardSection = lazy(() => import('./DashboardSection'));
const TraderVIPSignals = lazy(() => import('./TraderVIPSignals'));



function readFavourites():CalculatorMode[]{try{const stored=JSON.parse(localStorage.getItem('personal_tool_favourites_v1')||'[]');return Array.isArray(stored)?stored.filter((id:CalculatorMode)=>personalTools.some(tool=>tool.id===id)):[];}catch{return [];}}
class CalculatorBoundary extends React.Component<{children:React.ReactNode;onBack:()=>void},{failed:boolean}>{
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  render(){return this.state.failed?<div className="calc-empty" role="alert"><h3>این ابزار با خطا روبه‌رو شد</h3><p>سایر ابزارها همچنان در دسترس‌اند. به فهرست برگردید و دوباره تلاش کنید.</p><button type="button" onClick={this.props.onBack}>بازگشت به ابزارها</button></div>:this.props.children;}
}
const CalculatorSection:React.FC=()=>{
  const [category,setCategory]=useState('all'),[query,setQuery]=useState('');
  const [mode,setMode]=useState<CalculatorMode|null>(null);
  const [favourites,setFavourites]=useState(readFavourites),[onlyFavourites,setOnlyFavourites]=useState(false);
  const [profileOpen,setProfileOpen]=useState(false),[profileMounted,setProfileMounted]=useState(false);
  const [summaryOpen,setSummaryOpen]=useState(false),[savedOpen,setSavedOpen]=useState(false),[resultsOpen,setResultsOpen]=useState(false);
  const [notice,setNotice]=useState('');
  const titleRef=useRef<HTMLHeadingElement>(null);
  const {profiles,saveProfile,deleteProfile,isLoading,isSaving}=useProfiles();
  const activeProfile=useStore(useCosmicStore,(state:CosmicState)=>state.activeProfile);
  const calculatedZodiacSign=useStore(useCosmicStore,(state:CosmicState)=>state.calculatedZodiacSign);
  const calculatedAbjad=useStore(useCosmicStore,(state:CosmicState)=>state.calculatedAbjad);
  const setCalculatedZodiacSign=useCosmicStore(state=>state.setCalculatedZodiacSign);
  const setCalculatedAbjad=useCosmicStore(state=>state.setCalculatedAbjad);
  // Opening/reopening the profile editor must not erase results for an unchanged profile.
  const handleProfileChange=useCallback((profile:Profile|null)=>{
    if(JSON.stringify(useCosmicStore.getState().activeProfile)!==JSON.stringify(profile))useCosmicStore.getState().setActiveProfile(profile);
  },[]);
  useEffect(()=>{if(mode)titleRef.current?.focus({preventScroll:true});},[mode]);
  const toggleFavourite=(id:CalculatorMode)=>{
    const next=favourites.includes(id)?favourites.filter(f=>f!==id):[...favourites,id];setFavourites(next);
    try{localStorage.setItem('personal_tool_favourites_v1',JSON.stringify(next));}catch{setNotice('علاقه‌مندی‌ها در این نوبت فعال‌اند؛ ذخیره‌سازی مرورگر در دسترس نیست.');}
  };
  const filtered=filterPersonalTools(query,category,favourites,onlyFavourites);
  const activeTool=personalTools.find(tool=>tool.id===mode);
  const ActiveIcon=activeTool?.icon||Calculator;
  const openProfile=()=>{setProfileMounted(true);setProfileOpen(open=>!open);};
  const renderActiveCalculator = () => {
    switch (mode) {
        // FIX: Provide a null fallback for activeProfile to match prop types, as useStore can be undefined initially.
        case CalculatorMode.Astrological: return <AstrologicalCalculator onZodiacSignCalculate={setCalculatedZodiacSign} onAbjadCalculate={setCalculatedAbjad} activeProfile={activeProfile ?? null} />;
        // FIX: Provide a null fallback for activeProfile to match prop types.
        case CalculatorMode.OccultMatrix: return <OccultMatrix activeProfile={activeProfile ?? null} />;
        // Free tools
        case CalculatorMode.Ramal: return <RamalCalculator />;
        case CalculatorMode.Abjad: return <AbjadCalculator />;
        // FIX: Provide a null fallback for activeProfile to match prop types.
        case CalculatorMode.TalehSaadNahs: return <TalehCalculator activeProfile={activeProfile ?? null} />;
        // FIX: Provide a null fallback for activeProfile to match prop types.
        case CalculatorMode.Qarin: return <QarinCalculator activeProfile={activeProfile ?? null} />;
        case CalculatorMode.Nadi: return <QarinNadiGuide />;
        case CalculatorMode.Dignities: return <DignitiesCalculator />;
        
        // Premium tools (now directly rendered, logic is inside them)
        case CalculatorMode.VipSignals: return <TraderVIPSignals />;
        case CalculatorMode.Compatibility: return <ZodiacCompatibility />;
        case CalculatorMode.Relationship: return <RelationshipCalculator profiles={profiles} />;
        case CalculatorMode.Jafar: return <JafarCalculator />;
        // FIX: Provide a null fallback for activeProfile to match prop types.
        case CalculatorMode.RabAlTalehAnalysis: return <RabAlTalehAnalysis activeProfile={activeProfile ?? null} />;
        // FIX: Provide a null fallback for activeProfile to match prop types.
        case CalculatorMode.PersonalDignities: return <PersonalDignitiesCalculator activeProfile={activeProfile ?? null} />;
        // FIX: Provide a null fallback for activeProfile and use correct setter 'setCalculatedZodiacSign'.
        case CalculatorMode.Horoscope: return <HoroscopeCalculator activeProfile={activeProfile ?? null} onHoroscopeCalculated={setCalculatedZodiacSign} />;
        case CalculatorMode.Electional: return <ElectionalCalculator />;
        case CalculatorMode.Horary: return <HoraryCalculator />;
        case CalculatorMode.Dream: return <DreamInterpreter />;
        case CalculatorMode.Scientific: return <ScientificCalculator />;
        // FIX: Provide a null fallback for activeProfile to match prop types.
        case CalculatorMode.Transit: return <TransitTracker activeProfile={activeProfile ?? null} />;
        case CalculatorMode.Ephemeris: return <CelestialEphemeris />;

        default: return null;
    }
  };

  return <section id="calculator" className="personal-lab" dir="rtl" aria-labelledby="calculator-title">
    <header className="calc-heading"><div><span className="calc-kicker">PERSONAL OBSERVATORY / میز کار شخصی</span><h2 id="calculator-title"><Compass/> ابزارهای شخصی</h2><p>بخش محاسبات؛ یک فضای مرتب برای کاوش، محاسبه و مطالعه</p></div><div className="calc-count"><strong>{personalTools.length.toLocaleString('fa-IR')}</strong><span>ابزار در یک میز کار</span></div></header>
    <div className="calc-profile-strip"><span className="calc-profile-icon"><UserRound size={22}/></span><div><strong>{activeProfile?`${activeProfile.name} ${activeProfile.lastName||''}`:'پروفایل فعال انتخاب نشده'}</strong><small>{isLoading?'در حال دریافت پروفایل‌ها…':`${profiles.length.toLocaleString('fa-IR')} پروفایل در دسترس · ورود اطلاعات در ابزارهای مستقل هم ممکن است`}</small></div><button type="button" aria-expanded={profileOpen} aria-controls="calc-profile-editor" onClick={openProfile}>{profileOpen?'بستن مدیریت':'مدیریت پروفایل'}{profileOpen?<X size={14}/>:<ArrowUpLeft size={14}/>}</button></div>
    {profileMounted&&<div id="calc-profile-editor" className="calc-profile-editor" hidden={!profileOpen}><p className="calc-hint"><ShieldCheck size={15}/>این بخش نام و مشخصات تولد را مدیریت می‌کند. ذخیرهٔ حسابی از طریق سرویس پروفایل انجام می‌شود؛ اطلاعات شخصی را فقط با آگاهی وارد کنید.</p><ProfileManager initialProfileId={activeProfile?.id} onProfileChange={handleProfileChange} profiles={profiles} saveProfile={saveProfile} deleteProfile={deleteProfile} isLoading={isLoading} isSaving={isSaving}/></div>}
    <div className="calc-notice"><ShieldCheck size={17}/><p>برچسب هر ابزار، نوع خروجی آن را مشخص می‌کند. روایت‌های سنتی و پاسخ‌های هوش مصنوعی پیش‌بینی علمی نیستند و جایگزین توصیهٔ پزشکی، حقوقی یا مالی نمی‌شوند.</p></div>
    {notice&&<p className="calc-hint" role="status">{notice}</p>}
    {mode&&activeTool?<div className="calc-active"><div className="calc-active-bar"><button type="button" onClick={()=>setMode(null)}><ArrowRight size={15}/> همهٔ ابزارها</button><span>{toolKinds[activeTool.kind]}</span><button type="button" aria-label={favourites.includes(mode)?'حذف ابزار جاری از علاقه‌مندی‌ها':'افزودن ابزار جاری به علاقه‌مندی‌ها'} aria-pressed={favourites.includes(mode)} onClick={()=>toggleFavourite(mode)}><Star size={16} fill={favourites.includes(mode)?'currentColor':'none'}/></button></div><div className="calc-active-title"><ActiveIcon size={28}/><div><h3 ref={titleRef} tabIndex={-1}>{activeTool.label}</h3><p>{activeTool.description}</p></div></div>{activeTool.profile&&!activeProfile&&<p className="calc-profile-reminder">این ابزار می‌تواند از پروفایل استفاده کند. از «مدیریت پروفایل» انتخاب کنید یا اطلاعات لازم را در فرم ابزار وارد کنید.</p>}<AIStatusNotice key={`status-${mode}`}/><CalculatorBoundary key={mode} onBack={()=>setMode(null)}><Suspense fallback={<div className="calc-loading" role="status"><Spinner/> در حال آماده‌سازی ابزار…</div>}><div className="calc-tool-content">{renderActiveCalculator()}</div></Suspense></CalculatorBoundary></div>:<>
      <div className="calc-explorer-heading"><div><span className="calc-kicker">TOOL EXPLORER</span><h3>کدام مسیر را دنبال می‌کنید؟</h3></div><div className="calc-search"><Search size={17}/><input type="search" aria-label="جست‌وجوی ابزارهای شخصی" placeholder="نام ابزار یا موضوع…" value={query} onChange={e=>setQuery(e.target.value)}/>{query&&<button type="button" aria-label="پاک‌کردن جست‌وجو" onClick={()=>setQuery('')}><X size={14}/></button>}</div></div>
      <nav className="calc-categories" aria-label="دسته‌بندی محاسبات"><button type="button" aria-pressed={category==='all'} onClick={()=>setCategory('all')}><Grid3X3 size={16}/> همهٔ ابزارها <small>{personalTools.length.toLocaleString('fa-IR')}</small></button>{personalCategories.map(cat=><button type="button" key={cat.id} aria-pressed={category===cat.id} onClick={()=>setCategory(cat.id)}><cat.icon size={16}/>{cat.label}<small>{personalTools.filter(tool=>tool.category===cat.id).length.toLocaleString('fa-IR')}</small></button>)}</nav>
      <div className="calc-filter-bar"><span role="status">{filtered.length.toLocaleString('fa-IR')} ابزار{query?` برای «${query}»`:''}</span><button type="button" aria-pressed={onlyFavourites} onClick={()=>setOnlyFavourites(!onlyFavourites)}><Star size={14} fill={onlyFavourites?'currentColor':'none'}/>فقط علاقه‌مندی‌ها <small>{favourites.length.toLocaleString('fa-IR')}</small></button></div>
      <div className="calc-tool-grid">{filtered.map(tool=><article className="calc-tool-card" key={tool.id}><div className="calc-card-top"><span className="calc-card-icon"><tool.icon size={25} strokeWidth={1.3}/></span><button type="button" className="calc-favourite" aria-label={`${favourites.includes(tool.id)?'حذف':'افزودن'} ${tool.label} ${favourites.includes(tool.id)?'از':'به'} علاقه‌مندی‌ها`} aria-pressed={favourites.includes(tool.id)} onClick={()=>toggleFavourite(tool.id)}><Star size={16} fill={favourites.includes(tool.id)?'currentColor':'none'}/></button></div><span className={`calc-kind kind-${tool.kind}`}>{toolKinds[tool.kind]}</span><h4>{tool.label}</h4><p>{tool.description}</p><div className="calc-card-bottom"><span>{tool.profile?<><UserRound size={12}/> پروفایل‌پذیر</>:<><Check size={12}/> بدون نیاز به پروفایل فعال</>}</span><button type="button" aria-label={`باز کردن ${tool.label}`} onClick={()=>setMode(tool.id)}>باز کردن<ArrowUpLeft size={15}/></button></div></article>)}</div>
      {!filtered.length&&<div className="calc-empty"><Search size={28}/><h3>ابزاری با این فیلتر پیدا نشد</h3><p>عبارت کوتاه‌تری بنویسید یا فیلتر علاقه‌مندی‌ها را بردارید.</p><button type="button" onClick={()=>{setQuery('');setCategory('all');setOnlyFavourites(false);}}>نمایش همهٔ ابزارها</button></div>}
    </>}
    <div className="calc-extra-panels"><details onToggle={e=>setSavedOpen(e.currentTarget.open)}><summary>پروفایل‌ها و تحلیل‌های ذخیره‌شده</summary>{savedOpen&&<Suspense fallback={<Spinner/>}><DashboardSection/></Suspense>}</details>{activeProfile&&<details onToggle={e=>setSummaryOpen(e.currentTarget.open)}><summary>داشبورد شخصی و خوانش روزانه <span>شامل تفسیر سنتی / هوش مصنوعی</span></summary>{summaryOpen&&<Suspense fallback={<Spinner/>}><PersonalDashboard activeProfile={activeProfile}/></Suspense>}</details>}</div>
    {(calculatedZodiacSign||calculatedAbjad)&&<details className="calc-existing-results" onToggle={e=>setResultsOpen(e.currentTarget.open)}><summary>نتیجه‌های مشترک محاسبات و مقایسهٔ نام‌ها</summary>{resultsOpen&&<Suspense fallback={<Spinner/>}><FamousMatchSection userZodiac={calculatedZodiacSign??null} userAbjad={calculatedAbjad??null} userName={activeProfile?.name||'شما'}/></Suspense>}</details>}
    <footer className="calc-footer">علاقه‌مندی‌ها فقط شناسهٔ ابزارها را در مرورگر ذخیره می‌کنند، نه مشخصات شخصی. با تعویض ابزار، فرم اختصاصی آن ممکن است از نو بارگذاری شود؛ پیش از خروج، خروجی مهم را ذخیره کنید. ابزارها قفل اشتراک ندارند؛ اعتبارسنجی ورودی و سهمیهٔ خدمات آنلاین مستقل باقی مانده‌اند.</footer>
  </section>;
};
export default CalculatorSection;
