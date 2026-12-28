import { getT } from "@/lib/i18n/server";
import { blockAction, unblockAction } from "@/actions/safety";
import { ConfirmAction } from "@/components/ui/ConfirmAction";

export async function BlockButton({
  target,
  name,
}: {
  /** Where they are coming from, like { booking: "…" }. */
  target: Record<string, string>;
  name: string;
}) {
  const t = await getT();
  return (
    <ConfirmAction
      action={blockAction}
      values={target}
      about={name}
      label={t("Block")}
      question={t("Block {name}? We won't tell them.", { name })}
      confirm={t("Yes, block")}
      dismiss={t("Go back")}
    />
  );
}

export async function UnblockButton({ personId, name }: { personId: string; name: string }) {
  const t = await getT();
  return (
    <ConfirmAction
      action={unblockAction}
      values={{ personId }}
      about={name}
      label={t("Unblock")}
      question={t("Let you and {name} book and message each other again?", { name })}
      confirm={t("Yes, unblock")}
      dismiss={t("Go back")}
    />
  );
}
