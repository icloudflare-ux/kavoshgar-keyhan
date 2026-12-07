import AccountNameFields from './AccountNameFields';
import { validAccountName } from '../../utils/accountName';
import PasswordInput from './PasswordInput';
import PasswordStrength from './PasswordStrength';
import { authErrorMessage, isDuplicateRegistration } from '../../utils/authErrors';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, LockKeyhole, Mail, Orbit, Phone, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import './authModal.css';
import PhoneAuth from './PhoneAuth';
import AuthCaptcha from './AuthCaptcha';
import { captchaOptions } from '../../lib/captcha';
import ResetPasswordForm from './ResetPasswordForm';
import { normalizeEmail, passwordError } from '../../utils/authValidation';
import { setRememberAuth } from '../../lib/authStorage';
type View = 'phoneRecovery' | 'phoneSignup' | 'phone' | 'signIn' | 'signUp' | 'forgot' | 'sent' | 'confirmation';
export default function AuthModal() {
  const { authFeedback, recoveryActive, cancelRecovery, closeAuthModal, signInWithPassword, signInWithGoogle, signUp, resetPassword } = useAuth();
  const [view,setView]=useState<View>('signIn'),[email,setEmail]=useState(''),[password,setPassword]=useState('');
  const [name,setName]=useState({firstName:'',lastName:''});
  const [duplicate,setDuplicate]=useState(false),[recoveryPhone,setRecoveryPhone]=useState('');
  const [captchaToken,setCaptchaToken]=useState(''),[captchaReset,setCaptchaReset]=useState(0);
  const [remember,setRemember]=useState(false),[accepted,setAccepted]=useState(false),[confirm,setConfirm]=useState('');
  const [visible,setVisible]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const panel=useRef<HTMLDivElement>(null),emailInput=useRef<HTMLInputElement>(null),inFlight=useRef(false),alive=useRef(true);
  const closeRef=useRef(closeAuthModal); closeRef.current=()=>{if(recoveryActive)cancelRecovery();closeAuthModal();};
  useEffect(()=>{
    alive.current=true;
    const trigger=document.activeElement as HTMLElement|null,root=document.getElementById('root');
    const wasInert=root?.inert,overflow=document.body.style.overflow;
    if(root)root.inert=true;
    document.body.style.overflow='hidden';
    emailInput.current?.focus();
    const keydown=(event:KeyboardEvent)=>{
      if(event.key==='Escape'){event.preventDefault();closeRef.current();}
      if(event.key==='Tab'){
        const elements=Array.from(panel.current?.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled),[tabindex="0"]')||[]);
        const first=elements[0],last=elements[elements.length-1];
        if(event.shiftKey&&(document.activeElement===first||!panel.current?.contains(document.activeElement))){event.preventDefault();last?.focus();}
        else if(!event.shiftKey&&(document.activeElement===last||!panel.current?.contains(document.activeElement))){event.preventDefault();first?.focus();}
      }
    };
    document.addEventListener('keydown',keydown);
    return()=>{alive.current=false;document.removeEventListener('keydown',keydown);document.body.style.overflow=overflow;if(root)root.inert=wasInert??false;trigger?.focus();};
  },[]);
  function change(next:View){if(inFlight.current)return;setView(next);setError('');setDuplicate(false);setPassword('');setConfirm('');setVisible(false);setCaptchaToken('');setCaptchaReset(v=>v+1);}
  async function googleLogin(){
    if(inFlight.current)return;
    inFlight.current=true;setBusy(true);setError('');
    setRememberAuth(remember);
    try{await signInWithGoogle();}
    catch(cause){if(alive.current){const message=cause instanceof Error?cause.message:'';setError(/پیکربندی/.test(message)?message:'اتصال به Google انجام نشد. دوباره تلاش کنید یا با ایمیل وارد شوید.');}}
    finally{inFlight.current=false;if(alive.current){setBusy(false);setCaptchaToken('');setCaptchaReset(v=>v+1);}}
  }
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();if(inFlight.current)return;setDuplicate(false);
    const address=normalizeEmail(email);
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)){setError('یک آدرس ایمیل معتبر وارد کنید.');emailInput.current?.focus();return;}
    if(view!=='forgot'&&!password){setError('رمز عبور خود را وارد کنید.');return;}
    if(view==='signUp'){if(!validAccountName(name)){setError('نام و نام خانوادگی را وارد کنید (هر کدام ۲ تا ۶۰ نویسه).');return;}const invalid=passwordError(password);if(invalid||password!==confirm||!accepted){setError(invalid||(password!==confirm?'تکرار رمز عبور یکسان نیست.':'برای ساخت حساب، پذیرش شرایط استفاده لازم است.'));return;}}
    try{captchaOptions(captchaToken);}catch{setError('لطفاً تأیید امنیتی کپچا را کامل کنید.');return;}
    setRememberAuth(remember);
    inFlight.current=true;setBusy(true);setError('');
    try{
      if(view==='forgot'){await resetPassword(address,captchaToken||undefined);if(alive.current)setView('sent');}
      else if(view==='signUp'){const result=await signUp(address,password,captchaToken||undefined,name);if(alive.current){if(result.needsConfirmation){setView('confirmation');setPassword('');}else closeRef.current();}}
      else{await signInWithPassword(address,password,captchaToken||undefined);if(alive.current)closeRef.current();}
    }catch(cause){if(alive.current){const exists=view==='signUp'&&isDuplicateRegistration(cause);setDuplicate(exists);setError(exists?'قبلاً با این ایمیل ثبت‌نام شده است. وارد حساب شوید؛ اگر رمز را فراموش کرده‌اید، از بازیابی رمز عبور استفاده کنید.':authErrorMessage(cause));}}
    finally{inFlight.current=false;if(alive.current){setBusy(false);setCaptchaToken('');setCaptchaReset(v=>v+1);}}
  }
  const done=view==='sent'||view==='confirmation',signup=view==='signUp',forgot=view==='forgot';
  const title=recoveryActive?'تعیین رمز عبور جدید':view==='phoneRecovery'?'بازیابی رمز با شماره موبایل':view==='phoneSignup'?'ساخت حساب با شمارهٔ موبایل':view==='phone'?'ورود با شمارهٔ موبایل':done?(view==='sent'?'ایمیل خود را بررسی کنید':'یک قدم تا آغاز کاوش'):forgot?'بازیابی رمز عبور':signup?'آغاز یک سفر تازه':'به مدار خود برگردید';
  return createPortal(<div className="auth-orbit-backdrop" dir="rtl" onClick={e=>{if(e.target===e.currentTarget)closeRef.current();}}>
    <div className="auth-orbit" role="dialog" aria-modal="true" aria-labelledby="auth-title" aria-describedby="auth-description" ref={panel}>
      <button type="button" className="auth-close" aria-label="بستن پنجره ورود" onClick={()=>closeRef.current()}><X size={20}/></button>
      <div className="auth-brand"><Orbit size={19}/><span>کاوشگر کیهان</span><small>حساب کاربری</small></div>
      <div className="auth-visual" aria-hidden="true"><div className="auth-ring auth-ring-a"/><div className="auth-ring auth-ring-b"/><div className="auth-orb">{done?<Check size={27}/>:forgot?<Mail size={25}/>:<Orbit size={30} strokeWidth={1.1}/>}</div><i/><b/></div>
      <header><span className="auth-eyebrow">{done?'آمادهٔ گام بعدی':forgot?'بازیابی دسترسی':'فضایی برای کشف و شناخت'}</span><h2 id="auth-title">{title}</h2><p id="auth-description">{view==='phoneSignup'?'ثبت‌نام با رمز عبور و تأیید پیامکی شماره.':view==='phone'?'دسترسی به حساب با کد یک‌بارمصرف پیامکی.':done?(view==='sent'?'اگر حسابی با این ایمیل وجود داشته باشد، لینک بازیابی برای آن ارسال می‌شود.':'اگر تأیید ایمیل لازم باشد، راهنمای فعال‌سازی در صندوق ورودی شماست.'):forgot?'ایمیل حساب را بنویسید تا راهنمای بازیابی ارسال شود.':signup?'با ایمیل خود حساب بسازید و کاوش را ادامه دهید.':'برای ادامهٔ کاوش، وارد حساب کاربری خود شوید.'}</p></header>
      {authFeedback&&<p className="auth-hint" role="status">{authFeedback}</p>}
      {recoveryActive?<ResetPasswordForm/>:(view==='phone'||view==='phoneSignup'||view==='phoneRecovery')?<PhoneAuth key={view} signup={view==='phoneSignup'} initialRecovery={view==='phoneRecovery'} initialPhone={view==='phoneRecovery'?recoveryPhone:''} onRecovery={phone=>{setRecoveryPhone(phone);change('phoneRecovery');}} onBack={()=>change(view==='phoneSignup'?'signUp':'signIn')}/>:done?<div className="auth-done" role="status"><strong dir="ltr">{email.trim()}</strong><p>صندوق ورودی و پوشهٔ هرزنامه را بررسی کنید.</p><button type="button" className="auth-primary" onClick={()=>change('signIn')}>بازگشت به ورود<ArrowLeft size={17}/></button></div>:<>
        {!forgot&&<div className="auth-switch" role="group" aria-label="نوع دسترسی"><button type="button" aria-pressed={!signup} disabled={busy} onClick={()=>change('signIn')}>ورود به حساب</button><button type="button" aria-pressed={signup} disabled={busy} onClick={()=>change('signUp')}>ساخت حساب</button></div>}
        {!forgot&&<><button type="button" className="auth-google" disabled={busy} onClick={googleLogin}><svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.24c1.9-1.75 2.98-4.33 2.98-7.36Z"/><path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.62-2.41l-3.24-2.51c-.9.6-2.05.97-3.38.97-2.6 0-4.8-1.76-5.59-4.12H3.07v2.59A10 10 0 0 0 12 22Z"/><path fill="#FBBC05" d="M6.41 13.93a6 6 0 0 1 0-3.86V7.48H3.07a10 10 0 0 0 0 9.04l3.34-2.59Z"/><path fill="#EA4335" d="M12 5.95c1.47 0 2.79.5 3.82 1.5l2.87-2.87A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.93 5.48l3.34 2.59C7.2 7.71 9.4 5.95 12 5.95Z"/></svg><span>ادامه با Google</span></button><button type="button" className="auth-google auth-mobile-button" disabled={busy} onClick={()=>change(signup?'phoneSignup':'phone')}><Phone size={18}/><span>ادامه با شماره موبایل</span></button><div className="auth-divider"><span>یا با ایمیل</span></div></>}
        <form onSubmit={submit} noValidate aria-busy={busy}>
          {signup&&<AccountNameFields value={name} onChange={setName} disabled={busy} prefix="signup"/>}
          <label htmlFor="auth-email">آدرس ایمیل</label><div className="auth-input"><Mail size={17}/><input id="auth-email" ref={emailInput} name="email" type="email" autoComplete="email" dir="ltr" inputMode="email" maxLength={254} value={email} disabled={busy} onChange={e=>{setEmail(e.target.value);setError('');}} placeholder="you@example.com" aria-invalid={!!error} aria-describedby={error?'auth-error':undefined}/></div>
          {!forgot&&<><div className="auth-password-label"><label htmlFor="auth-password">رمز عبور</label>{!signup&&<button type="button" disabled={busy} onClick={()=>change('forgot')}>رمز را فراموش کرده‌اید؟</button>}</div><div className="auth-input"><LockKeyhole size={17}/><input id="auth-password" name="password" type={visible?'text':'password'} dir="ltr" autoComplete={signup?'new-password':'current-password'} value={password} disabled={busy} onChange={e=>{setPassword(e.target.value);setError('');}} aria-describedby={signup?'auth-password-hint':undefined}/><button type="button" disabled={busy} aria-label={visible?'پنهان کردن رمز':'نمایش رمز'} aria-pressed={visible} onClick={()=>setVisible(v=>!v)}>{visible?<EyeOff size={18}/>:<Eye size={18}/>}</button></div>{signup&&<div id="auth-password-hint"><PasswordStrength value={password}/></div>}</>}
          {signup&&<><label htmlFor="auth-confirm">تکرار رمز عبور</label><PasswordInput id="auth-confirm" value={confirm} onChange={setConfirm} disabled={busy} label="تکرار رمز عبور"/><label className="auth-check"><input type="checkbox" checked={accepted} disabled={busy} onChange={e=>setAccepted(e.target.checked)}/>می‌پذیرم اطلاعات واقعی وارد کنم، از حساب سوءاستفاده نکنم و رمز و کد تأیید را محرمانه نگه دارم.</label></>}
          {!forgot&&<label className="auth-check"><input type="checkbox" checked={remember} disabled={busy} onChange={e=>{setRemember(e.target.checked);setRememberAuth(e.target.checked);}}/>مرا به خاطر بسپار (فقط دستگاه شخصی)</label>}
          <AuthCaptcha onToken={setCaptchaToken} resetKey={captchaReset}/>
          {error&&<div id="auth-error" className="auth-error" role="alert">{error}{duplicate&&<div className="auth-duplicate-actions"><button type="button" disabled={busy} onClick={()=>change('signIn')}>ورود به حساب موجود</button><button type="button" disabled={busy} onClick={()=>change('forgot')}>بازیابی رمز عبور با همین ایمیل</button></div>}</div>}
          <button type="submit" className="auth-primary" disabled={busy}>{busy?<><span className="auth-spinner" aria-hidden="true"/>در حال پردازش…</>:<>{forgot?'ارسال راهنمای بازیابی':signup?'ساخت حساب کاربری':'ورود و ادامهٔ کاوش'}<ArrowLeft size={17}/></>}</button>
        </form>
        {forgot&&<button type="button" className="auth-back" disabled={busy} onClick={()=>change('signIn')}><ArrowRight size={15}/>بازگشت به ورود</button>}
      </>}
      <footer><LockKeyhole size={13}/><span>رمز عبور خود را با دیگران به اشتراک نگذارید.</span></footer>
    </div>
  </div>,document.body);
}
