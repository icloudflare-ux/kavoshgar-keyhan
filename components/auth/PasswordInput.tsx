import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
export default function PasswordInput({id,value,onChange,disabled,label}:{id:string;value:string;onChange:(value:string)=>void;disabled:boolean;label:string}){
 const [visible,setVisible]=useState(false);
 return <div className="auth-input"><input id={id} type={visible?'text':'password'} autoComplete="new-password" dir="ltr" value={value} disabled={disabled} onChange={e=>onChange(e.target.value)}/><button type="button" disabled={disabled} aria-label={`${visible?'پنهان کردن':'نمایش'} ${label}`} aria-controls={id} aria-pressed={visible} onClick={()=>setVisible(v=>!v)}>{visible?<EyeOff size={18}/>:<Eye size={18}/>}</button></div>;
}
