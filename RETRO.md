# Engineering retrospective draft

Based on observable implementation history. Applicant review and personal ratings remain outstanding.

## 1. Hardest bug

The first frontend build appeared successful while the application had no mounted React tree. The evidence was the original entry file and the unusually small production JavaScript bundle. The file imported createRoot and defined App, then exported the component without calling render. The HTML supplied an empty root element. Nothing connected those pieces. TypeScript could verify the component even though a browser had no reason to display it.

The first checks concentrated on missing types, stylesheet declarations and the backend output directory. Those fixes made compilation succeed but could not establish that a visitor could use the product. Reading the entry point explained why the build output contained almost no application logic. The fix mounted App explicitly. The later browser checks opened the actual page, followed the call to action, edited inputs, reloaded and looked for chart elements. Those assertions would fail on an empty root even if the build remained green. The initial blank state is inferred from code inspection. There was no recorded browser capture of that version.

## 2. A reversed decision

The early public report stored only the current and optimized monthly totals. It was a reasonable way to reduce accidental disclosure while the exact assignment was missing. Two numbers were enough to derive annual savings and no one needed to inspect a free-text prompt. That decision also meant a reviewer had no way to identify the workload behind the estimate. A support bot and a nightly classifier with identical bills would produce indistinguishable reports.

Finding the original PDF changed the acceptance criteria. The public version had to show models and volumes alongside savings. The revised schema accepts a bounded list containing catalog model names, request and token counts, routing percentages and per-line savings. Custom labels become a generic value because people may type customer names into those fields. Contact information belongs in a separate table. A regression test sends a private label directly to the API and expects rejection. The remaining trade-off is that anyone receiving the URL can learn commercial usage information. The save form discloses that before publishing.

## 3. Intake evolution

Consider the input “Our support assistant handles 40,000 chats monthly and a nightly job tags 200,000 tickets.” This is a structural counterexample for the initial schema. Its single requests field cannot hold both counts. A response containing both lines would fail validation, while a valid single object would lose information. This conclusion follows from the shape of the first parser. It does not depend on a claim that a live Gemini account returned a particular answer.

The revised prompt requests one object per job. Each includes its task, quality preference, prefix share and tolerance for deferred processing. The inferred field identifies estimates. When the provider cannot supply a value, the interface identifies defaulted fields for review. The two-line automated fixture exercises the parser with separate counts and labels through a simulated provider response. It demonstrates that the application can retain the distinction. Actual extraction accuracy on ambiguous requests still needs live examples. A useful next check would compare descriptions containing overlapping daily and monthly units against manually labeled workloads.

## 4. AI coding tools

OpenAI Codex assisted with scaffolding, TypeScript implementation, documentation drafts, pricing research and local tests. The product also has a separate Gemini integration for converting user descriptions into editable fields. The cost engine operates on explicit prices, percentages and arithmetic. No generated natural-language answer decides how much money a user will save. The distinction lets tests isolate an extraction failure from a pricing or arithmetic error.

One incorrect earlier assessment was that the original assignment was unavailable. Searching only the project folder missed a document in Downloads named for Credex. Inspecting its contents revealed the Meterline assignment and several unimplemented requirements. Another overstatement was treating a successful build as evidence of a working screen. Browser tests supplied a separate check. These cases explain why the final review uses the source brief, repository history, provider tables and executable tests. The assistant cannot supply personal interviews, historical hours, actual deployment evidence or individual self-assessment. The applicant should confirm this description of tool use and revise the retrospective in their own words before submission.

## 5. Applicant self-rating required

Write 150–400 words giving discipline, code quality, design sense, problem-solving and product thinking a personal score out of ten with reasons. No ratings have been assigned on the applicant's behalf.
