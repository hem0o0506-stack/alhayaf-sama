import PropertyForm from '@/components/admin/PropertyForm';

export default function NewPropertyPage() {
  return (
    <div>
      <h1 className="mb-6 text-xl font-extrabold text-white md:text-2xl">إضافة عقار جديد</h1>
      <div className="max-w-4xl">
        <PropertyForm />
      </div>
    </div>
  );
}
