import { useAuth } from '../../contexts/AuthContext';
export default function PricingSection(){
 const {isAuthenticated,openAuthModal}=useAuth();
 return <section className="py-16 text-center" dir="rtl"><h2 className="text-3xl mb-4">همهٔ ابزارها، بدون قفل اشتراک</h2><p className="text-slate-300 leading-8">ابزارهای سایت و کتابخانه به اشتراک پولی نیاز ندارند. برای ذخیرهٔ پروفایل و تحلیل آنلاین وارد حساب شوید. سهمیهٔ مصرف و دسترس‌بودن سرویس همچنان اعمال می‌شود.</p>{!isAuthenticated&&<button type="button" onClick={openAuthModal} className="mt-6 rounded-xl border border-slate-500 px-6 py-3">ورود یا ساخت حساب رایگان</button>}</section>;
}
