export const PIPELINE_STAGES = [
  'Submitted',
  'Under Review',
  'Shortlisted',
  'Interview',
  'Accepted',
];

export const ALL_APPLICATION_STATUSES = [
  ...PIPELINE_STAGES,
  'Rejected',
];

export const STATUS_BADGE_CLASSES = {
  Submitted: 'bg-amber-50 text-amber-800 border-amber-200',
  'Under Review': 'bg-mist/70 text-navy-900 border-teal-300',
  Shortlisted: 'bg-teal-50 text-teal-800 border-teal-300',
  Interview: 'bg-navy-900 text-mist border-navy-800',
  Accepted: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  Rejected: 'bg-rose-100 text-rose-800 border-rose-300',
};

export const isStudentEligible = (user, job) => {
  if (!user || user.role !== 'student') return true;
  if (!user.cgpa || !job?.minCgpa) return true;
  return Number(user.cgpa) >= Number(job.minCgpa);
};

export const computeSkillMatch = (userSkills = [], requiredSkills = []) => {
  if (!requiredSkills.length) {
    return { matched: [], missing: [], percent: 100 };
  }
  const userSet = new Set(userSkills.map((s) => s.trim().toLowerCase()));
  const matched = [];
  const missing = [];
  requiredSkills.forEach((req) => {
    if (userSet.has(req.trim().toLowerCase())) {
      matched.push(req);
    } else {
      missing.push(req);
    }
  });
  const percent = Math.round((matched.length / requiredSkills.length) * 100);
  return { matched, missing, percent };
};

export const formatStipend = (stipend) => {
  if (!stipend?.amount) return 'Not disclosed';
  const symbol = stipend.currency === 'USD' ? '$' : '₹';
  return `${symbol}${Number(stipend.amount).toLocaleString()} / ${stipend.period || 'month'}`;
};

export const formatDeadline = (deadline) => {
  if (!deadline) return 'Rolling deadline';
  const diffDays = Math.ceil((new Date(deadline) - Date.now()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return 'Deadline passed';
  if (diffDays === 0) return 'Closes today';
  if (diffDays === 1) return '1 day left';
  return `${diffDays} days left`;
};
