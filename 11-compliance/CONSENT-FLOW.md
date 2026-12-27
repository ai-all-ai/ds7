# Browser consent flow

DS7 can test consent behavior in a Playwright browser, but only when a project enables it.
The result is browser evidence. It does not determine legal applicability or compliance.

## Enable

Run once:

```bash
npx ds7 console --consent
```

Or keep it in project configuration:

```json
{
  "console": {
    "consent": {
      "mode": "require",
      "banner": "[data-ds7-consent=\"banner\"]",
      "accept": "[data-ds7-consent=\"accept\"]",
      "reject": "[data-ds7-consent=\"reject\"]",
      "settings": "[data-ds7-consent=\"settings\"]",
      "withdraw": "[data-ds7-consent=\"withdraw\"]",
      "withdrawal": true,
      "storage": ["consent"]
    }
  }
}
```

`false` or `"off"` disables the flow. `"warn"` shows advice and does not fail.
`"require"` fails on configured findings. Default selectors match both `data-ds7-consent` and `@ai.all/ui`'s `UiConsent` `data-consent` attributes; when using `UiConsent`, set `storage` to `["ui-consent"]` (or your custom `storageKey`); see the [UI site setup guide](https://github.com/ai-all-ai/ui/blob/main/docs/SITE-SETUP.md#cookie-consent).

## What it checks

The first route of the generated build is checked once for each configured viewport:

1. The configured banner is visible.
2. Accept and reject controls are visible.
3. External scripts or documents are not requested before a choice.
4. External scripts or documents are not requested after reject.
5. With withdrawal enabled, the configured withdrawal control is visible (clicking `settings` first if `withdraw` is inside the settings panel).
6. Configured cookie names and local/session storage keys are absent after withdrawal.

The flow does not guess which storage key or vendor belongs to a category.
Projects must list their own `storage` keys.

## Project responsibility

The browser check does not prove:

- legal basis;
- consent text;
- consent category or policy version;
- renewal after a policy change;
- keyboard-only and screen-reader behavior;
- legal text or jurisdiction coverage.

Keep the cookie policy and withdrawal evidence in `docs/legal/`.
Keep vendor origins in `docs/THIRD-PARTY.md`.
Review keyboard, focus and the banner with the accessibility test procedure.
