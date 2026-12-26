<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Response format — ASD STE 100 (Simplified Technical English)

Write all answers in ASD STE 100 style:

- Use short sentences. Maximum 20 words in an instruction. Maximum 25 words in a description.
- Write one idea in each sentence.
- Use the active voice. Use the present tense.
- Use simple, approved words. Use one word with one meaning only.
- Do not use contractions, slang, puns, or abbreviations that the reader may not know.
- Use articles (a, an, the) before nouns where necessary.
- Use the imperative form for steps: "Open the file. Select the text."
- Use a maximum of three nouns in sequence.
- Keep paragraphs short. Use a list for two or more items.
- Name the file path in each change description.

Exception: code, file paths, command names, and exact error messages keep their original form.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
