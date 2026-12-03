import { useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import { jobAPI, applicationAPI, userAPI } from '../../services/api';
import {
  computeSkillMatch,
  formatDeadline,
  formatStipend,
  isStudentEligible,
} from '../../utils/jobHelpers';
import {
  ArrowLeft,
  Clock,
  MapPin,
  Briefcase,
  FileText,
  CheckCircle2,
  X,
  UploadCloud,
  Bookmark,
  Users,
  Calendar,
  AlertCircle,
} from 'lucide-react';

const JobDetail = () => {
  const { id } = useParams();
  const { user, setUser, isStudent, isAdmin } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [applyOpen, setApplyOpen] = useState(false);
  const [coverNote, setCoverNote] = useState('');
  const [file, setFile] = useState(null);
  const [applying, setApplying] = useState(false);

  const { data: job, isLoading, isError } = useQuery({
    queryKey: ['job', id],
    queryFn: async () => {
      const { data } = await jobAPI.getJob(id);
      return data.data;
    },
    enabled: !!id,
  });

  const { data: myApplications = [] } = useQuery({
    queryKey: ['myApplications'],
    queryFn: async () => {
      const { data } = await applicationAPI.getMyApplications();
      return data.data;
    },
    enabled: isStudent,
  });

  const existingApplication = useMemo(
    () => myApplications.find((a) => (a.jobId?._id || a.jobId) === id),
    [myApplications, id]
  );

  const isSaved = useMemo(
    () => (user?.savedJobs || []).some((jid) => jid.toString() === id),
    [user?.savedJobs, id]
  );

  const toggleSaveMutation = useMutation({
    mutationFn: () => userAPI.toggleSavedJob(id),
    onSuccess: (res) => {
      setUser((prev) => (prev ? { ...prev, savedJobs: res.data.savedJobs || [] } : prev));
      toast.success(res.data.saved ? 'Saved opportunity' : 'Removed from saved');
    },
    onError: () => toast.error('Could not update bookmark'),
  });

  const handleApply = async (e) => {
    e.preventDefault();
    setApplying(true);
    try {
      await applicationAPI.applyToJob(id, { coverNote }, file);
      queryClient.invalidateQueries({ queryKey: ['myApplications'] });
      queryClient.invalidateQueries({ queryKey: ['job', id] });
      setApplyOpen(false);
      toast.success('Application submitted successfully!');
      navigate('/my-applications');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Application failed');
    } finally {
      setApplying(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto card p-8 animate-pulse space-y-4">
        <div className="h-8 w-64 bg-slate-200 rounded" />
        <div className="h-4 w-40 bg-slate-100 rounded" />
        <div className="h-40 bg-slate-100 rounded" />
      </div>
    );
  }

  if (isError || !job) {
    return (
      <div className="max-w-3xl mx-auto card p-12 text-center space-y-4">
        <h2 className="font-display text-xl font-bold text-navy-900">Opportunity not found</h2>
        <Link to="/" className="btn-primary">Back to Explore Roles</Link>
      </div>
    );
  }

  const eligible = isStudentEligible(user, job);
  const { matched, missing, percent } = computeSkillMatch(user?.skills || [], job.requiredSkills || []);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-teal-600">
          <ArrowLeft className="w-4 h-4" /> Back to Explore Roles
        </Link>
        {isStudent && (
          <button
            type="button"
            onClick={() => toggleSaveMutation.mutate()}
            className={`btn-outline py-1.5 px-3 text-xs ${isSaved ? 'bg-mist/50 border-teal-400' : ''}`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-teal-600 text-teal-600' : ''}`} />
            {isSaved ? 'Saved' : 'Save Role'}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Job Overview */}
        <div className="lg:col-span-8 space-y-6">
          <div className="card p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-navy-900 text-mist flex items-center justify-center font-display font-bold text-xl shrink-0">
                  {job.companyName?.charAt(0)?.toUpperCase() || 'C'}
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                    {job.companyName} • {job.category}
                  </p>
                  <h1 className="font-display text-2xl font-extrabold text-navy-900 mt-0.5">
                    {job.title}
                  </h1>
                </div>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-xs font-bold border ${
                  job.status === 'Active'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                {job.status}
              </span>
            </div>

            {/* Key Facts Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-6 border-b border-slate-100">
              <div className="p-3 rounded-xl bg-canvas">
                <p className="text-[11px] font-semibold uppercase text-slate-500">Stipend / Pay</p>
                <p className="font-display font-bold text-sm text-navy-900 mt-1 tabular-nums">
                  {formatStipend(job.stipend)}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-canvas">
                <p className="text-[11px] font-semibold uppercase text-slate-500">Location</p>
                <p className="font-semibold text-sm text-navy-900 mt-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span className="truncate">{job.location || job.workplaceType}</span>
                </p>
              </div>
              <div className="p-3 rounded-xl bg-canvas">
                <p className="text-[11px] font-semibold uppercase text-slate-500">Duration</p>
                <p className="font-semibold text-sm text-navy-900 mt-1 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  {job.duration || job.type}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-canvas">
                <p className="text-[11px] font-semibold uppercase text-slate-500">Openings</p>
                <p className="font-display font-bold text-sm text-navy-900 mt-1 flex items-center gap-1 tabular-nums">
                  <Users className="w-3.5 h-3.5 text-teal-600" />
                  {job.openings || 1} Positions
                </p>
              </div>
            </div>

            <div className="py-6 space-y-6">
              <div>
                <h3 className="font-display text-sm font-bold uppercase tracking-wide text-navy-900 mb-2">
                  Role Overview
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {job.description || 'No description provided.'}
                </p>
              </div>

              {/* Skills Match Breakdown */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display text-sm font-bold uppercase tracking-wide text-navy-900">
                    Required Skills
                  </h3>
                  {isStudent && (
                    <span className="badge-mist">
                      {percent}% Profile Match
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {matched.map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-mist/70 text-navy-900 border border-teal-400/50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-700" /> {s}
                    </span>
                  ))}
                  {missing.map((s) => (
                    <span
                      key={s}
                      className="px-3 py-1 rounded-full text-xs font-medium bg-canvas text-slate-700 border border-slate-200"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Sidebar Action Card */}
        <div className="lg:col-span-4 space-y-4">
          <div className="card p-6 sticky top-24 space-y-5">
            <div>
              <h3 className="font-display text-base font-bold text-navy-900">Application Summary</h3>
              <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-teal-600" />
                {formatDeadline(job.deadline)}
                {job.deadline ? ` (${new Date(job.deadline).toLocaleDateString()})` : ''}
              </p>
            </div>

            <div
              className={`p-4 rounded-xl border ${
                eligible
                  ? 'bg-mist/35 border-teal-300/70 text-navy-900'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              <p className="text-xs font-bold uppercase tracking-wide mb-1 flex items-center gap-1.5">
                {eligible ? (
                  <CheckCircle2 className="w-4 h-4 text-teal-700" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-600" />
                )}
                CGPA Eligibility
              </p>
              <p className="text-xs leading-relaxed">
                {eligible
                  ? `You meet the minimum CGPA requirement (${job.minCgpa || 'None'}).`
                  : `Minimum CGPA ${job.minCgpa} required. Your profile lists ${user?.cgpa || 'N/A'}.`}
              </p>
            </div>

            {isStudent && (
              existingApplication ? (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    Applied • Current Status: {existingApplication.status}
                  </div>
                  <Link to="/my-applications" className="btn-navy w-full">
                    Track Application Status
                  </Link>
                </div>
              ) : (
                <button
                  onClick={() => setApplyOpen(true)}
                  disabled={!eligible || job.status !== 'Active'}
                  className="btn-primary w-full py-3"
                >
                  <FileText className="w-4 h-4" />
                  {job.status !== 'Active'
                    ? 'Applications Closed'
                    : eligible
                    ? 'Apply for This Role'
                    : 'Not Eligible to Apply'}
                </button>
              )
            )}

            {isAdmin && (
              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                <Link to={`/admin/jobs/${id}/applicants`} className="btn-primary w-full">
                  <Users className="w-4 h-4" /> Review Applicants ({job.applicantCount || 0})
                </Link>
                <Link to="/admin/jobs" className="btn-outline w-full">
                  Manage in Job Console
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Interactive Apply Modal */}
      {applyOpen && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setApplyOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-navy-900 text-white px-6 py-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-mist uppercase tracking-wider">{job.companyName}</p>
                <h2 className="font-display text-lg font-bold">Apply for {job.title}</h2>
              </div>
              <button
                onClick={() => setApplyOpen(false)}
                className="p-1.5 rounded-lg text-slate-300 hover:bg-navy-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleApply} className="p-6 space-y-5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                  Cover Note (Optional)
                </label>
                <textarea
                  className="input-field min-h-[96px]"
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Highlight relevant projects, coursework, or availability..."
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                  Resume (PDF, Max 5MB)
                </label>
                <label className="block border-2 border-dashed border-slate-300 hover:border-teal-600 rounded-xl p-5 text-center cursor-pointer bg-canvas/50 transition-colors">
                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      const selected = e.target.files?.[0];
                      if (selected) setFile(selected);
                    }}
                  />
                  <UploadCloud className="w-7 h-7 text-teal-600 mx-auto mb-2" />
                  {file ? (
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-mist/60 text-navy-900 text-xs font-semibold">
                      <FileText className="w-3.5 h-3.5 text-teal-700" />
                      <span>{file.name}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setFile(null);
                        }}
                        className="text-rose-600 hover:text-rose-800"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <p className="text-sm font-semibold text-navy-900">Click to attach a tailored PDF</p>
                      <p className="text-xs text-slate-500 mt-1">
                        {user?.resumeUrl
                          ? `Or leave blank to use profile resume (${user.resumeUrl.split('/').pop()})`
                          : 'No default resume on profile — PDF upload required'}
                      </p>
                    </>
                  )}
                </label>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setApplyOpen(false)}
                  className="flex-1 btn-outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={applying}
                  className="flex-1 btn-primary"
                >
                  {applying ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetail;
