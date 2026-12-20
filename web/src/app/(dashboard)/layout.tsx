import Link from "next/link";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div>
      <nav aria-label="ড্যাশবোর্ড">
        <Link href="/documents">দলিল</Link>{" "}
        <Link href="/comparisons">তুলনা</Link>{" "}
        <Link href="/reports">রিপোর্ট</Link>
      </nav>
      <main>{children}</main>
    </div>
  );
}
