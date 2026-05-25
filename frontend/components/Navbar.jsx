'use client';
import { useAuth } from '@/lib/auth';
import { MdNotifications, MdSearch, MdAccountCircle } from 'react-icons/md';
import Link from 'next/link';

const roleColors = {
  Admin: 'from-blue-600 to-purple-600',
  Student: 'from-emerald-600 to-teal-600',
  Organizer: 'from-orange-600 to-red-600',
};

export default function Navbar({ title }) {
  const { user } = useAuth();
  const gradient = roleColors[user?.role] || roleColors.Admin;
  const profileHref = user?.role === 'Student'
    ? '/student/profile'
    : user?.role === 'Organizer'
    ? '/organizer/profile'
    : null;

  const AvatarContent = (
    <div className={`w-9 h-9 rounded-full bg-gradient-to-r ${gradient} flex items-center justify-center text-white font-bold text-sm overflow-hidden cursor-pointer ring-2 ring-transparent hover:ring-slate-500 transition-all`}
      title={profileHref ? 'View Profile' : user?.name}
    >
      {user?.name?.charAt(0)}
    </div>
  );

  return (
    <div className="sticky top-0 z-30 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 px-6 py-4 flex items-center justify-between">
      <div>
        <h1 className="text-lg font-bold text-slate-100">{title}</h1>
        <p className="text-xs text-slate-500">
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <div className="relative hidden md:block">
          <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Quick search..."
            className="pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-300 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 w-48"
          />
        </div>
        <button className="relative p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors">
          <MdNotifications className="text-xl" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-blue-500 rounded-full" />
        </button>
        {profileHref ? (
          <Link href={profileHref}>{AvatarContent}</Link>
        ) : (
          AvatarContent
        )}
      </div>
    </div>
  );
}
