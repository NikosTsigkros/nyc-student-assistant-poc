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

## Local knowledge graph

Copy `.env.example` to `.env` and set a unique NEO4J_PASSWORD (16+ alphanumeric
characters). Start Docker Desktop and run `docker compose up -d`. Once Neo4j
is ready, open http://localhost:7474, connect to bolt://localhost:7687 as
`neo4j` with that password and run the contents of `data/demo.cypher`.
The fictional DEMO101 module has a dated report and an undated presentation.
Stop with `docker compose down`; the volume retains the data and password.

## Ask a question

Try "When is the DEMO101 report due?" Without a key, the API returns
the graph records directly. To enable generated answers via the Vercel AI SDK,
set OPENAI_API_KEY and OPENAI_MODEL in `.env` and restart Next.js.
Use a Chat Completions model with tool calling. The first step requires
the read-only Neo4j tool for the selected module. The second streams the
answer. The browser retains the module code for follow-ups, not a server-side
chat history. New chat clears the context.
This sends questions and retrieved facts to OpenAI and may incur charges.
If generation fails before streaming starts, the app returns graph facts.
Use fictional data only. Keep this unauthenticated demo local.

## AI assistance

OpenAI Codex assisted with setup, documentation and implementation.
