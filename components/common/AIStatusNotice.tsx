import { useEffect, useRef, useState } from 'react';
import { Cloud, TriangleAlert } from 'lucide-react';
import { AI_STATUS_EVENT, type AIStatus } from '../../services/aiRequest';
export default function AIStatusNotice(){
  const [status,setStatus]=useState<AIStatus|null>(null),[pending,setPending]=useState(0);
  const requests=useRef(new Set<number>()),failed=useRef(false);
  useEffect(()=>{
    const update=(event:Event)=>{const next=(event as CustomEvent<AIStatus>).detail;
      if(next.phase==='loading'){
        if(requests.current.size===0){failed.current=false;setStatus(next);}requests.current.add(next.id);
      }else{requests.current.delete(next.id);if(next.phase==='error'){failed.current=true;setStatus(next);}else if(!failed.current)setStatus(next);}
      setPending(requests.current.size);
    };
    window.addEventListener(AI_STATUS_EVENT,update);return()=>window.removeEventListener(AI_STATUS_EVENT,update);
  },[]);
  return <div className={`ai-status-notice ${status?.phase==='error'?'has-error':''}`} role={status?.phase==='error'?'alert':'status'}>{status?.phase==='error'?<TriangleAlert size={16}/>:<Cloud size={16}/>}<div><strong>{status?.phase==='error'?'تحلیل آنلاین کامل نشده است':pending?'در انتظار پاسخ سرویس':'تحلیل متنی آنلاین'}</strong><p>{status?.message||'این بخش برای تحلیل متنی به ورود، دسترسی مجاز و سرور API نیاز دارد. نمایش فرم به معنی اتصال موفق به سرویس نیست. در پیش‌نمایش ایستا ممکن است API در دسترس نباشد.'}</p>{pending>0&&<small>{pending.toLocaleString('fa-IR')} درخواست در حال پردازش؛ برای تکرار، تا پایان صبر کنید.</small>}</div></div>;
}
