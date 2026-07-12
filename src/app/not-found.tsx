import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
      <h1 className="text-6xl font-bold text-slate-200">404</h1>
      <p className="text-slate-600 text-lg">Page not found.</p>
      <Link
        href="/"
        className="rounded-lg bg-[#005FC9] px-6 py-3 font-semibold text-white shadow-md transition hover:bg-[#004EB5]"
      >
        Go home
      </Link>
    </div>
  );
}
