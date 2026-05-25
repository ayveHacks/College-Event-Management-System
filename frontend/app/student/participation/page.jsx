'use client';
import { useEffect, useState } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { registrationsAPI, feedbackAPI } from '@/lib/api';
import { StatusBadge } from '@/components/Badges';
import Modal from '@/components/Modal';

export default function StudentParticipationPage() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedbackModal, setFeedbackModal] = useState(null);
  const [feedbackForm, setFeedbackForm] = useState({ rating: 5, comments: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    registrationsAPI.getMine()
      .then(res => { setRegistrations(res.data.data.filter(r => r.participation_status)); setLoading(false); })
      .catch(() => { toast.error('Failed to load.'); setLoading(false); });
  }, []);

  const handleFeedback = async () => {
    setSubmitting(true);
    try {
      await feedbackAPI.submit({ participant_id: feedbackModal.participant_id, ...feedbackForm });
      toast.success('Feedback submitted!');
      setFeedbackModal(null);
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to submit feedback.'); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="space-y-5">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />
      <div><h2 className="text-xl font-bold text-slate-100">Participation & Results</h2></div>

      {loading ? <p className="text-slate-500">Loading...</p>
      : registrations.length === 0 ? (
        <div className="glass-card p-10 text-center border border-slate-700">
          <p className="text-slate-400">No participation records yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {registrations.map(r => (
            <div key={r.registration_id} className="glass-card p-5 border border-slate-700">
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-bold text-slate-100">{r.event_name}</h3>
                <StatusBadge status={r.participation_status} />
              </div>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-slate-500 text-xs mb-1">Result</p>
                  <p className="text-emerald-400 font-medium">{r.result || '—'}</p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs mb-1">Certificate</p>
                  <p className={r.certificate_issued ? 'text-teal-400' : 'text-slate-600'}>
                    {r.certificate_issued ? '✅ Issued' : '⏳ Pending'}
                  </p>
                </div>
                <div className="flex items-end">
                  {r.participation_status === 'Participated' && r.participant_id && (
                    <button onClick={() => { setFeedbackModal(r); setFeedbackForm({ rating: 5, comments: '' }); }}
                      className="btn-secondary text-xs">Submit Feedback</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Feedback Modal */}
      <Modal isOpen={!!feedbackModal} onClose={() => setFeedbackModal(null)} title="Submit Feedback">
        {feedbackModal && (
          <div className="space-y-4">
            <p className="text-slate-300 font-medium">{feedbackModal.event_name}</p>
            <div>
              <label className="label">Rating</label>
              <div className="flex gap-2">
                {[1,2,3,4,5].map(r => (
                  <button key={r} onClick={() => setFeedbackForm(f => ({ ...f, rating: r }))}
                    className={`text-2xl transition-transform hover:scale-110 ${r <= feedbackForm.rating ? 'text-yellow-400' : 'text-slate-600'}`}>★</button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Comments (optional)</label>
              <textarea rows={3} value={feedbackForm.comments} onChange={e => setFeedbackForm(f => ({ ...f, comments: e.target.value }))}
                className="input-field resize-none" placeholder="Share your experience..." />
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setFeedbackModal(null)} className="btn-secondary">Cancel</button>
              <button onClick={handleFeedback} disabled={submitting} className="btn-primary">{submitting ? 'Submitting...' : 'Submit'}</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
