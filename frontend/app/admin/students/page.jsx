'use client';
import { useEffect, useState, useCallback } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { MdAdd, MdEdit, MdDelete, MdSearch } from 'react-icons/md';
import Modal from '@/components/Modal';
import { studentsAPI } from '@/lib/api';

const DEPARTMENTS = ['Computer Science', 'Information Technology', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 'Chemical', 'Other'];

const emptyForm = { name: '', email: '', phone: '', department: 'Computer Science', year: 1, college_id_number: '' };

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, student: null });
  const [form, setForm] = useState(emptyForm);
  const limit = 10;

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await studentsAPI.getAll({ search, page, limit });
      setStudents(res.data.data);
      setTotal(res.data.total);
    } catch { toast.error('Failed to load students.'); }
    finally { setLoading(false); }
  }, [search, page]);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  const openEdit = (student) => {
    setForm({ name: student.name, email: student.email, phone: student.phone, department: student.department, year: student.year, college_id_number: student.college_id_number });
    setModal({ open: true, student });
  };

  const handleSave = async () => {
    try {
      await studentsAPI.update(modal.student.student_id, form);
      toast.success('Student updated!');
      setModal({ open: false, student: null });
      fetchStudents();
    } catch { toast.error('Failed to update student.'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this student? This action cannot be undone.')) return;
    try {
      await studentsAPI.delete(id);
      toast.success('Student deleted.');
      fetchStudents();
    } catch { toast.error('Failed to delete.'); }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-5">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />

      <div className="flex items-center justify-between">
        <div><h2 className="text-xl font-bold text-slate-100">Students</h2><p className="text-slate-500 text-sm">{total} total students</p></div>
        <div className="relative">
          <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search students..." className="input-field pl-9 w-64" />
        </div>
      </div>

      <div className="table-wrapper">
        <table>
          <thead><tr>
            <th>#</th><th>Name</th><th>Email</th><th>Department</th><th>Year</th><th>College ID</th><th>Actions</th>
          </tr></thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="text-center py-10 text-slate-500">Loading...</td></tr>
            ) : students.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-10 text-slate-500">No students found.</td></tr>
            ) : students.map((s, i) => (
              <tr key={s.student_id}>
                <td className="text-slate-500">{(page - 1) * limit + i + 1}</td>
                <td className="font-medium text-slate-200">{s.name}</td>
                <td>{s.email}</td>
                <td>{s.department}</td>
                <td>Year {s.year}</td>
                <td className="font-mono text-xs">{s.college_id_number}</td>
                <td>
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(s)} className="p-1.5 text-blue-400 hover:bg-blue-900/30 rounded-lg"><MdEdit /></button>
                    <button onClick={() => handleDelete(s.student_id)} className="p-1.5 text-red-400 hover:bg-red-900/30 rounded-lg"><MdDelete /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)}
              className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${p === page ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      <Modal isOpen={modal.open} onClose={() => setModal({ open: false, student: null })} title="Edit Student">
        <div className="space-y-4">
          {['name', 'email', 'phone', 'college_id_number'].map(field => (
            <div key={field}>
              <label className="label capitalize">{field.replace(/_/g, ' ')}</label>
              <input value={form[field] || ''} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))} className="input-field" />
            </div>
          ))}
          <div>
            <label className="label">Department</label>
            <select value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))} className="input-field">
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Year</label>
            <select value={form.year} onChange={e => setForm(f => ({ ...f, year: parseInt(e.target.value) }))} className="input-field">
              {[1, 2, 3, 4].map(y => <option key={y} value={y}>Year {y}</option>)}
            </select>
          </div>
          <div className="flex gap-3 justify-end">
            <button onClick={() => setModal({ open: false, student: null })} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} className="btn-primary">Save Changes</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
