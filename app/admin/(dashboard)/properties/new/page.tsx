import PropertyForm from '@/components/admin/PropertyForm';

export default function NewPropertyPage() {
  return (
    <div>
      <h1 className="mb-8 text-2xl font-extrabold text-white">إضافة عقار جديد</h1>
      <div className="card-base max-w-4xl p-6 md:p-8">
        <PropertyForm />
      </div>
    </div>
  );
}
