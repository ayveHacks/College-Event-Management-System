'use client';
import { useEffect, useState } from 'react';
import { venuesAPI } from '@/lib/api';
import toast, { Toaster } from 'react-hot-toast';
import { MdLocationOn, MdPeople, MdCheckCircle, MdRefresh } from 'react-icons/md';

export default function OrganizerVenuesPage() {
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchVenues = async () => {
    setLoading(true);
    try {
      const res = await venuesAPI.getAll();
      setVenues(res.data?.data || []);
    } catch (err) {
      console.error('Failed to load venues:', err);
      toast.error('Failed to load venues. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchVenues(); }, []);

  return (
    <div className="space-y-6">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Available Venues</h2>
          <p className="text-slate-500 text-sm mt-0.5">View all campus venues available for events</p>
        </div>
        <button onClick={fetchVenues} className="btn-secondary">
          <MdRefresh className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {/* Info Banner */}
      <div className="p-4 bg-blue-900/20 border border-blue-700/50 rounded-xl text-sm text-blue-300 flex items-start gap-2">
        <span className="text-lg mt-0.5">📌</span>
        <p>To request a venue for your event, please contact the Admin with the venue name and event details. Admin will assign the venue in the Events module.</p>
      </div>

      {/* Venue Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : venues.length === 0 ? (
        <div className="glass-card p-12 text-center border border-slate-700">
          <MdLocationOn className="text-5xl text-slate-600 mx-auto mb-4" />
          <h3 className="text-slate-300 font-semibold text-lg mb-2">No Venues Found</h3>
          <p className="text-slate-500 text-sm">No venues have been added by the admin yet. Check back later.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {venues.map((v) => (
            <div key={v.venue_id} className="glass-card p-5 border border-slate-700 animate-fade-in hover:border-slate-600 transition-all">
              {/* Name & ID */}
              <div className="mb-3">
                <h3 className="font-bold text-slate-100 text-base">{v.venue_name}</h3>
                <p className="text-slate-500 text-xs mt-0.5">Venue ID: #{v.venue_id}</p>
              </div>

              {/* Location */}
              <p className="text-slate-400 text-sm flex items-center gap-1.5 mb-3">
                <MdLocationOn className="text-emerald-400 flex-shrink-0" />
                {v.location || 'Location not specified'}
              </p>

              {/* Capacity + Projector */}
              <div className="flex items-center gap-3 flex-wrap">
                <span className="flex items-center gap-1.5 text-sm text-slate-400">
                  <MdPeople className="text-purple-400" />
                  <span className="text-slate-200 font-medium">{v.capacity}</span> seats
                </span>
                {(v.has_projector === 1 || v.has_projector === true) && (
                  <span className="badge bg-teal-900/50 text-teal-400 border border-teal-700 text-xs">
                    <MdCheckCircle className="mr-1 text-xs" /> Projector
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
