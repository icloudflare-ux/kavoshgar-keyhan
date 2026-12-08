import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { requestAI } from '../services/aiRequest';
const session=vi.hoisted(()=>vi.fn());
vi.mock('../lib/supabaseClient',()=>({supabase:{auth:{getSession:session}}}));
beforeEach(()=>{session.mockResolvedValue({data:{session:{access_token:'test'}}});});
afterEach(()=>{vi.unstubAllGlobals();vi.useRealTimers();});
describe('bounded authenticated AI transport',()=>{
 it('rejects missing login without calling the API',async()=>{session.mockResolvedValue({data:{session:null}});const fetcher=vi.fn();vi.stubGlobal('fetch',fetcher);await expect(requestAI({model:'test',contents:'example'})).rejects.toThrow('وارد حساب');expect(fetcher).not.toHaveBeenCalled();});
 it('does not retry denied entitlements',async()=>{const fetcher=vi.fn().mockResolvedValue({ok:false,status:403});vi.stubGlobal('fetch',fetcher);await expect(requestAI({model:'test',contents:'example'})).rejects.toThrow('دسترسی');expect(fetcher).toHaveBeenCalledTimes(1);});
 it('rejects an empty success response',async()=>{vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:true,json:async()=>({text:''})}));await expect(requestAI({model:'test',contents:'example'})).rejects.toThrow('پاسخ معتبر');});
 it('returns valid text',async()=>{vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:true,json:async()=>({text:'متن آزمایشی'})}));expect((await requestAI({model:'test',contents:'example'})).text).toBe('متن آزمایشی');});
 it('aborts a stalled response',async()=>{vi.useFakeTimers();vi.stubGlobal('fetch',vi.fn((_url,options)=>new Promise((_resolve,reject)=>{options.signal.addEventListener('abort',()=>reject(new DOMException('aborted','AbortError')));})));const assertion=expect(requestAI({model:'test',contents:'example'})).rejects.toThrow('زمان انتظار');await vi.advanceTimersByTimeAsync(20001);await assertion;});
});
it.each([429,500,502,503])('does not retry HTTP %s even if a legacy caller asks for retries',async(status)=>{const fetcher=vi.fn().mockResolvedValue({ok:false,status});vi.stubGlobal('fetch',fetcher);await expect(requestAI({model:'test',contents:'example'},2)).rejects.toThrow();expect(fetcher).toHaveBeenCalledTimes(1);});
