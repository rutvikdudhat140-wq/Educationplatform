import { useEffect, useState, useCallback, useMemo } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Building2,
  GraduationCap,
  BookOpen,
  Briefcase,
  CheckSquare,
  Users,
  Wallet,
  MonitorPlay,
  Newspaper,
  Bell,
  HelpCircle,
  Trophy,
  Star,
  BarChart3,
  Award,
  FileText,
  Calendar,
  Clock,
  RefreshCw,
  ArrowUpRight,
  ArrowRight,
  TrendingUp,
  Layers,
  Activity,
  ShieldCheck,
  Sparkles,
  Plus,
} from 'lucide-react';

const extractCountAndItems = (res) => {
  if (!res || res.status !== 'fulfilled') return { count: 0, items: [], ok: false };
  const payload = res.value?.data;
  if (Array.isArray(payload)) return { count: payload.length, items: payload, ok: true };
  if (Array.isArray(payload?.data)) {
    return {
      count: payload.total ?? payload.pagination?.total ?? payload.count ?? payload.data.length,
      items: payload.data,
      ok: true,
    };
  }
  const arrayKey = [
    'colleges',
    'universities',
    'courses',
    'careers',
    'exams',
    'scholarships',
    'onlineCourses',
    'loans',
    'updates',
    'alerts',
    'rankings',
    'reviews',
    'questions',
    'admissions',
    'requests',
    'applications',
    'enrollments',
    'certificates',
    'cutoffs',
    'sessions',
    'dates',
    'items',
    'results',
  ].find((k) => Array.isArray(payload?.[k]));

  if (arrayKey) {
    return {
      count: payload.total ?? payload.pagination?.total ?? payload.count ?? payload[arrayKey].length,
      items: payload[arrayKey],
      ok: true,
    };
  }

  if (typeof payload?.total === 'number') return { count: payload.total, items: [], ok: true };
  if (typeof payload?.count === 'number') return { count: payload.count, items: [], ok: true };
  return { count: 0, items: [], ok: true };
};

const formatDate = (value) => {
  if (!value) return 'Recent';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recent';
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

const StatusBadge = ({ status }) => {
  const s = String(status || 'pending').toLowerCase();
  const styles =
    s.includes('approve') || s.includes('complete') || s.includes('confirm') || s.includes('accept') || s.includes('active')
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : s.includes('reject') || s.includes('cancel') || s.includes('fail')
      ? 'bg-rose-50 text-rose-700 border-rose-200'
      : s.includes('review') || s.includes('progress') || s.includes('contact')
      ? 'bg-blue-50 text-blue-700 border-blue-200'
      : 'bg-amber-50 text-amber-700 border-amber-200';

  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold capitalize ${styles}`}>
      {status || 'Pending'}
    </span>
  );
};

const PrimaryKpiCard = ({ title, value, subtitle, icon: Icon, gradient, to, loading }) => (
  <Link to={to} className="block group">
    <Card className="relative h-full overflow-hidden border border-slate-200/70 bg-white shadow-[0_4px_20px_-6px_rgba(15,23,42,0.06)] transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_12px_32px_-8px_rgba(15,23,42,0.12)]">
      <div className={`absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br ${gradient} opacity-[0.12] blur-2xl transition-transform duration-500 group-hover:scale-125`} />
      <CardHeader className="relative z-10 flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-[0.8125rem] font-semibold uppercase tracking-wide text-ink-muted">
          {title}
        </CardTitle>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} text-white shadow-md transition-transform duration-300 group-hover:scale-105`}>
          <Icon className="h-5 w-5" />
        </div>
      </CardHeader>
      <CardContent className="relative z-10 pt-1">
        {loading ? (
          <div className="h-9 w-20 animate-pulse rounded-lg bg-slate-200" />
        ) : (
          <div className="text-3xl font-bold tracking-tight text-ink">{value.toLocaleString()}</div>
        )}
        <div className="mt-3 flex items-center justify-between text-xs">
          <span className="font-medium text-ink-muted">{subtitle}</span>
          <span className="inline-flex items-center font-semibold text-brand transition-transform duration-200 group-hover:translate-x-0.5">
            Manage <ArrowUpRight className="ml-0.5 h-3.5 w-3.5" />
          </span>
        </div>
      </CardContent>
    </Card>
  </Link>
);

const MiniStatCard = ({ title, value, icon: Icon, color, to, loading }) => (
  <Link to={to} className="group block">
    <Card className="h-full border border-slate-200/70 bg-white transition-all duration-200 hover:border-slate-300 hover:shadow-md">
      <CardContent className="flex items-center justify-between p-4">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-ink-muted">{title}</p>
          {loading ? (
            <div className="mt-1.5 h-7 w-14 animate-pulse rounded bg-slate-200" />
          ) : (
            <p className="mt-1 text-2xl font-bold tracking-tight text-ink">{value.toLocaleString()}</p>
          )}
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${color} transition-transform duration-200 group-hover:scale-105`}>
          <Icon className="h-5 w-5" />
        </div>
      </CardContent>
    </Card>
  </Link>
);

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [stats, setStats] = useState({
    colleges: 0,
    universities: 0,
    courses: 0,
    careers: 0,
    exams: 0,
    examSessions: 0,
    examDates: 0,
    cutoffs: 0,
    rankings: 0,
    reviews: 0,
    scholarships: 0,
    scholarshipApps: 0,
    onlineCourses: 0,
    enrollments: 0,
    certificates: 0,
    loans: 0,
    updates: 0,
    alerts: 0,
    questions: 0,
    admissions: 0,
    counselling: 0,
  });
  const [apiHealth, setApiHealth] = useState({ ok: true, reached: 0, total: 0 });
  const [recentCounselling, setRecentCounselling] = useState([]);
  const [recentAdmissions, setRecentAdmissions] = useState([]);

  const fetchDashboardData = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);

    const token = localStorage.getItem('adminToken');
    const authConfig = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

    const requests = [
      ['colleges', axios.get('/api/college')],
      ['universities', axios.get('/api/university')],
      ['courses', axios.get('/api/course')],
      ['careers', axios.get('/api/career')],
      ['exams', axios.get('/api/exam')],
      ['examSessions', axios.get('/api/exam-session')],
      ['examDates', axios.get('/api/exam-date')],
      ['cutoffs', axios.get('/api/cutoffs')],
      ['rankings', axios.get('/api/rankings')],
      ['reviews', axios.get('/api/reviews')],
      ['scholarships', axios.get('/api/scholarships')],
      ['scholarshipApps', axios.get('/api/admin/scholarship-applications', authConfig)],
      ['onlineCourses', axios.get('/api/online-courses')],
      ['enrollments', axios.get('/api/admin/online-course-enrollments', authConfig)],
      ['certificates', axios.get('/api/admin/online-course-certificates', authConfig)],
      ['loans', axios.get('/api/education-loan')],
      ['updates', axios.get('/api/education-updates')],
      ['alerts', axios.get('/api/education-alerts')],
      ['questions', axios.get('/api/questions')],
      ['admissions', axios.get('/api/admin/admissions', authConfig)],
      ['counselling', axios.get('/api/admin/counselling', authConfig)],
    ];

    const settled = await Promise.allSettled(requests.map(([, p]) => p));

    const nextStats = {};
    let reached = 0;

    settled.forEach((result, idx) => {
      const key = requests[idx][0];
      const parsed = extractCountAndItems(result);
      nextStats[key] = parsed.count;
      if (parsed.ok) reached += 1;

      if (key === 'counselling') {
        setRecentCounselling(parsed.items.slice(0, 6));
      }
      if (key === 'admissions') {
        setRecentAdmissions(parsed.items.slice(0, 6));
      }
    });

    setStats(nextStats);
    setApiHealth({ ok: reached > 0, reached, total: requests.length });
    setLastUpdated(new Date());
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    fetchDashboardData(false);
  }, [fetchDashboardData]);

  const totalRecords = useMemo(
    () => Object.values(stats).reduce((sum, n) => sum + (Number(n) || 0), 0),
    [stats]
  );

  const chartData = useMemo(() => {
    const items = [
      { label: 'Colleges', value: stats.colleges, color: 'bg-emerald-500' },
      { label: 'Universities', value: stats.universities, color: 'bg-blue-500' },
      { label: 'Courses', value: stats.courses, color: 'bg-indigo-500' },
      { label: 'Careers', value: stats.careers, color: 'bg-violet-500' },
      { label: 'Exams', value: stats.exams, color: 'bg-amber-500' },
      { label: 'Scholarships', value: stats.scholarships, color: 'bg-teal-500' },
      { label: 'Online Courses', value: stats.onlineCourses, color: 'bg-cyan-500' },
      { label: 'Loans', value: stats.loans, color: 'bg-rose-500' },
      { label: 'Updates & Alerts', value: stats.updates + stats.alerts, color: 'bg-orange-500' },
      { label: 'Q&A Questions', value: stats.questions, color: 'bg-slate-600' },
    ];
    const maxVal = Math.max(1, ...items.map((i) => i.value));
    return items.map((i) => ({ ...i, pct: Math.round((i.value / maxVal) * 100) }));
  }, [stats]);

  const moduleGroups = [
    {
      title: 'Academic Institutions',
      description: 'Core education directory and programs',
      accent: 'text-emerald-600 bg-emerald-50',
      modules: [
        { label: 'Colleges', count: stats.colleges, icon: Building2, to: '/admin/college/list' },
        { label: 'Universities', count: stats.universities, icon: GraduationCap, to: '/admin/univercity/list' },
        { label: 'Courses', count: stats.courses, icon: BookOpen, to: '/admin/course/list' },
        { label: 'Careers', count: stats.careers, icon: Briefcase, to: '/admin/career/list' },
        { label: 'College Reviews', count: stats.reviews, icon: Star, to: '/admin/college/reviews' },
        { label: 'Rankings', count: stats.rankings, icon: Trophy, to: '/admin/ranking/list' },
      ],
    },
    {
      title: 'Exams & Predictions',
      description: 'Entrance exams, schedules, and cutoffs',
      accent: 'text-amber-600 bg-amber-50',
      modules: [
        { label: 'Exams', count: stats.exams, icon: CheckSquare, to: '/admin/exam/list' },
        { label: 'Exam Sessions', count: stats.examSessions, icon: Clock, to: '/admin/exam-session/list' },
        { label: 'Exam Dates', count: stats.examDates, icon: Calendar, to: '/admin/exam-date/list' },
        { label: 'Cutoffs & Predictors', count: stats.cutoffs, icon: BarChart3, to: '/admin/prediction-management' },
      ],
    },
    {
      title: 'Learning & Finance',
      description: 'Online courses, scholarships, and loans',
      accent: 'text-blue-600 bg-blue-50',
      modules: [
        { label: 'Online Courses', count: stats.onlineCourses, icon: MonitorPlay, to: '/admin/online-courses' },
        { label: 'Enrollments', count: stats.enrollments, icon: Users, to: '/admin/online-course-enrollments' },
        { label: 'Certificates', count: stats.certificates, icon: Award, to: '/admin/online-course-certificates' },
        { label: 'Scholarships', count: stats.scholarships, icon: Wallet, to: '/admin/scholarships' },
        { label: 'Scholarship Apps', count: stats.scholarshipApps, icon: FileText, to: '/admin/scholarship-applications' },
        { label: 'Education Loans', count: stats.loans, icon: Wallet, to: '/admin/education-loans' },
      ],
    },
    {
      title: 'Students & Updates',
      description: 'Admissions, counselling, alerts, and Q&A',
      accent: 'text-violet-600 bg-violet-50',
      modules: [
        { label: 'Admissions', count: stats.admissions, icon: BookOpen, to: '/admin/admissions' },
        { label: 'Counselling', count: stats.counselling, icon: Users, to: '/admin/counselling' },
        { label: 'Education Updates', count: stats.updates, icon: Newspaper, to: '/admin/education-updates' },
        { label: 'Alerts', count: stats.alerts, icon: Bell, to: '/admin/education-alerts' },
        { label: 'Q&A Forum', count: stats.questions, icon: HelpCircle, to: '/admin/qa' },
      ],
    },
  ];

  return (
    <div className="space-y-8 pb-8 animate-fade-up">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 p-6 text-white shadow-xl md:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-cyan-500/15 blur-3xl" />

        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              {apiHealth.ok
                ? `Live Command Center • ${apiHealth.reached}/${apiHealth.total} Modules Connected`
                : 'Connecting to API...'}
            </div>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
              Education Platform Overview
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
              Manage colleges, universities, exams, scholarships, online courses, admissions, and counselling from one unified dashboard.
              {lastUpdated && (
                <span className="ml-2 text-slate-400">
                  Last synced: {lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="outline"
              onClick={() => fetchDashboardData(true)}
              disabled={refreshing}
              className="border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white"
            >
              <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </Button>
            <Link to="/admin/college/list">
              <Button className="bg-emerald-500 text-white hover:bg-emerald-600 shadow-lg shadow-emerald-900/30">
                <Plus className="mr-1.5 h-4 w-4" />
                Colleges
              </Button>
            </Link>
            <Link to="/admin/exam/list">
              <Button variant="outline" className="border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white">
                <Sparkles className="mr-1.5 h-4 w-4" />
                Exams
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Primary KPI Row */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <PrimaryKpiCard
          title="Total Colleges"
          value={stats.colleges}
          subtitle="Listed institutions"
          icon={Building2}
          gradient="from-emerald-500 to-teal-400"
          to="/admin/college/list"
          loading={loading}
        />
        <PrimaryKpiCard
          title="Total Universities"
          value={stats.universities}
          subtitle="Verified universities"
          icon={GraduationCap}
          gradient="from-blue-600 to-cyan-400"
          to="/admin/univercity/list"
          loading={loading}
        />
        <PrimaryKpiCard
          title="Total Courses"
          value={stats.courses}
          subtitle="Academic programs"
          icon={BookOpen}
          gradient="from-indigo-600 to-violet-400"
          to="/admin/course/list"
          loading={loading}
        />
        <PrimaryKpiCard
          title="Total Exams"
          value={stats.exams}
          subtitle={`${stats.examSessions} sessions • ${stats.examDates} dates`}
          icon={CheckSquare}
          gradient="from-amber-500 to-orange-400"
          to="/admin/exam/list"
          loading={loading}
        />
      </div>

      {/* Secondary Engagement KPI Row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MiniStatCard
          title="Admissions"
          value={stats.admissions}
          icon={FileText}
          color="bg-emerald-50 text-emerald-600"
          to="/admin/admissions"
          loading={loading}
        />
        <MiniStatCard
          title="Counselling Requests"
          value={stats.counselling}
          icon={Users}
          color="bg-blue-50 text-blue-600"
          to="/admin/counselling"
          loading={loading}
        />
        <MiniStatCard
          title="Scholarship Apps"
          value={stats.scholarshipApps}
          icon={Wallet}
          color="bg-amber-50 text-amber-600"
          to="/admin/scholarship-applications"
          loading={loading}
        />
        <MiniStatCard
          title="Course Enrollments"
          value={stats.enrollments}
          icon={MonitorPlay}
          color="bg-violet-50 text-violet-600"
          to="/admin/online-course-enrollments"
          loading={loading}
        />
      </div>

      {/* Analytics + Platform Summary */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="border border-slate-200/70 bg-white shadow-sm xl:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div>
              <CardTitle className="flex items-center gap-2 text-lg font-semibold text-ink">
                <BarChart3 className="h-5 w-5 text-brand" />
                Module Data Distribution
              </CardTitle>
              <CardDescription>Live record count across all platform modules</CardDescription>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              {totalRecords.toLocaleString()} Total Records
            </span>
          </CardHeader>
          <CardContent className="space-y-3.5">
            {chartData.map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-ink">{item.label}</span>
                  <span className="font-semibold text-ink-muted">{item.value.toLocaleString()}</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${item.color} transition-all duration-700 ease-out`}
                    style={{ width: loading ? '8%' : `${Math.max(item.value > 0 ? 4 : 0, item.pct)}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border border-slate-200/70 bg-white shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg font-semibold text-ink">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              Platform Snapshot
            </CardTitle>
            <CardDescription>Quick health &amp; inventory summary</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50 p-4 border border-emerald-100">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Total Indexed Records</p>
              <p className="mt-1 text-3xl font-bold text-emerald-900">
                {loading ? '...' : totalRecords.toLocaleString()}
              </p>
              <p className="mt-1 flex items-center text-xs text-emerald-700">
                <TrendingUp className="mr-1 h-3.5 w-3.5" />
                Across {apiHealth.total} active backend modules
              </p>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5">
                <span className="flex items-center gap-2 text-ink-muted">
                  <Activity className="h-4 w-4 text-emerald-600" /> API Endpoints
                </span>
                <span className="font-semibold text-ink">
                  {apiHealth.reached} / {apiHealth.total} Live
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5">
                <span className="flex items-center gap-2 text-ink-muted">
                  <Layers className="h-4 w-4 text-blue-600" /> Active Scholarships
                </span>
                <span className="font-semibold text-ink">{stats.scholarships}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5">
                <span className="flex items-center gap-2 text-ink-muted">
                  <Newspaper className="h-4 w-4 text-orange-600" /> Updates &amp; Alerts
                </span>
                <span className="font-semibold text-ink">{stats.updates + stats.alerts}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5">
                <span className="flex items-center gap-2 text-ink-muted">
                  <HelpCircle className="h-4 w-4 text-violet-600" /> Q&amp;A Discussions
                </span>
                <span className="font-semibold text-ink">{stats.questions}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5">
                <span className="flex items-center gap-2 text-ink-muted">
                  <Star className="h-4 w-4 text-amber-500" /> College Reviews
                </span>
                <span className="font-semibold text-ink">{stats.reviews}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* All Modules Command Center */}
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink">All Modules Control Center</h2>
          <p className="text-sm text-ink-muted">Jump directly into any section of the education platform</p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {moduleGroups.map((group) => (
            <Card key={group.title} className="border border-slate-200/70 bg-white shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base font-semibold text-ink">{group.title}</CardTitle>
                    <CardDescription className="text-xs">{group.description}</CardDescription>
                  </div>
                  <span className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${group.accent}`}>
                    {group.modules.length} Modules
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {group.modules.map((mod) => {
                    const ModIcon = mod.icon;
                    return (
                      <Link
                        key={mod.to}
                        to={mod.to}
                        className="group flex items-center justify-between rounded-xl border border-slate-200/70 bg-slate-50/60 px-3.5 py-3 transition-all duration-200 hover:border-brand/40 hover:bg-white hover:shadow-sm"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-slate-600 shadow-sm ring-1 ring-slate-200/70 transition-colors group-hover:text-brand">
                            <ModIcon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-ink group-hover:text-brand">
                              {mod.label}
                            </p>
                            <p className="text-xs text-ink-muted">
                              {loading ? '...' : `${mod.count.toLocaleString()} items`}
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-brand" />
                      </Link>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Recent Activity Feeds */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Recent Counselling Requests */}
        <Card className="border border-slate-200/70 bg-white shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base font-semibold text-ink">Recent Counselling Requests</CardTitle>
              <CardDescription className="text-xs">Latest student guidance inquiries</CardDescription>
            </div>
            <Link to="/admin/counselling" className="text-xs font-semibold text-brand hover:underline inline-flex items-center">
              View All <ArrowRight className="ml-1 h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-12 animate-pulse rounded-lg bg-slate-100" />
                ))}
              </div>
            ) : recentCounselling.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-ink-muted">
                No counselling requests found yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentCounselling.map((item, idx) => (
                  <div key={item._id || idx} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        {item.name || item.studentName || item.user?.name || 'Student'}
                      </p>
                      <p className="truncate text-xs text-ink-muted">
                        {item.email || item.phone || item.course || item.topic || 'Counselling inquiry'} • {formatDate(item.createdAt)}
                      </p>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Admissions */}
        <Card className="border border-slate-200/70 bg-white shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base font-semibold text-ink">Recent Admissions</CardTitle>
              <CardDescription className="text-xs">Latest submitted admission applications</CardDescription>
            </div>
            <Link to="/admin/admissions" className="text-xs font-semibold text-brand hover:underline inline-flex items-center">
              View All <ArrowRight className="ml-1 h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-12 animate-pulse rounded-lg bg-slate-100" />
                ))}
              </div>
            ) : recentAdmissions.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-ink-muted">
                No admission applications found yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentAdmissions.map((item, idx) => (
                  <div key={item._id || idx} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        {item.studentName || item.name || item.applicantName || 'Applicant'}
                      </p>
                      <p className="truncate text-xs text-ink-muted">
                        {item.courseName || item.course?.name || item.college?.name || item.email || 'Admission application'} • {formatDate(item.createdAt)}
                      </p>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
