'use client';
import { useState, useEffect } from 'react';
import { eventsAPI } from '@/lib/api';
import { MdChevronLeft, MdChevronRight, MdCircle } from 'react-icons/md';

const EVENT_TYPE_COLORS = {
  Technical: '#3b82f6',
  Cultural:  '#ec4899',
  Sports:    '#10b981',
  Workshop:  '#f59e0b',
  Seminar:   '#8b5cf6',
  Other:     '#64748b',
};

const STATUS_OPACITY = {
  Upcoming:  '',
  Ongoing:   '',
  Completed: 'opacity-60',
  Cancelled: 'opacity-40 line-through',
};

export default function CalendarWidget({ role }) {
  const [today] = useState(new Date());
  const [current, setCurrent] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [events, setEvents] = useState([]);
  const [selectedDay, setSelectedDay] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch ALL events so we can mark them on calendar
  useEffect(() => {
    eventsAPI.getAll({ limit: 100 })
      .then(res => setEvents(res.data?.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const year = current.getFullYear();
  const month = current.getMonth();
  const monthName = current.toLocaleString('en-IN', { month: 'long', year: 'numeric' });

  // Build calendar grid
  const firstDay = new Date(year, month, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Map events to dates in this month
  const eventsByDate = {};
  events.forEach(ev => {
    const d = new Date(ev.event_date);
    if (d.getFullYear() === year && d.getMonth() === month) {
      const key = d.getDate();
      if (!eventsByDate[key]) eventsByDate[key] = [];
      eventsByDate[key].push(ev);
    }
  });

  const prevMonth = () => setCurrent(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrent(new Date(year, month + 1, 1));

  const todayDay = today.getMonth() === month && today.getFullYear() === year ? today.getDate() : null;

  const selectedEvents = selectedDay ? (eventsByDate[selectedDay] || []) : [];

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="glass-card border border-slate-700 p-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-200 text-sm flex items-center gap-2">
          <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
          Live Calendar
        </h3>
        <div className="flex items-center gap-2">
          <button onClick={prevMonth} className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-700 rounded-lg transition-colors">
            <MdChevronLeft className="text-lg" />
          </button>
          <span className="text-xs font-semibold text-slate-300 min-w-[110px] text-center">{monthName}</span>
          <button onClick={nextMonth} className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-700 rounded-lg transition-colors">
            <MdChevronRight className="text-lg" />
          </button>
        </div>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 mb-1">
        {['S','M','T','W','T','F','S'].map((d, i) => (
          <div key={i} className="text-center text-xs font-medium text-slate-500 py-1">{d}</div>
        ))}
      </div>

      {/* Calendar grid */}
      {loading ? (
        <div className="flex items-center justify-center h-32">
          <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-7 gap-0.5">
          {cells.map((day, idx) => {
            if (!day) return <div key={`e-${idx}`} />;
            const hasEvents = !!eventsByDate[day];
            const isToday = day === todayDay;
            const isSelected = day === selectedDay;
            const evs = eventsByDate[day] || [];
            return (
              <button
                key={day}
                onClick={() => setSelectedDay(isSelected ? null : day)}
                className={`relative flex flex-col items-center rounded-lg py-1.5 transition-all text-xs font-medium
                  ${isToday ? 'bg-blue-600 text-white ring-2 ring-blue-400 ring-offset-1 ring-offset-slate-900' : ''}
                  ${isSelected && !isToday ? 'bg-slate-700 text-slate-100 ring-1 ring-slate-500' : ''}
                  ${!isToday && !isSelected ? 'text-slate-400 hover:bg-slate-800 hover:text-slate-200' : ''}
                `}
              >
                {day}
                {hasEvents && (
                  <div className="flex gap-0.5 mt-0.5">
                    {evs.slice(0, 3).map((ev, i) => (
                      <span
                        key={i}
                        className="w-1 h-1 rounded-full flex-shrink-0"
                        style={{ background: EVENT_TYPE_COLORS[ev.event_type] || EVENT_TYPE_COLORS.Other }}
                      />
                    ))}
                    {evs.length > 3 && <span className="text-slate-500" style={{ fontSize: '7px', lineHeight: '4px' }}>+</span>}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Legend */}
      <div className="flex flex-wrap gap-x-3 gap-y-1 mt-3 pt-3 border-t border-slate-800">
        {Object.entries(EVENT_TYPE_COLORS).slice(0, 5).map(([type, color]) => (
          <span key={type} className="flex items-center gap-1 text-xs text-slate-500">
            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color }} />
            {type}
          </span>
        ))}
      </div>

      {/* Selected Day Events */}
      {selectedDay && (
        <div className="mt-3 pt-3 border-t border-slate-800">
          <p className="text-xs font-semibold text-slate-400 mb-2">
            {selectedEvents.length > 0
              ? `${selectedEvents.length} event${selectedEvents.length > 1 ? 's' : ''} on ${selectedDay} ${current.toLocaleString('en-IN', { month: 'short' })}`
              : `No events on ${selectedDay} ${current.toLocaleString('en-IN', { month: 'short' })}`
            }
          </p>
          <div className="space-y-1.5">
            {selectedEvents.map(ev => (
              <div key={ev.event_id} className={`flex items-start gap-2 p-2 bg-slate-800/80 rounded-lg ${STATUS_OPACITY[ev.event_status] || ''}`}>
                <span className="w-2 h-2 rounded-full flex-shrink-0 mt-1" style={{ background: EVENT_TYPE_COLORS[ev.event_type] || EVENT_TYPE_COLORS.Other }} />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-200 truncate">{ev.event_name}</p>
                  <p className="text-xs text-slate-500">
                    {new Date(ev.event_date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    {ev.venue_name ? ` · ${ev.venue_name}` : ''}
                  </p>
                </div>
                <span className="ml-auto flex-shrink-0 text-xs" style={{ color: ev.event_status === 'Upcoming' ? '#60a5fa' : ev.event_status === 'Completed' ? '#94a3b8' : '#f59e0b' }}>
                  {ev.event_status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
