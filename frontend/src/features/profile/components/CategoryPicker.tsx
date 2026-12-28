import { useT } from "@/lib/i18n/client";
/** Checkboxes for the kinds of work someone does. Uncontrolled. */
export function CategoryPicker({
  categories,
  defaultValue,
  error,
}: {
  categories: { id: number; name: string }[];
  defaultValue: number[];
  error?: string;
}) {
  const t = useT();
  return (
    <fieldset aria-describedby="categoryIds-description">
      <legend className="font-mono text-xs">{t("Kinds of work")}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {categories.map(({ id, name }) => (
          <label key={id} className="cursor-pointer">
            <input
              type="checkbox"
              name="categoryIds"
              value={id}
              defaultChecked={defaultValue.includes(id)}
              className="peer sr-only"
            />
            <span className="flex min-h-11 items-center border border-line px-3.5 text-sm transition-colors hover:border-ink/35 peer-checked:border-ink peer-checked:bg-ink peer-checked:text-btn-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">
              {t(name)}
            </span>
          </label>
        ))}
      </div>
      <p
        id="categoryIds-description"
        className={error ? "mt-2 text-xs text-danger" : "mt-2 text-xs text-ink-subtle"}
      >
        {error ? t(error) : t("Pick all that fit. Clients can search by these.")}
      </p>
    </fieldset>
  );
}
