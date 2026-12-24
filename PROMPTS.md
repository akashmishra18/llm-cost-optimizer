# Prompts

The canonical extraction prompt and Gemini response schema live in backend/src/extraction.ts. The prompt asks for a provider, model, monthly requests and average input and output tokens, with null for unknowns. A strict schema rejects extra fields and invalid counts. The response cannot set rates or savings.

Try “We use Claude Sonnet 4.6 for 50000 requests monthly with 800 input and 200 output tokens each.” Review the first row and check the model match. Unknown models require manual rates. On timeout or quota failure use the manual form.
