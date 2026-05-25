'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';
import { MdEmail, MdLock, MdSchool, MdAdminPanelSettings, MdPerson } from 'react-icons/md';
import { authAPI } from '@/lib/api';

const roles = [
  { value: 'Admin', label: 'Admin', icon: MdAdminPanelSettings, color: 'from-blue-600 to-purple-600' },
  { value: 'Student', label: 'Student', icon: MdSchool, color: 'from-emerald-600 to-teal-600' },
  { value: 'Organizer', label: 'Organizer', icon: MdPerson, color: 'from-orange-600 to-red-600' },
];

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '', role: 'Student' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authAPI.login(form);
      const { token, user } = res.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      toast.success(`Welcome back, ${user.name}!`);
      setTimeout(() => {
        if (form.role === 'Admin') router.push('/admin/dashboard');
        else if (form.role === 'Student') router.push('/student/dashboard');
        else router.push('/organizer/dashboard');
      }, 800);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed. Check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />

      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />

      <div className="w-full max-w-md animate-fade-in">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl mb-4 shadow-glow">
            <MdSchool className="text-white text-3xl" />
          </div>
          <h1 className="text-2xl font-bold text-slate-100">College Event Management</h1>
          <p className="text-slate-500 text-sm mt-1">Sign in to your account</p>
        </div>

        <div className="glass-card p-8 border border-slate-700">
          {/* Role Selector */}
          <div className="grid grid-cols-3 gap-2 mb-6">
            {roles.map(({ value, label, icon: Icon, color }) => (
              <button
                key={value}
                type="button"
                onClick={() => setForm(f => ({ ...f, role: value }))}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all duration-200 ${
                  form.role === value
                    ? `bg-gradient-to-r ${color} border-transparent text-white shadow-lg scale-105`
                    : 'border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200'
                }`}
              >
                <Icon className="text-xl" />
                <span className="text-xs font-medium">{label}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email Address</label>
              <div className="relative">
                <MdEmail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="you@college.edu"
                  className="input-field pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <MdLock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••"
                  className="input-field pl-10"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg hover:shadow-glow disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {loading ? 'Signing in...' : `Sign in as ${form.role}`}
            </button>
          </form>

          {/* Demo credentials */}
          <div className="mt-5 p-4 bg-slate-800/50 rounded-xl border border-slate-700">
            <p className="text-xs text-slate-400 font-medium mb-2">🔑 Demo Credentials (password: <code className="text-blue-400">password</code>)</p>
            <div className="space-y-1 text-xs text-slate-500">
              <p>Admin: <span className="text-slate-400">admin@college.edu</span></p>
              <p>Organizer: <span className="text-slate-400">rajan.mehta@college.edu</span></p>
              <p>Student: <span className="text-slate-400">ayush.verma@student.edu</span></p>
            </div>
          </div>

          <p className="text-center text-slate-500 text-sm mt-4">
            New student?{' '}
            <Link href="/register" className="text-blue-400 hover:text-blue-300 font-medium">Register here</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
