import { Turnstile, type TurnstileInstance } from '@marsidev/react-turnstile';
import { useEffect, useRef, useState } from 'react';
import { captchaSiteKey } from '../../lib/captcha';
export default function AuthCaptcha({onToken,resetKey}:{onToken:(token:string)=>void;resetKey:number}){
 const ref=useRef<TurnstileInstance>(null),[failed,setFailed]=useState(false),[errorCode,setErrorCode]=useState('');
 useEffect(()=>{onToken('');ref.current?.reset();setFailed(false);},[resetKey,onToken]);
 if(!captchaSiteKey)return <p className="auth-hint">تأیید امنیتی کپچا هنوز توسط مدیر سایت پیکربندی نشده است.</p>;
 return <div className="auth-captcha"><Turnstile ref={ref} siteKey={captchaSiteKey} options={{theme:'dark',size:'flexible',language:'fa'}} onSuccess={token=>{setFailed(false);onToken(token);}} onExpire={()=>onToken('')} onError={code=>{onToken('');setErrorCode(String(code));setFailed(true);}}/>{failed&&<div role="alert" className="auth-error">تأیید امنیتی انجام نشد. اتصال خود را بررسی کنید و دوباره تلاش کنید.<div className="auth-hint">کد خطا: <b dir="ltr">{errorCode||'نامشخص'}</b></div><button type="button" className="auth-back" onClick={()=>{onToken('');ref.current?.reset();setFailed(false);}}>تلاش دوباره برای کپچا</button></div>}</div>;
}
