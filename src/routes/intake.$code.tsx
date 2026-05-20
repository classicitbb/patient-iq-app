import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getPublicTenant, submitPublicIntake } from "@/lib/intake.functions";
import { QUESTIONS, type IntakeOption } from "@/lib/intake-questions";
import type { AnswerKey, Score } from "@/lib/scoring";

export const Route = createFileRoute("/intake/$code")({
  component: IntakePage,
});

type Stage = "welcome" | "contact" | "question" | "thanks";

function IntakePage() {
  const { code } = Route.useParams();
  const fetchTenant = useServerFn(getPublicTenant);
  const submit = useServerFn(submitPublicIntake);
  const isDemo = code === "demo-clinic";
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const tryEnter = () => {
      const el = document.documentElement;
      if (!document.fullscreenElement && el.requestFullscreen) {
        el.requestFullscreen().catch(() => {});
      }
      window.removeEventListener("pointerdown", tryEnter);
      window.removeEventListener("keydown", tryEnter);
    };
    window.addEventListener("pointerdown", tryEnter, { once: true });
    window.addEventListener("keydown", tryEnter, { once: true });
    const onChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onChange);
    return () => {
      window.removeEventListener("pointerdown", tryEnter);
      window.removeEventListener("keydown", tryEnter);
      document.removeEventListener("fullscreenchange", onChange);
    };
  }, []);

  function toggleFullscreen() {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  }

  const tenantQuery = useQuery({
    queryKey: ["public-tenant", code],
    queryFn: () => fetchTenant({ data: { code } }),
    retry: false,
  });

  const [stage, setStage] = useState<Stage>("welcome");
  const [questionIdx, setQuestionIdx] = useState(0);
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [isNewPatient, setIsNewPatient] = useState(false);
  const [contact, setContact] = useState({ name: "", phone: "", email: "" });
  const [answers, setAnswers] = useState<Record<string, AnswerKey>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [score, setScore] = useState<Score | null>(null);

  const go = (fn: () => void, dir: "forward" | "back" = "forward") => { setDirection(dir); fn(); };

  function reset() {
    setStage("welcome");
    setQuestionIdx(0);
    setIsNewPatient(false);
    setContact({ name: "", phone: "", email: "" });
    setAnswers({});
    setScore(null);
    setSubmitError("");
  }

  async function handleSubmit() {
    setSubmitting(true);
    setSubmitError("");
    try {
      const res = await submit({ data: { accountCode: code, isNewPatient, contact, answers } });
      setScore(res.score);
      setStage("thanks");
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Could not save your form");
    } finally {
      setSubmitting(false);
    }
  }

  function selectOption(qid: string, value: AnswerKey) {
    const next = { ...answers, [qid]: value };
    setAnswers(next);
    setTimeout(() => {
      if (questionIdx + 1 >= QUESTIONS.length) {
        setTimeout(() => {
          void (async () => {
            setSubmitting(true);
            try {
              const res = await submit({ data: { accountCode: code, isNewPatient, contact, answers: next } });
              setScore(res.score);
              setStage("thanks");
            } catch (err) {
              setSubmitError(err instanceof Error ? err.message : "Could not save your form");
            } finally {
              setSubmitting(false);
            }
          })();
        }, 250);
      } else {
        setQuestionIdx((i) => i + 1);
      }
    }, 280);
  }

  if (tenantQuery.isLoading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--color-surface-container-low)", color: "var(--color-on-surface-variant)" }}>
        Loading…
      </div>
    );
  }

  if (tenantQuery.isError || !tenantQuery.data) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--color-surface-container-low)", padding: "0 16px" }}>
        <div className="md-card-elevated" style={{ maxWidth: 400, width: "100%", padding: 32, textAlign: "center" }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>⛔</div>
          <div className="md-headline-small" style={{ marginBottom: 8, color: "var(--color-on-surface)" }}>Store not found</div>
          <div className="md-body-medium" style={{ color: "var(--color-on-surface-variant)" }}>
            We couldn't find a clinic with code "{code}". Please ask the front desk for the correct link.
          </div>
        </div>
      </div>
    );
  }

  const tenant = tenantQuery.data;

  /* Progress: welcome=0, contact=1, questions=2…n+1 */
  const totalSteps = QUESTIONS.length + 2;
  const currentStep =
    stage === "welcome" ? 0 :
    stage === "contact" ? 1 :
    stage === "question" ? questionIdx + 2 :
    totalSteps;
  const progressPct = Math.round((currentStep / totalSteps) * 100);

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-surface-container-low)", display: "flex", flexDirection: "column", alignItems: "center", padding: "0 16px 40px" }}>

      {/* Floating controls */}
      <div style={{ position: "fixed", top: 12, left: 12, right: 12, display: "flex", justifyContent: "space-between", alignItems: "center", zIndex: 10, pointerEvents: "none" }}>
        {isDemo ? (
          <Link
            to="/"
            style={{
              pointerEvents: "auto",
              fontSize: 13, fontWeight: 500,
              color: "var(--color-on-surface-variant)",
              background: "rgba(255,255,255,.82)",
              backdropFilter: "blur(12px)",
              border: "1px solid var(--color-outline-variant)",
              borderRadius: 20,
              padding: "6px 14px",
              textDecoration: "none",
            }}
          >
            ← Home
          </Link>
        ) : <span />}
        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          style={{
            pointerEvents: "auto",
            fontSize: 13, fontWeight: 500,
            color: "var(--color-on-surface-variant)",
            background: "rgba(255,255,255,.82)",
            backdropFilter: "blur(12px)",
            border: "1px solid var(--color-outline-variant)",
            borderRadius: 20,
            padding: "6px 14px",
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          {isFullscreen ? "⤡ Exit" : "⤢ Fullscreen"}
        </button>
      </div>

      {/* Header */}
      <header style={{ width: "100%", maxWidth: 520, textAlign: "center", paddingTop: 64, paddingBottom: 20 }}>
        <div style={{
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          width: 44, height: 44, borderRadius: 14,
          background: "linear-gradient(135deg, var(--mktg-navy), var(--mktg-teal))",
          color: "#fff", fontSize: 14, fontWeight: 900, marginBottom: 10,
        }}>VL</div>
        <div className="md-title-medium" style={{ color: "var(--color-on-surface)", fontWeight: 600 }}>{tenant.name}</div>
      </header>

      {/* Linear progress */}
      {stage !== "welcome" && stage !== "thanks" && (
        <div style={{ width: "100%", maxWidth: 520, marginBottom: 20 }}>
          <div className="md-progress">
            <div className="md-progress-track" style={{ width: `${progressPct}%` }} />
          </div>
          <div className="md-label-small" style={{ color: "var(--color-on-surface-variant)", textAlign: "center", marginTop: 6 }}>
            {stage === "contact" ? "Contact info" : `Question ${questionIdx + 1} of ${QUESTIONS.length}`}
          </div>
        </div>
      )}

      {/* Stage cards */}
      <main style={{ width: "100%", maxWidth: 520, position: "relative" }}>
        <div
          key={stage === "question" ? `q-${questionIdx}` : stage}
          className={direction === "back" ? "stage-back" : "stage-forward"}
        >
        {stage === "welcome" && (
          <WelcomeCard
            storeName={tenant.name}
            welcomeMsg={tenant.welcomeMsg || "While you wait, let us get to know your style — so we can make the most of your visit today."}
            isNewPatient={isNewPatient}
            onToggleNew={() => setIsNewPatient((v) => !v)}
            onStart={() => go(() => setStage("contact"), "forward")}
          />
        )}

        {stage === "contact" && (
          <ContactCard
            contact={contact}
            onChange={setContact}
            onBack={() => go(() => setStage("welcome"), "back")}
            onNext={() => go(() => { setQuestionIdx(0); setStage("question"); }, "forward")}
          />
        )}

        {stage === "question" && (
          <QuestionCard
            idx={questionIdx}
            selected={answers[QUESTIONS[questionIdx].id]}
            onSelect={(v) => { setDirection("forward"); selectOption(QUESTIONS[questionIdx].id, v); }}
            onBack={() => go(() => { if (questionIdx === 0) setStage("contact"); else setQuestionIdx((i) => i - 1); }, "back")}
            onNext={() => {
              const cur = QUESTIONS[questionIdx];
              if (!answers[cur.id]) return;
              setDirection("forward");
              if (questionIdx + 1 >= QUESTIONS.length) void handleSubmit();
              else setQuestionIdx((i) => i + 1);
            }}
            submitting={submitting}
          />
        )}

        {submitError && stage !== "thanks" && (
          <div style={{
            marginTop: 12, padding: "12px 16px", borderRadius: 4,
            background: "var(--color-error-container)",
            color: "var(--color-on-error-container)",
            fontSize: 14, fontWeight: 500,
            borderLeft: "3px solid var(--color-error)",
          }}>
            {submitError}
          </div>
        )}

        {stage === "thanks" && (
          <ThanksCard
            firstName={contact.name.split(" ")[0]}
            score={score}
            isNewPatient={isNewPatient}
            onReset={reset}
          />
        )}
        </div>
      </main>
    </div>
  );
}

/* ── Stage Cards ──────────────────────────────────────────────────────────── */

function WelcomeCard(props: {
  storeName: string;
  welcomeMsg: string;
  isNewPatient: boolean;
  onToggleNew: () => void;
  onStart: () => void;
}) {
  return (
    <div className="md-card-elevated" style={{ padding: 32, textAlign: "center" }}>
      <div style={{ fontSize: 40, marginBottom: 16 }}>👋</div>
      <div className="md-headline-small" style={{ color: "var(--color-on-surface)", marginBottom: 8, fontWeight: 500 }}>
        Welcome to {props.storeName}!
      </div>
      <div className="md-body-medium" style={{ color: "var(--color-on-surface-variant)", marginBottom: 28, maxWidth: 360, margin: "0 auto 28px" }}>
        {props.welcomeMsg}
      </div>

      {/* New patient toggle chip */}
      <div style={{ marginBottom: 28, display: "flex", justifyContent: "center" }}>
        <button
          type="button"
          onClick={props.onToggleNew}
          className={`md-chip${props.isNewPatient ? " selected" : ""}`}
          style={{ height: 40, borderRadius: 20, padding: "0 20px", gap: 10 }}
        >
          <span style={{ fontSize: 16 }}>{props.isNewPatient ? "✓" : "○"}</span>
          <span>This is my first visit here</span>
        </button>
      </div>

      <button type="button" onClick={props.onStart} className="md-btn md-btn-filled full" style={{ minHeight: 48 }}>
        Let's Get Started
      </button>
    </div>
  );
}

function ContactCard(props: {
  contact: { name: string; phone: string; email: string };
  onChange: (c: { name: string; phone: string; email: string }) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const { contact, onChange } = props;
  return (
    <div className="md-card-elevated" style={{ padding: 32 }}>
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <div style={{ fontSize: 36, marginBottom: 10 }}>📋</div>
        <div className="md-headline-small" style={{ color: "var(--color-on-surface)", fontWeight: 500, marginBottom: 4 }}>Quick intro</div>
        <div className="md-body-small" style={{ color: "var(--color-on-surface-variant)" }}>A CSR can help you fill this in if you prefer.</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <div className="md-field">
          <label className="md-field-label">First name</label>
          <div className="md-field-filled">
            <input value={contact.name} onChange={(e) => onChange({ ...contact, name: e.target.value })} placeholder="Your name" />
          </div>
        </div>
        <div className="md-field">
          <label className="md-field-label">Phone</label>
          <div className="md-field-filled">
            <input type="tel" value={contact.phone} onChange={(e) => onChange({ ...contact, phone: e.target.value })} placeholder="Phone number" />
          </div>
        </div>
      </div>

      <div className="md-field" style={{ marginBottom: 8 }}>
        <label className="md-field-label">Email <span style={{ color: "var(--color-on-surface-variant)", fontWeight: 400 }}>(optional)</span></label>
        <div className="md-field-filled">
          <input type="email" value={contact.email} onChange={(e) => onChange({ ...contact, email: e.target.value })} placeholder="Email address" />
        </div>
      </div>

      <div className="md-body-small" style={{ color: "var(--color-on-surface-variant)", textAlign: "center", marginBottom: 24 }}>
        All fields are optional — tap Next to continue
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <button type="button" onClick={props.onBack} className="md-btn md-btn-text" style={{ color: "var(--color-on-surface-variant)" }}>
          ← Back
        </button>
        <button type="button" onClick={props.onNext} className="md-btn md-btn-filled">
          Next →
        </button>
      </div>
    </div>
  );
}

function QuestionCard(props: {
  idx: number;
  selected: AnswerKey | undefined;
  onSelect: (v: AnswerKey) => void;
  onBack: () => void;
  onNext: () => void;
  submitting: boolean;
}) {
  const q = QUESTIONS[props.idx];
  return (
    <div className="md-card-elevated" style={{ padding: 32 }}>
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>{q.emoji}</div>
        <div className="md-title-large" style={{ color: "var(--color-on-surface)", fontWeight: 500, marginBottom: 6 }}>{q.q}</div>
        <div className="md-body-medium" style={{ color: "var(--color-on-surface-variant)" }}>{q.sub}</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 14, marginBottom: 28, maxWidth: 460, marginLeft: "auto", marginRight: "auto" }}>
        {q.opts.map((o: IntakeOption) => (
          <button
            key={o.v}
            type="button"
            onClick={() => props.onSelect(o.v)}
            className={`md-select-chip${props.selected === o.v ? " selected" : ""}`}
          >
            <span className="chip-emoji">{o.e}</span>
            <span className="chip-text">{o.t}</span>
          </button>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <button type="button" onClick={props.onBack} className="md-btn md-btn-text" style={{ color: "var(--color-on-surface-variant)" }}>
          ← Back
        </button>
        <button
          type="button"
          onClick={props.onNext}
          disabled={!props.selected || props.submitting}
          className="md-btn md-btn-filled"
        >
          {props.submitting ? "Saving…" : props.idx + 1 === QUESTIONS.length ? "Finish" : "Next →"}
        </button>
      </div>
    </div>
  );
}

function ThanksCard(props: {
  firstName: string;
  score: Score | null;
  isNewPatient: boolean;
  onReset: () => void;
}) {
  return (
    <div className="md-card-elevated" style={{ padding: 32, textAlign: "center" }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>🎉</div>
      <div className="md-headline-small" style={{ color: "var(--color-on-surface)", fontWeight: 500, marginBottom: 8 }}>
        Thank you{props.firstName ? `, ${props.firstName}` : ""}!
      </div>
      <div className="md-body-medium" style={{ color: "var(--color-on-surface-variant)", marginBottom: 24 }}>
        Your optician will be right with you. We're looking forward to helping you find your perfect pair today.
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", marginBottom: 28 }}>
        {props.score?.frameStyle && <InfoChip>{props.score.frameStyle}</InfoChip>}
        {props.score?.colorPref && <InfoChip>{props.score.colorPref}</InfoChip>}
        {(props.score?.lensFlags ?? []).slice(0, 2).map((f) => <InfoChip key={f}>{f}</InfoChip>)}
        {props.isNewPatient && <InfoChip accent>New Patient</InfoChip>}
      </div>

      <div className="md-body-small" style={{ color: "var(--color-on-surface-variant)", marginBottom: 24 }}>
        Please hand the tablet back to the front desk — they'll call you shortly!
      </div>

      <button type="button" onClick={props.onReset} className="md-btn md-btn-text">
        Start a New Form
      </button>
    </div>
  );
}

function InfoChip({ children, accent }: { children: React.ReactNode; accent?: boolean }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "6px 14px",
        borderRadius: 8,
        fontSize: 13,
        fontWeight: 500,
        background: accent ? "var(--color-tertiary-container)" : "var(--color-secondary-container)",
        color: accent ? "var(--color-on-tertiary-container)" : "var(--color-on-secondary-container)",
      }}
    >
      {children}
    </span>
  );
}
