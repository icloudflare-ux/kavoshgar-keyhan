// Only expose an allowlisted diagnostic, never provider response bodies,
// addresses, tokens, URLs or messages that disclose account existence.
export function authErrorMessage(cause:unknown):string {
 const value=cause as {code?:unknown;message?:unknown}|null;
 const code=typeof value?.code==='string'?value.code:'';
 const message=typeof value?.message==='string'?value.message:'';
 const diagnostics:Record<string,string>={
  captcha_failed:'تأیید کپچا توسط سرویس پذیرفته نشد. کپچا را دوباره انجام دهید؛ اگر تکرار شد، تنظیم Secret کپچا در سرویس احراز هویت باید بررسی شود. [captcha_failed]',
  over_email_send_rate_limit:'سقف ارسال ایمیل سرویس پر شده است. فعلاً دوباره درخواست ندهید؛ سهمیه و تنظیمات ارسال ایمیل باید بررسی شود. [over_email_send_rate_limit]',
  over_request_rate_limit:'تعداد درخواست‌ها بیش از حد مجاز است. کمی بعد دوباره تلاش کنید. [over_request_rate_limit]',
  signup_disabled:'ساخت حساب جدید در تنظیمات سرویس غیرفعال است. [signup_disabled]',
  email_provider_disabled:'ثبت‌نام با ایمیل در تنظیمات سرویس غیرفعال است. [email_provider_disabled]',
  email_address_not_authorized:'سرویس ارسال ایمیل برای این مقصد مجاز نیست. مدیر باید محدودیت ارسال و SMTP را بررسی کند. [email_address_not_authorized]',
  email_address_invalid:'آدرس ایمیل از طرف سرویس پذیرفته نشد؛ نگارش آن را بررسی کنید. [email_address_invalid]',
  weak_password:'رمز عبور با سیاست امنیتی سرویس سازگار نیست؛ رمز قوی‌تر و منحصربه‌فرد انتخاب کنید. [weak_password]',
  unexpected_failure:'خطای داخلی سرویس احراز هویت رخ داد؛ مدیر باید Auth Logs را بررسی کند. [unexpected_failure]',
 };
 if(diagnostics[code])return diagnostics[code];
 if(/captcha/i.test(message))return diagnostics.captcha_failed;
 if(/Invalid login credentials|Email not confirmed|already registered/i.test(message))return 'امکان ورود یا تکمیل ثبت‌نام با این اطلاعات نیست؛ اطلاعات و پیام تأیید را بررسی کنید.';
 if(/rate|too many/i.test(message))return 'تعداد درخواست‌ها زیاد است؛ کمی بعد دوباره تلاش کنید.';
 if(/پیکربندی/.test(message))return 'سرویس ورود هنوز پیکربندی نشده است.';
 return 'انجام درخواست ممکن نشد. اتصال خود را بررسی کنید؛ در صورت تکرار، مدیر باید Auth Logs را بررسی کند.';
}

export function isDuplicateRegistration(cause:unknown):boolean {
 const value=cause as {code?:unknown;message?:unknown}|null;
 return ['user_already_exists','email_exists','phone_exists'].includes(String(value?.code||'')) ||
  (typeof value?.message==='string'&&/\b(user already registered|email already registered|phone(?: number)? already registered|user already exists)\b/i.test(value.message));
}
