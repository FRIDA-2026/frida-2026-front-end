import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
      <h1 className="text-6xl font-bold text-muted-foreground">404</h1>
      <p className="text-muted-foreground text-lg">Page not found.</p>
      <Link
        href="/"
        className="rounded-lg bg-[#005FC9] px-6 py-3 font-semibold text-white shadow-md transition-colors hover:bg-[#004EB5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
      >
        Go home
      </Link>
    </div>
  );
}
