export const captchaSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY || '';
export function captchaOptions(token?:string):{captchaToken?:string}{
  if(captchaSiteKey&&!token)throw new Error('لطفاً تأیید امنیتی کپچا را کامل کنید.');
  return token?{captchaToken:token}:{};
}
