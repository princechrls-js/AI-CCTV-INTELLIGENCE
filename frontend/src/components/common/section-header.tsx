export function SectionHeader({ title, description, children }: { title: string, description: string, children?: React.ReactNode }) {
  return (
    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">{title}</h1>
        <p className="text-slate-400 mt-1">{description}</p>
      </div>
      {children}
    </div>
  );
}
