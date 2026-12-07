# فعال‌سازی ورود و ساخت حساب با Google

دکمهٔ «ادامه با Google» در ورود و ساخت حساب از Supabase OAuth استفاده می‌کند؛ حساب جدید یا موجود را خود سرویس احراز هویت مدیریت می‌کند. رمز گوگل وارد سایت ما نمی‌شود. این پیاده‌سازی محدود به آدرس gmail.com نیست و حساب Google Workspace را هم پشتیبانی می‌کند.

برای فعال‌سازی واقعی، مالک پروژه باید:
1. در Google Cloud یک OAuth Client از نوع Web Application با consent screen مناسب ایجاد/تنظیم کند.
2. آدرس callback دقیق نمایش‌داده‌شده در Supabase بخش Authentication → Providers → Google را در Authorized redirect URIs گوگل وارد کند (معمولاً https://PROJECT.supabase.co/auth/v1/callback).
3. Client ID و Client Secret را فقط در تنظیمات Google Provider در Supabase ثبت و Provider را فعال کند. secret در VITE_*، سورس یا چت قرار نگیرد.
4. در Supabase URL Configuration، Site URL عملیاتی و Redirect URLs مجاز برنامه را تنظیم کند. برنامه به origin + BASE_URL بازمی‌گردد؛ برای GitHub Pages مسیر /kavoshgar-keyhan/ باید حفظ شود. آدرس دقیق پیش‌نمایش را جدا و موقت مجاز کنید؛ از wildcard وسیع در production اجتناب کنید.
5. اگر OAuth در حالت Testing است، حساب‌های آزمایشی مجاز در گوگل اضافه شوند. پیکربندی انتشار/دامنه و consent با سیاست‌های Google تطبیق داده شود.
6. با حساب جدید و موجود، انتخاب حساب، لغو اجازه، خروج و بازگشت و محیط موبایل تست end-to-end انجام شود؛ همچنین RLS حساب جدید بررسی شود.

این تنظیمات خارجی در این جلسه اجرا نشده‌اند؛ تست‌های mock فقط رفتار رابط را می‌سنجند. وجود دکمه تأیید اتصال موفق Google نیست. نیازی به دسترسی Gmail API یا اجازهٔ خواندن ایمیل‌های کاربر وجود ندارد.
