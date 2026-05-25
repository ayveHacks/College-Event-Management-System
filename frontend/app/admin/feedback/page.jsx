'use client';
import { useEffect, useState } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { feedbackAPI } from '@/lib/api';

const StarRating = ({ rating }) => (
  <div className="flex gap-0.5">
    {[1,2,3,4,5].map(i => (
      <span key={i} className={i <= rating ? 'text-yellow-400' : 'text-slate-600'}>★</span>
    ))}
  </div>
);

export default function AdminFeedbackPage() {
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    feedbackAPI.getAll().then(res => { setFeedback(res.data.data); setLoading(false); }).catch(() => { toast.error('Failed to load feedback.'); setLoading(false); });
  }, []);

  const avgRating = feedback.length ? (feedback.reduce((s, f) => s + f.rating, 0) / feedback.length).toFixed(1) : '—';

  return (
    <div className="space-y-5">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />
      <div className="flex items-center justify-between">
        <div><h2 className="text-xl font-bold text-slate-100">Feedback</h2><p className="text-slate-500 text-sm">{feedback.length} feedback entries</p></div>
        <div className="glass-card px-5 py-3 border border-yellow-700">
          <p className="text-xs text-slate-400">Average Rating</p>
          <p className="text-2xl font-bold text-yellow-400">⭐ {avgRating}</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? <p className="text-slate-500">Loading...</p>
        : feedback.map(f => (
          <div key={f.feedback_id} className="glass-card p-5 border border-slate-700 animate-fade-in">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="font-semibold text-slate-200">{f.student_name}</p>
                <p className="text-xs text-slate-500">for {f.event_name}</p>
              </div>
              <StarRating rating={f.rating} />
            </div>
            {f.comments && <p className="text-slate-400 text-sm italic">"{f.comments}"</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
