export function normalizeEmail(value: string) { return value.trim().toLowerCase(); }
export function validEmail(value: string) {
  const email=normalizeEmail(value);
  return email.length<=254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
// Long passphrases are accepted; do not trim or silently truncate passwords.
export function passwordError(value: string) {
  if (value.length<12) return 'رمز عبور باید حداقل ۱۲ نویسه باشد؛ یک عبارت طولانی و منحصربه‌فرد انتخاب کنید.';
  if (new TextEncoder().encode(value).length>72) return 'رمز عبور نباید بیش از ۷۲ بایت باشد؛ برای متن فارسی، تعداد نویسهٔ کمتری انتخاب کنید.';
  if (!/[a-z]/.test(value)) return 'رمز عبور باید حداقل یک حرف کوچک انگلیسی داشته باشد (a–z).';
  if (!/[A-Z]/.test(value)) return 'رمز عبور باید حداقل یک حرف بزرگ انگلیسی داشته باشد (A–Z).';
  if (!/[0-9]/.test(value)) return 'رمز عبور باید حداقل یک عدد انگلیسی داشته باشد (0–9).';
  if (!/[^\p{L}\p{N}\s]/u.test(value)) return 'رمز عبور باید حداقل یک نماد مانند ! یا @ داشته باشد.';
  if (/^(.)\1+$/.test(value)||/^(123456|password|qwerty)/i.test(value)) return 'یک رمز عبور غیرقابل‌حدس‌تر انتخاب کنید.';
  return '';
}

export function passwordChecks(value:string){return [
 {label:'حداقل ۱۲ نویسه',met:value.length>=12},
 {label:'حرف کوچک انگلیسی (a–z)',met:/[a-z]/.test(value)},
 {label:'حرف بزرگ انگلیسی (A–Z)',met:/[A-Z]/.test(value)},
 {label:'عدد انگلیسی (0–9)',met:/[0-9]/.test(value)},
 {label:'نماد مانند ! یا @',met:/[^\p{L}\p{N}\s]/u.test(value)},
 ];}
export function passwordStrength(value:string):0|1|2|3{
 if(!value)return 0;
 if(!passwordError(value))return 3;
 return passwordChecks(value).filter(c=>c.met).length>=3?2:1;
}
