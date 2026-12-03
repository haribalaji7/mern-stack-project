import { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { applicationAPI, jobAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { ALL_APPLICATION_STATUSES, STATUS_BADGE_CLASSES } from '../../utils/jobHelpers';
import {
  User,
  FileText,
  Download,
  Search,
  ArrowLeft,
  X,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';

const AdminApplicants = () => {
  const { jobId } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('All');
  const [minCgpa, setMinCgpa] = useState('');

  const [selectedApp, setSelectedApp] = useState(null);
  const [drawerStatus, setDrawerStatus] = useState('Submitted');
  const [drawerFeedback, setDrawerFeedback] = useState('');

  const { data: job } = useQuery({
    queryKey: ['job', jobId],
    queryFn: async () => {
      const { data } = await jobAPI.getJob(jobId);
      return data.data;
    },
    enabled: !!jobId,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['applicants', jobId],
    queryFn: async () => {
      const { data } = await applicationAPI.getApplicantsForJob(jobId);
      return data.data;
    },
    enabled: !!jobId && user?.role === 'admin',
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, data }) => applicationAPI.updateApplicationStatus(id, data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['applicants', jobId] });
      queryClient.invalidateQueries({ queryKey: ['adminStats'] });
      const updated = res.data?.data;
      if (updated && selectedApp) {
        setSelectedApp((prev) =>
          prev
            ? {
                ...prev,
                status: updated.status,
                adminFeedback: updated.adminFeedback,
                timeline: updated.timeline,
              }
            : null
        );
      }
      toast.success('Candidate stage updated');
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Update failed'),
  });

  const exportMutation = useMutation({
    mutationFn: () => applicationAPI.exportApplicantsCSV(jobId),
    onSuccess: (res) => {
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `applicants_${jobId}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('CSV exported');
    },
    onError: () => toast.error('Failed to export CSV'),
  });

  const openDrawer = (app) => {
    setSelectedApp(app);
    setDrawerStatus(app.status);
    setDrawerFeedback(app.adminFeedback || '');
  };

  const applicants = useMemo(() => {
    return (data || []).filter((app) => {
      const s = app.studentId || {};
      if (stageFilter !== 'All' && app.status !== stageFilter) return false;
      if (minCgpa && (!s.cgpa || Number(s.cgpa) < Number(minCgpa))) return false;
      if (search) {
        const q = search.toLowerCase();
        const hay = [s.name, s.email, s.collegeId, ...(s.skills || [])]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [data, stageFilter, minCgpa, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/admin/jobs"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Manage Postings
          </Link>
          <h1 className="font-display text-2xl font-extrabold text-navy-900">
            {job ? `${job.title} — Applicants` : 'Candidate Review'}
          </h1>
          <p className="text-slate-500 text-sm">
            {job ? `${job.companyName} • ${applicants.length} matching candidates` : 'Screen resumes and advance stages'}
          </p>
        </div>

        <button
          onClick={() => exportMutation.mutate()}
          disabled={exportMutation.isPending}
          className="btn-navy shrink-0"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Filter Bar */}
      <div className="card p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="relative md:col-span-6">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            className="input-field pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, ID, email, or skill..."
          />
        </div>
        <select
          className="input-field md:col-span-3"
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
        >
          <option value="All">All Stages</option>
          {ALL_APPLICATION_STATUSES.map((st) => (
            <option key={st} value={st}>{st}</option>
          ))}
        </select>
        <input
          type="number"
          step="0.1"
          min="0"
          max="10"
          className="input-field md:col-span-3"
          value={minCgpa}
          onChange={(e) => setMinCgpa(e.target.value)}
          placeholder="Min CGPA (e.g. 8.0)"
        />
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-slate-500">Loading candidates...</div>
        ) : applicants.length === 0 ? (
          <div className="text-center py-16 px-4">
            <div className="w-14 h-14 bg-mist/60 rounded-2xl flex items-center justify-center mx-auto mb-4 text-teal-700">
              <User className="w-7 h-7" />
            </div>
            <h3 className="font-display text-lg font-bold text-navy-900 mb-1">No matching applicants</h3>
            <p className="text-slate-500 text-sm">Adjust filters or check back as students apply.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-5 py-3.5 text-xs font-bold text-slate-600 uppercase">Candidate</th>
                  <th className="px-5 py-3.5 text-xs font-bold text-slate-600 uppercase">College ID</th>
                  <th className="px-5 py-3.5 text-xs font-bold text-slate-600 uppercase">CGPA</th>
                  <th className="px-5 py-3.5 text-xs font-bold text-slate-600 uppercase">Skills</th>
                  <th className="px-5 py-3.5 text-xs font-bold text-slate-600 uppercase">Stage</th>
                  <th className="px-5 py-3.5 text-right text-xs font-bold text-slate-600 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applicants.map((app) => {
                  const s = app.studentId || {};
                  return (
                    <tr key={app._id} className="hover:bg-mist/15 transition-colors">
                      <td className="px-5 py-4">
                        <div className="font-semibold text-navy-900 text-sm">{s.name || 'Unknown'}</div>
                        <div className="text-xs text-slate-500">{s.email || ''}</div>
                      </td>
                      <td className="px-5 py-4 text-slate-600 text-xs font-medium">{s.collegeId || '—'}</td>
                      <td className="px-5 py-4 text-navy-900 text-sm font-bold tabular-nums">{s.cgpa || '—'}</td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-1 max-w-[220px]">
                          {(s.skills || []).slice(0, 3).map((sk) => (
                            <span key={sk} className="badge-mist text-[11px] py-0.5 px-2">
                              {sk}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                            STATUS_BADGE_CLASSES[app.status] || 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {app.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => openDrawer(app)}
                          className="btn-secondary py-1.5 px-3 text-xs"
                        >
                          <FileText className="w-3.5 h-3.5 text-teal-700" /> Review & Resume
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Slide-Over Candidate Review Drawer */}
      {selectedApp && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-xs flex justify-end"
          onClick={() => setSelectedApp(null)}
        >
          <div
            className="bg-white w-full max-w-2xl h-full flex flex-col shadow-2xl animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-navy-900 text-white px-6 py-4 flex items-center justify-between shrink-0">
              <div>
                <h2 className="font-display text-lg font-bold">
                  {selectedApp.studentId?.name || 'Candidate Review'}
                </h2>
                <p className="text-xs text-mist/80">
                  {selectedApp.studentId?.email} • {selectedApp.studentId?.department || 'Student'}
                  {selectedApp.studentId?.cgpa ? ` • CGPA ${selectedApp.studentId.cgpa}` : ''}
                </p>
              </div>
              <button onClick={() => setSelectedApp(null)} className="text-slate-300 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* Links & Skills */}
              <div className="flex flex-wrap items-center gap-2">
                {(selectedApp.studentId?.skills || []).map((sk) => (
                  <span key={sk} className="badge-mist">{sk}</span>
                ))}
              </div>

              {(selectedApp.studentId?.links?.github ||
                selectedApp.studentId?.links?.linkedin ||
                selectedApp.studentId?.links?.portfolio) && (
                <div className="flex flex-wrap gap-2">
                  {['github', 'linkedin', 'portfolio'].map((k) =>
                    selectedApp.studentId?.links?.[k] ? (
                      <a
                        key={k}
                        href={selectedApp.studentId.links[k]}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-outline py-1.5 px-3 text-xs capitalize"
                      >
                        {k} <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : null
                  )}
                </div>
              )}

              {selectedApp.coverNote && (
                <div className="p-4 rounded-xl bg-canvas border border-slate-200">
                  <p className="text-xs font-bold uppercase tracking-wide text-navy-900 mb-1">Cover Note</p>
                  <p className="text-sm text-slate-700">{selectedApp.coverNote}</p>
                </div>
              )}

              {/* Stage Update Controls */}
              <div className="p-4 rounded-xl bg-mist/25 border border-teal-300/70 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wide text-navy-900">
                  Update Evaluation Stage & Feedback
                </p>
                <div className="grid sm:grid-cols-2 gap-3">
                  <select
                    className="input-field"
                    value={drawerStatus}
                    onChange={(e) => setDrawerStatus(e.target.value)}
                  >
                    {ALL_APPLICATION_STATUSES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={statusMutation.isPending}
                    onClick={() =>
                      statusMutation.mutate({
                        id: selectedApp._id,
                        data: { status: drawerStatus, adminFeedback: drawerFeedback },
                      })
                    }
                    className="btn-primary"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {statusMutation.isPending ? 'Saving...' : 'Save Decision'}
                  </button>
                </div>
                <textarea
                  className="input-field min-h-[70px]"
                  value={drawerFeedback}
                  onChange={(e) => setDrawerFeedback(e.target.value)}
                  placeholder="Optional feedback or interview schedule shown to the student..."
                />
              </div>

              {/* Embedded PDF Resume */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wide text-navy-900">
                    Submitted Resume (PDF)
                  </p>
                  {selectedApp.resumeUrl && (
                    <a
                      href={selectedApp.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-teal-700 hover:underline flex items-center gap-1"
                    >
                      Open in New Tab <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
                {selectedApp.resumeUrl ? (
                  <iframe
                    src={selectedApp.resumeUrl}
                    className="w-full h-[460px] rounded-xl border border-slate-200 bg-slate-100"
                    title="Candidate Resume"
                  />
                ) : (
                  <p className="text-xs text-slate-400">No resume attached.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminApplicants;
