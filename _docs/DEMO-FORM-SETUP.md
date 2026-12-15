# Request a Demo: Google Form setup (owner steps)

The `/demo/` page is ready for the form. **The Google Form itself has not been created yet**: it has to be made in the owner's Google account. Until then, the page keeps using the existing CCAI order form (the «تکمیل فرم درخواست دمو» button), which works today. No placeholder or broken link is published.

There is no backend: answers are stored by Google Forms in the owner's account.

## 1. Create the form

1. Sign in at forms.google.com with the CCAI account that owns the existing order form, then create a **Blank form**.
2. Enter the title, description, sections and questions exactly as in `DEMO-FORM-SPECIFICATION.md`.
   - New section: the "Add section" icon in the right-hand toolbar.
   - Country list: open `_docs/demo-form-countries-fa.txt`, copy all lines, click the first dropdown option and paste. Google Forms creates one option per line.
   - Response validation: the ⋮ menu at the bottom of a question → "Response validation".
3. **Theme** (palette icon): header colour navy `#0a2a4a` and accent `#22c7e6` (CCAI's colours); font **Vazirmatn** (available in Google Forms; the existing order form already uses it).

## 2. Settings

| Setting | Value | Why |
|---|---|---|
| Responses → Collect email addresses | **Do not collect** | Email is asked as a normal question, so visitors don't need to sign in |
| Responses → Limit to 1 response | **Off** | It would force a Google sign-in |
| Responses → Allow response editing | Off | |
| Presentation → Show progress bar | **On** | The form has 5 sections |
| Presentation → Confirmation message | the text in the specification | |
| Presentation → Show link to submit another response | Off | |
| Any "Restrict to users in …" option | Off | Public form |
| File-upload questions | **None** | Not allowed |

**Notifications:** Responses tab → ⋮ → "Get email notifications for new responses" (sent to the form owner's Google account). Optional: "Link to Sheets" for a response spreadsheet.

## 3. Connect it to the website (one value)

1. In the form, click **Send** → link icon. Untick "Shorten URL" and copy the link. It looks like `https://docs.google.com/forms/d/e/<long id>/viewform?usp=…`. **Do not use a `forms.gle` short link**: it cannot be embedded, and the build rejects it.
2. Open `_src/content/site.mjs`, find `demoForm:` and paste the link between the quotes:
   ```js
   demoForm: process.env.DEMO_FORM_URL || 'https://docs.google.com/forms/d/e/<long id>/viewform',
   ```
   Anything after `?` is ignored. The site adds `?embedded=true&hl=fa` for the embed, which gives a Persian right-to-left interface.
3. Run `npm run build` and then `npm run check`.
   - A link that is not a public Google Forms `…/viewform` link stops the build with a clear message.
   - `npm run check` also fails if the embed points at the order form, or if any other iframe or a file-upload input appears.
4. Preview with `npm run serve` at `http://localhost:4000/demo/#demo-form`.

When `demoForm` is set, the `/demo/` page changes in three ways:
- The hero button and the "ثبت درخواست دمو" button scroll to the embedded form.
- The section lists the five parts of the form.
- The form is embedded, with a "open in a new tab" link and the phone/Telegram fallback under it.

The calculator's "send quote" flow and the contact page keep using the existing order form, which has different questions. That is intentional.

To try the embed **without** creating the form, preview with the environment variable only. Never commit that build: `npm run check` will reject it.

```sh
DEMO_FORM_URL="https://docs.google.com/forms/d/e/<any public form id>/viewform" npm run build
```

## 4. Test before publishing

- [ ] Open the form link in a private window, not signed in to Google: no sign-in is asked for.
- [ ] Submit with all required questions empty: each one shows an error. Leave all optional questions empty and submit: it succeeds (the video link is optional).
- [ ] Enter a non-URL in the video-link field: it is rejected. An `https://` link is accepted.
- [ ] The confirmation message appears; the response shows in the Responses tab; the notification email arrives.
- [ ] On the site preview (desktop and a phone):
  - the embedded form shows right to left in Persian;
  - you can move through all 5 sections and submit;
  - there is no horizontal scrolling;
  - "open in a new tab" works.
- [ ] Delete the test responses (Responses tab → ⋮ → Delete all responses).

## 5. Publishing

Publishing happens with the redesign, after owner approval, through the normal review. Nothing here changes hosting, DNS or Cloudflare.

**The form's privacy link (`https://cc-ai.ir/privacy/`) and the `/demo/` page itself return 404 on the live site until the redesign is published.** Do not share the form link publicly before that.

## Iran-specific note

Google Forms is a Google service. The current site already uses it (the existing order form), and the privacy policy already says forms are hosted on Google Forms. If some visitors cannot open Google services, the page always shows the phone/Telegram option next to the form.
