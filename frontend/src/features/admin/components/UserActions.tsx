"use client";

import { Ban, Ellipsis, RotateCcw, UserCog } from "lucide-react";
import { useId, useRef } from "react";

import {
  banUserAction,
  setUserRoleAction,
  unbanUserAction,
} from "@/actions/admin";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { type Role, ROLE_NAMES, roleLabels } from "@/lib/authentication/permissions";
import { cn } from "@/lib/utils";
import { buttonStyles } from "@/styles/button-styles";

const menuItem =
  "flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-sm -outline-offset-2 transition-colors";

/** The "…" menu at the end of a row. Each choice asks before it does anything. */
export function UserActions({
  userId,
  email,
  role,
  banned,
  canSetRole,
  canBan,
}: {
  userId: string;
  email: string;
  role: Role;
  banned: boolean;
  canSetRole: boolean;
  canBan: boolean;
}) {
  const id = useId();
  const menu = useRef<HTMLDivElement>(null);
  const roleDialog = useRef<HTMLDialogElement>(null);
  const banDialog = useRef<HTMLDialogElement>(null);

  const open = (dialog: React.RefObject<HTMLDialogElement | null>) => {
    // Closing the menu first puts focus back on the "…" button, which is where
    // the dialog then returns it.
    menu.current?.hidePopover();
    dialog.current?.showModal();
  };

  return (
    <>
      <button
        type="button"
        popoverTarget={`${id}-menu`}
        aria-label={`Actions for ${email}`}
        className="inline-grid size-9 cursor-pointer place-items-center rounded-md text-ink-muted transition-colors hover:bg-accent-soft hover:text-ink"
      >
        <Ellipsis aria-hidden="true" strokeWidth={1.5} className="size-4" />
      </button>

      <div
        ref={menu}
        id={`${id}-menu`}
        popover="auto"
        className="row-menu w-44 rounded-lg border border-line bg-surface p-1 text-ink shadow-md"
      >
        {canSetRole ? (
          <button
            type="button"
            onClick={() => open(roleDialog)}
            className={cn(menuItem, "hover:bg-accent-soft")}
          >
            <UserCog aria-hidden="true" strokeWidth={1.5} className="size-4" />
            Change role
          </button>
        ) : null}
        {canBan ? (
          <button
            type="button"
            onClick={() => open(banDialog)}
            className={cn(
              menuItem,
              banned
                ? "hover:bg-accent-soft"
                : "text-danger hover:bg-danger-soft",
            )}
          >
            {banned ? (
              <RotateCcw aria-hidden="true" strokeWidth={1.5} className="size-4" />
            ) : (
              <Ban aria-hidden="true" strokeWidth={1.5} className="size-4" />
            )}
            {banned ? "Restore" : "Suspend"}
          </button>
        ) : null}
      </div>

      {canSetRole ? (
        <ActionDialog
          ref={roleDialog}
          title="Change role"
          description={`${email} will be signed out on every device.`}
          action={setUserRoleAction}
          userId={userId}
          confirm="Save role"
        >
          <label htmlFor={`${id}-role`} className="mt-5 block text-sm font-medium">
            Role
          </label>
          <select
            key={role}
            id={`${id}-role`}
            name="role"
            defaultValue={role}
            className="mt-2 h-10 w-full rounded-md border border-line bg-surface px-3 text-sm outline-none focus-visible:border-accent focus-visible:ring-3 focus-visible:ring-accent/20"
          >
            {ROLE_NAMES.map((name) => (
              <option key={name} value={name}>
                {roleLabels[name]}
              </option>
            ))}
          </select>
        </ActionDialog>
      ) : null}

      {canBan ? (
        <ActionDialog
          ref={banDialog}
          title={banned ? "Restore this account?" : "Suspend this account?"}
          description={
            banned
              ? `${email} will be able to sign in again.`
              : `${email} will be signed out on every device and can't sign in until you restore the account.`
          }
          action={banned ? unbanUserAction : banUserAction}
          userId={userId}
          confirm={banned ? "Restore" : "Suspend"}
        />
      ) : null}
    </>
  );
}

function ActionDialog({
  ref,
  title,
  description,
  action,
  userId,
  confirm,
  children,
}: {
  ref: React.RefObject<HTMLDialogElement | null>;
  title: string;
  description: string;
  action: (formData: FormData) => Promise<void>;
  userId: string;
  confirm: string;
  children?: React.ReactNode;
}) {
  const id = useId();
  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      // Forget a choice that was never saved.
      onClose={(event) => event.currentTarget.querySelector("form")?.reset()}
      className="action-dialog m-auto w-[min(26rem,calc(100vw-2rem))] rounded-lg border border-line bg-surface p-6 text-left text-ink shadow-lg"
    >
      <form
        action={async (formData) => {
          await action(formData);
          close();
        }}
      >
        <input type="hidden" name="userId" value={userId} />
        <h2 id={`${id}-title`} className="text-lg font-medium">
          {title}
        </h2>
        <p
          id={`${id}-description`}
          className="mt-1.5 text-sm leading-relaxed break-words text-ink-muted"
        >
          {description}
        </p>
        {children}
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={close}
            className={buttonStyles({
              variant: "secondary",
              size: "sm",
              className: "cursor-pointer rounded-md",
            })}
          >
            Cancel
          </button>
          <SubmitButton
            size="sm"
            pendingLabel="Saving…"
            className="cursor-pointer rounded-md"
          >
            {confirm}
          </SubmitButton>
        </div>
      </form>
    </dialog>
  );
}
