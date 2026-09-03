type Props = {
  title?: string;
  description?: string;
};

export default function Header({
  title = 'Dataset Creation',
  description,
}: Props) {
  return (
    <div className="border-b border-border pb-4">
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      {description ? (
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      ) : null}
    </div>
  );
}
