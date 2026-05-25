'use client';
import { useEffect, useState, useRef } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { studentsAPI } from '@/lib/api';
import {
  MdPerson, MdEdit, MdSave, MdClose, MdEmail, MdPhone,
  MdSchool, MdBadge, MdEmojiEvents, MdVerified, MdUpload,
  MdCalendarToday, MdStar, MdWorkspacePremium
} from 'react-icons/md';

const eventTypeColors = {
  Technical: 'bg-blue-900/40 text-blue-300 border-blue-700',
  Cultural: 'bg-pink-900/40 text-pink-300 border-pink-700',
  Sports: 'bg-emerald-900/40 text-emerald-300 border-emerald-700',
  Workshop: 'bg-amber-900/40 text-amber-300 border-amber-700',
  Seminar: 'bg-purple-900/40 text-purple-300 border-purple-700',
  Other: 'bg-slate-700 text-slate-300 border-slate-600',
};

export default function StudentProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});
  const [photoPreview, setPhotoPreview] = useState(null);
  const fileRef = useRef();

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await studentsAPI.getMyProfile();
      setProfile(res.data.data);
      setPhotoPreview(res.data.data.profile_photo || null);
      setForm({
        name: res.data.data.name || '',
        phone: res.data.data.phone || '',
        department: res.data.data.department || '',
        year: res.data.data.year || '',
      });
    } catch (e) {
      toast.error('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProfile(); }, []);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Photo must be under 5MB.'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => setPhotoPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await studentsAPI.updateMyProfile({ ...form, year: parseInt(form.year) || 1, profile_photo: photoPreview });
      toast.success('Profile updated successfully!');
      setEditing(false);
      fetchProfile();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditing(false);
    setPhotoPreview(profile?.profile_photo || null);
    setForm({
      name: profile?.name || '',
      phone: profile?.phone || '',
      department: profile?.department || '',
      year: profile?.year || '',
    });
  };

  if (loading) return (
    <div className="flex items-center justify-center py-32">
      <div className="w-10 h-10 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const achievements = profile?.achievements || [];
  const certificates = achievements.filter(a => a.certificate_issued);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />

      {/* Profile Header Card */}
      <div className="glass-card border border-slate-700 overflow-hidden animate-fade-in">
        {/* Gradient Banner */}
        <div className="h-28 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 relative">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, white 1px, transparent 1px) 0 0 / 30px 30px' }} />
        </div>

        <div className="px-6 pb-6">
          {/* Avatar */}
          <div className="flex items-end justify-between -mt-12 mb-4">
            <div className="relative">
              <div className="w-24 h-24 rounded-2xl border-4 border-slate-900 overflow-hidden bg-gradient-to-br from-emerald-600 to-teal-600 flex items-center justify-center shadow-xl">
                {photoPreview ? (
                  <img src={photoPreview} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-white text-4xl font-bold">{profile?.name?.charAt(0)}</span>
                )}
              </div>
              {editing && (
                <button
                  onClick={() => fileRef.current.click()}
                  className="absolute -bottom-2 -right-2 w-8 h-8 bg-emerald-600 hover:bg-emerald-700 rounded-full flex items-center justify-center text-white shadow-lg transition-colors"
                  title="Upload Photo"
                >
                  <MdUpload className="text-sm" />
                </button>
              )}
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
            </div>

            <div className="flex gap-2">
              {editing ? (
                <>
                  <button onClick={handleCancel} className="btn-secondary">
                    <MdClose /> Cancel
                  </button>
                  <button onClick={handleSave} disabled={saving} className="btn-success">
                    {saving ? <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <MdSave />}
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </>
              ) : (
                <button onClick={() => setEditing(true)} className="btn-primary">
                  <MdEdit /> Edit Profile
                </button>
              )}
            </div>
          </div>

          {editing ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Full Name *</label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input-field" />
              </div>
              <div>
                <label className="label">Phone Number</label>
                <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="input-field" placeholder="+91 xxxxxxxxxx" />
              </div>
              <div>
                <label className="label">Department</label>
                <input value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))} className="input-field" />
              </div>
              <div>
                <label className="label">Year of Study</label>
                <select value={form.year} onChange={e => setForm(f => ({ ...f, year: e.target.value }))} className="input-field">
                  <option value="">Select Year</option>
                  {[1,2,3,4,5].map(y => <option key={y} value={y}>Year {y}</option>)}
                </select>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-2xl font-bold text-slate-100">{profile?.name}</h2>
                <MdVerified className="text-emerald-400 text-xl" title="Verified Student" />
              </div>
              <p className="text-slate-400 text-sm mb-4">{profile?.department} • Year {profile?.year}</p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="flex items-center gap-2.5 text-sm text-slate-400">
                  <MdEmail className="text-emerald-400 text-lg flex-shrink-0" />
                  <span className="truncate">{profile?.email}</span>
                </div>
                <div className="flex items-center gap-2.5 text-sm text-slate-400">
                  <MdPhone className="text-teal-400 text-lg flex-shrink-0" />
                  <span>{profile?.phone || 'Not provided'}</span>
                </div>
                <div className="flex items-center gap-2.5 text-sm text-slate-400">
                  <MdBadge className="text-cyan-400 text-lg flex-shrink-0" />
                  <span>{profile?.college_id_number}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 animate-fade-in">
        {[
          { label: 'Events Attended', value: achievements.length, icon: MdEmojiEvents, color: 'from-emerald-600 to-teal-600' },
          { label: 'Certificates', value: certificates.length, icon: MdWorkspacePremium, color: 'from-amber-500 to-orange-600' },
          { label: 'Year of Study', value: profile?.year || '-', suffix: profile?.year ? 'Year' : '', icon: MdSchool, color: 'from-blue-600 to-indigo-600' },
          { label: 'College ID', value: profile?.college_id_number || '-', icon: MdBadge, color: 'from-purple-600 to-pink-600', small: true },
        ].map(({ label, value, icon: Icon, color, suffix, small }) => (
          <div key={label} className="glass-card p-4 border border-slate-700">
            <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-3`}>
              <Icon className="text-white text-lg" />
            </div>
            <p className={`${small ? 'text-base font-semibold' : 'text-2xl font-bold'} text-slate-100`}>{value} {suffix || ''}</p>
            <p className="text-xs text-slate-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Achievements & Certificates */}
      <div className="glass-card border border-slate-700 p-6 animate-fade-in">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
            <MdEmojiEvents className="text-white text-lg" />
          </div>
          <div>
            <h3 className="font-bold text-slate-100">Achievements & Certificates</h3>
            <p className="text-xs text-slate-500">Events you participated in and your results</p>
          </div>
        </div>

        {achievements.length === 0 ? (
          <div className="text-center py-10">
            <MdEmojiEvents className="text-5xl text-slate-700 mx-auto mb-3" />
            <p className="text-slate-400 font-medium">No achievements yet</p>
            <p className="text-slate-600 text-sm">Register and participate in events to earn achievements!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {achievements.map((ach, i) => (
              <div key={i} className="flex items-center gap-4 p-4 bg-slate-800/50 rounded-xl border border-slate-700/50 hover:border-slate-600 transition-colors">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${ach.certificate_issued ? 'bg-gradient-to-br from-amber-500 to-orange-600' : 'bg-slate-700'}`}>
                  {ach.certificate_issued ? <MdWorkspacePremium className="text-white text-lg" /> : <MdStar className="text-slate-400 text-lg" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-semibold text-slate-200 truncate">{ach.event_name}</h4>
                    <span className={`badge border text-xs ${eventTypeColors[ach.event_type] || eventTypeColors.Other}`}>{ach.event_type}</span>
                  </div>
                  <p className="text-sm text-slate-500 flex items-center gap-1 mt-0.5">
                    <MdCalendarToday className="text-xs" />
                    {new Date(ach.event_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                  {ach.result && (
                    <p className="text-sm text-emerald-400 font-medium mt-1">🏆 {ach.result}</p>
                  )}
                </div>
                <div className="flex-shrink-0">
                  {ach.certificate_issued ? (
                    <span className="badge bg-amber-900/50 text-amber-400 border border-amber-700">
                      <MdWorkspacePremium className="mr-1 text-xs" /> Certificate
                    </span>
                  ) : (
                    <span className="badge bg-slate-700 text-slate-400 border border-slate-600">Participated</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
