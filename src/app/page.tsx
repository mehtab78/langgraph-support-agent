"use client";
import { useState } from "react";
import tickets from "../../data/sample-tickets.json";
import s from "./triage.module.css";

type Delta = Record<string, any>;
type StepEvent = { node: string; state: Delta };

const NODE_LABEL: Record<string, string> = {
  classify: "Classify",
  retrieve: "Retrieve · RAG",
  draft: "Draft",
  assign: "Assign",
  escalate: "Escalate",
};

function renderDraft(text: string) {
  return text.split(/(\[[a-z_]+-\d+\])/g).map((p, i) =>
    /^\[[a-z_]+-\d+\]$/.test(p) ? <code key={i}>{p}</code> : <span key={i}>{p}</span>,
  );
}

function NodeBody({ node, state }: StepEvent) {
  if (node === "classify") {
    return (
      <div className={s.kv}>
        <span className={s.chip}>{state.category}</span>
        <span className={`${s.chip} ${state.priority === "urgent" || state.priority === "high" ? s.chipHot : ""}`}>
          priority: {state.priority}
        </span>
        <span className={`${s.chip} ${state.inScope ? s.chipOk : s.chipWarn}`}>
          {state.inScope ? "in scope" : "out of scope"}
        </span>
      </div>
    );
  }
  if (node === "retrieve") {
    const top = state.passages?.[0];
    return (
      <div>
        <div className={s.kv}>
          <span className={s.chip}>{state.passages?.length ?? 0} passages</span>
          <span className={`${s.chip} ${(state.topScore ?? 0) >= 0.55 ? s.chipOk : s.chipWarn}`}>
            top score {Number(state.topScore ?? 0).toFixed(3)}
          </span>
        </div>
        {top && (
          <div className={s.passage}>
            <span className={s.score}>{top.score.toFixed(3)}</span>
            <code>[{top.id}]</code> {top.text}
          </div>
        )}
      </div>
    );
  }
  if (node === "draft") {
    return (
      <div className={s.kv}>
        <span className={`${s.chip} ${state.grounded ? s.chipOk : s.chipWarn}`}>
          {state.grounded ? "grounded in sources" : "not grounded → escalating"}
        </span>
        <span className={s.chip}>draft written</span>
      </div>
    );
  }
  if (node === "assign") return <span>Routed to the human approval queue · Slack notified.</span>;
  if (node === "escalate") return <span>Handed to a human · Slack notified. No auto-reply sent.</span>;
  return null;
}

export default function Home() {
  const [text, setText] = useState(tickets[0].text);
  const [activeId, setActiveId] = useState(tickets[0].id);
  const [steps, setSteps] = useState<StepEvent[]>([]);
  const [final, setFinal] = useState<Delta | null>(null);
  const [running, setRunning] = useState(false);
  const [actionState, setActionState] = useState<"idle" | "sending" | "sent">("idle");

  function pick(t: { id: string; text: string }) {
    setActiveId(t.id);
    setText(t.text);
  }

  async function sendAction(action: "approve" | "escalate") {
    if (!final) return;
    setActionState("sending");
    await fetch("/api/action", {
      method: "POST",
      body: JSON.stringify({
        action,
        category: final.category,
        priority: final.priority,
        draftReply: final.draftReply,
      }),
    });
    setActionState("sent");
  }

  async function run() {
    setSteps([]);
    setFinal(null);
    setActionState("idle");
    setRunning(true);
    try {
      const res = await fetch("/api/triage", { method: "POST", body: JSON.stringify({ ticketText: text }) });
      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const line of lines.filter(Boolean)) {
          const ev: StepEvent = JSON.parse(line);
          if (ev.node === "__final__") setFinal(ev.state);
          else setSteps((prev) => [...prev, ev]);
        }
      }
    } finally {
      setRunning(false);
    }
  }

  return (
    <main className={s.shell}>
      <header className={s.masthead}>
        <div>
          <div className={s.kicker}>LangGraph · RAG · Gemini</div>
          <h1 className={s.wordmark}>
            Triage<em>.</em>
          </h1>
        </div>
        <p className={s.tagline}>
          A support agent that reads a ticket, <b>answers from your docs with citations</b>, and routes
          it to a human — never auto-replying.
        </p>
      </header>

      <div className={s.grid}>
        <section className={s.console}>
          <div className={s.label}>Sample tickets</div>
          <div className={s.tickets}>
            {tickets.map((t, i) => (
              <button
                key={t.id}
                onClick={() => pick(t)}
                className={`${s.ticket} ${activeId === t.id ? s.ticketActive : ""}`}
              >
                <span className={s.ticketTag}>T{i + 1} </span>
                {t.text}
              </button>
            ))}
          </div>

          <div className={s.label}>Or write your own</div>
          <textarea className={s.editor} value={text} rows={3} onChange={(e) => setText(e.target.value)} />

          <button className={s.run} onClick={run} disabled={running || !text.trim()}>
            {running ? "Agent running…" : "Run the agent →"}
          </button>
        </section>

        <section className={s.stage}>
          <div className={s.stageHead}>
            <span className={s.stageTitle}>Agent trace</span>
            <span className={s.stageHint}>classify → retrieve → draft → route</span>
          </div>

          {steps.length === 0 && !final ? (
            <div className={s.idle}>Pick a ticket and run the agent to watch each node fire in real time.</div>
          ) : (
            <div className={s.rail}>
              {steps.map((ev, i) => {
                const isTerminal = ev.node === "assign" || ev.node === "escalate";
                const isLast = i === steps.length - 1;
                const cls = ev.node === "escalate"
                  ? s.nodeEsc
                  : isTerminal
                  ? s.nodeDone
                  : running && isLast
                  ? s.nodeActive
                  : s.nodeDone;
                return (
                  <div key={i} className={`${s.node} ${cls}`} style={{ animationDelay: `${i * 40}ms` }}>
                    <span className={s.dot}>{i + 1}</span>
                    <div className={s.nodeName}>{NODE_LABEL[ev.node] ?? ev.node}</div>
                    <div className={s.nodeBody}>
                      <NodeBody node={ev.node} state={ev.state} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {final && (
            <div className={s.result}>
              <div className={s.resultBar}>
                <span className={`${s.badge} ${final.route === "assigned" ? s.badgeAssigned : s.badgeEscalated}`}>
                  {final.route === "assigned" ? "ASSIGNED" : "ESCALATED"}
                </span>
                <span className={s.resultMeta}>
                  {final.category} · {final.priority}
                </span>
              </div>
              {final.draftReply && <div className={s.draft}>{renderDraft(final.draftReply)}</div>}
              <div className={s.actions}>
                {actionState === "sent" ? (
                  <span className={s.note}>Sent to Slack.</span>
                ) : final.route === "assigned" ? (
                  <>
                    <button className={s.approve} disabled={actionState === "sending"} onClick={() => sendAction("approve")}>
                      {actionState === "sending" ? "Sending…" : "Approve & send"}
                    </button>
                    <button className={s.escalateBtn} disabled={actionState === "sending"} onClick={() => sendAction("escalate")}>
                      Escalate instead
                    </button>
                  </>
                ) : (
                  <button className={s.escalateBtn} disabled={actionState === "sending"} onClick={() => sendAction("escalate")}>
                    {actionState === "sending" ? "Sending…" : "Open in human queue"}
                  </button>
                )}
              </div>
              <p className={s.note}>Human-in-the-loop: the agent drafts and routes — a person always sends.</p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
