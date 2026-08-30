import OfferForm from '@/components/admin/OfferForm';

export default function NewOfferPage() {
  return (
    <div>
      <h1 className="mb-6 text-xl font-extrabold text-white md:text-2xl">إضافة عرض جديد</h1>
      <div className="card-base max-w-2xl p-4 md:p-8">
        <OfferForm />
      </div>
    </div>
  );
}
