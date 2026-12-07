import {afterEach,expect,it} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {passwordError,passwordStrength} from '../utils/authValidation';
import PasswordInput from '../components/auth/PasswordInput';
import PasswordStrength from '../components/auth/PasswordStrength';
afterEach(cleanup);
it('requires uppercase, digit and symbol in addition to the existing length limit',()=>{
 expect(passwordError('UPPERCASE123!')).toContain('حرف کوچک');
 expect(passwordError('longlowercase1!')).toContain('حرف بزرگ');
 expect(passwordError('LongWithoutDigit!')).toContain('عدد');
 expect(passwordError('LongPassword123')).toContain('نماد');
 expect(passwordError('Orbit!Secure2026')).toBe('');
 expect(passwordStrength('')).toBe(0);expect(passwordStrength('abc')).toBe(1);expect(passwordStrength('LongPassword123')).toBe(2);expect(passwordStrength('Orbit!Secure2026')).toBe(3);
});
it('lets confirmation visibility change without submitting a form',()=>{
 render(<><label htmlFor="confirmation">تکرار رمز</label><PasswordInput id="confirmation" value="Orbit!Secure2026" onChange={()=>{}} disabled={false} label="تکرار رمز"/></>);
 expect(screen.getByLabelText('تکرار رمز')).toHaveAttribute('type','password');fireEvent.click(screen.getByRole('button',{name:'نمایش تکرار رمز'}));expect(screen.getByLabelText('تکرار رمز')).toHaveAttribute('type','text');fireEvent.click(screen.getByRole('button',{name:'پنهان کردن تکرار رمز'}));expect(screen.getByLabelText('تکرار رمز')).toHaveAttribute('type','password');
});
it('shows strength as text rather than relying on color alone',()=>{render(<PasswordStrength value="Orbit!Secure2026"/>);expect(screen.getByRole('status')).toHaveTextContent('قوی');});
