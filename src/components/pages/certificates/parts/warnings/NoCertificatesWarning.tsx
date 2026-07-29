export default function NoCertificatesWarning() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[200px] gap-6">
      <p className="text-muted-foreground text-lg">No certificates found.</p>
    </div>
  );
}
