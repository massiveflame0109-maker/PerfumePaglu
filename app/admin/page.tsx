import { Suspense } from 'react';
import { AdminDashboardClient } from '@/components/AdminDashboardClient';

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface" />}>
      <AdminDashboardClient />
    </Suspense>
  );
}
