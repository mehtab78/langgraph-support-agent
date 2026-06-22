# LangGraph Support Agent — RAG-grounded AI ticket triage

An **AI agent that triages customer support tickets**: it classifies intent and priority, retrieves answers from a knowledge base using **RAG** (every claim cited, nothing invented), drafts a reply, and routes high-confidence tickets to a human for approval — escalating the rest. Built with **LangGraph.js**, **Google Gemini**, and **Next.js**. It never auto-replies: a person always sends.

> Demo project for RAG chatbots & AI agents built for SaaS and SMB support teams.

## Live demo

**[your-vercel-url]** — pick a sample ticket and watch each node of the agent fire in real time.

![Triage live agent trace — classify, retrieve with RAG, cited draft, route](docs/triage-demo.gif)

## How it works

The agent is a [LangGraph](https://langchain-ai.github.io/langgraphjs/) state machine with two real decision points:

```
            ┌─ in-scope ─→ retrieve (RAG) ─→ draft (cited) ─┬─ grounded & score≥0.65 ─→ assign  → human queue
classify ──┤                                                └─ otherwise ─────────────→ escalate → human
            └─ spam / out-of-scope ─────────────────────────────────────────────────→ escalate → human
```

- **classify** — Gemini labels category + priority and decides if the ticket is in scope (structured output, validated with Zod).
- **retrieve** — embeds the ticket and runs cosine similarity over the knowledge base (RAG).
- **draft** — answers **using only the retrieved passages**, citing each like `[billing-2]`; if the passages don't cover it, it reports `grounded: false` instead of hallucinating.
- **confidence gate** — assigns only when the answer is grounded *and* retrieval is confident; otherwise escalates to a human.
- **assign / escalate** — notifies Slack and routes the ticket. Human-in-the-loop throughout.

## Stack

LangGraph.js · LangChain · Google Gemini 2.5 Flash · `gemini-embedding-001` · Next.js (App Router) · TypeScript · Vitest · Vercel

## Run locally

```bash
cp .env.local.example .env.local   # add GOOGLE_API_KEY (SLACK_WEBHOOK_URL optional)
npm install
npm run embed                      # build the knowledge-base embeddings
npm run dev                        # http://localhost:3000
```

## Tests

```bash
npm run test
```

Nodes are dependency-injected, so the full suite runs offline with fake models — no API key needed to test.

## Hire me

I build RAG chatbots and AI agents for SaaS & SMB teams.
**[Portfolio]** · **[Upwork]**
