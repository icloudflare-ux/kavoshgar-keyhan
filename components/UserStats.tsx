import React, { useEffect, useState } from 'react';
import { Clock3, CalendarDays, Sparkles } from 'lucide-react';

// Only show values measured on this device, not fabricated audience counters.
const UserStats: React.FC = () => {
  const [startedAt] = useState(() => Date.now());
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  const elapsed = Math.max(0, Math.floor((now.getTime() - startedAt) / 1000));
  const session = [Math.floor(elapsed / 3600), Math.floor(elapsed / 60) % 60, elapsed % 60]
    .map(value => String(value).padStart(2, '0')).join(':');
  const date = new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'long', year: 'numeric' }).format(now);
  return <div className="celestial-statusbar">
    <div className="celestial-status-inner">
      <div className="celestial-status-intro"><span className="celestial-status-dot"/><span>جهانی برای کشف و یادگیری</span><span className="celestial-beta"><Sparkles size={12}/>نسخهٔ آزمایشی</span></div>
      <div className="celestial-status-meta"><span className="celestial-date"><CalendarDays size={14}/>{date}</span><span><Clock3 size={14}/><span className="celestial-session-label">مدت حضور</span><time dir="ltr">{session}</time></span></div>
    </div>
  </div>;
};
export default UserStats;
