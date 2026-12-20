import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, FileText, Award, Compass, ArrowRight } from 'lucide-react';
import { createApiUrl } from '@/lib/api';

const STAGES = ['Submitted', 'Under Review', 'Approved'];

const getStageIndex = (status) => {
  const s = String(status || '').toLowerCase();
  if (s.includes('approve') || s.includes('accept') || s.includes('complete') || s.includes('confirm')) return 2;
  if (s.includes('review') || s.includes('progress') || s.includes('contact') || s.includes('shortlist')) return 1;
  return 0;
};

export default function ApplicationTracker() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('userToken');
    if (!token) {
      setLoading(false);
      return;
    }
    const headers = { Authorization: `Bearer ${token}` };

    const load = async () => {
      try {
        const [admRes, schRes, counRes] = await Promise.allSettled([
          fetch(createApiUrl('/admissions/my'), { headers }).then((r) => r.json()),
          fetch(createApiUrl('/scholarships/my/applications'), { headers }).then((r) => r.json()),
          fetch(createApiUrl('/counselling/my'), { headers }).then((r) => r.json()),
        ]);

        const combined = [];

        if (admRes.status === 'fulfilled') {
          const list = admRes.value?.data?.admissions || admRes.value?.data || [];
          list.slice(0, 3).forEach((a) => {
            combined.push({
              id: `adm-${a._id}`,
              type: 'Admission',
              title: a.college?.name || a.collegeName || a.courseName || 'Admission Application',
              status: a.status || 'Pending',
              date: a.createdAt,
              icon: FileText,
              to: '/my-applications',
            });
          });
        }

        if (schRes.status === 'fulfilled') {
          const list = schRes.value?.data?.applications || schRes.value?.data?.data || schRes.value?.data || [];
          list.slice(0, 3).forEach((s) => {
            combined.push({
              id: `sch-${s._id}`,
              type: 'Scholarship',
              title: s.scholarship?.title || s.scholarshipName || 'Scholarship Application',
              status: s.status || 'Pending',
              date: s.createdAt,
              icon: Award,
              to: '/my-scholarships',
            });
          });
        }

        if (counRes.status === 'fulfilled') {
          const list = counRes.value?.data?.requests || counRes.value?.data || [];
          list.slice(0, 3).forEach((c) => {
            combined.push({
              id: `coun-${c._id}`,
              type: 'Counselling',
              title: c.topic || c.course || 'Counselling Session',
              status: c.status || 'Pending',
              date: c.createdAt,
              icon: Compass,
              to: '/my-counselling',
            });
          });
        }

        setItems(combined);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  if (loading) {
    return (
      <div className="rounded-md border border-line bg-white p-4">
        <div className="h-24 animate-pulse rounded bg-slate-100" />
      </div>
    );
  }

  return (
    <div className="rounded-md border border-line bg-white p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-ink">Application Status Tracker</h2>
          <p className="text-xs text-ink-muted">Live timeline of your Admissions, Scholarships &amp; Counselling</p>
        </div>
        <Link to="/my-applications" className="inline-flex items-center text-xs font-semibold text-brand hover:underline">
          View All <ArrowRight className="ml-1 h-3.5 w-3.5" />
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="rounded-md border border-dashed border-slate-200 py-6 text-center text-xs text-ink-muted">
          No active applications yet. Start applying to track your progress live here.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const stageIdx = getStageIndex(item.status);
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                to={item.to}
                className="block rounded-lg border border-slate-200 p-3.5 transition-colors hover:border-blue-300 hover:bg-blue-50/20"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-blue-50 text-brand">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-ink">{item.title}</p>
                      <p className="text-[11px] text-ink-muted">
                        {item.type} • {item.date ? new Date(item.date).toLocaleDateString('en-IN') : 'Recent'}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold capitalize text-slate-700">
                    {item.status}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2">
                  {STAGES.map((stage, i) => {
                    const done = i <= stageIdx;
                    return (
                      <div key={stage} className="space-y-1">
                        <div className={`h-1.5 rounded-full ${done ? 'bg-blue-600' : 'bg-slate-200'}`} />
                        <div className="flex items-center gap-1 text-[10px] font-medium text-slate-600">
                          {done ? (
                            <CheckCircle2 className="h-3 w-3 text-blue-600" />
                          ) : (
                            <Clock className="h-3 w-3 text-slate-400" />
                          )}
                          <span>{stage}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
