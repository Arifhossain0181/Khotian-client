export default function MarketingPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 text-center">
      <p className="text-sm font-semibold tracking-wide text-emerald-700">খতিয়ান দলিল</p>
      <h1 className="mt-4 max-w-2xl text-4xl font-bold tracking-tight text-slate-900">
        খতিয়ান ও দলিল ব্যবস্থাপনা, এক জায়গায়
      </h1>
      <p className="mt-4 max-w-xl text-slate-600">
        দলিল সংরক্ষণ, তুলনা এবং রিপোর্ট তৈরি করুন নিরাপদভাবে।
      </p>
      <div className="mt-8 flex items-center gap-3">
        <a
          href="/login"
          className="rounded-lg bg-emerald-700 px-5 py-2.5 font-medium text-white hover:bg-emerald-800"
        >
          লগইন
        </a>
        <a
          href="/register"
          className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-medium text-slate-800 hover:bg-slate-50"
        >
          রেজিস্ট্রেশন
        </a>
      </div>
    </main>
  );
}
