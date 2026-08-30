import OfferForm from '@/components/admin/OfferForm';

export default function NewOfferPage() {
  return (
    <div>
      <h1 className="mb-8 text-2xl font-extrabold text-white">إضافة عرض جديد</h1>
      <div className="card-base max-w-2xl p-6 md:p-8">
        <OfferForm />
      </div>
    </div>
  );
}
