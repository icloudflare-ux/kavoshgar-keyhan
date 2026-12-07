import { Check, Circle } from 'lucide-react';
import { passwordChecks, passwordStrength } from '../../utils/authValidation';
export default function PasswordStrength({value}:{value:string}){
 const level=passwordStrength(value),labels=['هنوز وارد نشده','ضعیف','متوسط','قوی'];
 return <div className={`auth-strength strength-${level}`}><div className="auth-strength-heading"><span>قدرت تقریبی رمز</span><strong role="status">{labels[level]}</strong></div><div className="auth-strength-bars" aria-hidden="true">{[1,2,3].map(n=><i key={n} className={level>=n?'filled':''}/>)}</div><ul>{passwordChecks(value).map(c=><li key={c.label} className={c.met?'met':''}>{c.met?<Check size={13}/>:<Circle size={11}/>}<span>{c.label}{c.met?' ✓':''}</span></li>)}</ul><small>این نشانگر تضمین امنیت نیست؛ رمز منحصربه‌فرد و غیرقابل‌حدس انتخاب کنید.</small></div>;
}
