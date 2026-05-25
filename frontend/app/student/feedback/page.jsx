'use client';
import { useEffect, useState } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { feedbackAPI } from '@/lib/api';
import Modal from '@/components/Modal';
import { MdStar, MdStarBorder, MdCheckCircle, MdFeedback, MdEvent, MdCalendarToday } from 'react-icons/md';

function StarRating({ value, onChange, readOnly }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readOnly}
          onClick={() => onChange && onChange(star)}
          className={`text-3xl transition-transform ${readOnly ? 'cursor-default' : 'hover:scale-110'} ${
            star <= value ? 'text-yellow-400' : 'text-slate-600'
          }`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export default function StudentFeedbackPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedbackModal, setFeedbackModal] = useState(null);
  const [form, setForm] = useState({ rating: 5, comments: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchFeedback = async () => {
    setLoading(true);
    try {
      const res = await feedbackAPI.getMine();
      setEvents(res.data.data || []);
    } catch (e) {
      toast.error('Failed to load feedback data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchFeedback(); }, []);

  const openModal = (ev) => {
    setFeedbackModal(ev);
    setForm({ rating: ev.rating || 5, comments: ev.comments || '' });
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await feedbackAPI.submit({ participant_id: feedbackModal.participant_id, rating: form.rating, comments: form.comments });
      toast.success('Feedback submitted! Thank you 🎉');
      setFeedbackModal(null);
      fetchFeedback();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to submit feedback.');
    } finally {
      setSubmitting(false);
    }
  };

  const submitted = events.filter(e => e.feedback_id);
  const pending = events.filter(e => !e.feedback_id);

  return (
    <div className="space-y-7">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />

      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
          <MdFeedback className="text-white text-xl" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-100">Event Feedback</h2>
          <p className="text-slate-500 text-sm">Share your experience for events you attended</p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : events.length === 0 ? (
        <div className="glass-card p-12 text-center border border-slate-700 animate-fade-in">
          <MdFeedback className="text-5xl text-slate-600 mx-auto mb-4" />
          <h3 className="text-slate-300 font-semibold text-lg mb-2">No Events to Review</h3>
          <p className="text-slate-500 text-sm">You haven't participated in any events yet. Register and attend events to leave feedback.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Pending Feedback */}
          {pending.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-amber-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <span className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" />
                Awaiting Your Feedback ({pending.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pending.map((ev) => (
                  <div key={ev.participant_id} className="glass-card p-5 border border-amber-700/30 bg-amber-900/5 animate-fade-in hover:border-amber-600/50 transition-all">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-slate-100 truncate">{ev.event_name}</h4>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <MdCalendarToday className="text-slate-500" />
                          {new Date(ev.event_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                      </div>
                      <span className="badge bg-amber-900/50 text-amber-400 border border-amber-700 ml-2 flex-shrink-0 text-xs">{ev.event_type}</span>
                    </div>
                    {ev.result && (
                      <p className="text-sm text-emerald-400 font-medium mb-3">🏆 {ev.result}</p>
                    )}
                    <button
                      onClick={() => openModal(ev)}
                      className="w-full btn-primary justify-center bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 border-0"
                    >
                      <MdFeedback /> Give Feedback
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Submitted Feedback */}
          {submitted.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-emerald-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <MdCheckCircle className="text-emerald-400" />
                Feedback Submitted ({submitted.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {submitted.map((ev) => (
                  <div key={ev.participant_id} className="glass-card p-5 border border-emerald-700/30 bg-emerald-900/5 animate-fade-in">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-slate-100 truncate">{ev.event_name}</h4>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <MdCalendarToday />
                          {new Date(ev.event_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                      </div>
                      <span className="badge bg-emerald-900/50 text-emerald-400 border border-emerald-700 ml-2 flex-shrink-0 text-xs">✓ Reviewed</span>
                    </div>
                    <StarRating value={ev.rating} readOnly />
                    {ev.comments && (
                      <p className="text-sm text-slate-400 mt-2 italic">"{ev.comments}"</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Feedback Modal */}
      <Modal isOpen={!!feedbackModal} onClose={() => setFeedbackModal(null)} title="Submit Your Feedback">
        {feedbackModal && (
          <div className="space-y-5">
            <div className="p-3 bg-slate-800/50 rounded-lg">
              <p className="text-slate-300 font-semibold">{feedbackModal.event_name}</p>
              <p className="text-slate-500 text-xs mt-0.5">
                {new Date(feedbackModal.event_date).toLocaleDateString('en-IN', { dateStyle: 'long' })}
              </p>
            </div>

            <div>
              <label className="label">Your Rating *</label>
              <StarRating value={form.rating} onChange={(r) => setForm(f => ({ ...f, rating: r }))} />
              <p className="text-xs text-slate-500 mt-1">
                {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][form.rating]}
              </p>
            </div>

            <div>
              <label className="label">Comments (optional)</label>
              <textarea
                rows={4}
                value={form.comments}
                onChange={(e) => setForm(f => ({ ...f, comments: e.target.value }))}
                className="input-field resize-none"
                placeholder="Share your experience, what you liked, what could be improved..."
              />
            </div>

            <div className="flex gap-3 justify-end">
              <button onClick={() => setFeedbackModal(null)} className="btn-secondary">Cancel</button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="btn-primary bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 border-0"
              >
                {submitting ? (
                  <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />Submitting...</span>
                ) : 'Submit Feedback'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
