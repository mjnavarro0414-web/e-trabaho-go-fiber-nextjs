export function AuthHeading({
  title,
  description,
}: {
  title: string;
  description?: React.ReactNode;
}) {
  return (
    <div className="mb-8">
      <h1 className="display text-4xl sm:text-5xl">{title}</h1>
      {description ? (
        <p className="mt-3 text-sm leading-relaxed text-pretty text-ink-muted">
          {description}
        </p>
      ) : null}
    </div>
  );
}

export function AuthFooter({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-8 border-t border-line pt-6 text-sm text-ink-muted">
      {children}
    </p>
  );
}

export const textLink =
  "font-medium text-accent underline decoration-ink/35 underline-offset-4 hover:decoration-current";
