# NYC Student Assistant

Proposed proof of concept for New York College, pending instructor approval.
This is not an official source of college information.

The goal is to answer student questions using a knowledge graph and generative AI.
For example, given a module code, the assistant should retrieve its assessment
and deadline, then explain the result with a reference to the source.
If the graph lacks a deadline, the assistant should say so instead of guessing.

## Chat examples

Select a suggested question to send it immediately, or type your own and
press **Enter**. Use **Shift+Enter** for a new line. Include the module
code in your first question so the assistant knows which records to check.

![Welcome screen with three suggested questions and a message box](docs/images/welcome.png)

Try these questions with the [local demo](#run-locally). No OpenAI key is needed.

| What to ask | What to expect |
| --- | --- |
| What assessments does DEMO101 have? | Both the presentation and the project report. |
| When is the DEMO101 report due? | The report is due on 15 January 2027. |
| What about the presentation? | The assistant checks the same module and reports that no deadline is listed. |

The last two questions are shown below in **Graph only** mode. Notice that
both source labels refer to DEMO101 even though the follow-up omits the code.
Select **New chat** to clear that context.

![Chat showing the DEMO101 report deadline and a follow-up confirming no presentation deadline is listed](docs/images/conversation.png)

## Run locally

**Neo4j is required for assessment lookups. OpenAI is optional.** Start
without an API key to verify the database first. The app runs on your
computer; only Neo4j runs in Docker. No separate Neo4j or Java installation
is needed.

### 1. Install the project

Install Git, Node.js 24 with npm, and Docker Desktop (or Docker Engine with
Compose v2). Start Docker, then run these commands in a terminal:

```sh
git clone https://github.com/NikosTsigkros/nyc-student-assistant-poc.git
cd nyc-student-assistant-poc
npm ci
cp .env.example .env
```

On Windows PowerShell, use `Copy-Item .env.example .env` for the last step.
If you already have a `.env`, edit it instead of overwriting it.

Open `.env` in your editor. Replace the password placeholder with a unique
password of at least 16 letters and digits. Leave the API key blank for now.

```dotenv
NEO4J_PASSWORD=replaceWithYourOwnPassword
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
```

Keep `.env` private. Run all terminal commands from the repository root.

### 2. Start Neo4j

```sh
docker compose up -d neo4j
docker compose logs -f neo4j
```

The first run downloads the database image. Wait for Neo4j to report
`Started.`, then press Ctrl+C to stop following the logs. The database
keeps running.

### 3. Load the demo data once

Starting Docker creates a database but **does not import the sample graph**.

1. Open [Neo4j Browser](http://127.0.0.1:7474/browser/).
2. Connect to `bolt://127.0.0.1:7687` as `neo4j` using the password from `.env`.
3. Open [data/demo.cypher](data/demo.cypher) in your editor. Copy the entire
   file into the Neo4j Browser query editor and run it as **one statement**.

#### Inspect the graph

Run this query in the same Neo4j Browser editor, not in your terminal.
Select **Graph** to see how DEMO101 connects to its two assessments.

```cypher
MATCH (m:Module {code: 'DEMO101'})-[r:HAS_ASSESSMENT]->(a:Assessment)
RETURN m, r, a;
```

![Neo4j graph showing DEMO101 linked to Presentation and Project report through two HAS_ASSESSMENT relationships](docs/images/neo4j-graph.png)

#### Verify the deadlines

Run this second query and select **Table** to check the dates used in the
[chat examples](#chat-examples).

```cypher
MATCH (m:Module {code: 'DEMO101'})-[:HAS_ASSESSMENT]->(a:Assessment)
RETURN m.code AS module, a.title AS assessment, a.deadline AS deadline
ORDER BY assessment;
```

![Neo4j table showing a null deadline for Presentation and 2027-01-15 for Project report](docs/images/neo4j-table.png)

The missing presentation deadline is intentional. If you see no rows,
check that you ran the entire seed file in the default `neo4j` database.

### 4. Start the chat

Back in the terminal:

```sh
npm run dev
```

Open [the student assistant](http://localhost:3000) and try the
[chat examples](#chat-examples).

Without an API key, **Graph only** means the server formatted real Neo4j
results without calling OpenAI. **Local** means the app handled the message
itself, for example a greeting. New chat clears the current module.

### 5. Optional: enable OpenAI streaming

Create an API key in the [OpenAI Platform](https://platform.openai.com/api-keys)
and make sure the project has available API credits. Set `OPENAI_API_KEY`
in `.env`. Keep the example `OPENAI_MODEL` if available, or choose a model
that supports Chat Completions, tool calling and streaming.

Stop Next.js with Ctrl+C and run `npm run dev` again. No separate OpenAI
server or additional Cypher commands are needed. Repeat the report question
and look for **OpenAI** below the answer. If you see **Graph only**, check
the key, model access and credits, then restart Next.js.

Eligible questions and retrieved facts are sent to OpenAI and may incur
charges. Use fictional data only and keep this unauthenticated demo local.
To disable OpenAI, clear `OPENAI_API_KEY` and restart Next.js.

## Stop and restart

Stop Next.js with Ctrl+C, then run `docker compose down`. The Docker volume
retains the graph and its password. Changing `NEO4J_PASSWORD` in `.env`
does not reset an existing database password. Avoid `docker compose down -v`
unless you intend to delete the stored graph.

Next time, start Docker and run:

```sh
docker compose up -d neo4j
npm run dev
```

Wait for Neo4j to be ready before asking questions. You do not need to
import the graph again unless you removed the volume.

## Development checks

```sh
npm run typecheck
npm run build
```

## AI assistance

OpenAI Codex assisted with setup, documentation and implementation.
