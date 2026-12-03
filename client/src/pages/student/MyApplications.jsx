import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { applicationAPI } from '../../services/api';
import {
  PIPELINE_STAGES,
  STATUS_BADGE_CLASSES,
} from '../../utils/jobHelpers';
import {
  FileText,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  MessageSquare,
  Briefcase,
  X,
} from 'lucide-react';

const MyApplications = () => {
  const { user } = useAuth();
  const [statusFilter, setStatusFilter] = useState('All');
  const [expandedId, setExpandedId] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const { data: apps = [], isLoading } = useQuery({
    queryKey: ['myApplications'],
    queryFn: async () => {
      const { data } = await applicationAPI.getMyApplications();
      return data.data;
    },
    enabled: !!user,
  });

  const summary = useMemo(() => ({
    total: apps.length,
    inReview: apps.filter((a) => ['Submitted', 'Under Review'].includes(a.status)).length,
    shortlisted: apps.filter((a) => ['Shortlisted', 'Interview'].includes(a.status)).length,
    accepted: apps.filter((a) => a.status === 'Accepted').length,
  }), [apps]);

  const filtered = useMemo(() => {
    if (statusFilter === 'All') return apps;
    return apps.filter((a) => a.status === statusFilter);
  }, [apps, statusFilter]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((n) => (
          <div key={n} className="card p-6 h-28 animate-pulse bg-white" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Applications', value: summary.total, accent: 'bg-navy-900 text-mist' },
          { label: 'Under Evaluation', value: summary.inReview, accent: 'bg-mist/60 text-navy-900' },
          { label: 'Shortlisted & Interview', value: summary.shortlisted, accent: 'bg-teal-600 text-white' },
          { label: 'Offers Received', value: summary.accepted, accent: 'bg-emerald-100 text-emerald-800' },
        ].map((kpi) => (
          <div key={kpi.label} className="card p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">{kpi.label}</p>
              <p className="font-display text-2xl font-extrabold text-navy-900 mt-1 tabular-nums">
                {kpi.value}
              </p>
            </div>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-display font-bold text-sm ${kpi.accent}`}>
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* Stage Filter Chips */}
      <div className="flex flex-wrap items-center gap-2">
        {['All', ...PIPELINE_STAGES, 'Rejected'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
              statusFilter === st
                ? 'bg-navy-900 text-mist border-navy-900'
                : 'bg-white text-slate-700 border-slate-200 hover:border-teal-600/50'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card p-16 text-center space-y-3">
          <div className="w-14 h-14 bg-mist/50 rounded-full flex items-center justify-center mx-auto text-teal-700">
            <Briefcase className="w-7 h-7" />
          </div>
          <h3 className="font-display text-lg font-bold text-navy-900">No applications in this view</h3>
          <p className="text-slate-500 text-sm">Browse open internships and apply with one click.</p>
          <Link to="/" className="btn-primary inline-flex">Explore Opportunities</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((app) => {
            const job = app.jobId || {};
            const isRejected = app.status === 'Rejected';
            const currentStageIndex = PIPELINE_STAGES.indexOf(app.status);
            const expanded = expandedId === app._id;

            return (
              <div key={app._id} className="card p-5 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-12 h-12 rounded-xl bg-navy-900 text-mist flex items-center justify-center font-display font-bold text-lg shrink-0">
                      {job.companyName?.charAt(0)?.toUpperCase() || 'C'}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-teal-700">
                        {job.companyName || 'Company'} • {job.type || 'Role'}
                      </p>
                      <h3 className="font-display text-lg font-bold text-navy-900">
                        {job.title || 'Opportunity'}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Applied on {new Date(app.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold border ${
                        STATUS_BADGE_CLASSES[app.status] || 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {app.status}
                    </span>
                    {app.resumeUrl && (
                      <button
                        type="button"
                        onClick={() => setPreviewUrl(app.resumeUrl)}
                        className="btn-outline py-1.5 px-3 text-xs"
                      >
                        <FileText className="w-3.5 h-3.5 text-teal-600" /> Resume
                      </button>
                    )}
                    <Link
                      to={`/jobs/${job._id || app.jobId}`}
                      className="btn-secondary py-1.5 px-3 text-xs"
                    >
                      Role <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                {/* 5-Stage Visual Stepper */}
                {isRejected ? (
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-2.5 text-xs font-medium text-rose-800">
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>Application was not selected to advance further.</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-5 gap-2 pt-1">
                    {PIPELINE_STAGES.map((stage, idx) => {
                      const completed = currentStageIndex >= idx;
                      const active = currentStageIndex === idx;
                      return (
                        <div key={stage} className="space-y-1.5">
                          <div
                            className={`h-2 rounded-full transition-colors ${
                              completed ? 'bg-teal-600' : 'bg-slate-200'
                            }`}
                          />
                          <div className="flex items-center gap-1">
                            {completed && <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />}
                            <span
                              className={`text-[11px] truncate ${
                                active
                                  ? 'font-bold text-navy-900'
                                  : completed
                                  ? 'font-semibold text-teal-700'
                                  : 'text-slate-400'
                              }`}
                            >
                              {stage}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Feedback Callout + Expandable Timeline */}
                {app.adminFeedback && (
                  <div className="p-3.5 rounded-xl bg-mist/35 border border-teal-300/60 flex items-start gap-2.5 text-xs text-navy-900">
                    <MessageSquare className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">Placement Cell Note: </span>
                      <span>{app.adminFeedback}</span>
                    </div>
                  </div>
                )}

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setExpandedId(expanded ? null : app._id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
                  >
                    {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    {expanded ? 'Hide Activity Timeline' : `View Activity Timeline (${app.timeline?.length || 1})`}
                  </button>

                  {expanded && (
                    <div className="mt-3 pl-4 border-l-2 border-mist space-y-3">
                      {(app.timeline || []).map((entry, idx) => (
                        <div key={idx} className="relative">
                          <span className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-teal-600 ring-4 ring-white" />
                          <p className="text-xs font-bold text-navy-900">
                            {entry.status}{' '}
                            <span className="font-normal text-slate-400 ml-1">
                              {new Date(entry.timestamp).toLocaleString()}
                            </span>
                          </p>
                          {entry.notes && <p className="text-xs text-slate-600 mt-0.5">{entry.notes}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Resume Modal */}
      {previewUrl && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/75 flex items-center justify-center p-4"
          onClick={() => setPreviewUrl(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-navy-900 text-white px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-display text-sm font-bold">Submitted Resume</h3>
              <button onClick={() => setPreviewUrl(null)} className="text-slate-300 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <iframe src={previewUrl} className="w-full h-[70vh]" title="Submitted Resume" />
          </div>
        </div>
      )}
    </div>
  );
};

export default MyApplications;
