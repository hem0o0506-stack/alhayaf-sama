import { redirect } from 'next/navigation';

// قسم إدارة العروض أُخفي من لوحة التحكم بناءً على طلب صاحب المكتب.
// جداول العروض والصور المرتبطة بها ما زالت محفوظة كاملة في قاعدة البيانات.
export default function AdminOffersPage() {
  redirect('/admin/dashboard');
}
