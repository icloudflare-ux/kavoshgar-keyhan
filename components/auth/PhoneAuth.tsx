import AccountNameFields from './AccountNameFields';
import { validAccountName } from '../../utils/accountName';
import PasswordInput from './PasswordInput';
import PasswordStrength from './PasswordStrength';
import { isDuplicateRegistration } from '../../utils/authErrors';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, MessageSquare, Phone } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import AuthCaptcha from './AuthCaptcha';
import { captchaOptions } from '../../lib/captcha';
import CountrySelect from './CountrySelect';
import type { CountryCode } from 'libphonenumber-js';
import { passwordError } from '../../utils/authValidation';
import { setRememberAuth } from '../../lib/authStorage';
import { latinDigits, normalizePhone } from '../../utils/phoneAuth';
export default function PhoneAuth({onBack,signup=false,initialRecovery=false,initialPhone='',onRecovery}:{onBack:()=>void;signup?:boolean;initialRecovery?:boolean;initialPhone?:string;onRecovery?:(phone:string)=>void}) {
  const {requestPhoneCode,verifyPhoneCode,phonePasswordAuth,closeAuthModal}=useAuth();
  const [captchaToken,setCaptchaToken]=useState(''),[captchaReset,setCaptchaReset]=useState(0);
  const [country,setCountry]=useState<CountryCode>('IR'),[mode,setMode]=useState<'otp'|'password'|'signup'|'recovery'>(initialRecovery?'recovery':signup?'signup':'otp');
  const [password,setPassword]=useState(''),[confirm,setConfirm]=useState(''),[accepted,setAccepted]=useState(false),[remember,setRemember]=useState(false);
  const [name,setName]=useState({firstName:'',lastName:''});
  const [duplicate,setDuplicate]=useState(false);
  const [phone,setPhone]=useState(initialPhone),[destination,setDestination]=useState(''),[code,setCode]=useState('');
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[remaining,setRemaining]=useState(0);
  const lock=useRef(false),mounted=useRef(true),deadline=useRef(0),input=useRef<HTMLInputElement>(null);
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
  useEffect(()=>{input.current?.focus();},[destination]);
  useEffect(()=>{const tick=()=>setRemaining(Math.max(0,Math.ceil((deadline.current-Date.now())/1000)));const id=window.setInterval(tick,1000);return()=>window.clearInterval(id);},[]);
  function failure(cause:unknown,verify:boolean){const message=cause instanceof Error?cause.message:'';return /پیکربندی/.test(message)?message:/rate|too many|seconds|security purposes/i.test(message)?'درخواست‌ها محدود شده‌اند؛ کمی بعد دوباره تلاش کنید.':verify?'کد معتبر نیست یا منقضی شده است. کد و اتصال خود را بررسی کنید.':'ارسال پیامک انجام نشد؛ شماره، اتصال یا دسترس‌بودن سرویس را بررسی کنید.';}
  async function send(){
    if(lock.current||Date.now()<deadline.current)return;
    const normalized=normalizePhone(phone,country);
    if(!normalized){setError('شمارهٔ موبایل معتبر وارد کنید؛ مانند 09123456789 یا شمارهٔ بین‌المللی با +.');input.current?.focus();return;}
    try{captchaOptions(captchaToken);}catch{setError('لطفاً تأیید امنیتی کپچا را کامل کنید.');return;}
    lock.current=true;setBusy(true);setError('');
    try{setRememberAuth(remember);
      if(mode==='recovery')await requestPhoneCode(normalized,false,captchaToken||undefined);else await requestPhoneCode(normalized,true,captchaToken||undefined);if(mounted.current){setDestination(normalized);setCode('');deadline.current=Date.now()+60000;setRemaining(60);}}
    catch(cause){if(mounted.current){const exists=mode==='signup'&&isDuplicateRegistration(cause);setDuplicate(exists);setError(exists?'قبلاً با این شماره تلفن ثبت‌نام شده است. اگر رمز را فراموش کرده‌اید، از بازیابی پیامکی استفاده کنید.':failure(cause,false));}}
    finally{lock.current=false;if(mounted.current){setBusy(false);setCaptchaToken('');setCaptchaReset(v=>v+1);}}
  }
  async function submit(event:FormEvent){
    event.preventDefault();if(lock.current)return;setDuplicate(false);
    if(!destination){
      if(mode==='otp'||mode==='recovery'){await send();return;}
      const normalized=normalizePhone(phone,country);
      if(!normalized){setError('شمارهٔ تلفن معتبر نیست.');return;}
      if(!password){setError('رمز عبور را وارد کنید.');return;}
      if(mode==='signup'){if(!validAccountName(name)){setError('نام و نام خانوادگی را وارد کنید (هر کدام ۲ تا ۶۰ نویسه).');return;}const invalid=passwordError(password);if(invalid||password!==confirm||!accepted){setError(invalid||(password!==confirm?'تکرار رمز یکسان نیست.':'پذیرش شرایط استفاده لازم است.'));return;}}
      try{captchaOptions(captchaToken);}catch{setError('لطفاً تأیید امنیتی کپچا را کامل کنید.');return;}
      lock.current=true;setBusy(true);setError('');setRememberAuth(remember);
      try{const result=await phonePasswordAuth(normalized,password,mode==='signup',captchaToken||undefined,...(mode==='signup'?[name]:[]));if(mounted.current){if(result.needsConfirmation){setDestination(normalized);setPassword('');setConfirm('');deadline.current=Date.now()+60000;setRemaining(60);}else closeAuthModal();}}
      catch(cause){if(mounted.current){const exists=mode==='signup'&&isDuplicateRegistration(cause);setDuplicate(exists);setError(exists?'قبلاً با این شماره تلفن ثبت‌نام شده است. اگر رمز را فراموش کرده‌اید، از بازیابی پیامکی استفاده کنید.':failure(cause,false));}}
      finally{lock.current=false;if(mounted.current){setBusy(false);setCaptchaToken('');setCaptchaReset(v=>v+1);}}
      return;
    }
    // Supabase OTP length is configurable; use the configured server length.
    if(!/^\d{6,10}$/.test(code)){setError('کد عددی پیامک را کامل وارد کنید (۶ تا ۱۰ رقم).');input.current?.focus();return;}
    lock.current=true;setBusy(true);setError('');
    try{if(mode==='recovery')await verifyPhoneCode(destination,code,true);else await verifyPhoneCode(destination,code);if(mounted.current&&mode!=='recovery')closeAuthModal();}
    catch(cause){if(mounted.current)setError(failure(cause,true));}
    finally{lock.current=false;if(mounted.current){setBusy(false);setCaptchaToken('');setCaptchaReset(v=>v+1);}}
  }
  return <div className="auth-phone"><p className="auth-hint">{destination?'کد ارسال‌شده به شمارهٔ زیر را وارد کنید.':signup?'شماره و رمز خود را وارد کنید؛ ساخت حساب با تأیید پیامکی شماره تکمیل می‌شود.':'با شماره و کد پیامکی یا رمز عبور وارد حساب شوید.'}</p>
    {!destination&&<>{!signup&&<div className="auth-phone-modes" role="group" aria-label="روش ورود موبایل">{([['otp','کد پیامکی'],['password','ورود با رمز'],['recovery','بازیابی رمز']] as const).map(([value,label])=><button type="button" key={value} aria-pressed={mode===value} disabled={busy} onClick={()=>{setMode(value);setPassword('');setConfirm('');setError('');}}>{label}</button>)}</div>}<CountrySelect value={country} onChange={setCountry} disabled={busy}/></>}
    {destination&&<div className="auth-phone-destination"><strong dir="ltr">{destination}</strong><button type="button" disabled={busy} onClick={()=>{setDestination('');setCode('');setError('');}}>اصلاح شماره</button></div>}
    <form onSubmit={submit} noValidate aria-busy={busy}>
      {!destination&&mode==='signup'&&<AccountNameFields value={name} onChange={setName} disabled={busy} prefix="phone-signup"/>}
      <label htmlFor="auth-phone-value">{destination?'کد یک‌بارمصرف':'شمارهٔ موبایل'}</label>
      <div className="auth-input">{destination?<MessageSquare size={17}/>:<Phone size={17}/>}<input key={destination?'code':'phone'} ref={input} id="auth-phone-value" dir="ltr" type="tel" inputMode={destination?'numeric':'tel'} autoComplete={destination?'one-time-code':'tel'} maxLength={destination?10:30} value={destination?code:phone} disabled={busy} placeholder={destination?'کد پیامک':'09123456789 / +32…'} onChange={e=>{if(destination)setCode(latinDigits(e.target.value).replace(/\D/g,''));else setPhone(e.target.value);setError('');}} aria-invalid={!!error} aria-describedby={error?'auth-phone-error':'auth-phone-help'}/></div>
      <small id="auth-phone-help" className="auth-hint">{destination?'کد را فقط در همین پنجره وارد کنید و با کسی به اشتراک نگذارید.':'شمارهٔ ایران با ۰۹؛ سایر کشورها با پیش‌شمارهٔ بین‌المللی.'}</small>
      {!destination&&(mode==='password'||mode==='signup')&&<><label htmlFor="phone-password">رمز عبور موبایل</label><PasswordInput id="phone-password" value={password} onChange={setPassword} disabled={busy} label="رمز عبور موبایل"/>{mode==='signup'&&<><PasswordStrength value={password}/><label htmlFor="phone-confirm">تکرار رمز عبور موبایل</label><PasswordInput id="phone-confirm" value={confirm} onChange={setConfirm} disabled={busy} label="تکرار رمز عبور موبایل"/><label className="auth-check"><input type="checkbox" checked={accepted} onChange={e=>setAccepted(e.target.checked)} disabled={busy}/>می‌پذیرم اطلاعات واقعی وارد کنم، از حساب سوءاستفاده نکنم و کد تأیید را محرمانه نگه دارم.</label></>}</>}
      {!destination&&<label className="auth-check"><input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)} disabled={busy}/>مرا به خاطر بسپار (فقط دستگاه شخصی)</label>}
      <AuthCaptcha onToken={setCaptchaToken} resetKey={captchaReset}/>
      {error&&<div className="auth-error" id="auth-phone-error" role="alert">{error}{duplicate&&<div className="auth-duplicate-actions"><button type="button" disabled={busy} onClick={()=>{const normalized=normalizePhone(phone,country);if(onRecovery)onRecovery(normalized||phone);else{setMode('recovery');setDuplicate(false);setError('');setPassword('');setConfirm('');}}}>بازیابی رمز با همین شماره</button></div>}</div>}
      <button className="auth-primary" type="submit" disabled={busy||(!destination&&remaining>0)}>{busy?'در حال پردازش…':destination?'تأیید کد و ادامه':mode==='password'?'ورود با رمز عبور':mode==='signup'?'ساخت حساب و تأیید شماره':'دریافت کد پیامکی'}{!busy&&<ArrowLeft size={17}/>}</button>
    </form>
    {(destination||remaining>0)&&<button className="auth-back" type="button" disabled={busy||remaining>0} onClick={send}>{remaining>0?`ارسال مجدد تا ${remaining.toLocaleString('fa-IR')} ثانیه دیگر`:'ارسال مجدد کد'}</button>}
    <button type="button" className="auth-back" disabled={busy} onClick={onBack}><ArrowRight size={15}/>{signup?'روش‌های دیگر ساخت حساب':'روش‌های دیگر ورود'}</button>
  </div>;
}
