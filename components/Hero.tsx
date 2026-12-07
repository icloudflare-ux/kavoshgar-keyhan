import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpLeft, Orbit, Telescope, X } from 'lucide-react';
import CosmicClock from './CosmicClock';
import Spinner from './common/Spinner';
const SolarSystemOrrery = lazy(() => import('./SolarSystemOrrery'));

class SolarViewBoundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return <p className="solar3d-error" role="alert">نمای سه‌بعدی با خطا روبه‌رو شد؛ بقیهٔ سایت قابل استفاده است. این بخش را ببندید و دوباره باز کنید.</p>;
    return this.props.children;
  }
}

const Hero: React.FC = () => {
  const [showSolarSystem, setShowSolarSystem] = useState(false);
  const solarHeading = useRef<HTMLHeadingElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (showSolarSystem) {
      solarHeading.current?.scrollIntoView({ behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      solarHeading.current?.focus({ preventScroll: true });
    }
  }, [showSolarSystem]);
  useEffect(() => {
    const open = () => {
      setShowSolarSystem(true);
      document.getElementById('interactive-solar-system')?.scrollIntoView({behavior: 'smooth', block:'start'});
    };
    window.addEventListener('open-sky-view', open);
    return () => window.removeEventListener('open-sky-view', open);
  }, []);
  return <>
  <section id="hero" className="observatory-hero" aria-label="ساعت کیهانی و منظومهٔ سیارات">
    <div className="flight-star-drift" aria-hidden="true" /><div className="flight-probe" aria-hidden="true"><span />✦</div>
    <div className="flight-nebula" aria-hidden="true" />
    <div className="flight-horizon" aria-hidden="true" />
    <div className="flight-intro">
      <div className="observatory-kicker"><span/> به رصدخانهٔ خود خوش آمدید</div>
      <span className="observatory-coordinate" dir="ltr">BEYOND THE EVERYDAY / INTO THE COSMOS</span>
      <h1>کمی دورتر از زمین،<br/><em>نزدیک‌تر به شگفتی.</em></h1>
      <p>از مدار سیاره‌ها تا داستان ستاره‌ها؛<br/>مسیر خود را در جهان بی‌پایان کشف کنید.</p>
      <div className="flight-actions"><a className="flight-primary" href="#topics">آغاز کاوش <ArrowUpLeft size={17}/></a><button ref={trigger} className="flight-secondary" aria-expanded={showSolarSystem} aria-controls="interactive-solar-system" onClick={() => setShowSolarSystem(true)}>تماشای منظومهٔ شمسی <Orbit size={17}/></button></div>
      <div className="flight-caption"><Telescope size={17}/><span>کنجکاوی، اولین قدم هر سفر است.</span></div>
    </div>
    <div className="flight-instrument" id="cosmic-instrument">
      <div className="flight-instrument-label"><span className="flight-signal"/> ساعت کیهانی <span dir="ltr">ORBITAL CLOCK / 01</span></div>
      <div className="observatory-clock"><CosmicClock /></div>
      <div className="flight-instrument-bottom"><span>منظومه در گذر زمان</span><span dir="ltr">SOLAR SYSTEM</span></div>
    </div>
    <div className="flight-bottom"><span dir="ltr">01 — EXPLORE THE UNKNOWN</span><a href="#topics">جهان، به همین‌جا محدود نیست <ArrowDown size={14}/></a><span className="flight-bottom-note">کاوش • شناخت • یادگیری</span></div>
  </section>
  {showSolarSystem && <section id="interactive-solar-system" className="flight-solar-view" aria-labelledby="solar-view-title">
    <div className="flight-solar-heading"><div><span dir="ltr">EXPLORE / SOLAR SYSTEM</span><h2 id="solar-view-title" ref={solarHeading} tabIndex={-1}>منظومهٔ شمسی را کاوش کنید</h2><p>برای چرخش، تصویر را بکشید؛ برای دیدن سطح و اطلاعات، یک سیاره را انتخاب کنید.</p></div><button aria-label="بستن نمای منظومه شمسی" onClick={() => { setShowSolarSystem(false); trigger.current?.focus(); }}><X size={18}/>بستن</button></div>
    <SolarViewBoundary><Suspense fallback={<div className="workspace-empty" role="status"><Spinner/><p>در حال بارگیری منظومهٔ شمسی…</p></div>}><SolarSystemOrrery/></Suspense></SolarViewBoundary>
  </section>}
  </>;
};
export default Hero;
