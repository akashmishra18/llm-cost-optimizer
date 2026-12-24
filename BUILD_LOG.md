# Build log

The assignment was released on December 21, 2026. This log counts release day as Day 1. The only documented development date so far is December 24. No commits appear for December 21–23. Hours and any work or time off on those dates remain unconfirmed.

The first six commits were developed locally and pushed to GitHub together after the calculator and dashboard were working. The [first CI run](https://github.com/akashmishra18/llm-cost-optimizer/actions/runs/51516810261) checked that batch. The Vercel deployment changes followed in a separate push.

## Day 4 — 2026-12-24
**Hours worked:** Unrecorded. The first implementation commit and the deployment commit were 1 hour 11 minutes apart. This interval excludes work before the first commit and may include breaks.

**Shipped today:** Built the multi-workload calculator and the Gemini, Supabase and Resend adapters. Revised quality filtering and public reports after checking the brief. Added a review step, animated walkthrough and cost breakdown. Deployed React and Express together on [Vercel](https://llm-cost-optimizer-roan-beta.vercel.app). A production browser run reached results with the default inputs. The health endpoint returned HTTP 200. [CI](https://github.com/akashmishra18/llm-cost-optimizer/actions/runs/51517715108) passed lint, type checks, 21 tests and both builds. See the [commit timeline](DEVLOG.md).

**Learned:** A total alone leaves reviewers unable to tell which model or volume drove the estimate. The report now includes catalog model names and usage counts while excluding custom labels that might identify customers. For estimates, the calculator assumes one paid cache write per ten requests and zero easy traffic until specified.

**Stuck on:** Vercel initially detected separate services and rejected the root build settings. Linking the root project explicitly resolved that conflict. Live Gemini extraction, database persistence and email delivery remain unverified without credentials. Buyer interviews are outstanding.

**Tomorrow:** Apply the Supabase schema, configure production secrets and test a two-workload description through to an emailed report. Open the link in a private window and check that contact details and custom workload names are absent.

### December 24 commit times (IST)

| Commit times | Work recorded |
| --- | --- |
| 09:45 and 09:57 | Workload comparison, report privacy and revisions against the brief |
| 10:34 and 10:38 | Guided calculator, results view, landing page preview and photos |
| 10:43 and 10:48 | Expandable walkthrough cards, click feedback and section styling |
| 10:56 | Vercel configuration for the frontend and Express API |
