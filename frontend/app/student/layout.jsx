'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Navbar from '@/components/Navbar';
import Chatbot from '@/components/Chatbot';
import { AuthProvider } from '@/lib/auth';

function StudentLayoutInner({ children }) {
  const router = useRouter();
  useEffect(() => {
    const user = localStorage.getItem('user');
    if (!user) { router.push('/login'); return; }
    const parsed = JSON.parse(user);
    if (parsed.role !== 'Student') router.push('/login');
  }, [router]);
  return (
    <div>
      <Sidebar />
      <div className="page-container">
        <Navbar title="Student Portal" />
        <div className="mt-6">{children}</div>
      </div>
      <Chatbot />
    </div>
  );
}

export default function StudentLayout({ children }) {
  return <AuthProvider><StudentLayoutInner>{children}</StudentLayoutInner></AuthProvider>;
}

