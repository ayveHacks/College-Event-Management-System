'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  MdDashboard, MdPeople, MdEvent, MdLocationOn,
  MdPerson, MdAssignment, MdPayment, MdBusinessCenter,
  MdFeedback, MdAssessment, MdLogout, MdSchool, MdAccountCircle
} from 'react-icons/md';
import { useAuth } from '@/lib/auth';

const adminLinks = [
  { href: '/admin/dashboard',      label: 'Dashboard',      icon: MdDashboard },
  { href: '/admin/students',       label: 'Students',       icon: MdPeople },
  { href: '/admin/events',         label: 'Events',         icon: MdEvent },
  { href: '/admin/venues',         label: 'Venues',         icon: MdLocationOn },
  { href: '/admin/organizers',     label: 'Organizers',     icon: MdPerson },
  { href: '/admin/registrations',  label: 'Registrations',  icon: MdAssignment },
  { href: '/admin/payments',       label: 'Payments',       icon: MdPayment },
  { href: '/admin/sponsors',       label: 'Sponsors',       icon: MdBusinessCenter },
  { href: '/admin/feedback',       label: 'Feedback',       icon: MdFeedback },
  { href: '/admin/reports',        label: 'Reports',        icon: MdAssessment },
];

const studentLinks = [
  { href: '/student/dashboard',     label: 'Dashboard',      icon: MdDashboard },
  { href: '/student/events',        label: 'Browse Events',  icon: MdEvent },
  { href: '/student/registrations', label: 'My Registrations',icon: MdAssignment },
  { href: '/student/payments',      label: 'Payments',       icon: MdPayment },
  { href: '/student/participation', label: 'Participation',  icon: MdSchool },
  { href: '/student/feedback',      label: 'Feedback',       icon: MdFeedback },
  { href: '/student/profile',       label: 'My Profile',     icon: MdAccountCircle },
];

const organizerLinks = [
  { href: '/organizer/dashboard',   label: 'Dashboard',     icon: MdDashboard },
  { href: '/organizer/events',      label: 'My Events',     icon: MdEvent },
  { href: '/organizer/participants',label: 'Participants',   icon: MdPeople },
  { href: '/organizer/venues',      label: 'Venues',        icon: MdLocationOn },
  { href: '/organizer/sponsors',    label: 'Sponsors',      icon: MdBusinessCenter },
  { href: '/organizer/profile',     label: 'My Profile',    icon: MdAccountCircle },
];

const roleLinks = { Admin: adminLinks, Student: studentLinks, Organizer: organizerLinks };
const roleColors = { Admin: 'from-blue-600 to-purple-600', Student: 'from-emerald-600 to-teal-600', Organizer: 'from-orange-600 to-red-600' };

export default function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  if (!user) return null;
  const links = roleLinks[user.role] || [];
  const gradient = roleColors[user.role] || roleColors.Admin;

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className={`p-4 bg-gradient-to-r ${gradient} flex-shrink-0`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center overflow-hidden flex-shrink-0">
            <img src="/logo.png" alt="CEMS Logo" className="w-9 h-9 object-contain" onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='flex'; }} />
            <div style={{ display: 'none' }} className="w-full h-full items-center justify-center">
              <MdSchool className="text-white text-xl" />
            </div>
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-tight">College Event</p>
            <p className="text-white/70 text-xs">Management System</p>
          </div>
        </div>
      </div>

      {/* User Info — clickable to profile */}
      <Link
        href={user.role === 'Student' ? '/student/profile' : user.role === 'Organizer' ? '/organizer/profile' : '#'}
        className="px-4 py-3 border-b border-slate-800 flex items-center gap-3 hover:bg-slate-800/50 transition-colors group"
      >
        <div className={`w-8 h-8 rounded-full bg-gradient-to-r ${gradient} flex items-center justify-center text-white font-bold text-sm overflow-hidden flex-shrink-0`}>
          {user.photo ? (
            <img src={user.photo} alt="" className="w-full h-full object-cover" />
          ) : (
            user.name?.charAt(0)
          )}
        </div>
        <div className="overflow-hidden flex-1">
          <p className="text-slate-200 font-medium text-sm truncate group-hover:text-white transition-colors">{user.name}</p>
          <p className="text-slate-500 text-xs">{user.role}</p>
        </div>
        {(user.role === 'Student' || user.role === 'Organizer') && (
          <MdAccountCircle className="text-slate-500 group-hover:text-slate-300 transition-colors flex-shrink-0" />
        )}
      </Link>

      {/* Nav Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {links.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link key={href} href={href} className={`sidebar-link ${isActive ? 'active' : ''}`}>
              <Icon className="text-lg flex-shrink-0" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-slate-800">
        <button onClick={logout} className="sidebar-link w-full text-red-400 hover:text-red-300 hover:bg-red-900/20">
          <MdLogout className="text-lg" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

