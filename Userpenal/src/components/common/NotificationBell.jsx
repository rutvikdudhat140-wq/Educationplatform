import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Calendar, Newspaper, CheckCheck, ArrowRight, X } from 'lucide-react';
import { createApiUrl } from '@/lib/api';

const READ_STORAGE_KEY = 'edu_read_notifications_v1';

const getReadIds = () => {
  try {
    return new Set(JSON.parse(localStorage.getItem(READ_STORAGE_KEY) || '[]'));
  } catch {
    return new Set();
  }
};

const saveReadIds = (set) => {
  try {
    localStorage.setItem(READ_STORAGE_KEY, JSON.stringify([...set].slice(-100)));
  } catch {
    // ignore storage quota errors
  }
};

export default function NotificationBell({ className = '' }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [readIds, setReadIds] = useState(() => getReadIds());
  const containerRef = useRef(null);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const [alertsRes, datesRes] = await Promise.allSettled([
          fetch(createApiUrl('/education-alerts')).then((r) => r.json()),
          fetch(createApiUrl('/exam-date')).then((r) => r.json()),
        ]);

        const list = [];

        if (alertsRes.status === 'fulfilled') {
          const alerts = alertsRes.value?.data || alertsRes.value?.alerts || (Array.isArray(alertsRes.value) ? alertsRes.value : []);
          alerts.slice(0, 6).forEach((a) => {
            list.push({
              id: `alert-${a._id || a.title}`,
              type: 'alert',
              title: a.title || a.heading || 'Education Alert',
              subtitle: a.description || a.message || 'New update published',
              date: a.createdAt || a.date,
              to: '/education-alerts',
            });
          });
        }

        if (datesRes.status === 'fulfilled') {
          const dates = datesRes.value?.data || datesRes.value?.dates || (Array.isArray(datesRes.value) ? datesRes.value : []);
          const now = Date.now();
          dates
            .filter((d) => {
              const t = new Date(d.examDate || d.date || d.startDate).getTime();
              return !Number.isNaN(t) && t >= now - 86400000;
            })
            .slice(0, 4)
            .forEach((d) => {
              list.push({
                id: `exam-${d._id || d.title}`,
                type: 'exam',
                title: d.exam?.name || d.examName || d.title || 'Upcoming Exam Date',
                subtitle: d.eventName || d.label || 'Deadline / Exam reminder',
                date: d.examDate || d.date || d.startDate,
                to: '/exam-calendar',
              });
            });
        }

        setItems(list);
      } catch {
        // silent fallback
      }
    };

    fetchNotifications();
  }, []);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const unreadCount = items.filter((i) => !readIds.has(i.id)).length;

  const markAllRead = () => {
    const next = new Set(readIds);
    items.forEach((i) => next.add(i.id));
    setReadIds(next);
    saveReadIds(next);
  };

  const markOneRead = (id) => {
    const next = new Set(readIds);
    next.add(id);
    setReadIds(next);
    saveReadIds(next);
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifications"
        className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 hover:text-blue-600"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-bold text-white shadow-sm">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-50 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl sm:w-96">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Notifications</h3>
              <p className="text-[11px] text-slate-500">
                {unreadCount > 0 ? `${unreadCount} unread updates` : 'All caught up'}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-blue-600 hover:bg-blue-50"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark read
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {items.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-slate-500">
                No new alerts or exam reminders right now.
              </div>
            ) : (
              items.map((item) => {
                const isUnread = !readIds.has(item.id);
                const Icon = item.type === 'exam' ? Calendar : Newspaper;
                return (
                  <Link
                    key={item.id}
                    to={item.to}
                    onClick={() => {
                      markOneRead(item.id);
                      setOpen(false);
                    }}
                    className={`flex items-start gap-3 px-4 py-3 transition-colors hover:bg-slate-50 ${
                      isUnread ? 'bg-blue-50/40' : ''
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        item.type === 'exam'
                          ? 'bg-orange-50 text-orange-600'
                          : 'bg-blue-50 text-blue-600'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-xs font-semibold text-slate-900">{item.title}</p>
                        {isUnread && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-600" />}
                      </div>
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500">{item.subtitle}</p>
                      {item.date && (
                        <p className="mt-1 text-[10px] font-medium text-slate-400">
                          {new Date(item.date).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                      )}
                    </div>
                  </Link>
                );
              })
            )}
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-2.5 text-xs font-semibold">
            <Link to="/exam-calendar" onClick={() => setOpen(false)} className="text-orange-600 hover:underline">
              Exam Calendar
            </Link>
            <Link
              to="/education-alerts"
              onClick={() => setOpen(false)}
              className="inline-flex items-center text-blue-600 hover:underline"
            >
              All Alerts <ArrowRight className="ml-1 h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
