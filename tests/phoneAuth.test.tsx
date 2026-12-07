import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import PhoneAuth from '../components/auth/PhoneAuth';
import { latinDigits, normalizePhone } from '../utils/phoneAuth';
const auth=vi.hoisted(()=>({requestPhoneCode:vi.fn(),verifyPhoneCode:vi.fn(),phonePasswordAuth:vi.fn(),closeAuthModal:vi.fn()}));
vi.mock('../contexts/AuthContext',()=>({useAuth:()=>auth}));
beforeEach(()=>{vi.clearAllMocks();auth.requestPhoneCode.mockResolvedValue(undefined);auth.verifyPhoneCode.mockResolvedValue(undefined);});
afterEach(cleanup);
describe('phone authentication',()=>{
 it('normalizes Iranian, international and Persian digit input',()=>{expect(normalizePhone('۰۹۱۲۳۴۵۶۷۸۹')).toBe('+989123456789');expect(normalizePhone('00989123456789')).toBe('+989123456789');expect(normalizePhone('+32 470 12 34 56')).toBe('+32470123456');expect(normalizePhone('123')).toBeNull();expect(normalizePhone('+9809123456789')).toBeNull();expect(latinDigits('١٢۳')).toBe('123');});
 it('rejects an invalid number without sending SMS',()=>{render(<PhoneAuth onBack={vi.fn()}/>);fireEvent.click(screen.getByRole('button',{name:'دریافت کد پیامکی'}));expect(screen.getByRole('alert')).toBeInTheDocument();expect(auth.requestPhoneCode).not.toHaveBeenCalled();});
 it('sends the normalized number and only closes after verification',async()=>{render(<PhoneAuth onBack={vi.fn()}/>);fireEvent.change(screen.getByLabelText('شمارهٔ موبایل'),{target:{value:'09123456789'}});fireEvent.click(screen.getByRole('button',{name:'دریافت کد پیامکی'}));const input=await screen.findByLabelText('کد یک‌بارمصرف');expect(auth.requestPhoneCode).toHaveBeenCalledWith('+989123456789',true,undefined);expect(auth.closeAuthModal).not.toHaveBeenCalled();expect(screen.getByRole('button',{name:/ارسال مجدد تا/})).toBeDisabled();fireEvent.change(input,{target:{value:'۱۲۳۴۵۶'}});fireEvent.click(screen.getByRole('button',{name:'تأیید کد و ادامه'}));await waitFor(()=>expect(auth.verifyPhoneCode).toHaveBeenCalledWith('+989123456789','123456'));await waitFor(()=>expect(auth.closeAuthModal).toHaveBeenCalledTimes(1));});
 it('does not show a code step when sending SMS fails',async()=>{auth.requestPhoneCode.mockRejectedValue(new Error('provider unavailable'));render(<PhoneAuth onBack={vi.fn()}/>);fireEvent.change(screen.getByLabelText('شمارهٔ موبایل'),{target:{value:'09123456789'}});fireEvent.click(screen.getByRole('button',{name:'دریافت کد پیامکی'}));expect(await screen.findByRole('alert')).toHaveTextContent('ارسال پیامک انجام نشد');expect(screen.queryByLabelText('کد یک‌بارمصرف')).not.toBeInTheDocument();});
 it('retains the form on an expired code and allows editing the number',async()=>{auth.verifyPhoneCode.mockRejectedValue(new Error('expired'));render(<PhoneAuth onBack={vi.fn()}/>);fireEvent.change(screen.getByLabelText('شمارهٔ موبایل'),{target:{value:'09123456789'}});fireEvent.click(screen.getByRole('button',{name:'دریافت کد پیامکی'}));fireEvent.change(await screen.findByLabelText('کد یک‌بارمصرف'),{target:{value:'123456'}});fireEvent.click(screen.getByRole('button',{name:'تأیید کد و ادامه'}));expect(await screen.findByRole('alert')).toHaveTextContent('منقضی');expect(auth.closeAuthModal).not.toHaveBeenCalled();fireEvent.click(screen.getByRole('button',{name:'اصلاح شماره'}));expect(screen.getByLabelText('شمارهٔ موبایل')).toHaveValue('09123456789');});
});

it('supports phone/password sign in and sends a canonical number',async()=>{auth.phonePasswordAuth.mockResolvedValue({needsConfirmation:false});render(<PhoneAuth onBack={vi.fn()}/>);fireEvent.click(screen.getByRole('button',{name:'ورود با رمز'}));fireEvent.change(screen.getByLabelText('شمارهٔ موبایل'),{target:{value:'09123456789'}});fireEvent.change(screen.getByLabelText('رمز عبور موبایل'),{target:{value:'existing password'}});fireEvent.click(screen.getByRole('button',{name:'ورود با رمز عبور'}));await waitFor(()=>expect(auth.phonePasswordAuth).toHaveBeenCalledWith('+989123456789','existing password',false,undefined));});
it('requests phone recovery without creating an account and verifies recovery purpose',async()=>{render(<PhoneAuth onBack={vi.fn()}/>);fireEvent.click(screen.getByRole('button',{name:'بازیابی رمز'}));fireEvent.change(screen.getByLabelText('شمارهٔ موبایل'),{target:{value:'09123456789'}});fireEvent.click(screen.getByRole('button',{name:'دریافت کد پیامکی'}));fireEvent.change(await screen.findByLabelText('کد یک‌بارمصرف'),{target:{value:'123456'}});expect(auth.requestPhoneCode).toHaveBeenCalledWith('+989123456789',false,undefined);fireEvent.click(screen.getByRole('button',{name:'تأیید کد و ادامه'}));await waitFor(()=>expect(auth.verifyPhoneCode).toHaveBeenCalledWith('+989123456789','123456',true));expect(auth.closeAuthModal).not.toHaveBeenCalled();});

it('completes the phone signup UI through password, consent and OTP confirmation',async()=>{
 auth.phonePasswordAuth.mockResolvedValue({needsConfirmation:true});render(<PhoneAuth signup onBack={vi.fn()}/>);
 fireEvent.change(screen.getByLabelText('شمارهٔ موبایل'),{target:{value:'09123456789'}});
 fireEvent.change(screen.getByLabelText('رمز عبور موبایل'),{target:{value:'Orbit!Secure2026'}});
 fireEvent.change(screen.getByLabelText('نام',{exact:true}),{target:{value:'آرمان'}});fireEvent.change(screen.getByLabelText('نام خانوادگی'),{target:{value:'آزمایشی'}});
 fireEvent.change(screen.getByLabelText('تکرار رمز عبور موبایل'),{target:{value:'Orbit!Secure2026'}});
 fireEvent.click(screen.getByRole('checkbox',{name:/می‌پذیرم/}));
 fireEvent.click(screen.getByRole('button',{name:'ساخت حساب و تأیید شماره'}));
 fireEvent.change(await screen.findByLabelText('کد یک‌بارمصرف'),{target:{value:'123456'}});
 expect(auth.phonePasswordAuth).toHaveBeenCalledWith('+989123456789','Orbit!Secure2026',true,undefined,{firstName:'آرمان',lastName:'آزمایشی'});
 expect(auth.closeAuthModal).not.toHaveBeenCalled();
 fireEvent.click(screen.getByRole('button',{name:'تأیید کد و ادامه'}));await waitFor(()=>expect(auth.closeAuthModal).toHaveBeenCalledTimes(1));
});
it('offers recovery for an explicit duplicate phone registration',async()=>{
 auth.phonePasswordAuth.mockRejectedValueOnce({code:'phone_exists',message:'User already registered'});
 const recover=vi.fn();render(<PhoneAuth signup onBack={vi.fn()} onRecovery={recover}/>);
 fireEvent.change(screen.getByLabelText('شمارهٔ موبایل'),{target:{value:'09123456789'}});
 fireEvent.change(screen.getByLabelText('رمز عبور موبایل'),{target:{value:'Orbit!Secure2026'}});
 fireEvent.change(screen.getByLabelText('نام',{exact:true}),{target:{value:'آرمان'}});fireEvent.change(screen.getByLabelText('نام خانوادگی'),{target:{value:'آزمایشی'}});
 fireEvent.change(screen.getByLabelText('تکرار رمز عبور موبایل'),{target:{value:'Orbit!Secure2026'}});
 fireEvent.click(screen.getByRole('checkbox',{name:/می‌پذیرم/}));fireEvent.click(screen.getByRole('button',{name:'ساخت حساب و تأیید شماره'}));
 expect(await screen.findByRole('alert')).toHaveTextContent('قبلاً با این شماره تلفن ثبت‌نام شده');
 fireEvent.click(screen.getByRole('button',{name:'بازیابی رمز با همین شماره'}));expect(recover).toHaveBeenCalledWith('+989123456789');expect(auth.requestPhoneCode).not.toHaveBeenCalled();
});
