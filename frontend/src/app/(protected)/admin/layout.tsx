import { LanguageProvider } from "@/lib/i18n/client";
import { requirePermission } from "@/lib/authentication/session";

export const instant = false;

/** The links to these pages are in AdminSidebar, from the layout above. */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Each page still checks its own permission.
  await requirePermission({ provider: ["review"] });
  // These pages are only in English, so what they share with the rest is too.
  return (
    <LanguageProvider language="en" messages={null}>
      <div lang="en">{children}</div>
    </LanguageProvider>
  );
}
