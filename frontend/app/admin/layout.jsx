'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Navbar from '@/components/Navbar';
import Chatbot from '@/components/Chatbot';
import { AuthProvider } from '@/lib/auth';

function AdminLayoutInner({ children, title }) {
  const router = useRouter();
  useEffect(() => {
    const user = localStorage.getItem('user');
    if (!user) { router.push('/login'); return; }
    const parsed = JSON.parse(user);
    if (parsed.role !== 'Admin') router.push('/login');
  }, [router]);

  return (
    <div>
      <Sidebar />
      <div className="page-container">
        <Navbar title={title || 'Admin Panel'} />
        <div className="mt-6">{children}</div>
      </div>
      <Chatbot />
    </div>
  );
}

export default function AdminLayout({ children }) {
  return (
    <AuthProvider>
      <AdminLayoutInner>{children}</AdminLayoutInner>
    </AuthProvider>
  );
}

