import type { GenerateContentResponse } from '@google/genai';
import { supabase } from '../lib/supabaseClient';
export const AI_STATUS_EVENT='keyhan-ai-status';
export type AIStatus={id:number;phase:'loading'|'success'|'error';message:string};
let serial=0;
export function announceAIStatus(status:AIStatus){if(typeof window!=='undefined')window.dispatchEvent(new CustomEvent(AI_STATUS_EVENT,{detail:status}));}
export function announceAIParseError(){announceAIStatus({id:++serial,phase:'error',message:'پاسخ سرویس ساختار معتبر نداشت؛ تحلیل قابل نمایش دریافت نشد. دوباره تلاش کنید.'});}
export class AIRequestError extends Error{constructor(message:string,public status=0){super(message);this.name='AIRequestError';}}
function statusMessage(status:number){
  if(status===401)return 'نشست معتبر نیست؛ دوباره وارد حساب شوید.';
  if(status===403)return 'دسترسی این درخواست توسط سرور رد شد؛ وضعیت حساب و تنظیمات مجوز را بررسی کنید.';
  if(status===404||status===405)return 'مسیر سرویس تحلیل روی این پیش‌نمایش در دسترس نیست؛ سرور API باید اجرا یا پیکربندی شود.';
  if(status===429)return 'سهمیه یا تعداد درخواست‌ها محدود شده است؛ کمی بعد دوباره تلاش کنید.';
  if(status===503)return 'سرویس تحلیل موقتاً در دسترس نیست یا پیکربندی نشده است.';
  return 'دریافت تحلیل از سرور ناموفق بود؛ دوباره تلاش کنید.';
}
export async function requestAI(params:{model:string;contents:unknown;config?:unknown},retries=1,delay=1000):Promise<GenerateContentResponse>{
  const id=++serial;announceAIStatus({id,phase:'loading',message:'در حال دریافت تحلیل آنلاین…'});
  try{
    const sessionResult=await supabase.auth.getSession();
    const session=sessionResult.data.session;
    if(!session)throw new AIRequestError('برای تحلیل آنلاین ابتدا وارد حساب شوید.',401);
    for(let attempt=0;;attempt++){
      const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
      try{
        const response=await fetch('/api/gemini',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${session.access_token}`},body:JSON.stringify(params),signal:controller.signal});
        if(!response.ok)throw new AIRequestError(statusMessage(response.status),response.status);
        const result=await response.json();
        if(!result||typeof result.text!=='string'||!result.text.trim())throw new AIRequestError('پاسخ معتبر یا متنی از سرویس دریافت نشد.');
        announceAIStatus({id,phase:'success',message:'متن از سرویس دریافت شد؛ صحت محتوای آن نیازمند بررسی است.'});
        return result as GenerateContentResponse;
      }catch(error){
        if(error instanceof AIRequestError&&[429,500,502,503].includes(error.status)&&attempt<Math.min(retries,2)){
          clearTimeout(timer);await new Promise(resolve=>setTimeout(resolve,Math.min(delay*2**attempt,4000)));continue;
        }
        if(controller.signal.aborted||(error instanceof Error&&error.name==='AbortError'))throw new AIRequestError('زمان انتظار سرویس تمام شد؛ دوباره تلاش کنید.');
        if(error instanceof AIRequestError)throw error;
        throw new AIRequestError('ارتباط با سرویس یا خواندن پاسخ ممکن نشد؛ اتصال و سرور را بررسی کنید.');
      }finally{clearTimeout(timer);}
    }
  }catch(error){
    const message=error instanceof Error?error.message:'خطای ناشناخته در سرویس تحلیل.';
    announceAIStatus({id,phase:'error',message});throw error;
  }
}
