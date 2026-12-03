import { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { jobAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Briefcase, Edit2, Trash2, Search, Users, Plus, X } from 'lucide-react';

const emptyForm = {
  title: '',
  companyName: '',
  companyLogo: '',
  type: 'Internship',
  category: '',
  workplaceType: 'Remote',
  location: '',
  duration: '',
  stipendAmount: '',
  stipendCurrency: 'INR',
  stipendPeriod: 'per month',
  minCgpa: '',
  requiredSkills: '',
  openings: '1',
  deadline: '',
  status: 'Active',
  description: '',
};

const AdminJobList = () => {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();

  const [open, setOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [statusTab, setStatusTab] = useState('All');
  const [search, setSearch] = useState('');
  const [formData, setFormData] = useState(emptyForm);

  const { data, isLoading } = useQuery({
    queryKey: ['adminJobs'],
    queryFn: async () => {
      const { data } = await jobAPI.getJobs({ status: '', limit: 100 });
      return data.data;
    },
    enabled: isAdmin,
  });

  const invalidateAdmin = () => {
    queryClient.invalidateQueries({ queryKey: ['adminJobs'] });
    queryClient.invalidateQueries({ queryKey: ['adminStats'] });
    queryClient.invalidateQueries({ queryKey: ['jobs'] });
  };

  const createMutation = useMutation({
    mutationFn: jobAPI.createJob,
    onSuccess: () => {
      invalidateAdmin();
      setOpen(false);
      setFormData(emptyForm);
      toast.success('Opportunity posted');
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to create job'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => jobAPI.updateJob(id, data),
    onSuccess: () => {
      invalidateAdmin();
      setEditingJob(null);
      setOpen(false);
      toast.success('Opportunity updated');
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to update job'),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => jobAPI.patchJobStatus(id, status),
    onSuccess: () => {
      invalidateAdmin();
      toast.success('Posting status updated');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: jobAPI.deleteJob,
    onSuccess: () => {
      invalidateAdmin();
      toast.success('Posting deleted');
    },
  });

  const jobs = useMemo(() => {
    return (data || []).filter((job) => {
      if (statusTab !== 'All' && job.status !== statusTab) return false;
      if (search) {
        const q = search.toLowerCase();
        const match = [job.title, job.companyName, job.category].filter(Boolean).join(' ').toLowerCase();
        if (!match.includes(q)) return false;
      }
      return true;
    });
  }, [data, statusTab, search]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      stipend: {
        amount: Number(formData.stipendAmount) || 0,
        currency: formData.stipendCurrency,
        period: formData.stipendPeriod,
      },
      requiredSkills: formData.requiredSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      minCgpa: formData.minCgpa ? Number(formData.minCgpa) : undefined,
      openings: Number(formData.openings) || 1,
    };
    if (editingJob) {
      updateMutation.mutate({ id: editingJob._id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const openEditModal = (job) => {
    setEditingJob(job);
    setFormData({
      title: job.title,
      companyName: job.companyName,
      companyLogo: job.companyLogo || '',
      type: job.type,
      category: job.category || '',
      workplaceType: job.workplaceType,
      location: job.location || '',
      duration: job.duration || '',
      stipendAmount: job.stipend?.amount?.toString() || '',
      stipendCurrency: job.stipend?.currency || 'INR',
      stipendPeriod: job.stipend?.period || 'per month',
      minCgpa: job.minCgpa?.toString() || '',
      requiredSkills: (job.requiredSkills || []).join(', '),
      openings: job.openings?.toString() || '1',
      deadline: job.deadline ? new Date(job.deadline).toISOString().split('T')[0] : '',
      status: job.status,
      description: job.description || '',
    });
    setOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy-900">Manage Postings</h1>
          <p className="text-slate-500 text-sm">Create, edit, publish, and inspect applicants for every role</p>
        </div>
        <button
          onClick={() => {
            setEditingJob(null);
            setFormData(emptyForm);
            setOpen(true);
          }}
          className="btn-primary shrink-0"
        >
          <Plus className="w-4 h-4" /> Post New Opportunity
        </button>
      </div>

      {/* Filter Tabs + Search */}
      <div className="card p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {['All', 'Active', 'Draft', 'Closed'].map((tab) => (
            <button
              key={tab}
              onClick={() => setStatusTab(tab)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                statusTab === tab
                  ? 'bg-navy-900 text-white border-navy-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-teal-400'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            className="input-field pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by role or company..."
          />
        </div>
      </div>

      {/* Jobs Table */}
      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-slate-500">Loading postings...</div>
        ) : jobs.length === 0 ? (
          <div className="p-16 text-center space-y-2">
            <Briefcase className="w-10 h-10 text-teal-600 mx-auto" />
            <h3 className="font-display text-lg font-bold text-navy-900">No postings match</h3>
            <p className="text-sm text-slate-500">Post a new opportunity or switch status filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-5 py-3.5 text-xs font-bold text-slate-600 uppercase">Role & Company</th>
                  <th className="px-5 py-3.5 text-xs font-bold text-slate-600 uppercase">Type / Mode</th>
                  <th className="px-5 py-3.5 text-xs font-bold text-slate-600 uppercase">Min CGPA</th>
                  <th className="px-5 py-3.5 text-xs font-bold text-slate-600 uppercase">Applicants</th>
                  <th className="px-5 py-3.5 text-xs font-bold text-slate-600 uppercase">Status</th>
                  <th className="px-5 py-3.5 text-right text-xs font-bold text-slate-600 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((job) => (
                  <tr key={job._id} className="hover:bg-mist/15 transition-colors">
                    <td className="px-5 py-4">
                      <div className="font-semibold text-navy-900 text-sm">{job.title}</div>
                      <div className="text-xs text-slate-500">{job.companyName}</div>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      <span className="badge-mist mr-1.5">{job.type}</span>
                      <span>{job.workplaceType}</span>
                    </td>
                    <td className="px-5 py-4 text-xs font-bold text-navy-900 tabular-nums">
                      {job.minCgpa ?? '-'}
                    </td>
                    <td className="px-5 py-4">
                      <Link
                        to={`/admin/jobs/${job._id}/applicants`}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mist/60 hover:bg-mist text-navy-900 text-xs font-bold transition-colors tabular-nums"
                      >
                        <Users className="w-3.5 h-3.5 text-teal-700" />
                        {job.applicantCount || 0} Review
                      </Link>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() =>
                          statusMutation.mutate({
                            id: job._id,
                            status: job.status === 'Active' ? 'Closed' : 'Active',
                          })
                        }
                        className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                          job.status === 'Active'
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : job.status === 'Draft'
                            ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                            : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                        }`}
                      >
                        {job.status}
                      </button>
                    </td>
                    <td className="px-5 py-4 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(job)}
                        className="inline-flex items-center gap-1 text-teal-700 hover:text-teal-900 text-xs font-semibold px-2.5 py-1.5 rounded-lg hover:bg-mist/40"
                      >
                        <Edit2 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => deleteMutation.mutate(job._id)}
                        className="inline-flex items-center gap-1 text-rose-600 hover:text-rose-800 text-xs font-semibold px-2.5 py-1.5 rounded-lg hover:bg-rose-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {open && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-navy-900 text-white px-6 py-4 flex justify-between items-center shrink-0">
              <h2 className="font-display text-lg font-bold">
                {editingJob ? 'Edit Opportunity' : 'Post New Opportunity'}
              </h2>
              <button onClick={() => setOpen(false)} className="text-slate-300 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">Job Title</label>
                  <input className="input-field" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">Company Name</label>
                  <input className="input-field" value={formData.companyName} onChange={(e) => setFormData({ ...formData, companyName: e.target.value })} required />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">Category</label>
                  <input className="input-field" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} placeholder="Web Development" required />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">Type</label>
                  <select className="input-field" value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })}>
                    <option value="Internship">Internship</option>
                    <option value="Full-time">Full-time</option>
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">Workplace Mode</label>
                  <select className="input-field" value={formData.workplaceType} onChange={(e) => setFormData({ ...formData, workplaceType: e.target.value })}>
                    <option value="Remote">Remote</option>
                    <option value="On-site">On-site</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">Location</label>
                  <input className="input-field" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} placeholder="Bengaluru, India" />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">Duration</label>
                  <input className="input-field" value={formData.duration} onChange={(e) => setFormData({ ...formData, duration: e.target.value })} placeholder="6 Months" />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">Stipend (INR/mo)</label>
                  <input type="number" className="input-field" value={formData.stipendAmount} onChange={(e) => setFormData({ ...formData, stipendAmount: e.target.value })} placeholder="25000" />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">Openings</label>
                  <input type="number" min="1" className="input-field" value={formData.openings} onChange={(e) => setFormData({ ...formData, openings: e.target.value })} />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">Min CGPA</label>
                  <input type="number" step="0.1" min="0" max="10" className="input-field" value={formData.minCgpa} onChange={(e) => setFormData({ ...formData, minCgpa: e.target.value })} placeholder="7.5" />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">Deadline</label>
                  <input type="date" className="input-field" value={formData.deadline} onChange={(e) => setFormData({ ...formData, deadline: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">Status</label>
                  <select className="input-field" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                    <option value="Active">Active</option>
                    <option value="Draft">Draft</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">Required Skills (comma-separated)</label>
                <input className="input-field" value={formData.requiredSkills} onChange={(e) => setFormData({ ...formData, requiredSkills: e.target.value })} placeholder="React, Node.js, Tailwind CSS" />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">Description</label>
                <textarea className="input-field min-h-[100px]" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Responsibilities, eligibility notes, and selection process..." />
              </div>

              <div className="pt-2 flex gap-3 justify-end">
                <button type="button" onClick={() => setOpen(false)} className="btn-outline px-5">Cancel</button>
                <button type="submit" disabled={createMutation.isPending || updateMutation.isPending} className="btn-primary px-6">
                  {createMutation.isPending || updateMutation.isPending ? 'Saving...' : 'Save Opportunity'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminJobList;
