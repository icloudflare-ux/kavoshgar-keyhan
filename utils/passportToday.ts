import {moonInScorpio} from './scorpioWindows';
const rulers=['شمس (خورشید)','قمر (ماه)','مریخ','عطارد','مشتری','زهره','زحل'];
export const dailyReflections=[
 'امروز چند دقیقه برای نگاه‌کردن به آسمان و آرام‌کردن ذهن کنار بگذار؛ لازم نیست پاسخ همه‌چیز را همین حالا بدانی.',
 'یک کار کوچک و قابل انجام برای خودت انتخاب کن؛ قدم‌های پیوسته از تصمیم‌های بزرگِ بی‌عمل ارزشمندترند.',
 'به حرف کسی که دوستش داری با حوصله گوش بده؛ گاهی توجه، بهترین هدیه است.',
 'کنجکاوی را دنبال کن؛ دربارهٔ یکی از اجرام آسمانی چیزی تازه بخوان و آن را با دیگری در میان بگذار.',
 'میان کارها مکث کوتاهی بگذار؛ استراحت بخشی از مسیر است، نه فاصله‌گرفتن از آن.',
 'یک تجربهٔ خوب امروز را یادداشت کن؛ دیدن جزئیات کوچک، نگاه تازه‌ای به روزمرگی می‌دهد.',
 'چیزی را که در اختیار توست از چیزی که نیست جدا کن و انرژی‌ات را صرف یک اقدام روشن کن.',
];
export function passportToday(now:Date,zone:string){
 const date=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 const get=(key:string)=>date.find(p=>p.type===key)!.value;
 const key=`${get('year')}-${get('month')}-${get('day')}`;
 const day=new Date(`${key}T12:00:00Z`).getUTCDay();
 return {key,ruler:rulers[day],sign:moonInScorpio(now,'sign'),constellation:moonInScorpio(now,'constellation'),reflection:dailyReflections[Math.floor(Date.parse(key+'T12:00:00Z')/86400000)%dailyReflections.length]};
}
