/** Remounts on every admin page, so each one eases in beside the sidebar. */
export default function AdminTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="admin-page">{children}</div>;
}
