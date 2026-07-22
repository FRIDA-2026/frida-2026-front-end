export default function NoCertificatesWarning() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
      <h1 className="text-4xl font-bold text-muted-foreground">
        No Certificates.
      </h1>
      <p className="text-muted-foreground text-lg">
        No dataset certificates are associated with your account.
      </p>
    </div>
  );
}
