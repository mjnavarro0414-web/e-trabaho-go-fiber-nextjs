import { signInSocialAction } from "@/actions/auth";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { getT } from "@/lib/i18n/server";
import { enabledSocialProviders } from "@/lib/authentication/auth";

const labels = { github: "GitHub", google: "Google" } as const;

/**
 * One button per provider with credentials in the environment; renders nothing
 * when none are configured.
 */
export async function SocialSignIn({ callbackUrl }: { callbackUrl?: string }) {
  const t = await getT();
  if (enabledSocialProviders.length === 0) return null;

  return (
    <div className="mb-6 grid gap-3">
      {enabledSocialProviders.map((provider) => (
        <form key={provider} action={signInSocialAction}>
          <input type="hidden" name="provider" value={provider} />
          {callbackUrl ? (
            <input type="hidden" name="callbackUrl" value={callbackUrl} />
          ) : null}
          <SubmitButton
            variant="secondary"
            pendingLabel={t("Redirecting…")}
            className="w-full"
          >
            {t("Continue with {name}", { name: labels[provider] })}
          </SubmitButton>
        </form>
      ))}
      <p className="flex items-center gap-3 text-xs text-ink-subtle before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
        {t("or")}
      </p>
    </div>
  );
}
