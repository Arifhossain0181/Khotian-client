"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type Category = "all" | "service" | "office";

type Location = {
  name: string;
  area: string;
  category: Exclude<Category, "all">;
  district: string;
  map: string;
};

const LOCATIONS: Location[] = [
  { name: "ঢাকা জেলা ভূমি রেকর্ড কেন্দ্র", area: "তেজগাঁও, ঢাকা ১২০৮", category: "office", district: "ঢাকা", map: "https://www.google.com/maps/search/Tejgaon+Dhaka+Land+Office" },
  { name: "চট্টগ্রাম ডিজিটাল সেবা desks", area: "আগ্রাবাদ, চট্টগ্রাম ৪১০০", category: "office", district: "চট্টগ্রাম", map: "https://www.google.com/maps/search/Agrabad+Chattogram+Land+Office" },
  { name: "রাজশাহী নথি সহায়তা কেন্দ্র", area: "কাজীহাটা, রাজশাহী ৬০০০", category: "office", district: "রাজশাহী", map: "https://www.google.com/maps/search/Rajshahi+Land+Office" },
  { name: "খুলনা ভূমি তথ্য সেবা", area: "খালিশপুর, খুলনা ৯০০০", category: "office", district: "খুলনা", map: "https://www.google.com/maps/search/Khulna+Land+Office" },
  { name: "সিলেট দলিল সহায়তা ডেস্ক", area: "জিন্দাবাজার, সিলেট ৩১০০", category: "office", district: "সিলেট", map: "https://www.google.com/maps/search/Sylhet+Land+Office" },
  { name: "বরিশাল রেকর্ড সাপোর্ট", area: "বান্ধ রোড, বরিশাল ৮২০০", category: "office", district: "বরিশাল", map: "https://www.google.com/maps/search/Barishal+Land+Office" },
  { name: "রংপুর ডিজিটাল নথি কেন্দ্র", area: "স্টেশন রোড, রংপুর ৫৪০০", category: "office", district: "রংপুর", map: "https://www.google.com/maps/search/Rangpur+Land+Office" },
  { name: "ময়মনসিংহ ভূমি সেবা", area: "গাংগিনারপার, ময়মনসিংহ ২২০০", category: "office", district: "ময়মনসিংহ", map: "https://www.google.com/maps/search/Mymensingh+Land+Office" },
  { name: "খতিয়ান যাচাই সেবা", area: "অনলাইন • সারাদেশ", category: "service", district: "সারাদেশ", map: "https://www.google.com/maps/search/Bangladesh" },
  { name: "দলিল সংরক্ষণ সেবা", area: "অনলাইন • সারাদেশ", category: "service", district: "সারাদেশ", map: "https://www.google.com/maps/search/Bangladesh" },
  { name: "নথি তুলনা রিপোর্ট", area: "অনলাইন • সারাদেশ", category: "service", district: "সারাদেশ", map: "https://www.google.com/maps/search/Bangladesh" },
  { name: "নামজারি সহায়তা", area: "অনলাইন • সারাদেশ", category: "service", district: "সারাদেশ", map: "https://www.google.com/maps/search/Bangladesh" },
  { name: "গাজীপুর ভূমি সহায়তা", area: "জয়দেবপুর, গাজীপুর ১৭০০", category: "office", district: "ঢাকা", map: "https://www.google.com/maps/search/Gazipur+Land+Office" },
  { name: "নারায়ণগঞ্জ সেবা কেন্দ্র", area: "চাষাঢ়া, নারায়ণগঞ্জ ১৪০০", category: "office", district: "ঢাকা", map: "https://www.google.com/maps/search/Narayanganj+Land+Office" },
  { name: "কুমিল্লা নথি সহায়তা", area: "কান্দিরপাড়, কুমিল্লা ৩৫০০", category: "office", district: "চট্টগ্রাম", map: "https://www.google.com/maps/search/Cumilla+Land+Office" },
  { name: "বগুড়া ভূমি তথ্য কেন্দ্র", area: "সাতমাথা, বগুড়া ৫৮০০", category: "office", district: "রাজশাহী", map: "https://www.google.com/maps/search/Bogura+Land+Office" },
  { name: "ফরিদপুর সেবা ডেস্ক", area: "ঝিলটুলী, ফরিদপুর ৭৮০০", category: "office", district: "ঢাকা", map: "https://www.google.com/maps/search/Faridpur+Land+Office" },
  { name: "যশোর ডিজিটাল সহায়তা", area: "দড়াটানা, যশোর ৭৪০০", category: "office", district: "খুলনা", map: "https://www.google.com/maps/search/Jashore+Land+Office" },
];

const DISTRICTS = ["সব এলাকা", ...Array.from(new Set(LOCATIONS.map((l) => l.district)))];

const COLLECTIONS = [
  {
    tag: "খতিয়ান",
    title: "খতিয়ান রেকর্ড",
    note: "সব খতিয়ান এক জায়গায়, সহজে খুঁজুন।",
    image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80",
    alt: "সবুজ জমির আকাশ থেকে তোলা দৃশ্য",
  },
  {
    tag: "দলিল",
    title: "দলিল সংরক্ষণ",
    note: "মূল দলিলের ডিজিটাল কপি নিরাপদে রাখুন।",
    image: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1200&q=80",
    alt: "নথিপত্র ও কলমের টেবিল",
  },
  {
    tag: "তুলনা",
    title: "নথি তুলনা",
    note: "দুই নথির পার্থক্য এক নজরে দেখুন।",
    image: "https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=1200&q=80",
    alt: "ম্যাপ ও পরিকল্পনার ছবি",
  },
  {
    tag: "রিপোর্ট",
    title: "স্পষ্ট রিপোর্ট",
    note: "প্রয়োজনে সঙ্গে সঙ্গে শেয়ারযোগ্য রিপোর্ট।",
    image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80",
    alt: "ক্যালকুলেটর ও রিপোর্ট কাগজ",
  },
];

const PROJECTS = [
  { src: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80", alt: "জমির মাঠের দৃশ্য", tall: false },
  { src: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&q=80", alt: "দলিল নথিপত্র", tall: true },
  { src: "https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=900&q=80", alt: "ম্যাপ পরিকল্পনা", tall: false },
  { src: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80", alt: "হিসাব রিপোর্ট", tall: true },
  { src: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80", alt: "আধুনিক অফিস", tall: false },
  { src: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=900&q=80", alt: "বাড়ি ও সম্পত্তি", tall: true },
  { src: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=900&q=80", alt: "আইন ও নথি", tall: false },
];

function Mark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M3 7.5 12 3l9 4.5-9 4.5-9-4.5Z" />
      <path d="M7 9.7V14c0 1.7 2.2 3 5 3s5-1.3 5-3V9.7" />
      <path d="M12 12v8" />
    </svg>
  );
}

export function MarketingHome() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [cookieOpen, setCookieOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [filter, setFilter] = useState<Category>("all");
  const [district, setDistrict] = useState("সব এলাকা");
  const [page, setPage] = useState(1);
  const [activeCollection, setActiveCollection] = useState(0);

  useEffect(() => {
    const seen = localStorage.getItem("kd_cookie_consent");
    if (!seen) setCookieOpen(true);
  }, []);

  useEffect(() => {
    if (!contactOpen) setSubmitted(false);
  }, [contactOpen]);

  useEffect(() => {
    document.body.style.overflow = menuOpen || contactOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen, contactOpen]);

  const filtered = useMemo(() => {
    return LOCATIONS.filter((l) => (filter === "all" || l.category === filter) && (district === "সব এলাকা" || l.district === district));
  }, [filter, district]);

  const perPage = 6;
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  function acceptCookies(value: "accepted" | "rejected") {
    localStorage.setItem("kd_cookie_consent", value);
    setCookieOpen(false);
  }

  function go(id: string) {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function onContactSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <div className="op-root min-h-screen bg-white text-black" style={{ fontFamily: "var(--font-inter), var(--font-body), system-ui, sans-serif" }}>
      <header className="fixed inset-x-0 top-0 z-50 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] w-full max-w-[90rem] items-center justify-between px-5 sm:px-8">
          <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="inline-flex items-center gap-3" aria-label="খতিয়ান দলিল হোম">
            <span className="grid h-10 w-10 place-items-center rounded-[5px] bg-black text-white">
              <Mark className="h-5 w-5" />
            </span>
            <span className="text-[15px] font-semibold tracking-[-0.01em]">খতিয়ান দলিল</span>
          </button>

          <nav className="hidden items-center gap-7 md:flex" aria-label="প্রধান নেভিগেশন">
            <button onClick={() => go("services")} className="text-[13px] font-medium tracking-[-0.01em] text-black/80 transition hover:text-black">সেবা</button>
            <button onClick={() => go("coverage")} className="text-[13px] font-medium tracking-[-0.01em] text-black/80 transition hover:text-black">কাভারেজ</button>
            <button onClick={() => go("about")} className="text-[13px] font-medium tracking-[-0.01em] text-black/80 transition hover:text-black">আমাদের সম্পর্কে</button>
            <Link href="/login" className="text-[13px] font-medium tracking-[-0.01em] text-black/80 transition hover:text-black">লগইন</Link>
          </nav>

          <div className="flex items-center gap-3">
            <button onClick={() => setContactOpen(true)} className="hidden rounded-[5px] bg-black px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-black/85 sm:inline-flex">
              যোগাযোগ করুন
            </button>
            <button onClick={() => setMenuOpen((v) => !v)} className="inline-flex h-10 w-10 items-center justify-center rounded-[5px] border border-black/10 md:hidden" aria-label="মেনু" aria-expanded={menuOpen}>
              <span className="relative block h-3 w-4">
                <span className={`absolute left-0 top-0 block h-px w-4 bg-black transition ${menuOpen ? "top-[5px] rotate-45" : ""}`} />
                <span className={`absolute left-0 top-[5px] block h-px w-4 bg-black transition ${menuOpen ? "opacity-0" : ""}`} />
                <span className={`absolute left-0 top-[10px] block h-px w-4 bg-black transition ${menuOpen ? "top-[5px] -rotate-45" : ""}`} />
              </span>
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t border-black/10 bg-white px-5 py-6 md:hidden">
            <div className="flex flex-col gap-4">
              <button onClick={() => go("services")} className="text-left text-[28px] font-semibold tracking-[-0.03em]">সেবা</button>
              <button onClick={() => go("coverage")} className="text-left text-[28px] font-semibold tracking-[-0.03em]">কাভারেজ</button>
              <button onClick={() => go("about")} className="text-left text-[28px] font-semibold tracking-[-0.03em]">আমাদের সম্পর্কে</button>
              <Link href="/login" onClick={() => setMenuOpen(false)} className="text-left text-[28px] font-semibold tracking-[-0.03em]">লগইন</Link>
              <button onClick={() => { setMenuOpen(false); setContactOpen(true); }} className="mt-2 inline-flex w-full items-center justify-center rounded-[5px] bg-black px-5 py-3 text-sm font-semibold text-white">যোগাযোগ করুন</button>
            </div>
          </div>
        )}
      </header>

      <main>
        <section className="relative overflow-hidden bg-[#f5f5f5] pt-[72px]">
          <div className="mx-auto grid min-h-[calc(100svh-72px)] w-full max-w-[90rem] grid-cols-1 items-end gap-10 px-5 pb-10 pt-10 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:pb-16 lg:pt-16">
            <div className="relative z-10 max-w-[52rem] pb-6 lg:pb-14">
              <p className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-black/55">
                <span className="h-1.5 w-1.5 rounded-full bg-[#c9a45c]" />
                LAND RECORD MANAGEMENT
              </p>
              <h1 className="mt-7 text-[clamp(2.75rem,8vw,5.8rem)] font-semibold leading-[0.92] tracking-[-0.04em] text-black">
                কাগজ হয়ে
                <span className="mt-2 block">যাক নিশ্চিন্ত।</span>
              </h1>
              <p className="mt-7 max-w-[38rem] text-[17px] leading-[1.75] tracking-[-0.01em] text-black/70 sm:text-[19px]">
                খতিয়ান ও দলিল সংরক্ষণ, তুলনা এবং রিপোর্ট—সবকিছু এক নিরাপদ ডিজিটাল ঠিকানায়। আপনার ভূমি নথি, গুছানো ও হাতের কাছে।
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-3">
                <Link href="/register" className="inline-flex items-center rounded-[5px] bg-black px-7 py-3.5 text-[14px] font-semibold text-white transition hover:bg-black/85">
                  বিনামূল্যে শুরু করুন
                </Link>
                <button onClick={() => go("about")} className="inline-flex items-center rounded-[5px] border border-black/20 bg-transparent px-7 py-3.5 text-[14px] font-semibold text-black transition hover:bg-black/5">
                  আমাদের সম্পর্কে
                </button>
              </div>
              <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-[12px] font-medium uppercase tracking-[0.08em] text-black/55">
                <span className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#1f4d3a]" />নিরাপদ সংরক্ষণ</span>
                <span className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#1f4d3a]" />সহজ তুলনা</span>
                <span className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#1f4d3a]" />স্পষ্ট রিপোর্ট</span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[620px]">
              <div className="absolute -left-6 -top-6 h-40 w-40 rounded-full bg-[#c9a45c]/25 blur-3xl" aria-hidden="true" />
              <div className="absolute -bottom-8 -right-4 h-48 w-48 rounded-full bg-[#1f4d3a]/15 blur-3xl" aria-hidden="true" />
              <div className="relative overflow-hidden rounded-[5px] bg-[#0f1a14] shadow-[0_30px_90px_rgba(0,0,0,0.18)]">
                <img
                  src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=80"
                  alt="সবুজ জমির আকাশচিত্র"
                  className="h-[420px] w-full object-cover opacity-80 mix-blend-luminosity sm:h-[560px] lg:h-[680px]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0f1a14] via-[#0f1a14]/10 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#d8ceba]">আপনার ডিজিটাল দলিল ঘর</p>
                  <p className="font-display mt-3 max-w-[18rem] text-[28px] leading-[1.2] font-semibold text-[#fbf8f2] sm:text-[34px]">
                    প্রতিটি নথি, নিজের জায়গায়।
                  </p>
                  <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/15 pt-5">
                    {[
                      ["১০০%", "নিরাপদ"],
                      ["২৪/৭", "অ্যাক্সেস"],
                      ["সহজ", "ব্যবহার"],
                    ].map(([value, label]) => (
                      <div key={label}>
                        <p className="text-[20px] font-semibold tracking-[-0.02em] text-[#f6f1e7]">{value}</p>
                        <p className="mt-1 text-[12px] text-[#cdc6b6]">{label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-black/10 bg-white">
          <div className="mx-auto flex w-full max-w-[90rem] flex-col gap-5 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between">
            <p className="max-w-[14rem] text-[12px] font-semibold uppercase leading-[1.7] tracking-[0.14em] text-black/45">
              সারাদেশের ভূমি সেবায় বিশ্বস্ত সঙ্গী
            </p>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-[14px] font-semibold tracking-[-0.01em] text-black/35 sm:text-[16px]">
              {["খতিয়ান রেকর্ড", "দলিল ব্যবস্থাপনা", "নামজারি সহায়তা", "ভূমি রিপোর্ট", "নথি তুলনা"].map((name) => (
                <span key={name} className="whitespace-nowrap">{name}</span>
              ))}
            </div>
          </div>
        </section>

        <section id="services" className="bg-[#f5f5f5] px-5 py-20 sm:px-8 sm:py-28">
          <div className="mx-auto w-full max-w-[90rem]">
            <div className="grid gap-8 lg:grid-cols-[1fr_0.9fr] lg:items-end">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-black/45">আমাদের সেবা</p>
                <h2 className="mt-5 max-w-[48rem] text-[clamp(2rem,5vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.04em]">
                  প্রতিটি নথির জন্য আলাদা সমাধান
                </h2>
              </div>
              <p className="max-w-[34rem] text-[16px] leading-[1.9] text-black/65 lg:justify-self-end">
                খতিয়ান, দলিল, তুলনা ও রিপোর্ট—ভূমি নথির প্রতিটি প্রয়োজনে আমরা আপনার পাশে। নিজের মতো করে গুছিয়ে রাখুন সবকিছু।
              </p>
            </div>

            <div className="mt-14 grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
              <div className="overflow-hidden rounded-[5px] bg-[#111]">
                <div className="relative aspect-[4/5] w-full">
                  <img
                    src={COLLECTIONS[activeCollection].image}
                    alt={COLLECTIONS[activeCollection].alt}
                    className="h-full w-full object-cover transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <div className="absolute bottom-0 left-0 p-7 sm:p-9">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/70">{COLLECTIONS[activeCollection].tag}</p>
                    <p className="mt-3 text-[30px] font-semibold leading-[1.1] tracking-[-0.03em] text-white sm:text-[38px]">
                      {COLLECTIONS[activeCollection].title}
                    </p>
                    <p className="mt-3 max-w-[22rem] text-[14px] leading-[1.8] text-white/75">{COLLECTIONS[activeCollection].note}</p>
                  </div>
                </div>
              </div>

              <div className="divide-y divide-black/10 border-y border-black/10">
                {COLLECTIONS.map((item, i) => {
                  const active = i === activeCollection;
                  return (
                    <button
                      key={item.title}
                      onMouseEnter={() => setActiveCollection(i)}
                      onFocus={() => setActiveCollection(i)}
                      onClick={() => setActiveCollection(i)}
                      className={`group flex w-full items-start gap-5 py-7 text-left transition ${active ? "opacity-100" : "opacity-65 hover:opacity-100"}`}
                    >
                      <span className="mt-1 text-[12px] font-semibold tabular-nums text-black/40">0{i + 1}</span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-4">
                          <h3 className="text-[24px] font-semibold leading-[1.2] tracking-[-0.03em] sm:text-[30px]">{item.title}</h3>
                          <span className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/15 text-[18px] transition ${active ? "translate-x-0 bg-black text-white" : "-translate-x-1"}`}>
                            ↗
                          </span>
                        </div>
                        <p className="mt-3 max-w-[32rem] text-[15px] leading-[1.85] text-black/65">{item.note}</p>
                      </div>
                    </button>
                  );
                })}
                <div className="pt-7">
                  <Link href="/register" className="inline-flex items-center gap-2 text-[14px] font-semibold text-black underline decoration-[#c9a45c] decoration-2 underline-offset-4 hover:text-black/70">
                    সব সেবা দেখুন <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="bg-white px-5 py-20 sm:px-8 sm:py-28">
          <div className="mx-auto grid w-full max-w-[90rem] gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-16">
            <div className="relative">
              <div className="overflow-hidden rounded-[5px] bg-[#f5f5f5]">
                <img
                  src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80"
                  alt="জমি ও সম্পত্তির নথি ব্যবস্থাপনা"
                  className="h-[420px] w-full object-cover grayscale-[15%] sm:h-[560px]"
                />
              </div>
              <div className="absolute -bottom-5 -right-3 rounded-[5px] border border-black/10 bg-white p-5 shadow-[0_12px_40px_rgba(0,0,0,0.08)] sm:-right-6 sm:bottom-8 sm:p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-black/45">আমাদের লক্ষ্য</p>
                <p className="font-display mt-2 max-w-[14rem] text-[20px] leading-[1.3] font-semibold tracking-[-0.02em] text-[#1f4d3a]">
                  ভূমি নথি হোক নিরাপদ, গুছানো ও সহজলভ্য।
                </p>
              </div>
            </div>

            <div className="max-w-[40rem] lg:pl-6">
              <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-black/45">আমাদের সম্পর্কে</p>
              <h2 className="mt-5 text-[clamp(2rem,4.6vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.04em]">
                আমরা আপনার ভূমি নথির জন্য একটি বিশ্বস্ত ডিজিটাল ঠিকানা তৈরি করছি
              </h2>
              <div className="mt-8 space-y-5 text-[16px] leading-[1.95] text-black/68">
                <p>
                  খতিয়ান দলিল একটি আধুনিক ভূমি নথি ব্যবস্থাপনা প্ল্যাটফর্ম। এখানে আপনি খতিয়ান ও দলিল সংরক্ষণ করতে পারবেন, একাধিক নথি তুলনা করতে পারবেন, এবং প্রয়োজনে স্পষ্ট রিপোর্ট তৈরি করতে পারবেন।
                </p>
                <p>
                  আমাদের লক্ষ্য হলো জমির কাগজপত্র নিয়ে মানুষের দুশ্চিন্তা কমানো। জটিল নথিকে সহজ, ছড়ানো তথ্যকে গুছানো, এবং গুরুত্বপূর্ণ রেকর্ডকে নিরাপদ রাখা—এই তিনটি বিষয়েই আমরা কাজ করি।
                </p>
              </div>
              <div className="mt-10 flex flex-wrap gap-10 border-t border-black/10 pt-8">
                {[
                  ["নিরাপদ", "ডাটা সুরক্ষায় গুরুত্ব"],
                  ["সহজ", "সবাই ব্যবহার করতে পারে"],
                  ["বিশ্বস্ত", "নথি থাকে হাতের কাছে"],
                ].map(([title, sub]) => (
                  <div key={title}>
                    <p className="text-[18px] font-semibold tracking-[-0.02em]">{title}</p>
                    <p className="mt-1 text-[13px] text-black/55">{sub}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="projects" className="overflow-hidden bg-[#f5f5f5] py-20 sm:py-28">
          <div className="mx-auto mb-12 flex w-full max-w-[90rem] flex-col gap-5 px-5 sm:px-8 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-black/45">বাস্তব ব্যবহারে</p>
              <h2 className="mt-5 max-w-[44rem] text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.04em]">
                যেখানে ভূমি নথি, সেখানে খতিয়ান দলিল
              </h2>
            </div>
            <p className="max-w-[28rem] text-[15px] leading-[1.9] text-black/62">
              জমির মালিক থেকে পেশাদার সেবা—প্রতিদিনের নথি ব্যবস্থাপনায় আমাদের সমাধান কাজ করে।
            </p>
          </div>

          <div className="op-marquee group">
            <div className="op-marquee-track">
              {[...PROJECTS, ...PROJECTS].map((item, i) => (
                <figure key={`${item.src}-${i}`} className={`relative shrink-0 overflow-hidden rounded-[5px] bg-[#ddd] ${item.tall ? "h-[320px] w-[260px] sm:h-[440px] sm:w-[340px]" : "h-[320px] w-[320px] sm:h-[440px] sm:w-[440px]"}`}>
                  <img src={item.src} alt={item.alt} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.01]" loading="lazy" />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/45 to-transparent p-5">
                    <p className="text-[12px] font-medium text-white/90">{item.alt}</p>
                  </div>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-black px-5 py-20 text-white sm:px-8 sm:py-28">
          <div className="mx-auto grid w-full max-w-[90rem] gap-12 lg:grid-cols-[1fr_1fr] lg:items-end">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-white/45">আপনার জন্য সঠিক সেবা</p>
              <h2 className="mt-5 max-w-[42rem] text-[clamp(2rem,5vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.04em]">
                আপনার প্রয়োজন অনুযায়ী সেবা বেছে নিন
              </h2>
              <p className="mt-7 max-w-[34rem] text-[16px] leading-[1.9] text-white/65">
                ব্যক্তিগত জমির নথি হোক বা পেশাদার ব্যবস্থাপনা—খতিয়ান দলিল আপনাকে দেয় সঠিক টুল, সঠিক সময়ে।
              </p>
              <div className="mt-10">
                <Link href="/register" className="inline-flex items-center rounded-[5px] bg-white px-7 py-3.5 text-[14px] font-semibold text-black transition hover:bg-white/90">
                  বিনামূল্যে শুরু করুন
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                ["খতিয়ান ব্যবস্থাপনা", "সব খতিয়ান ডিজিটালি সংরক্ষণ ও অনুসন্ধান করুন।"],
                ["দলিল সংরক্ষণ", "গুরুত্বপূর্ণ দলিলের নিরাপদ ডিজিটাল কপি রাখুন।"],
                ["নথি তুলনা", "দুই বা ততোধিক নথির পার্থক্য দ্রুত বুঝুন।"],
                ["রিপোর্ট ও সারাংশ", "প্রয়োজনমতো পরিষ্কার রিপোর্ট তৈরি করুন।"],
              ].map(([title, desc], i) => (
                <div key={title} className="rounded-[5px] border border-white/10 bg-white/[0.04] p-6 transition hover:bg-white/[0.08]">
                  <span className="text-[12px] font-semibold text-[#d0cec4]">0{i + 1}</span>
                  <p className="mt-5 text-[20px] font-semibold tracking-[-0.02em]">{title}</p>
                  <p className="mt-2 text-[14px] leading-[1.8] text-white/60">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="coverage" className="bg-white px-5 py-20 sm:px-8 sm:py-28">
          <div className="mx-auto w-full max-w-[90rem]">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-black/45">কোথায় পাবেন</p>
                <h2 className="mt-5 text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.04em]">
                  আপনার এলাকার সেবা
                  <span className="ml-3 align-top text-[0.45em] font-medium tracking-normal text-black/35">({filtered.length})</span>
                </h2>
              </div>
              <p className="max-w-[30rem] text-[15px] leading-[1.9] text-black/62">
                সারাদেশে অনলাইন সেবা এবং নির্বাচিত সহায়তা কেন্দ্র—যেখান থেকে আপনার জন্য সুবিধাজনক, সেখান থেকে শুরু করুন।
              </p>
            </div>

            <div className="mt-10 flex flex-col gap-5 border-b border-black/10 pb-6 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                {([
                  ["all", "সব"],
                  ["office", "সহায়তা কেন্দ্র"],
                  ["service", "অনলাইন সেবা"],
                ] as const).map(([value, label]) => (
                  <button
                    key={value}
                    onClick={() => { setFilter(value); setPage(1); }}
                    className={`rounded-[5px] px-4 py-2.5 text-[13px] font-medium transition ${filter === value ? "bg-black text-white" : "bg-[#f5f5f5] text-black/70 hover:bg-[#ececec] hover:text-black"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-3 text-[13px] text-black/60">
                <span className="font-medium">এলাকা</span>
                <select
                  value={district}
                  onChange={(e) => { setDistrict(e.target.value); setPage(1); }}
                  className="min-w-[180px] rounded-[5px] border border-black/15 bg-white px-3 py-2.5 text-[13px] text-black outline-none focus:border-black"
                >
                  {DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {paged.map((loc) => (
                <a
                  key={`${loc.name}-${loc.area}`}
                  href={loc.map}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex min-h-[148px] flex-col justify-between rounded-[5px] border border-black/10 bg-[#f5f5f5] p-6 transition hover:border-black/20 hover:bg-[#efefef]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="inline-flex rounded-[3px] bg-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-black/50">
                      {loc.category === "office" ? "কেন্দ্র" : "অনলাইন"}
                    </span>
                    <span className="text-[16px] text-black/30 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-black/70">↗</span>
                  </div>
                  <div className="mt-8">
                    <h3 className="text-[20px] font-semibold leading-[1.25] tracking-[-0.02em] text-black">{loc.name}</h3>
                    <p className="mt-2 text-[13px] leading-[1.7] text-black/55">{loc.area}</p>
                  </div>
                </a>
              ))}
            </div>

            {filtered.length === 0 && (
              <p className="mt-8 rounded-[5px] border border-black/10 bg-[#f5f5f5] px-6 py-10 text-center text-[14px] text-black/55">
                এই ফিল্টারে কোনো ফলাফল পাওয়া যায়নি।
              </p>
            )}

            <div className="mt-10 flex items-center justify-between gap-4 border-t border-black/10 pt-6">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage === 1}
                className="rounded-[5px] px-3 py-2 text-[13px] font-medium text-black/70 transition hover:bg-[#f5f5f5] hover:text-black disabled:cursor-not-allowed disabled:opacity-35"
              >
                ← আগের
              </button>
              <p className="text-[13px] tabular-nums text-black/50">{safePage} / {totalPages}</p>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage === totalPages}
                className="rounded-[5px] px-3 py-2 text-[13px] font-medium text-black/70 transition hover:bg-[#f5f5f5] hover:text-black disabled:cursor-not-allowed disabled:opacity-35"
              >
                পরের →
              </button>
            </div>
          </div>
        </section>

        <section className="bg-[#f5f5f5] px-5 py-20 sm:px-8 sm:py-28">
          <div className="mx-auto grid w-full max-w-[90rem] gap-10 border-t border-black/10 pt-10 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-black/45">আজই শুরু করুন</p>
              <h2 className="mt-5 max-w-[52rem] text-[clamp(2.2rem,6vw,4.8rem)] font-semibold leading-[0.98] tracking-[-0.04em]">
                আপনার ভূমি নথি হোক
                <span className="block text-[#1f4d3a]">পরবর্তী নিখুঁত রেকর্ড।</span>
              </h2>
              <p className="mt-7 max-w-[34rem] text-[16px] leading-[1.9] text-black/65">
                সংরক্ষণ থেকে রিপোর্ট—সবকিছু হবে গুছানো, নিরাপদ এবং সহজে পাওয়া যাবে।
              </p>
            </div>
            <div className="flex flex-col items-start gap-4 lg:items-end">
              <button onClick={() => setContactOpen(true)} className="inline-flex items-center rounded-[5px] bg-black px-8 py-4 text-[14px] font-semibold text-white transition hover:bg-black/85">
                একটি প্রকল্প শুরু করুন
              </button>
              <a href="mailto:info@khotian-dolil.local" className="text-[14px] text-black/60 underline decoration-black/25 underline-offset-4 hover:text-black">
                info@khotian-dolil.local
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-black/10 bg-white px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto grid w-full max-w-[90rem] gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="flex flex-col justify-between gap-8">
            <div className="inline-flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-[5px] bg-[#f5f5f5] text-black">
                <Mark className="h-6 w-6" />
              </span>
              <span className="text-[20px] font-semibold tracking-[-0.02em]">খতিয়ান দলিল</span>
            </div>
            <p className="max-w-[22rem] text-[13px] leading-[1.9] text-black/55">
              ভূমি নথি সংরক্ষণ, তুলনা ও রিপোর্টের জন্য একটি আধুনিক ডিজিটাল সমাধান।
            </p>
            <p className="text-[12px] text-black/45">© {new Date().getFullYear()} খতিয়ান দলিল। সর্বস্বত্ব সংরক্ষিত।</p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-black/40">সোশ্যাল</p>
              <ul className="mt-4 space-y-2.5 text-[14px] text-black/75">
                <li><a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" className="hover:text-black">Facebook</a></li>
                <li><a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" className="hover:text-black">Instagram</a></li>
              </ul>
            </div>
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-black/40">ঠিকানা</p>
              <p className="mt-4 text-[14px] leading-[1.8] text-black/75">ঢাকা, বাংলাদেশ</p>
            </div>
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-black/40">যোগাযোগ</p>
              <ul className="mt-4 space-y-2.5 text-[14px] text-black/75">
                <li><a href="mailto:info@khotian-dolil.local" className="hover:text-black">info@khotian-dolil.local</a></li>
                <li><Link href="/login" className="hover:text-black">অ্যাকাউন্ট লগইন</Link></li>
              </ul>
            </div>
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-black/40">আইনি</p>
              <ul className="mt-4 space-y-2.5 text-[14px] text-black/75">
                <li><button onClick={() => setCookieOpen(true)} className="text-left hover:text-black">কুকি সেটিংস</button></li>
                <li><span className="text-black/45">গোপনীয়তা নীতি</span></li>
              </ul>
            </div>
          </div>
        </div>
      </footer>

      {contactOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6" role="dialog" aria-modal="true" aria-label="যোগাযোগ ফর্ম">
          <button className="absolute inset-0 bg-black/45" aria-label="বন্ধ করুন" onClick={() => setContactOpen(false)} />
          <div className="relative z-10 w-full max-w-[680px] rounded-[5px] bg-white p-6 shadow-[0_30px_100px_rgba(0,0,0,0.25)] sm:p-10">
            <div className="flex items-start justify-between gap-6">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-black/45">যোগাযোগ</p>
                <h3 className="mt-3 text-[32px] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[40px]">আপনার গল্প বলুন</h3>
                <p className="mt-3 max-w-[28rem] text-[14px] leading-[1.8] text-black/60">কয়েকটি তথ্য দিন, আমরা ১–২ কর্মদিবসের মধ্যে আপনার সাথে যোগাযোগ করব।</p>
              </div>
              <button onClick={() => setContactOpen(false)} className="inline-flex h-10 w-10 items-center justify-center rounded-[5px] border border-black/10 text-[20px] text-black/60 hover:bg-[#f5f5f5] hover:text-black" aria-label="বন্ধ করুন">×</button>
            </div>

            {submitted ? (
              <div className="mt-8 rounded-[5px] bg-[#f5f5f5] p-8">
                <p className="text-[22px] font-semibold tracking-[-0.02em] text-[#1f4d3a]">আপনার বার্তা পাঠানো হয়েছে</p>
                <p className="mt-3 max-w-[28rem] text-[14px] leading-[1.8] text-black/65">ধন্যবাদ! আমরা আপনার বার্তা পেয়েছি এবং শীঘ্রই যোগাযোগ করব।</p>
                <button onClick={() => setContactOpen(false)} className="mt-6 inline-flex rounded-[5px] bg-black px-5 py-3 text-[13px] font-semibold text-white">বন্ধ করুন</button>
              </div>
            ) : (
              <form onSubmit={onContactSubmit} className="mt-8 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-2 block text-[12px] font-medium text-black/70">আপনার নাম</span>
                    <input required name="name" className="w-full rounded-[5px] border border-black/15 bg-white px-4 py-3 text-[14px] outline-none transition focus:border-black" placeholder="পূর্ণ নাম" />
                  </label>
                  <label className="block">
                    <span className="mb-2 block text-[12px] font-medium text-black/70">ইমেইল</span>
                    <input required type="email" name="email" className="w-full rounded-[5px] border border-black/15 bg-white px-4 py-3 text-[14px] outline-none transition focus:border-black" placeholder="name@example.com" />
                  </label>
                </div>
                <label className="block">
                  <span className="mb-2 block text-[12px] font-medium text-black/70">বিষয়</span>
                  <input name="subject" className="w-full rounded-[5px] border border-black/15 bg-white px-4 py-3 text-[14px] outline-none transition focus:border-black" placeholder="আপনি কী বিষয়ে জানতে চান?" />
                </label>
                <label className="block">
                  <span className="mb-2 block text-[12px] font-medium text-black/70">বার্তা</span>
                  <textarea required name="message" rows={5} className="w-full resize-y rounded-[5px] border border-black/15 bg-white px-4 py-3 text-[14px] outline-none transition focus:border-black" placeholder="আপনার প্রয়োজনের কথা লিখুন..." />
                </label>
                <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="max-w-[22rem] text-[11px] leading-[1.8] text-black/45">এই ফর্ম জমা দিয়ে আপনি আমাদের গোপনীয়তা নীতিতে সম্মতি দিচ্ছেন।</p>
                  <button type="submit" className="inline-flex items-center justify-center rounded-[5px] bg-black px-7 py-3.5 text-[14px] font-semibold text-white transition hover:bg-black/85">
                    পাঠিয়ে দিন
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {cookieOpen && (
        <div className="fixed inset-x-0 bottom-0 z-[60] p-4 sm:p-6">
          <div className="mx-auto flex w-full max-w-[980px] flex-col gap-5 rounded-[5px] border border-black/10 bg-white p-5 shadow-[0_16px_50px_rgba(0,0,0,0.12)] sm:flex-row sm:items-end sm:justify-between sm:p-6">
            <div className="max-w-[42rem]">
              <p className="text-[18px] font-semibold tracking-[-0.02em]">আমরা কুকি ব্যবহার করি</p>
              <p className="mt-2 text-[13px] leading-[1.8] text-black/60">
                সাইট চালাতে প্রয়োজনীয় কুকি এবং আপনার সম্মতিতে অ্যানালিটিক্স কুকি ব্যবহার করা হয়। বিস্তারিত আমাদের গোপনীয়তা নীতিতে দেখুন।
              </p>
            </div>
            <div className="flex flex-none items-center gap-2">
              <button onClick={() => acceptCookies("rejected")} className="rounded-[5px] border border-black/15 px-4 py-2.5 text-[13px] font-medium text-black hover:bg-[#f5f5f5]">প্রত্যাখ্যান</button>
              <button onClick={() => acceptCookies("accepted")} className="rounded-[5px] bg-black px-4 py-2.5 text-[13px] font-medium text-white hover:bg-black/85">সব গ্রহণ করুন</button>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        .op-root {
          -webkit-font-smoothing: antialiased;
          text-rendering: optimizeLegibility;
        }
        .op-root button {
          cursor: pointer;
        }
        .op-root ::selection {
          background: #1f4d3a;
          color: #fff;
        }
        .op-marquee {
          overflow: hidden;
        }
        .op-marquee-track {
          display: flex;
          gap: 10px;
          width: max-content;
          padding: 0 20px;
          animation: op-marquee 42s linear infinite;
        }
        .op-marquee:hover .op-marquee-track {
          animation-play-state: paused;
        }
        @keyframes op-marquee {
          from { transform: translateX(0); }
          to { transform: translateX(calc(-50% - 5px)); }
        }
        @media (max-width: 767px) {
          .op-marquee-track { animation-duration: 34s; }
        }
        @media (prefers-reduced-motion: reduce) {
          .op-marquee-track { animation: none; }
        }
      `}</style>
    </div>
  );
}
