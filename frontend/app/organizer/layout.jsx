'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Navbar from '@/components/Navbar';
import Chatbot from '@/components/Chatbot';
import { AuthProvider } from '@/lib/auth';

function OrganizerLayoutInner({ children }) {
  const router = useRouter();
  useEffect(() => {
    const user = localStorage.getItem('user');
    if (!user) { router.push('/login'); return; }
    const parsed = JSON.parse(user);
    if (parsed.role !== 'Organizer') router.push('/login');
  }, [router]);
  return (
    <div>
      <Sidebar />
      <div className="page-container">
        <Navbar title="Organizer Portal" />
        <div className="mt-6">{children}</div>
      </div>
      <Chatbot />
    </div>
  );
}

export default function OrganizerLayout({ children }) {
  return <AuthProvider><OrganizerLayoutInner>{children}</OrganizerLayoutInner></AuthProvider>;
}

