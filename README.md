# NYC Student Assistant

Proposed proof of concept for New York College, pending instructor approval.
This is not an official source of college information.

The goal is to answer student questions using a knowledge graph and generative AI.
For example, given a module code, the assistant should retrieve its assessment
and deadline, then explain the result with a reference to the source.
If the graph lacks a deadline, the assistant should say so instead of guessing.

## Development

Use Node.js 24 and npm. Run `npm ci`, then `npm run dev` and open
http://localhost:3000. Validate with `npm run typecheck` and `npm run build`.

## AI assistance

OpenAI Codex assisted with setup, documentation and implementation.
