import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import type { ReactNode } from 'react';
const mock=vi.hoisted(()=>({listener:null as null|((event:string,session:unknown)=>void),signInWithOtp:vi.fn(),verifyOtp:vi.fn(),signInWithPassword:vi.fn(),signUp:vi.fn(),updateUser:vi.fn(),signOut:vi.fn(),resetPasswordForEmail:vi.fn(),signInWithOAuth:vi.fn(),getSession:vi.fn()}));
vi.mock('../lib/supabaseClient',()=>({isSupabaseConfigured:true,supabase:{auth:{...mock,onAuthStateChange:(listener:(event:string,session:unknown)=>void)=>{mock.listener=listener;return {data:{subscription:{unsubscribe:vi.fn()}}};}}}}));
function wrapper({children}:{children:ReactNode}){return <QueryClientProvider client={new QueryClient()}><AuthProvider>{children}</AuthProvider></QueryClientProvider>;}
beforeEach(()=>{vi.clearAllMocks();mock.getSession.mockResolvedValue({data:{session:null},error:null});mock.signOut.mockResolvedValue({error:null});mock.updateUser.mockResolvedValue({error:null});mock.signInWithOtp.mockResolvedValue({error:null});mock.signInWithPassword.mockResolvedValue({data:{session:{}},error:null});mock.verifyOtp.mockResolvedValue({data:{session:{user:{}}},error:null});});
afterEach(cleanup);
it('normalizes identifiers again at the action boundary and does not create users in phone recovery',async()=>{const {result}=renderHook(useAuth,{wrapper});await waitFor(()=>expect(result.current.sessionLoading).toBe(false));await act(async()=>{await result.current.requestPhoneCode('۰۹۱۲۳۴۵۶۷۸۹',false);await result.current.signInWithPassword(' USER@GMAIL.COM ','password');});expect(mock.signInWithOtp).toHaveBeenCalledWith({phone:'+989123456789',options:{shouldCreateUser:false,channel:'sms'}});expect(mock.signInWithPassword).toHaveBeenCalledWith({email:'user@gmail.com',password:'password',options:{}});});
it('cannot reset a password just because a form is opened',async()=>{const {result}=renderHook(useAuth,{wrapper});await waitFor(()=>expect(result.current.sessionLoading).toBe(false));await expect(result.current.completePasswordReset('Orbit!Secure2026')).rejects.toThrow('لینک بازیابی');expect(mock.updateUser).not.toHaveBeenCalled();});
it('accepts a provider recovery event, changes password and requests global signout',async()=>{const {result}=renderHook(useAuth,{wrapper});await waitFor(()=>expect(result.current.sessionLoading).toBe(false));act(()=>mock.listener?.('PASSWORD_RECOVERY',{user:{id:'user-a',email:'test@example.com',app_metadata:{}}}));expect(result.current.recoveryActive).toBe(true);await act(async()=>result.current.completePasswordReset('Orbit!Secure2026'));expect(mock.updateUser).toHaveBeenCalledWith({password:'Orbit!Secure2026'});expect(mock.signOut).toHaveBeenCalledWith({scope:'global'});expect(result.current.recoveryActive).toBe(false);});
it('clears private local reports on logout',async()=>{const {result}=renderHook(useAuth,{wrapper});localStorage.setItem('horoscope_analysis_test','private');await act(async()=>result.current.logout());expect(localStorage.getItem('horoscope_analysis_test')).toBeNull();});

it('sends email registration with a normalized identifier and CAPTCHA token',async()=>{
 mock.signUp.mockResolvedValue({data:{session:null},error:null});
 const {result}=renderHook(useAuth,{wrapper});await waitFor(()=>expect(result.current.sessionLoading).toBe(false));
 let outcome;await act(async()=>{outcome=await result.current.signUp(' USER+test@GMAIL.COM ','Orbit!Secure2026','captcha-test');});
 expect(outcome).toEqual({needsConfirmation:true});
 expect(mock.signUp).toHaveBeenCalledWith({email:'user+test@gmail.com',password:'Orbit!Secure2026',options:{captchaToken:'captcha-test',emailRedirectTo:new URL(import.meta.env.BASE_URL,window.location.origin).href}});
});
it('sends phone registration to SMS confirmation, not email signup',async()=>{
 mock.signUp.mockResolvedValue({data:{session:null},error:null});const {result}=renderHook(useAuth,{wrapper});await waitFor(()=>expect(result.current.sessionLoading).toBe(false));
 await act(async()=>{expect(await result.current.phonePasswordAuth('09123456789','Orbit!Secure2026',true,'captcha-test')).toEqual({needsConfirmation:true});});
 expect(mock.signUp).toHaveBeenCalledWith({phone:'+989123456789',password:'Orbit!Secure2026',options:{channel:'sms',captchaToken:'captcha-test'}});
});
it('forwards recovery email token and uses the app base path',async()=>{
 mock.resetPasswordForEmail.mockResolvedValue({error:null});const {result}=renderHook(useAuth,{wrapper});await waitFor(()=>expect(result.current.sessionLoading).toBe(false));
 await act(async()=>result.current.resetPassword(' USER@GMAIL.COM ','captcha-test'));
 const target=new URL(import.meta.env.BASE_URL,window.location.origin);target.searchParams.set('auth','recovery');
 expect(mock.resetPasswordForEmail).toHaveBeenCalledWith('user@gmail.com',{redirectTo:target.href,captchaToken:'captcha-test'});
});
it('uses Google OAuth with a fixed callback for both new and existing Google users',async()=>{
 mock.signInWithOAuth.mockResolvedValue({error:null});const {result}=renderHook(useAuth,{wrapper});await waitFor(()=>expect(result.current.sessionLoading).toBe(false));await act(async()=>result.current.signInWithGoogle());
 expect(mock.signInWithOAuth).toHaveBeenCalledWith({provider:'google',options:{redirectTo:new URL(import.meta.env.BASE_URL,window.location.origin).href,queryParams:{prompt:'select_account'}}});
});
it('propagates OAuth provider rejection instead of reporting success',async()=>{
 mock.signInWithOAuth.mockResolvedValue({error:new Error('provider disabled')});const {result}=renderHook(useAuth,{wrapper});await waitFor(()=>expect(result.current.sessionLoading).toBe(false));await expect(result.current.signInWithGoogle()).rejects.toThrow('provider disabled');
});
it('does not accept empty email or phone login sessions',async()=>{
 mock.signInWithPassword.mockResolvedValue({data:{session:null},error:null});const {result}=renderHook(useAuth,{wrapper});await waitFor(()=>expect(result.current.sessionLoading).toBe(false));await expect(result.current.signInWithPassword('user@example.com','password')).rejects.toThrow('نشست معتبر');await expect(result.current.phonePasswordAuth('09123456789','password',false)).rejects.toThrow('ورود انجام نشد');
});
it('does not enable phone recovery when verification yields no session',async()=>{
 mock.verifyOtp.mockResolvedValue({data:{session:null},error:null});const {result}=renderHook(useAuth,{wrapper});await waitFor(()=>expect(result.current.sessionLoading).toBe(false));await expect(result.current.verifyPhoneCode('+989123456789','123456',true)).rejects.toThrow('نشست معتبر');expect(result.current.recoveryActive).toBe(false);
});
it('enables password reset only after a verified phone recovery session',async()=>{
 const {result}=renderHook(useAuth,{wrapper});await waitFor(()=>expect(result.current.sessionLoading).toBe(false));await act(async()=>result.current.verifyPhoneCode('+989123456789','123456',true));expect(result.current.recoveryActive).toBe(true);await act(async()=>result.current.completePasswordReset('Orbit!Secure2026'));expect(mock.updateUser).toHaveBeenCalledWith({password:'Orbit!Secure2026'});
});
it('persists first and last name as non-privileged signup metadata',async()=>{
 mock.signUp.mockResolvedValue({data:{session:null},error:null});const {result}=renderHook(useAuth,{wrapper});await waitFor(()=>expect(result.current.sessionLoading).toBe(false));
 await act(async()=>result.current.signUp('user@example.com','Orbit!Secure2026',undefined,{firstName:'آرمان',lastName:'آزمایشی'}));
 expect(mock.signUp).toHaveBeenCalledWith(expect.objectContaining({options:expect.objectContaining({data:{first_name:'آرمان',last_name:'آزمایشی',full_name:'آرمان آزمایشی'}})}));
});
