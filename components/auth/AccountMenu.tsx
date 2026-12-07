import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ChevronDown, Check, LogOut, UserRound, Pencil, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import AccountNameFields from './AccountNameFields';
import { validAccountName } from '../../utils/accountName';
import './authModal.css';
import './accountMenu.css';
export default function AccountMenu(){
 const {user,logout,updateAccountName}=useAuth();
 const [open,setOpen]=useState(false),[editing,setEditing]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[saved,setSaved]=useState(false);
 const [name,setName]=useState({firstName:user?.firstName||'',lastName:user?.lastName||''});
 const root=useRef<HTMLDivElement>(null),trigger=useRef<HTMLButtonElement>(null),locked=useRef(false);
 useEffect(()=>{if(!open)return;const click=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node)){setOpen(false);setEditing(false);}};const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){setOpen(false);setEditing(false);trigger.current?.focus();}};document.addEventListener('pointerdown',click);document.addEventListener('keydown',key);return()=>{document.removeEventListener('pointerdown',click);document.removeEventListener('keydown',key);};},[open]);
 async function save(e:FormEvent){e.preventDefault();if(locked.current)return;if(!validAccountName(name)){setError('نام و نام خانوادگی باید هر کدام ۲ تا ۶۰ نویسه باشند.');return;}locked.current=true;setBusy(true);setError('');try{await updateAccountName(name);setEditing(false);setSaved(true);}catch{setError('ذخیرهٔ نام انجام نشد؛ اتصال را بررسی و دوباره تلاش کنید.');}finally{locked.current=false;setBusy(false);}}
 async function exit(){if(locked.current)return;locked.current=true;setBusy(true);setError('');try{await logout();setOpen(false);}catch{setError('خروج سراسری تأیید نشد؛ اتصال را بررسی کنید.');}finally{locked.current=false;setBusy(false);}}
 if(!user)return null;
 return <div className="account-menu" ref={root} dir="rtl"><button type="button" ref={trigger} className="account-trigger" aria-expanded={open} aria-controls="account-panel" onClick={()=>{setOpen(v=>!v);setError('');setSaved(false);}}><span className="account-avatar"><UserRound size={19} strokeWidth={1.4}/></span><span className="account-greeting"><small>خوش آمدید</small><strong><bdi>{user.firstName||'همراه کیهان'}</bdi></strong></span><ChevronDown size={14} className={open?'account-chevron-open':''}/></button>
 {open&&<div id="account-panel" className="account-panel"><header><span className="account-avatar"><UserRound size={23}/></span><div><strong><bdi>{[user.firstName,user.lastName].filter(Boolean).join(' ')||'حساب کاربری'}</bdi></strong><small>عضو کاوشگر کیهان</small></div></header>
 {!editing?<><button type="button" className="account-action" disabled={busy} onClick={()=>{setName({firstName:user.firstName||'',lastName:user.lastName||''});setEditing(true);setSaved(false);}}><Pencil size={15}/> {user.firstName?'ویرایش نام و پروفایل حساب':'تکمیل نام و پروفایل حساب'}</button>{saved&&<p className="account-saved" role="status"><Check size={14}/>نام شما ذخیره شد.</p>}<button type="button" className="account-action account-logout" disabled={busy} onClick={exit}><LogOut size={15}/>{busy?'در حال خروج…':'خروج از حساب'}</button></>:<form onSubmit={save}><div className="account-edit-title"><strong>مشخصات حساب</strong><button type="button" disabled={busy} aria-label="بستن ویرایش نام" onClick={()=>setEditing(false)}><X size={16}/></button></div><AccountNameFields value={name} onChange={setName} disabled={busy} prefix="account-edit"/><p className="auth-hint">در خوشامدگویی، فقط نام کوچک شما نمایش داده می‌شود.</p><button type="submit" className="auth-primary" disabled={busy}>{busy?'در حال ذخیره…':'ذخیرهٔ مشخصات'}</button></form>}
 {error&&<p role="alert" className="auth-error">{error}</p>}</div>}
 </div>;
}
