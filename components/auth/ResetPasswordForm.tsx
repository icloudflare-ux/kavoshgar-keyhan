import PasswordInput from './PasswordInput';
import PasswordStrength from './PasswordStrength';
import { useRef, useState, type FormEvent } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { passwordError } from '../../utils/authValidation';
export default function ResetPasswordForm(){
  const {completePasswordReset,cancelRecovery,closeAuthModal}=useAuth();
  const [password,setPassword]=useState(''),[confirm,setConfirm]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  const locked=useRef(false);
  async function submit(e:FormEvent){e.preventDefault();if(locked.current)return;const invalid=passwordError(password);if(invalid||password!==confirm){setError(invalid||'تکرار رمز عبور یکسان نیست.');return;}locked.current=true;setBusy(true);setError('');try{await completePasswordReset(password);setPassword('');setConfirm('');}catch(cause){setError(cause instanceof Error?cause.message:'تغییر رمز انجام نشد؛ دوباره درخواست بازیابی دهید.');}finally{locked.current=false;setBusy(false);}}
  return <form onSubmit={submit} noValidate aria-busy={busy}><p className="auth-hint">رمز تازه را انتخاب کنید. پس از تغییر، برای ورود مجدد اقدام کنید.</p><label htmlFor="reset-password">رمز عبور جدید</label><PasswordInput id="reset-password" value={password} onChange={setPassword} disabled={busy} label="رمز عبور جدید"/><label htmlFor="reset-confirm">تکرار رمز عبور جدید</label><PasswordInput id="reset-confirm" value={confirm} onChange={setConfirm} disabled={busy} label="تکرار رمز عبور جدید"/><PasswordStrength value={password}/>{error&&<p role="alert" className="auth-error">{error}</p>}<button className="auth-primary" type="submit" disabled={busy}>{busy?'در حال تغییر…':'ثبت رمز جدید و خروج از نشست‌ها'}</button><button className="auth-back" type="button" disabled={busy} onClick={()=>{cancelRecovery();closeAuthModal();}}>لغو بازیابی و خروج</button></form>;
}
