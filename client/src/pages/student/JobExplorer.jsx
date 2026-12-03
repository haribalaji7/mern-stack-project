import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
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
  Search,
  MapPin,
  Clock,
  Briefcase,
  Bookmark,
  CheckCircle2,
  Sparkles,
  SlidersHorizontal,
  ArrowUpRight,
  GraduationCap,
} from 'lucide-react';

const JobExplorer = () => {
  const { user, setUser, isStudent, isAdmin } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [type, setType] = useState('');
  const [workplace, setWorkplace] = useState('');
  const [sort, setSort] = useState('newest');
  const [eligibleOnly, setEligibleOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);

  const { data: jobs = [], isLoading, error } = useQuery({
    queryKey: ['jobs', { search, category, type, workplace, sort }],
    queryFn: async () => {
      const { data } = await jobAPI.getJobs({
        search,
        category,
        type,
        workplaceType: workplace,
        status: 'Active',
        sort,
      });
      return data.data;
    },
  });

  const { data: myApplications = [] } = useQuery({
    queryKey: ['myApplications'],
    queryFn: async () => {
      const { data } = await applicationAPI.getMyApplications();
      return data.data;
    },
    enabled: isStudent,
  });

  const appliedJobIds = useMemo(
    () => new Set(myApplications.map((a) => a.jobId?._id || a.jobId)),
    [myApplications]
  );

  const savedJobIds = useMemo(
    () => new Set((user?.savedJobs || []).map((id) => id.toString())),
    [user?.savedJobs]
  );

  const toggleSaveMutation = useMutation({
    mutationFn: (jobId) => userAPI.toggleSavedJob(jobId),
    onSuccess: (res) => {
      const updated = res.data.savedJobs || [];
      setUser((prev) => (prev ? { ...prev, savedJobs: updated } : prev));
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success(res.data.saved ? 'Opportunity saved to bookmarks' : 'Removed from saved opportunities');
    },
    onError: () => toast.error('Could not update bookmark'),
  });

  const categories = useMemo(
    () => [...new Set(jobs.map((j) => j.category).filter(Boolean))],
    [jobs]
  );

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      if (eligibleOnly && !isStudentEligible(user, job)) return false;
      if (savedOnly && !savedJobIds.has(job._id)) return false;
      return true;
    });
  }, [jobs, eligibleOnly, savedOnly, user, savedJobIds]);

  const eligibleCount = useMemo(
    () => jobs.filter((j) => isStudentEligible(user, j)).length,
    [jobs, user]
  );

  if (error) {
    return (
      <div className="card p-12 text-center">
        <p className="text-rose-600 font-semibold">Failed to load opportunities. Please refresh.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Navy Hero Summary Banner */}
      <div className="rounded-2xl bg-navy-900 text-white p-6 sm:p-8 shadow-md relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-teal-600/20 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-600/25 border border-teal-400/30 text-mist text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" /> Campus Recruitment Drive
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              Discover Verified Internships & Graduate Roles
            </h1>
            <p className="text-slate-300 text-sm">
              {isStudent
                ? `Tailored eligibility matching for ${user?.department || 'your program'}${user?.cgpa ? ` (${user.cgpa} CGPA)` : ''}.`
                : 'Preview active campus openings as students see them.'}
            </p>
          </div>

          {isStudent ? (
            <div className="grid grid-cols-3 gap-3 shrink-0">
              <div className="bg-navy-800/90 border border-navy-700 rounded-xl px-4 py-3 text-center">
                <p className="font-display text-xl font-bold text-mist tabular-nums">{eligibleCount}</p>
                <p className="text-[11px] text-slate-300 mt-0.5">Eligible</p>
              </div>
              <div className="bg-navy-800/90 border border-navy-700 rounded-xl px-4 py-3 text-center">
                <p className="font-display text-xl font-bold text-white tabular-nums">{myApplications.length}</p>
                <p className="text-[11px] text-slate-300 mt-0.5">Applied</p>
              </div>
              <div className="bg-navy-800/90 border border-navy-700 rounded-xl px-4 py-3 text-center">
                <p className="font-display text-xl font-bold text-teal-300 tabular-nums">{savedJobIds.size}</p>
                <p className="text-[11px] text-slate-300 mt-0.5">Saved</p>
              </div>
            </div>
          ) : isAdmin ? (
            <button onClick={() => navigate('/admin/jobs')} className="btn-primary shrink-0">
              <Briefcase className="w-4 h-4" /> Manage Postings
            </button>
          ) : null}
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="card p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="relative md:col-span-5">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              className="input-field pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search role, company, or skill (e.g. React)..."
            />
          </div>
          <select className="input-field md:col-span-2" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">All Types</option>
            <option value="Internship">Internship</option>
            <option value="Full-time">Full-time</option>
          </select>
          <select className="input-field md:col-span-2" value={workplace} onChange={(e) => setWorkplace(e.target.value)}>
            <option value="">All Modes</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="On-site">On-site</option>
          </select>
          <select className="input-field md:col-span-3" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            {isStudent && (
              <>
                <button
                  type="button"
                  onClick={() => setEligibleOnly(!eligibleOnly)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors flex items-center gap-1.5 ${
                    eligibleOnly
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'bg-white text-navy-900 border-slate-300 hover:border-teal-600/50'
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5" /> Eligible Only
                </button>
                <button
                  type="button"
                  onClick={() => setSavedOnly(!savedOnly)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors flex items-center gap-1.5 ${
                    savedOnly
                      ? 'bg-navy-900 text-mist border-navy-900'
                      : 'bg-white text-navy-900 border-slate-300 hover:border-teal-600/50'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" /> Saved ({savedJobIds.size})
                </button>
              </>
            )}
            <span className="text-xs text-slate-500 pl-1">
              Showing <strong className="text-navy-900">{filteredJobs.length}</strong> opportunities
            </span>
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
            <select
              className="text-xs font-semibold text-navy-900 bg-canvas border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-teal-600"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="stipend_desc">Highest Stipend</option>
              <option value="deadline_asc">Closing Soon</option>
            </select>
          </div>
        </div>
      </div>

      {/* Loading Skeletons */}
      {isLoading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="card p-6 space-y-4 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-slate-200" />
                <div className="space-y-2 flex-1">
                  <div className="h-3 w-24 bg-slate-200 rounded" />
                  <div className="h-4 w-40 bg-slate-200 rounded" />
                </div>
              </div>
              <div className="h-12 bg-slate-100 rounded" />
              <div className="h-8 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="card p-16 text-center">
          <div className="w-14 h-14 bg-mist/40 rounded-full flex items-center justify-center mx-auto mb-4 text-teal-600">
            <Search className="w-7 h-7" />
          </div>
          <h3 className="font-display text-lg font-bold text-navy-900 mb-1">No matching opportunities</h3>
          <p className="text-slate-500 text-sm mb-4">Try clearing filters or broadening your search query.</p>
          <button
            onClick={() => {
              setSearch('');
              setCategory('');
              setType('');
              setWorkplace('');
              setEligibleOnly(false);
              setSavedOnly(false);
            }}
            className="btn-outline text-xs"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredJobs.map((job) => {
            const eligible = isStudentEligible(user, job);
            const applied = appliedJobIds.has(job._id);
            const saved = savedJobIds.has(job._id);
            const { percent } = computeSkillMatch(user?.skills || [], job.requiredSkills || []);

            return (
              <div
                key={job._id}
                onClick={() => navigate(`/jobs/${job._id}`)}
                className="card-hover p-5 flex flex-col justify-between cursor-pointer group"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-navy-900 text-mist flex items-center justify-center font-display font-bold text-base shrink-0">
                        {job.companyName?.charAt(0)?.toUpperCase() || 'C'}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-teal-700 truncate">{job.companyName}</p>
                        <h3 className="font-display text-base font-bold text-navy-900 group-hover:text-teal-600 transition-colors truncate">
                          {job.title}
                        </h3>
                      </div>
                    </div>

                    {isStudent && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSaveMutation.mutate(job._id);
                        }}
                        aria-label={saved ? 'Unsave job' : 'Save job'}
                        className={`p-2 rounded-lg border transition-colors shrink-0 ${
                          saved
                            ? 'bg-mist/70 border-teal-300 text-navy-900'
                            : 'bg-white border-slate-200 text-slate-400 hover:text-teal-600 hover:border-teal-300'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${saved ? 'fill-teal-600 text-teal-600' : ''}`} />
                      </button>
                    )}
                  </div>

                  {/* Badges Row */}
                  <div className="flex flex-wrap items-center gap-1.5 mb-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-mist/60 text-navy-900">
                      {job.type}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-canvas text-slate-700 border border-slate-200">
                      {job.workplaceType}
                    </span>
                    {isStudent && user?.skills?.length > 0 && (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-50 text-teal-700 border border-teal-200">
                        {percent}% Skill Match
                      </span>
                    )}
                    {applied && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" /> Applied
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
                    {job.description || 'Explore role details and required qualifications.'}
                  </p>

                  <div className="space-y-1.5 text-xs text-slate-600 mb-4">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-teal-600" />
                        {job.location || 'Remote'}
                      </span>
                      <span className="font-semibold text-navy-900 tabular-nums">
                        {formatStipend(job.stipend)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {job.duration || 'Flexible'}
                      </span>
                      <span>{formatDeadline(job.deadline)}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {(job.requiredSkills || []).slice(0, 3).map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[11px] font-medium rounded border border-slate-200"
                      >
                        {skill}
                      </span>
                    ))}
                    {(job.requiredSkills || []).length > 3 && (
                      <span className="px-2 py-0.5 text-[11px] text-slate-500 font-medium">
                        +{job.requiredSkills.length - 3}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3.5 border-t border-slate-100">
                  <span
                    className={`text-xs font-bold ${
                      eligible ? 'text-teal-700' : 'text-rose-600'
                    }`}
                  >
                    {eligible
                      ? `Eligible${job.minCgpa ? ` (Min ${job.minCgpa})` : ''}`
                      : `Requires ${job.minCgpa} CGPA`}
                  </span>
                  <Link
                    to={`/jobs/${job._id}`}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900 group-hover:text-teal-600"
                  >
                    View Role <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default JobExplorer;
