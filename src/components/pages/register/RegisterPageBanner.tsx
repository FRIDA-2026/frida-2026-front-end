export default function RegisterPageBanner() {
  const benefits = [
    {
      id: 1,
      icon: '🔒',
      text: 'Anonymization with mathematical differential privacy',
    },
    { id: 2, icon: '⚡', text: 'Fast dataset uploading and publishing' },
    { id: 3, icon: '📜', text: 'Conformity with privacy laws' },
  ];

  return (
    <div className="rounded-lg relative overflow-hidden min-w-sm max-w-sm px-10 py-10 bg-linear-to-r from-blue-700 to-blue-500">
      <div className="absolute inset-0 opacity-[0.20] bg-[linear-gradient(var(--color-teal-grid)_1px,transparent_1px),linear-gradient(90deg,var(--color-teal-grid)_1px,transparent_1px)] bg-size-[32px_32px]" />
      <div className="text-left">
        <h2 className="font-bold text-xl text-slate-50 mb-10 animate-slide-in [animation-delay:100ms]">
          Frida 2026
        </h2>

        <div className="grid col-1 gap-1.5 ">
          <h1 className="font-bold text-3xl text-slate-50 animate-slide-in [animation-delay:150ms] ">
            Open Science,
          </h1>
          <h1 className="font-bold text-3xl text-blue-300 animate-slide-in [animation-delay:150ms]">
            protected
          </h1>
          <h1 className="font-bold text-3xl text-slate-50 animate-slide-in [animation-delay:150ms]">
            identities.
          </h1>

          <p className="font-semibold italic mt-3 text-slate-50 animate-slide-in [animation-delay:200ms]">
            Publish or download anonymized datasets with mathematical privacy
            guarantees. No bureaucracy, no risk of nonconformity.
          </p>
        </div>

        <div className="grid col-1 gap-3 border border-white/10 mt-7 bg-white/5 px-2 py-3 rounded-lg">
          <p className="font-bold text-lg mb-2 animate-slide-in text-slate-50 [animation-delay:250ms]">
            Our service offers:
          </p>
          {benefits.map((benefit) => (
            <div
              className="flex gap-2 animate-slide-in text-slate-50 [animation-delay:300ms]"
              key={benefit.id}
            >
              <p>{benefit.icon}</p>
              <p className="font-semibold italic text-sm">{benefit.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
