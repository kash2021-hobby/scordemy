# Decisions still open

The base does not guess these. Temporary behaviour is listed so the two tracks do not invent different answers.

1. **Weekly general test for free users.** Unresolved. `mocks.general` exists. Do not grant free users that test until product decides.
2. **Gated mock pass mark.** Temporary: `pass_mark` null means submitting the mock is enough to pass an unlock gate. A percentage is not enforced.
3. **Counselors seeing each other's leads.** Temporary: lead queries filter to `counselor_id` of the signed-in counselor. Unassigned leads are an admin list.
4. **Who sets instalments.** Temporary: `instalments` are per-student rows an admin creates. Checkout does not choose a plan. A successful payment grants batch access until the later of the live grant and the next unpaid due date. If nothing remains due and there is no live grant, access runs for one year.
5. **AI brief as session notes.** Unresolved. `doubt_clusters.explanation` stays internal. Do not show it to students.
6. **Who signs off Assamese.** Unresolved. Course rows have `name_as`. UI strings are still English in this base.
7. **Owners for notifications and design tokens.** Web tokens live in `apps/web/lib/tokens.ts`. Mobile tokens live in `apps/mobile/src/tokens.ts`. Notification sending is not built. Put one name on each before that work starts.

## Decided

8. **OTP delivery.** Login codes go out on WhatsApp through the WhatsApp Business API. Until `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, and `WHATSAPP_OTP_TEMPLATE` are set, development still prints the code in the API log. There is no fixed code.
9. **Lesson video.** Course videos stay on YouTube. The API stores the YouTube id and returns it only after `hasAccess`. PDFs and images use file storage and 10-minute signed URLs.
