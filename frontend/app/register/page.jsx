'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';
import { MdSchool } from 'react-icons/md';
import { authAPI } from '@/lib/api';

const departments = ['Computer Science', 'Information Technology', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 'Chemical', 'Other'];

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '', email: '', phone: '', department: 'Computer Science',
    year: '1', college_id_number: '', password: '', confirm_password: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    // Strip non-digits and cap at 10 for phone field
    if (name === 'phone') {
      setForm(f => ({ ...f, phone: value.replace(/\D/g, '').slice(0, 10) }));
    } else {
      setForm(f => ({ ...f, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm_password) {
      toast.error('Passwords do not match!'); return;
    }
    if (form.password.length < 8) {
      toast.error('Password must be at least 8 characters.'); return;
    }
    if (form.phone && form.phone.length !== 10) {
      toast.error('Phone number must be exactly 10 digits.'); return;
    }
    setLoading(true);
    try {
      await authAPI.register(form);
      toast.success('Registration successful! Please login.');
      setTimeout(() => router.push('/login'), 1500);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl" />

      <div className="w-full max-w-lg animate-fade-in">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl mb-3">
            <MdSchool className="text-white text-2xl" />
          </div>
          <h1 className="text-2xl font-bold text-slate-100">Student Registration</h1>
          <p className="text-slate-500 text-sm">Create your account to get started</p>
        </div>

        <div className="glass-card p-8 border border-slate-700">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="label">Full Name *</label>
                <input name="name" value={form.name} onChange={handleChange} placeholder="Ayush Verma" className="input-field" required />
              </div>
              <div>
                <label className="label">Email Address *</label>
                <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@student.edu" className="input-field" required />
              </div>
              <div>
                <label className="label">Phone Number</label>
                <input name="phone" type="tel" value={form.phone} onChange={handleChange} placeholder="9876543210" maxLength={10} pattern="[0-9]{10}" title="Enter exactly 10 digits" className="input-field" />
              </div>
              <div>
                <label className="label">Department *</label>
                <select name="department" value={form.department} onChange={handleChange} className="input-field">
                  {departments.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Year *</label>
                <select name="year" value={form.year} onChange={handleChange} className="input-field">
                  {[1, 2, 3, 4].map(y => <option key={y} value={y}>Year {y}</option>)}
                </select>
              </div>
              <div className="col-span-2">
                <label className="label">College ID Number *</label>
                <input name="college_id_number" value={form.college_id_number} onChange={handleChange} placeholder="CS2021003" className="input-field" required />
              </div>
              <div>
                <label className="label">Password *</label>
                <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Min 8 characters" className="input-field" required />
              </div>
              <div>
                <label className="label">Confirm Password *</label>
                <input name="confirm_password" type="password" value={form.confirm_password} onChange={handleChange} placeholder="Repeat password" className="input-field" required />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg disabled:opacity-50 mt-2"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
          <p className="text-center text-slate-500 text-sm mt-4">
            Already have an account?{' '}
            <Link href="/login" className="text-blue-400 hover:text-blue-300 font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
