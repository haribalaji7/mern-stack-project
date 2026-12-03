import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { jobAPI } from '../../services/api';
import { PIPELINE_STAGES, STATUS_BADGE_CLASSES } from '../../utils/jobHelpers';
import {
  Briefcase,
  FileText,
  Users,
  Award,
  ArrowRight,
  TrendingUp,
  Layers,
} from 'lucide-react';

const AdminDashboard = () => {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['adminStats'],
    queryFn: async () => {
      const { data } = await jobAPI.getAdminStats();
      return data.data;
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card p-6 h-28 animate-pulse" />
          ))}
        </div>
        <div className="card p-8 h-72 animate-pulse" />
      </div>
    );
  }

  const jobStats = stats?.jobStats || { total: 0, active: 0, closed: 0, draft: 0 };
  const pipeline = stats?.pipeline || { total: 0 };
  const topSkills = stats?.topSkills || [];
  const recentApplications = stats?.recentApplications || [];

  const shortlistedCount = (pipeline.Shortlisted || 0) + (pipeline.Interview || 0);
  const offersCount = pipeline.Accepted || 0;
  const maxStageCount = Math.max(
    1,
    ...[...PIPELINE_STAGES, 'Rejected'].map((st) => pipeline[st] || 0)
  );

  const kpis = [
    {
      title: 'Active Postings',
      value: jobStats.active,
      sub: `${jobStats.total} total roles`,
      icon: Briefcase,
      iconBg: 'bg-navy-900 text-mist',
    },
    {
      title: 'Total Applications',
      value: pipeline.total || 0,
      sub: `${pipeline.Submitted || 0} newly submitted`,
      icon: FileText,
      iconBg: 'bg-teal-600 text-white',
    },
    {
      title: 'Shortlisted & Interview',
      value: shortlistedCount,
      sub: `${pipeline.Interview || 0} in final rounds`,
      icon: Users,
      iconBg: 'bg-mist text-navy-900',
    },
    {
      title: 'Offers Accepted',
      value: offersCount,
      sub: pipeline.total ? `${Math.round((offersCount / pipeline.total) * 100)}% conversion` : '0% conversion',
      icon: Award,
      iconBg: 'bg-emerald-100 text-emerald-700',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Executive Banner */}
      <div className="bg-navy-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-600/25 border border-teal-400/30 text-mist text-xs font-semibold mb-2">
            <TrendingUp className="w-3.5 h-3.5" /> Placement Cell Command Center
          </span>
          <h1 className="font-display text-2xl font-extrabold">Recruitment Analytics & Pipeline</h1>
          <p className="text-slate-300 text-sm mt-1">
            Monitor campus postings, track candidate stages, and review incoming applications.
          </p>
        </div>
        <Link to="/admin/jobs" className="btn-primary shrink-0">
          <Briefcase className="w-4 h-4" /> Manage & Post Roles
        </Link>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.title} className="card p-5 flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{kpi.title}</p>
              <p className="font-display text-3xl font-extrabold text-navy-900 mt-1.5 tabular-nums">
                {kpi.value}
              </p>
              <p className="text-xs text-slate-500 mt-1">{kpi.sub}</p>
            </div>
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${kpi.iconBg}`}>
              <kpi.icon className="w-5 h-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Pipeline Funnel + Top Skills */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="card p-6 lg:col-span-7 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-navy-900">Hiring Pipeline Funnel</h3>
              <p className="text-xs text-slate-500">Candidate distribution across evaluation stages</p>
            </div>
            <span className="badge-mist">{pipeline.total || 0} Total</span>
          </div>

          <div className="space-y-3.5">
            {[...PIPELINE_STAGES, 'Rejected'].map((stage) => {
              const count = pipeline[stage] || 0;
              const widthPct = Math.round((count / maxStageCount) * 100);
              const barColor =
                stage === 'Rejected'
                  ? 'bg-rose-500'
                  : stage === 'Accepted'
                  ? 'bg-emerald-500'
                  : stage === 'Interview'
                  ? 'bg-navy-900'
                  : 'bg-teal-600';

              return (
                <div key={stage} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-navy-900">{stage}</span>
                    <span className="font-bold text-slate-600 tabular-nums">{count}</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-canvas overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                      style={{ width: `${count > 0 ? Math.max(widthPct, 6) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card p-6 lg:col-span-5 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-navy-900">Top Demanded Skills</h3>
              <p className="text-xs text-slate-500">Most requested skills across campus roles</p>
            </div>
            <Layers className="w-4 h-4 text-teal-600" />
          </div>

          {topSkills.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">No skill data available yet.</p>
          ) : (
            <div className="space-y-3">
              {topSkills.map((item) => (
                <div
                  key={item.skill}
                  className="flex items-center justify-between p-3 rounded-xl bg-canvas border border-slate-200/70"
                >
                  <span className="text-sm font-semibold text-navy-900">{item.skill}</span>
                  <span className="badge-mist tabular-nums">
                    {item.count} {item.count === 1 ? 'role' : 'roles'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Applications Feed */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display text-base font-bold text-navy-900">Recent Applications</h3>
            <p className="text-xs text-slate-500">Jump directly into candidate review for any role</p>
          </div>
          <Link to="/admin/jobs" className="text-xs font-semibold text-teal-700 hover:underline flex items-center gap-1">
            All Postings <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentApplications.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">No applications submitted yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left divide-y divide-slate-100">
              <thead>
                <tr>
                  <th className="pb-3 text-xs font-semibold text-slate-500 uppercase">Candidate</th>
                  <th className="pb-3 text-xs font-semibold text-slate-500 uppercase">Role</th>
                  <th className="pb-3 text-xs font-semibold text-slate-500 uppercase">CGPA</th>
                  <th className="pb-3 text-xs font-semibold text-slate-500 uppercase">Stage</th>
                  <th className="pb-3 text-right text-xs font-semibold text-slate-500 uppercase">Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentApplications.map((app) => (
                  <tr key={app._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5">
                      <p className="font-semibold text-sm text-navy-900">{app.studentId?.name || 'Student'}</p>
                      <p className="text-xs text-slate-500">{app.studentId?.collegeId || app.studentId?.email}</p>
                    </td>
                    <td className="py-3.5">
                      <p className="font-medium text-sm text-navy-900">{app.jobId?.title || 'Role'}</p>
                      <p className="text-xs text-slate-500">{app.jobId?.companyName}</p>
                    </td>
                    <td className="py-3.5 text-sm font-semibold text-navy-900 tabular-nums">
                      {app.studentId?.cgpa || '—'}
                    </td>
                    <td className="py-3.5">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                          STATUS_BADGE_CLASSES[app.status] || 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {app.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      {app.jobId?._id && (
                        <Link
                          to={`/admin/jobs/${app.jobId._id}/applicants`}
                          className="btn-secondary py-1.5 px-3 text-xs"
                        >
                          Review
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
