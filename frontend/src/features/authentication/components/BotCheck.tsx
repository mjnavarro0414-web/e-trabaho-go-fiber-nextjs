"use client";

import { useEffect, useRef, useState } from "react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";

import { CAPTCHA_ENABLED } from "@/lib/authentication/captcha";
import type { FormState } from "@/lib/form-state";
import { useT } from "@/lib/i18n/client";

/**
 * The Turnstile box and the hidden answer sent with the form. Shows nothing
 * while the bot check is off. `waiting` is true until there is an answer.
 */
export function useBotCheck(state: FormState) {
  const t = useT();
  const widget = useRef<TurnstileInstance>(null);
  // An answer works once, so it only counts for the attempt it was given in.
  const [answer, setAnswer] = useState<{ token: string; attempt: FormState } | null>(null);
  const token = answer?.attempt === state ? answer.token : "";

  useEffect(() => {
    if (state.status !== "idle") widget.current?.reset();
  }, [state]);

  return {
    waiting: CAPTCHA_ENABLED && !token,
    botCheck: CAPTCHA_ENABLED ? (
      <>
        <input type="hidden" name="captchaToken" value={token} readOnly />
        <Turnstile
          ref={widget}
          siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
          // Fill the column so the widget lines up with the inputs and the button.
          options={{ size: "flexible", theme: "light", language: t.language }}
          onSuccess={(given) => setAnswer({ token: given, attempt: state })}
          onExpire={() => setAnswer(null)}
        />
      </>
    ) : null,
  };
}
