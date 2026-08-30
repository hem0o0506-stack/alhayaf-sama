import AdminSidebar from '@/components/admin/AdminSidebar';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-brand-black md:flex">
      <AdminSidebar />
      <div className="w-full min-w-0 flex-1 overflow-x-hidden p-4 md:p-8">
        {children}
      </div>
    </div>
  );
}
