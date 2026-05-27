import { jsx, jsxs } from "react/jsx-runtime";
import { Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { c as createSsrRpc, u as useServerFn } from "./createSsrRpc-MbvCcXGj.js";
import { a as createServerFn } from "../server.js";
import { z } from "zod";
import { R as Route } from "./router-BfJe4Q2A.js";
import "node:async_hooks";
import "node:stream";
import "seroval";
import "seroval-plugins/web";
import "@tanstack/history";
import "cookie-es";
import "@tanstack/react-router/ssr/server";
import "@tanstack/react-router-with-query";
const getPublicTenant = createServerFn({
  method: "GET"
}).inputValidator((input) => z.object({
  code: z.string().min(1).max(64)
}).parse(input)).handler(createSsrRpc("330e341a63b5ca477914ec16f753e658e892531a3d915070a979234a5eb026a7"));
const ContactSchema = z.object({
  name: z.string().max(120).optional().default(""),
  phone: z.string().max(40).optional().default(""),
  email: z.string().max(255).optional().default("")
});
const AnswerSchema = z.enum(["a", "b", "c", "d"]).optional();
const AnswersSchema = z.object({
  q1: AnswerSchema,
  q2: AnswerSchema,
  q3: AnswerSchema,
  q4: AnswerSchema,
  q5: AnswerSchema,
  q6: AnswerSchema,
  q7: AnswerSchema,
  q8: AnswerSchema,
  q9: AnswerSchema,
  q10: AnswerSchema,
  q11: AnswerSchema,
  q12: AnswerSchema
});
const submitPublicIntake = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  accountCode: z.string().min(1).max(64),
  isNewPatient: z.boolean().optional().default(false),
  contact: ContactSchema.optional().default({
    name: "",
    phone: "",
    email: ""
  }),
  answers: AnswersSchema
}).parse(input)).handler(createSsrRpc("0371f67492bd6afff4f7501fb4b957c154be18b48fc898d52ff5527f84a426c9"));
const QUESTIONS = [
  { id: "q1", emoji: "👓", q: "How do you typically wear your glasses?", sub: "Choose the option that fits best", opts: [
    { e: "☀️", t: "Every day, all day — they're part of me", v: "a" },
    { e: "💻", t: "Mostly for reading or screens", v: "b" },
    { e: "🔄", t: "I switch between glasses and contacts", v: "c" },
    { e: "🚗", t: "Mainly for driving or specific tasks", v: "d" }
  ] },
  { id: "q2", emoji: "✨", q: "What word best describes your personal style?", sub: "Go with your gut — no wrong answer", opts: [
    { e: "🎩", t: "Classic & Polished", v: "a" },
    { e: "🔷", t: "Modern & Bold", v: "b" },
    { e: "🌿", t: "Relaxed & Practical", v: "c" },
    { e: "🎨", t: "Creative & Unique", v: "d" }
  ] },
  { id: "q3", emoji: "🖥️", q: "On a typical weekday, how many hours are you on screens?", sub: "Phone, computer, TV — all count!", opts: [
    { e: "😎", t: "Less than 2 hours", v: "a" },
    { e: "📱", t: "About 2–4 hours", v: "b" },
    { e: "💻", t: "About 4–8 hours", v: "c" },
    { e: "🔥", t: "More than 8 hours", v: "d" }
  ] },
  { id: "q4", emoji: "🛍️", q: "When buying something you use every day, you tend to:", sub: "Think about how you usually decide", opts: [
    { e: "💎", t: "Invest in quality — you get what you pay for", v: "a" },
    { e: "⚖️", t: "Find the sweet spot between quality and value", v: "b" },
    { e: "🔍", t: "Look for the best deal possible", v: "c" },
    { e: "🤝", t: "Ask someone I trust for a recommendation", v: "d" }
  ] },
  { id: "q5", emoji: "🚗", q: "If your glasses were a vehicle, they'd be:", sub: "First instinct is usually the best!", opts: [
    { e: "🚙", t: "A reliable SUV — practical, does it all", v: "a" },
    { e: "🏎️", t: "A sports car — turns heads effortlessly", v: "b" },
    { e: "🚘", t: "A classic car — timeless & full of character", v: "c" },
    { e: "🚜", t: "A rugged 4×4 — built to handle anything", v: "d" }
  ] },
  { id: "q6", emoji: "⏰", q: "How long ago did you get your current glasses?", sub: "Be honest — no judgment here!", opts: [
    { e: "✨", t: "Less than a year ago", v: "a" },
    { e: "📅", t: "About 1–2 years ago", v: "b" },
    { e: "⏳", t: "About 2–3 years ago", v: "c" },
    { e: "😬", t: "More than 3 years ago!", v: "d" }
  ] },
  { id: "q7", emoji: "🌟", q: "In your perfect glasses, you'd feel:", sub: "What matters most to you", opts: [
    { e: "💼", t: "Confident and put-together", v: "a" },
    { e: "😌", t: "Comfortable and at ease", v: "b" },
    { e: "🏃", t: "Active and ready for anything", v: "c" },
    { e: "🌟", t: "Expressive and noticed", v: "d" }
  ] },
  { id: "q8", emoji: "💳", q: "If you treated yourself to something today, you'd spend:", sub: "For something you'd wear every single day", opts: [
    { e: "💚", t: "Up to $100", v: "a" },
    { e: "💛", t: "$100 – $250", v: "b" },
    { e: "🧡", t: "$250 – $500", v: "c" },
    { e: "❤️", t: "Whatever it takes to get it right", v: "d" }
  ] },
  { id: "q9", emoji: "🔵", q: "Which best describes the shape of your face?", sub: "This helps us suggest the most flattering frames", opts: [
    { e: "⭕", t: "Round — soft, full features", v: "a" },
    { e: "🥚", t: "Oval — balanced & proportional", v: "b" },
    { e: "◼️", t: "Square — strong, defined jawline", v: "c" },
    { e: "🔺", t: "Heart / Diamond — wider at top", v: "d" }
  ] },
  { id: "q10", emoji: "🎨", q: "Which colors do you tend to gravitate toward?", sub: "Think about your wardrobe & accessories", opts: [
    { e: "🖤", t: "Classic blacks & dark tones", v: "a" },
    { e: "🍂", t: "Warm browns & tortoiseshell", v: "b" },
    { e: "✨", t: "Metallics — silver, gold, rose gold", v: "c" },
    { e: "🌈", t: "Bold & bright — I like to stand out!", v: "d" }
  ] },
  { id: "q11", emoji: "🪞", q: "How do you feel about your current frame style?", sub: "Honest answer = better recommendations!", opts: [
    { e: "💕", t: "Love it — want something very similar", v: "a" },
    { e: "🔄", t: "Ready for something completely different", v: "b" },
    { e: "✨", t: "Similar, but with a few upgrades", v: "c" },
    { e: "🤷", t: "Open to whatever looks best on me", v: "d" }
  ] },
  { id: "q12", emoji: "📍", q: "Where do you wear your glasses most?", sub: "Choose your primary environment", opts: [
    { e: "💼", t: "Office / indoors — lots of screen time", v: "a" },
    { e: "🌿", t: "Outdoors & active lifestyle", v: "b" },
    { e: "🔄", t: "Everywhere — need them for everything", v: "c" },
    { e: "🎭", t: "Mainly formal / professional settings", v: "d" }
  ] }
];
function IntakePage() {
  const {
    code
  } = Route.useParams();
  const fetchTenant = useServerFn(getPublicTenant);
  const submit = useServerFn(submitPublicIntake);
  const isDemo = code === "demo-clinic";
  const [isFullscreen, setIsFullscreen] = useState(false);
  useEffect(() => {
    const tryEnter = () => {
      const el = document.documentElement;
      if (!document.fullscreenElement && el.requestFullscreen) {
        el.requestFullscreen().catch(() => {
        });
      }
      window.removeEventListener("pointerdown", tryEnter);
      window.removeEventListener("keydown", tryEnter);
    };
    window.addEventListener("pointerdown", tryEnter, {
      once: true
    });
    window.addEventListener("keydown", tryEnter, {
      once: true
    });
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
      document.exitFullscreen().catch(() => {
      });
    } else {
      document.documentElement.requestFullscreen().catch(() => {
      });
    }
  }
  const tenantQuery = useQuery({
    queryKey: ["public-tenant", code],
    queryFn: () => fetchTenant({
      data: {
        code
      }
    }),
    retry: false
  });
  const [stage, setStage] = useState("welcome");
  const [questionIdx, setQuestionIdx] = useState(0);
  const [direction, setDirection] = useState("forward");
  const [isNewPatient, setIsNewPatient] = useState(false);
  const [contact, setContact] = useState({
    name: "",
    phone: "",
    email: ""
  });
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [score, setScore] = useState(null);
  const go = (fn, dir = "forward") => {
    setDirection(dir);
    fn();
  };
  function reset() {
    setStage("welcome");
    setQuestionIdx(0);
    setIsNewPatient(false);
    setContact({
      name: "",
      phone: "",
      email: ""
    });
    setAnswers({});
    setScore(null);
    setSubmitError("");
  }
  async function handleSubmit() {
    setSubmitting(true);
    setSubmitError("");
    try {
      const res = await submit({
        data: {
          accountCode: code,
          isNewPatient,
          contact,
          answers
        }
      });
      setScore(res.score);
      setStage("thanks");
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Could not save your form");
    } finally {
      setSubmitting(false);
    }
  }
  function selectOption(qid, value) {
    const next = {
      ...answers,
      [qid]: value
    };
    setAnswers(next);
    setTimeout(() => {
      if (questionIdx + 1 >= QUESTIONS.length) {
        setTimeout(() => {
          void (async () => {
            setSubmitting(true);
            try {
              const res = await submit({
                data: {
                  accountCode: code,
                  isNewPatient,
                  contact,
                  answers: next
                }
              });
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
    return /* @__PURE__ */ jsx("div", { style: {
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "var(--color-surface-container-low)",
      color: "var(--color-on-surface-variant)"
    }, children: "Loading…" });
  }
  if (tenantQuery.isError || !tenantQuery.data) {
    return /* @__PURE__ */ jsx("div", { style: {
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "var(--color-surface-container-low)",
      padding: "0 16px"
    }, children: /* @__PURE__ */ jsxs("div", { className: "md-card-elevated", style: {
      maxWidth: 400,
      width: "100%",
      padding: 32,
      textAlign: "center"
    }, children: [
      /* @__PURE__ */ jsx("div", { style: {
        fontSize: 40,
        marginBottom: 16
      }, children: "⛔" }),
      /* @__PURE__ */ jsx("div", { className: "md-headline-small", style: {
        marginBottom: 8,
        color: "var(--color-on-surface)"
      }, children: "Store not found" }),
      /* @__PURE__ */ jsxs("div", { className: "md-body-medium", style: {
        color: "var(--color-on-surface-variant)"
      }, children: [
        `We couldn't find a clinic with code "`,
        code,
        '". Please ask the front desk for the correct link.'
      ] })
    ] }) });
  }
  const tenant = tenantQuery.data;
  const totalSteps = QUESTIONS.length + 2;
  const currentStep = stage === "welcome" ? 0 : stage === "contact" ? 1 : stage === "question" ? questionIdx + 2 : totalSteps;
  const progressPct = Math.round(currentStep / totalSteps * 100);
  return /* @__PURE__ */ jsxs("div", { style: {
    minHeight: "100vh",
    background: "var(--color-surface-container-low)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "0 16px 40px"
  }, children: [
    /* @__PURE__ */ jsxs("div", { style: {
      position: "fixed",
      top: 12,
      left: 12,
      right: 12,
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      zIndex: 10,
      pointerEvents: "none"
    }, children: [
      isDemo ? /* @__PURE__ */ jsx(Link, { to: "/", style: {
        pointerEvents: "auto",
        fontSize: 13,
        fontWeight: 500,
        color: "var(--color-on-surface-variant)",
        background: "rgba(255,255,255,.82)",
        backdropFilter: "blur(12px)",
        border: "1px solid var(--color-outline-variant)",
        borderRadius: 20,
        padding: "6px 14px",
        textDecoration: "none"
      }, children: "← Home" }) : /* @__PURE__ */ jsx("span", {}),
      /* @__PURE__ */ jsx("button", { type: "button", onClick: toggleFullscreen, "aria-label": isFullscreen ? "Exit fullscreen" : "Enter fullscreen", style: {
        pointerEvents: "auto",
        fontSize: 13,
        fontWeight: 500,
        color: "var(--color-on-surface-variant)",
        background: "rgba(255,255,255,.82)",
        backdropFilter: "blur(12px)",
        border: "1px solid var(--color-outline-variant)",
        borderRadius: 20,
        padding: "6px 14px",
        cursor: "pointer",
        fontFamily: "inherit"
      }, children: isFullscreen ? "⤡ Exit" : "⤢ Fullscreen" })
    ] }),
    /* @__PURE__ */ jsxs("header", { style: {
      width: "100%",
      maxWidth: 520,
      textAlign: "center",
      paddingTop: 64,
      paddingBottom: 20
    }, children: [
      /* @__PURE__ */ jsx("div", { style: {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: 44,
        height: 44,
        borderRadius: 14,
        background: "linear-gradient(135deg, var(--mktg-navy), var(--mktg-teal))",
        color: "#fff",
        fontSize: 14,
        fontWeight: 900,
        marginBottom: 10
      }, children: "VL" }),
      /* @__PURE__ */ jsx("div", { className: "md-title-medium", style: {
        color: "var(--color-on-surface)",
        fontWeight: 600
      }, children: tenant.name })
    ] }),
    stage !== "welcome" && stage !== "thanks" && /* @__PURE__ */ jsxs("div", { style: {
      width: "100%",
      maxWidth: 520,
      marginBottom: 20
    }, children: [
      /* @__PURE__ */ jsx("div", { className: "md-progress", children: /* @__PURE__ */ jsx("div", { className: "md-progress-track", style: {
        width: `${progressPct}%`
      } }) }),
      /* @__PURE__ */ jsx("div", { className: "md-label-small", style: {
        color: "var(--color-on-surface-variant)",
        textAlign: "center",
        marginTop: 6
      }, children: stage === "contact" ? "Contact info" : `Question ${questionIdx + 1} of ${QUESTIONS.length}` })
    ] }),
    /* @__PURE__ */ jsx("main", { style: {
      width: "100%",
      maxWidth: 520,
      position: "relative"
    }, children: /* @__PURE__ */ jsxs("div", { className: direction === "back" ? "stage-back" : "stage-forward", children: [
      stage === "welcome" && /* @__PURE__ */ jsx(WelcomeCard, { storeName: tenant.name, welcomeMsg: tenant.welcomeMsg || "While you wait, let us get to know your style — so we can make the most of your visit today.", isNewPatient, onToggleNew: () => setIsNewPatient((v) => !v), onStart: () => go(() => setStage("contact"), "forward") }),
      stage === "contact" && /* @__PURE__ */ jsx(ContactCard, { contact, onChange: setContact, onBack: () => go(() => setStage("welcome"), "back"), onNext: () => go(() => {
        setQuestionIdx(0);
        setStage("question");
      }, "forward") }),
      stage === "question" && /* @__PURE__ */ jsx(QuestionCard, { idx: questionIdx, selected: answers[QUESTIONS[questionIdx].id], onSelect: (v) => {
        setDirection("forward");
        selectOption(QUESTIONS[questionIdx].id, v);
      }, onBack: () => go(() => {
        if (questionIdx === 0) setStage("contact");
        else setQuestionIdx((i) => i - 1);
      }, "back"), onNext: () => {
        const cur = QUESTIONS[questionIdx];
        if (!answers[cur.id]) return;
        setDirection("forward");
        if (questionIdx + 1 >= QUESTIONS.length) void handleSubmit();
        else setQuestionIdx((i) => i + 1);
      }, submitting }),
      submitError && stage !== "thanks" && /* @__PURE__ */ jsx("div", { style: {
        marginTop: 12,
        padding: "12px 16px",
        borderRadius: 4,
        background: "var(--color-error-container)",
        color: "var(--color-on-error-container)",
        fontSize: 14,
        fontWeight: 500,
        borderLeft: "3px solid var(--color-error)"
      }, children: submitError }),
      stage === "thanks" && /* @__PURE__ */ jsx(ThanksCard, { firstName: contact.name.split(" ")[0], score, isNewPatient, onReset: reset })
    ] }, stage === "question" ? `q-${questionIdx}` : stage) })
  ] });
}
function WelcomeCard(props) {
  return /* @__PURE__ */ jsxs("div", { className: "md-card-elevated", style: {
    padding: 32,
    textAlign: "center"
  }, children: [
    /* @__PURE__ */ jsx("div", { style: {
      fontSize: 40,
      marginBottom: 16
    }, children: "👋" }),
    /* @__PURE__ */ jsxs("div", { className: "md-headline-small", style: {
      color: "var(--color-on-surface)",
      marginBottom: 8,
      fontWeight: 500
    }, children: [
      "Welcome to ",
      props.storeName,
      "!"
    ] }),
    /* @__PURE__ */ jsx("div", { className: "md-body-medium", style: {
      color: "var(--color-on-surface-variant)",
      marginBottom: 28,
      maxWidth: 360,
      margin: "0 auto 28px"
    }, children: props.welcomeMsg }),
    /* @__PURE__ */ jsx("div", { style: {
      marginBottom: 28,
      display: "flex",
      justifyContent: "center"
    }, children: /* @__PURE__ */ jsxs("button", { type: "button", onClick: props.onToggleNew, className: `md-chip${props.isNewPatient ? " selected" : ""}`, style: {
      height: 40,
      borderRadius: 20,
      padding: "0 20px",
      gap: 10
    }, children: [
      /* @__PURE__ */ jsx("span", { style: {
        fontSize: 16
      }, children: props.isNewPatient ? "✓" : "○" }),
      /* @__PURE__ */ jsx("span", { children: "This is my first visit here" })
    ] }) }),
    /* @__PURE__ */ jsx("button", { type: "button", onClick: props.onStart, className: "md-btn md-btn-filled full", style: {
      minHeight: 48
    }, children: "Let's Get Started" })
  ] });
}
function ContactCard(props) {
  const {
    contact,
    onChange
  } = props;
  return /* @__PURE__ */ jsxs("div", { className: "md-card-elevated", style: {
    padding: 32
  }, children: [
    /* @__PURE__ */ jsxs("div", { style: {
      textAlign: "center",
      marginBottom: 24
    }, children: [
      /* @__PURE__ */ jsx("div", { style: {
        fontSize: 36,
        marginBottom: 10
      }, children: "📋" }),
      /* @__PURE__ */ jsx("div", { className: "md-headline-small", style: {
        color: "var(--color-on-surface)",
        fontWeight: 500,
        marginBottom: 4
      }, children: "Quick intro" }),
      /* @__PURE__ */ jsx("div", { className: "md-body-small", style: {
        color: "var(--color-on-surface-variant)"
      }, children: "A CSR can help you fill this in if you prefer." })
    ] }),
    /* @__PURE__ */ jsxs("div", { style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 16,
      marginBottom: 16
    }, children: [
      /* @__PURE__ */ jsxs("div", { className: "md-field", children: [
        /* @__PURE__ */ jsx("label", { className: "md-field-label", children: "First name" }),
        /* @__PURE__ */ jsx("div", { className: "md-field-filled", children: /* @__PURE__ */ jsx("input", { value: contact.name, onChange: (e) => onChange({
          ...contact,
          name: e.target.value
        }), placeholder: "Your name" }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "md-field", children: [
        /* @__PURE__ */ jsx("label", { className: "md-field-label", children: "Phone" }),
        /* @__PURE__ */ jsx("div", { className: "md-field-filled", children: /* @__PURE__ */ jsx("input", { type: "tel", value: contact.phone, onChange: (e) => onChange({
          ...contact,
          phone: e.target.value
        }), placeholder: "Phone number" }) })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "md-field", style: {
      marginBottom: 8
    }, children: [
      /* @__PURE__ */ jsxs("label", { className: "md-field-label", children: [
        "Email ",
        /* @__PURE__ */ jsx("span", { style: {
          color: "var(--color-on-surface-variant)",
          fontWeight: 400
        }, children: "(optional)" })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "md-field-filled", children: /* @__PURE__ */ jsx("input", { type: "email", value: contact.email, onChange: (e) => onChange({
        ...contact,
        email: e.target.value
      }), placeholder: "Email address" }) })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "md-body-small", style: {
      color: "var(--color-on-surface-variant)",
      textAlign: "center",
      marginBottom: 24
    }, children: "All fields are optional — tap Next to continue" }),
    /* @__PURE__ */ jsxs("div", { style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between"
    }, children: [
      /* @__PURE__ */ jsx("button", { type: "button", onClick: props.onBack, className: "md-btn md-btn-text", style: {
        color: "var(--color-on-surface-variant)"
      }, children: "← Back" }),
      /* @__PURE__ */ jsx("button", { type: "button", onClick: props.onNext, className: "md-btn md-btn-filled", children: "Next →" })
    ] })
  ] });
}
function QuestionCard(props) {
  const q = QUESTIONS[props.idx];
  return /* @__PURE__ */ jsxs("div", { className: "md-card-elevated", style: {
    padding: 32
  }, children: [
    /* @__PURE__ */ jsxs("div", { style: {
      textAlign: "center",
      marginBottom: 28
    }, children: [
      /* @__PURE__ */ jsx("div", { style: {
        fontSize: 40,
        marginBottom: 12
      }, children: q.emoji }),
      /* @__PURE__ */ jsx("div", { className: "md-title-large", style: {
        color: "var(--color-on-surface)",
        fontWeight: 500,
        marginBottom: 6
      }, children: q.q }),
      /* @__PURE__ */ jsx("div", { className: "md-body-medium", style: {
        color: "var(--color-on-surface-variant)"
      }, children: q.sub })
    ] }),
    /* @__PURE__ */ jsx("div", { style: {
      display: "grid",
      gridTemplateColumns: "repeat(2, 1fr)",
      gap: 14,
      marginBottom: 28,
      maxWidth: 460,
      marginLeft: "auto",
      marginRight: "auto"
    }, children: q.opts.map((o) => /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => props.onSelect(o.v), className: `md-select-chip${props.selected === o.v ? " selected" : ""}`, children: [
      /* @__PURE__ */ jsx("span", { className: "chip-emoji", children: o.e }),
      /* @__PURE__ */ jsx("span", { className: "chip-text", children: o.t })
    ] }, o.v)) }),
    /* @__PURE__ */ jsxs("div", { style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between"
    }, children: [
      /* @__PURE__ */ jsx("button", { type: "button", onClick: props.onBack, className: "md-btn md-btn-text", style: {
        color: "var(--color-on-surface-variant)"
      }, children: "← Back" }),
      /* @__PURE__ */ jsx("button", { type: "button", onClick: props.onNext, disabled: !props.selected || props.submitting, className: "md-btn md-btn-filled", children: props.submitting ? "Saving…" : props.idx + 1 === QUESTIONS.length ? "Finish" : "Next →" })
    ] })
  ] });
}
function ThanksCard(props) {
  return /* @__PURE__ */ jsxs("div", { className: "md-card-elevated", style: {
    padding: 32,
    textAlign: "center"
  }, children: [
    /* @__PURE__ */ jsx("div", { style: {
      fontSize: 48,
      marginBottom: 16
    }, children: "🎉" }),
    /* @__PURE__ */ jsxs("div", { className: "md-headline-small", style: {
      color: "var(--color-on-surface)",
      fontWeight: 500,
      marginBottom: 8
    }, children: [
      "Thank you",
      props.firstName ? `, ${props.firstName}` : "",
      "!"
    ] }),
    /* @__PURE__ */ jsx("div", { className: "md-body-medium", style: {
      color: "var(--color-on-surface-variant)",
      marginBottom: 24
    }, children: "Your optician will be right with you. We're looking forward to helping you find your perfect pair today." }),
    /* @__PURE__ */ jsxs("div", { style: {
      display: "flex",
      flexWrap: "wrap",
      gap: 8,
      justifyContent: "center",
      marginBottom: 28
    }, children: [
      props.score?.frameStyle && /* @__PURE__ */ jsx(InfoChip, { children: props.score.frameStyle }),
      props.score?.colorPref && /* @__PURE__ */ jsx(InfoChip, { children: props.score.colorPref }),
      (props.score?.lensFlags ?? []).slice(0, 2).map((f) => /* @__PURE__ */ jsx(InfoChip, { children: f }, f)),
      props.isNewPatient && /* @__PURE__ */ jsx(InfoChip, { accent: true, children: "New Patient" })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "md-body-small", style: {
      color: "var(--color-on-surface-variant)",
      marginBottom: 24
    }, children: "Please hand the tablet back to the front desk — they'll call you shortly!" }),
    /* @__PURE__ */ jsx("button", { type: "button", onClick: props.onReset, className: "md-btn md-btn-text", children: "Start a New Form" })
  ] });
}
function InfoChip({
  children,
  accent
}) {
  return /* @__PURE__ */ jsx("span", { style: {
    display: "inline-flex",
    alignItems: "center",
    padding: "6px 14px",
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 500,
    background: accent ? "var(--color-tertiary-container)" : "var(--color-secondary-container)",
    color: accent ? "var(--color-on-tertiary-container)" : "var(--color-on-secondary-container)"
  }, children });
}
export {
  IntakePage as component
};
