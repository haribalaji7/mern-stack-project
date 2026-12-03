import { useEffect, useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import { userAPI } from '../../services/api';
import {
  Link as LinkIcon,
  FileText,
  UploadCloud,
  Plus,
  X,
  CheckCircle2,
  Eye,
  GraduationCap,
} from 'lucide-react';

const Profile = () => {
  const { user, setUser, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    department: user?.department || '',
    cgpa: user?.cgpa?.toString() || '',
    graduationYear: user?.graduationYear?.toString() || '',
    github: user?.links?.github || '',
    linkedin: user?.links?.linkedin || '',
    portfolio: user?.links?.portfolio || '',
  });
  const [skillsList, setSkillsList] = useState(user?.skills || []);
  const [skillInput, setSkillInput] = useState('');
  const [file, setFile] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const { data } = await userAPI.getProfile();
      return data.user;
    },
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || '',
        department: profile.department || '',
        cgpa: profile.cgpa?.toString() || '',
        graduationYear: profile.graduationYear?.toString() || '',
        github: profile.links?.github || '',
        linkedin: profile.links?.linkedin || '',
        portfolio: profile.links?.portfolio || '',
      });
      setSkillsList(profile.skills || []);
    }
  }, [profile]);

  const currentUser = profile || user;

  const completeness = useMemo(() => {
    const checks = [
      Boolean(formData.name.trim()),
      Boolean(formData.department.trim()),
      Boolean(formData.cgpa),
      Boolean(formData.graduationYear),
      skillsList.length > 0,
      Boolean(formData.github.trim() || formData.linkedin.trim()),
      Boolean(currentUser?.resumeUrl || file),
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [formData, skillsList, currentUser?.resumeUrl, file]);

  const addSkill = () => {
    const items = skillInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s && !skillsList.some((existing) => existing.toLowerCase() === s.toLowerCase()));
    if (items.length) {
      setSkillsList((prev) => [...prev, ...items]);
    }
    setSkillInput('');
  };

  const removeSkill = (skill) => {
    setSkillsList((prev) => prev.filter((s) => s !== skill));
  };

  const updateMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        name: formData.name,
        department: formData.department,
        cgpa: formData.cgpa || undefined,
        graduationYear: formData.graduationYear || undefined,
        skills: skillsList.join(', '),
        'links[github]': formData.github,
        'links[linkedin]': formData.linkedin,
        'links[portfolio]': formData.portfolio,
      };
      const { data } = await userAPI.updateProfile(payload, file);
      return data;
    },
    onSuccess: (data) => {
      if (data?.user) setUser(data.user);
      setFile(null);
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Profile & resume saved');
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to update profile'),
  });

  if (isLoading) return <div className="card p-12 text-center text-slate-500">Loading profile...</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Summary + Completeness + Resume Vault */}
        <div className="lg:col-span-4 space-y-5">
          <div className="card p-6 text-center">
            <div className="w-20 h-20 rounded-2xl bg-navy-900 text-mist flex items-center justify-center font-display text-3xl font-extrabold mx-auto mb-4 shadow-md">
              {currentUser?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <h2 className="font-display text-xl font-bold text-navy-900">{currentUser?.name}</h2>
            <p className="text-xs font-semibold text-teal-700 uppercase tracking-wider mt-1">
              {currentUser?.department || 'Student'}
            </p>
            {currentUser?.collegeId && (
              <span className="badge-mist mt-2">{currentUser.collegeId}</span>
            )}

            {/* Completeness Meter */}
            <div className="mt-6 pt-5 border-t border-slate-100 text-left space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-navy-900">Profile Strength</span>
                <span className="text-teal-700 tabular-nums">{completeness}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-canvas overflow-hidden">
                <div
                  className="h-full rounded-full bg-teal-600 transition-all duration-300"
                  style={{ width: `${completeness}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-500">
                {completeness === 100
                  ? 'All set! Your profile is placement-ready.'
                  : 'Complete CGPA, skills, links, and resume to maximize shortlisting.'}
              </p>
            </div>
          </div>

          {/* Resume Vault Card */}
          <div className="card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-navy-900">
                Resume Vault
              </h3>
              <GraduationCap className="w-4 h-4 text-teal-600" />
            </div>

            {currentUser?.resumeUrl ? (
              <div className="p-3.5 rounded-xl bg-mist/35 border border-teal-300/70 space-y-3">
                <div className="flex items-center gap-2.5">
                  <FileText className="w-5 h-5 text-teal-700 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-navy-900 truncate">
                      {currentUser.resumeUrl.split('/').pop()}
                    </p>
                    <p className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Default for 1-click apply
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="btn-navy w-full py-2 text-xs"
                >
                  <Eye className="w-3.5 h-3.5" /> Preview PDF
                </button>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                No resume uploaded yet. Upload your PDF to enable one-click applications.
              </p>
            )}
          </div>
        </div>

        {/* Right Edit Form */}
        <div className="lg:col-span-8">
          <div className="card p-6 sm:p-8">
            <h3 className="font-display text-lg font-bold text-navy-900 mb-1">Academic & Professional Profile</h3>
            <p className="text-xs text-slate-500 mb-6">
              Keep your CGPA and skills updated for accurate eligibility and skill-match scoring.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateMutation.mutate();
              }}
              className="space-y-5"
            >
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600 mb-1.5">Full Name</label>
                  <input
                    className="input-field"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600 mb-1.5">Department</label>
                  <input
                    className="input-field"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    placeholder="Computer Science"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600 mb-1.5">Current CGPA</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    className="input-field"
                    value={formData.cgpa}
                    onChange={(e) => setFormData({ ...formData, cgpa: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600 mb-1.5">Graduation Year</label>
                  <input
                    type="number"
                    className="input-field"
                    value={formData.graduationYear}
                    onChange={(e) => setFormData({ ...formData, graduationYear: e.target.value })}
                  />
                </div>
              </div>

              {/* Tag-Chip Skill Editor */}
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1.5">Technical Skills</label>
                <div className="flex gap-2">
                  <input
                    className="input-field"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSkill();
                      }
                    }}
                    placeholder="Type a skill and press Enter (e.g. React, Python)"
                  />
                  <button type="button" onClick={addSkill} className="btn-secondary shrink-0">
                    <Plus className="w-4 h-4" /> Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {skillsList.map((skill) => (
                    <span key={skill} className="badge-mist pr-1.5">
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeSkill(skill)}
                        className="ml-1 p-0.5 rounded-full hover:bg-teal-600/20 text-navy-900"
                        aria-label={`Remove ${skill}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Links */}
              <div className="grid sm:grid-cols-3 gap-4">
                {[
                  { key: 'github', label: 'GitHub URL' },
                  { key: 'linkedin', label: 'LinkedIn URL' },
                  { key: 'portfolio', label: 'Portfolio URL' },
                ].map((field) => (
                  <div key={field.key}>
                    <label className="block text-xs font-semibold uppercase text-slate-600 mb-1.5">
                      {field.label}
                    </label>
                    <div className="relative">
                      <LinkIcon className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                      <input
                        className="input-field pl-9"
                        value={formData[field.key]}
                        onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                        placeholder="https://..."
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* PDF Upload */}
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1.5">
                  Replace Default Resume (PDF, Max 5MB)
                </label>
                <label className="block border-2 border-dashed border-slate-300 rounded-xl p-5 text-center hover:border-teal-500 hover:bg-mist/20 transition-colors cursor-pointer">
                  <input
                    type="file"
                    accept=".pdf"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files[0]) setFile(e.target.files[0]);
                    }}
                  />
                  {file ? (
                    <div className="flex items-center justify-center gap-2 text-sm font-semibold text-navy-900">
                      <FileText className="w-4 h-4 text-teal-600" />
                      <span>{file.name}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setFile(null);
                        }}
                        className="text-rose-500 hover:text-rose-700"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <UploadCloud className="w-6 h-6 text-teal-600 mx-auto" />
                      <p className="text-sm font-semibold text-navy-900">Click to select a PDF resume</p>
                      <p className="text-xs text-slate-500">Saved locally / cloud and attached automatically on apply</p>
                    </div>
                  )}
                </label>
              </div>

              <button type="submit" disabled={updateMutation.isPending} className="btn-primary w-full py-3">
                {updateMutation.isPending ? 'Saving Profile...' : 'Save Profile Changes'}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* PDF Preview Modal */}
      {previewOpen && currentUser?.resumeUrl && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/80 flex items-center justify-center p-4"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-navy-900 text-white px-6 py-4 flex justify-between items-center">
              <h2 className="font-display text-base font-bold">Default Resume Preview</h2>
              <button onClick={() => setPreviewOpen(false)} className="text-slate-300 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <iframe src={currentUser.resumeUrl} className="w-full h-[75vh] bg-slate-100" title="Default Resume" />
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
