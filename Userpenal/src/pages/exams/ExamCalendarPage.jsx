import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, Download, ArrowRight, Search } from 'lucide-react';
import { createApiUrl } from '@/lib/api';

const formatCountdown = (targetMs, nowMs) => {
  const diff = Math.max(0, targetMs - nowMs);
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  return { days, hours, mins, secs, expired: targetMs <= nowMs };
};

const downloadIcsEvent = (title, description, dateValue) => {
  const start = new Date(dateValue);
  if (Number.isNaN(start.getTime())) return;
  const end = new Date(start.getTime() + 3600000 * 3);
  const fmt = (d) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//EducationPlatform//ExamCalendar//EN',
    'BEGIN:VEVENT',
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${title.replace(/[,;\n]/g, ' ')}`,
    `DESCRIPTION:${(description || 'Upcoming exam reminder').replace(/[,;\n]/g, ' ')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

export default function ExamCalendarPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const loadDates = async () => {
      try {
        const res = await fetch(createApiUrl('/exam-date')).then((r) => r.json());
        const list = res?.data || res?.dates || (Array.isArray(res) ? res : []);
        const normalized = list
          .map((item) => ({
            id: item._id,
            title: item.exam?.name || item.examName || item.title || 'Entrance Exam',
            label: item.eventName || item.label || item.type || 'Exam Date',
            date: item.examDate || item.date || item.startDate,
            examId: item.exam?._id || item.examId,
            description: item.description || item.notes || '',
          }))
          .filter((e) => e.date && !Number.isNaN(new Date(e.date).getTime()))
          .sort((a, b) => new Date(a.date) - new Date(b.date));
        setEvents(normalized);
      } catch {
        setEvents([]);
      } finally {
        setLoading(false);
      }
    };
    loadDates();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return events;
    return events.filter(
      (e) => e.title.toLowerCase().includes(q) || e.label.toLowerCase().includes(q)
    );
  }, [events, query]);

  const upcomingCount = events.filter((e) => new Date(e.date).getTime() >= now).length;

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <div className="bg-[#172554] px-4 py-10 text-white">
        <div className="mx-auto max-w-6xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-100">
            <Clock className="h-3.5 w-3.5" /> Live Countdown &amp; Calendar Export
          </div>
          <h1 className="mt-3 text-2xl font-bold sm:text-3xl">Exam Calendar &amp; Deadlines</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-blue-100">
            Track upcoming entrance exams in real time and export important dates directly to Google, Apple, or Outlook Calendar (.ics).
          </p>
        </div>
      </div>

      <div className="mx-auto -mt-5 max-w-6xl px-4">
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search exam name or event..."
              className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <span className="rounded-lg bg-blue-50 px-3 py-2 text-blue-700">
              {upcomingCount} Upcoming
            </span>
            <span className="rounded-lg bg-slate-100 px-3 py-2">
              {events.length} Total Events
            </span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            [1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-44 animate-pulse rounded-xl bg-white border border-slate-200" />
            ))
          ) : filtered.length === 0 ? (
            <div className="col-span-full rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <Calendar className="mx-auto h-10 w-10 text-slate-400" />
              <h3 className="mt-3 text-base font-semibold text-slate-900">No exam dates found</h3>
              <p className="mt-1 text-sm text-slate-500">
                Try another search or browse all available exams.
              </p>
              <Link
                to="/exams"
                className="mt-4 inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Explore Exams <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            </div>
          ) : (
            filtered.map((event) => {
              const cd = formatCountdown(new Date(event.date).getTime(), now);
              return (
                <div
                  key={event.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="rounded-md bg-orange-50 px-2.5 py-1 text-[11px] font-semibold text-orange-700">
                        {event.label}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        {new Date(event.date).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-bold text-slate-900">{event.title}</h3>
                    {event.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">{event.description}</p>
                    )}

                    <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                      {cd.expired ? (
                        <div className="col-span-4 rounded-lg bg-slate-100 py-2 text-xs font-semibold text-slate-500">
                          Event Passed
                        </div>
                      ) : (
                        [
                          { label: 'Days', value: cd.days },
                          { label: 'Hrs', value: cd.hours },
                          { label: 'Min', value: cd.mins },
                          { label: 'Sec', value: cd.secs },
                        ].map((unit) => (
                          <div key={unit.label} className="rounded-lg bg-slate-50 border border-slate-100 py-2">
                            <span className="block text-base font-bold text-slate-900">
                              {String(unit.value).padStart(2, '0')}
                            </span>
                            <span className="block text-[10px] font-medium uppercase text-slate-500">
                              {unit.label}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => downloadIcsEvent(event.title, event.description || event.label, event.date)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Download className="h-3.5 w-3.5" /> Add to Calendar
                    </button>
                    {event.examId && (
                      <Link
                        to={`/exams/${event.examId}`}
                        className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        Details
                      </Link>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
