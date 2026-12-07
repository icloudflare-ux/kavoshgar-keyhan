import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import AuthModal from '../components/auth/AuthModal';
const auth=vi.hoisted(()=>({closeAuthModal:vi.fn(),signInWithGoogle:vi.fn(),signInWithPassword:vi.fn(),signUp:vi.fn(),resetPassword:vi.fn()}));
vi.mock('../contexts/AuthContext',()=>({useAuth:()=>auth}));
beforeEach(()=>{vi.clearAllMocks();auth.signInWithPassword.mockResolvedValue(undefined);auth.signUp.mockResolvedValue({needsConfirmation:true});auth.resetPassword.mockResolvedValue(undefined);});
afterEach(cleanup);
function fill(){if(screen.queryByLabelText('نام',{exact:true})){fireEvent.change(screen.getByLabelText('نام',{exact:true}),{target:{value:'آرمان'}});fireEvent.change(screen.getByLabelText('نام خانوادگی'),{target:{value:'آزمایشی'}});}fireEvent.change(screen.getByLabelText('آدرس ایمیل'),{target:{value:'person@example.com'}});fireEvent.change(screen.getByLabelText('رمز عبور',{exact:true}),{target:{value:'Orbit!Test2026'}});}
it('provides a labelled dialog and password visibility control',()=>{render(<AuthModal/>);expect(screen.getByRole('dialog')).toHaveAccessibleName('به مدار خود برگردید');expect(screen.getByLabelText('آدرس ایمیل')).toHaveFocus();fireEvent.click(screen.getByLabelText('نمایش رمز'));expect(screen.getByLabelText('رمز عبور',{exact:true})).toHaveAttribute('type','text');fireEvent.keyDown(document,{key:'Escape'});expect(auth.closeAuthModal).toHaveBeenCalledTimes(1);});
it('validates before calling authentication',()=>{render(<AuthModal/>);fireEvent.click(screen.getByRole('button',{name:'ورود و ادامهٔ کاوش'}));expect(screen.getByRole('alert')).toBeInTheDocument();expect(auth.signInWithPassword).not.toHaveBeenCalled();});
it('submits login using the form',async()=>{render(<AuthModal/>);fill();fireEvent.click(screen.getByRole('button',{name:'ورود و ادامهٔ کاوش'}));await waitFor(()=>expect(auth.closeAuthModal).toHaveBeenCalled());expect(auth.signInWithPassword).toHaveBeenCalledWith('person@example.com','Orbit!Test2026',undefined);});
it('shows confirmation rather than implying signup is logged in',async()=>{render(<AuthModal/>);fireEvent.click(screen.getByRole('button',{name:'ساخت حساب'}));fill();fireEvent.change(screen.getByLabelText('تکرار رمز عبور'),{target:{value:'Orbit!Test2026'}});fireEvent.click(screen.getByRole('checkbox',{name:/می‌پذیرم/}));fireEvent.click(screen.getByRole('button',{name:'ساخت حساب کاربری'}));expect(await screen.findByRole('heading',{name:'یک قدم تا آغاز کاوش'})).toBeInTheDocument();expect(auth.closeAuthModal).not.toHaveBeenCalled();});
it('supports recovery and accessible request errors',async()=>{render(<AuthModal/>);fireEvent.click(screen.getByRole('button',{name:'رمز را فراموش کرده‌اید؟'}));fireEvent.change(screen.getByLabelText('آدرس ایمیل'),{target:{value:'person@example.com'}});fireEvent.click(screen.getByRole('button',{name:'ارسال راهنمای بازیابی'}));expect(await screen.findByRole('heading',{name:'ایمیل خود را بررسی کنید'})).toBeInTheDocument();expect(auth.resetPassword).toHaveBeenCalledWith('person@example.com',undefined);});
it('keeps the dialog open on rejected login',async()=>{auth.signInWithPassword.mockRejectedValue(new Error('Invalid login credentials'));render(<AuthModal/>);fill();fireEvent.click(screen.getByRole('button',{name:'ورود و ادامهٔ کاوش'}));expect(await screen.findByRole('alert')).toHaveTextContent('امکان ورود یا تکمیل ثبت‌نام');expect(auth.closeAuthModal).not.toHaveBeenCalled();});

it('offers Google on login and signup without requiring email or password',async()=>{render(<AuthModal/>);fireEvent.click(screen.getByRole('button',{name:'ادامه با Google'}));await waitFor(()=>expect(auth.signInWithGoogle).toHaveBeenCalledTimes(1));expect(auth.signInWithPassword).not.toHaveBeenCalled();fireEvent.click(screen.getByRole('button',{name:'ساخت حساب'}));expect(screen.getByRole('button',{name:'ادامه با Google'})).toBeInTheDocument();});
it('shows an actionable Google error instead of closing the modal',async()=>{auth.signInWithGoogle.mockRejectedValueOnce(new Error('provider disabled'));render(<AuthModal/>);fireEvent.click(screen.getByRole('button',{name:'ادامه با Google'}));expect(await screen.findByRole('alert')).toHaveTextContent('اتصال به Google انجام نشد');expect(auth.closeAuthModal).not.toHaveBeenCalled();});
it('moves phone password registration into the create-account path',()=>{
 render(<AuthModal/>);
 fireEvent.click(screen.getByRole('button',{name:'ادامه با شماره موبایل'}));
 expect(screen.queryByRole('button',{name:'ثبت‌نام با رمز'})).not.toBeInTheDocument();
 expect(screen.getByRole('button',{name:'ورود با رمز'})).toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:'روش‌های دیگر ورود'}));
 fireEvent.click(screen.getByRole('button',{name:'ساخت حساب'}));
 fireEvent.click(screen.getByRole('button',{name:'ادامه با شماره موبایل'}));
 expect(screen.getByRole('heading',{name:'ساخت حساب با شمارهٔ موبایل'})).toBeInTheDocument();
 expect(screen.getByLabelText('رمز عبور موبایل')).toBeInTheDocument();
 expect(screen.getByLabelText('تکرار رمز عبور موبایل')).toBeInTheDocument();
 expect(screen.getByRole('button',{name:'ساخت حساب و تأیید شماره'})).toBeInTheDocument();
});
it('offers duplicate-email recovery and preserves the email without sending automatically',async()=>{
 auth.signUp.mockRejectedValueOnce({code:'user_already_exists',message:'User already registered'});
 render(<AuthModal/>);fireEvent.click(screen.getByRole('button',{name:'ساخت حساب'}));fill();
 fireEvent.change(screen.getByLabelText('تکرار رمز عبور'),{target:{value:'Orbit!Test2026'}});
 fireEvent.click(screen.getByRole('checkbox',{name:/می‌پذیرم/}));fireEvent.click(screen.getByRole('button',{name:'ساخت حساب کاربری'}));
 expect(await screen.findByRole('alert')).toHaveTextContent('قبلاً با این ایمیل ثبت‌نام شده');
 fireEvent.click(screen.getByRole('button',{name:'بازیابی رمز عبور با همین ایمیل'}));
 expect(screen.getByLabelText('آدرس ایمیل')).toHaveValue('person@example.com');
 expect(screen.getByRole('button',{name:'ارسال راهنمای بازیابی'})).toBeInTheDocument();
 expect(auth.resetPassword).not.toHaveBeenCalled();
});
