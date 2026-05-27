import { jsxs, jsx } from "react/jsx-runtime";
import { Link } from "@tanstack/react-router";
import { c as createSsrRpc, u as useServerFn } from "./createSsrRpc-MbvCcXGj.js";
import { useState } from "react";
import { a as createServerFn } from "../server.js";
import { z } from "zod";
import "node:async_hooks";
import "node:stream";
import "seroval";
import "seroval-plugins/web";
import "@tanstack/history";
import "cookie-es";
import "@tanstack/react-router/ssr/server";
const submitContactRequest = createServerFn({
  method: "POST"
}).inputValidator((input) => z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(160),
  message: z.string().trim().min(1).max(1200)
}).parse(input)).handler(createSsrRpc("fbaaeece99b2a6e0e7f784ac00cd87823d5155c1dc258d50c844c46fdfda3548"));
const PRODUCT = "VisionLift IQ";
const outcomes = [{
  n: "01",
  t: "Reveal intent earlier",
  d: "Identify lifestyle, urgency, budget comfort, and product fit before the handoff."
}, {
  n: "02",
  t: "Coach the floor in real time",
  d: "Give clerks a practical interaction tracker that keeps patient needs visible during the visit."
}, {
  n: "03",
  t: "Equip optoms and managers",
  d: "Surface self-admitted lifestyle needs so clinical and retail leaders can personalize recommendations."
}];
const workflow = [["1", "Capture the visit context", "New or returning patients complete a modern intake flow on a tablet or shared link."], ["2", "Score needs automatically", "The dashboard organizes lifestyle, urgency, lens opportunities, and purchase readiness."], ["3", "Guide the interaction", "Clerks track the visit while optoms and managers align care and product recommendations."]];
function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
function MarketingPage() {
  const submitContact = useServerFn(submitContactRequest);
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
    consent: false
  });
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  async function handleSubmit(event) {
    event.preventDefault();
    setStatus(null);
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setStatus({
        kind: "error",
        message: "Please fill in all fields."
      });
      return;
    }
    if (!isValidEmail(form.email.trim())) {
      setStatus({
        kind: "error",
        message: "Please enter a valid email address."
      });
      return;
    }
    if (!form.consent) {
      setStatus({
        kind: "error",
        message: "Please accept the contact and privacy notice."
      });
      return;
    }
    setSubmitting(true);
    try {
      await submitContact({
        data: {
          name: form.name.trim(),
          email: form.email.trim(),
          message: form.message.trim()
        }
      });
      setForm({
        name: "",
        email: "",
        message: "",
        consent: false
      });
      setStatus({
        kind: "success",
        message: "Demo request sent. We'll be in touch soon."
      });
    } catch (err) {
      setStatus({
        kind: "error",
        message: err instanceof Error ? err.message : "Failed to send. Please try again."
      });
    } finally {
      setSubmitting(false);
    }
  }
  return /* @__PURE__ */ jsxs("div", { id: "marketing-view", className: "mktg-page", children: [
    /* @__PURE__ */ jsxs("header", { className: "mktg-header", "aria-label": "Primary navigation", children: [
      /* @__PURE__ */ jsxs("a", { href: "#top", className: "mktg-logo", "aria-label": `${PRODUCT} home`, children: [
        /* @__PURE__ */ jsx("span", { className: "mktg-logo-mark", "aria-hidden": "true", children: "VL" }),
        /* @__PURE__ */ jsxs("span", { className: "mktg-logo-text", children: [
          "VisionLift ",
          /* @__PURE__ */ jsx("strong", { children: "IQ" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("nav", { className: "mktg-nav", "aria-label": "Page sections", children: [
        /* @__PURE__ */ jsx("a", { href: "#outcomes", children: "Outcomes" }),
        /* @__PURE__ */ jsx("a", { href: "#workflow", children: "Workflow" }),
        /* @__PURE__ */ jsx("a", { href: "#pricing", children: "Pricing" }),
        /* @__PURE__ */ jsx("a", { href: "#compliance", children: "Compliance" }),
        /* @__PURE__ */ jsx("a", { href: "#contact", children: "Demo" })
      ] }),
      /* @__PURE__ */ jsx(Link, { to: "/login", className: "mktg-login-btn", children: "Staff Login" })
    ] }),
    /* @__PURE__ */ jsxs("main", { id: "top", children: [
      /* @__PURE__ */ jsxs("section", { className: "mktg-hero", "aria-labelledby": "hero-title", children: [
        /* @__PURE__ */ jsx("div", { className: "mktg-hero-bg", "aria-hidden": "true" }),
        /* @__PURE__ */ jsxs("div", { className: "mktg-hero-inner", children: [
          /* @__PURE__ */ jsxs("div", { className: "mktg-hero-copy", children: [
            /* @__PURE__ */ jsx("div", { className: "mktg-hero-badge", children: "Modern optical patient-intelligence SaaS" }),
            /* @__PURE__ */ jsx("h1", { id: "hero-title", className: "mktg-hero-title", children: "Turn every intake answer into a smarter optical sale." }),
            /* @__PURE__ */ jsxs("p", { className: "mktg-hero-sub", children: [
              PRODUCT,
              " helps optical teams understand each patient before the conversation starts - so clerks, optometrists, and managers can guide better care, uncover lifestyle needs, and create more confident purchase moments."
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "mktg-hero-actions", children: [
              /* @__PURE__ */ jsx("a", { href: "#contact", className: "mktg-cta-btn", children: "Schedule a demo" }),
              /* @__PURE__ */ jsx("a", { href: "#pricing", className: "mktg-secondary-btn", children: "Start with 30 days free" })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "mktg-trust-strip", "aria-label": "Highlights", children: [
              /* @__PURE__ */ jsx("span", { children: "30-day full-feature trial" }),
              /* @__PURE__ */ jsx("span", { children: "$15 USD / month intro price" }),
              /* @__PURE__ */ jsx("span", { children: "Built for optical retail teams" })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "mktg-hero-panel", "aria-label": "Example patient intelligence card", children: [
            /* @__PURE__ */ jsx("div", { className: "mktg-panel-topline", children: "Live visit insight" }),
            /* @__PURE__ */ jsxs("div", { className: "mktg-score-ring", children: [
              /* @__PURE__ */ jsx("span", { children: "86" }),
              /* @__PURE__ */ jsx("small", { children: "readiness" })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "mktg-panel-card emphasized", children: [
              /* @__PURE__ */ jsx("strong", { children: "Patient lifestyle signal" }),
              /* @__PURE__ */ jsx("p", { children: "Screen-heavy workdays, night driving, and style-conscious frame preference." })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "mktg-panel-grid", children: [
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsx("span", { children: "Care cue" }),
                /* @__PURE__ */ jsx("strong", { children: "Premium lens education" })
              ] }),
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsx("span", { children: "Retail cue" }),
                /* @__PURE__ */ jsx("strong", { children: "Backup pair opportunity" })
              ] })
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("section", { className: "mktg-section mktg-outcomes", id: "outcomes", "aria-labelledby": "outcomes-title", children: [
        /* @__PURE__ */ jsx("div", { className: "mktg-section-kicker", children: "Why opticals buy" }),
        /* @__PURE__ */ jsx("h2", { id: "outcomes-title", className: "mktg-section-title", children: "A sharper visit for patients. A clearer selling motion for your team." }),
        /* @__PURE__ */ jsxs("p", { className: "mktg-section-sub", children: [
          "Patients tell you what matters. ",
          PRODUCT,
          " packages those answers into timely, practical cues that help your team serve with confidence instead of guessing."
        ] }),
        /* @__PURE__ */ jsx("div", { className: "mktg-metric-grid", children: outcomes.map((card) => /* @__PURE__ */ jsxs("article", { className: "mktg-metric-card", children: [
          /* @__PURE__ */ jsx("span", { children: card.n }),
          /* @__PURE__ */ jsx("h3", { children: card.t }),
          /* @__PURE__ */ jsx("p", { children: card.d })
        ] }, card.n)) })
      ] }),
      /* @__PURE__ */ jsx("section", { className: "mktg-section mktg-workflow", id: "workflow", "aria-labelledby": "workflow-title", children: /* @__PURE__ */ jsxs("div", { className: "mktg-split", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("div", { className: "mktg-section-kicker", children: "How it works" }),
          /* @__PURE__ */ jsx("h2", { id: "workflow-title", className: "mktg-section-title", children: "From waiting-room form to sales-aware care plan in minutes." }),
          /* @__PURE__ */ jsx("p", { className: "mktg-section-sub", children: "The front desk shares a guided intake. Patients answer simple questions. Your staff sees a clean profile with readiness, care priorities, and conversation prompts." })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "mktg-steps", "aria-label": "Product workflow", children: workflow.map(([n, title, body]) => /* @__PURE__ */ jsxs("div", { className: "mktg-step", children: [
          /* @__PURE__ */ jsx("span", { children: n }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("strong", { children: title }),
            /* @__PURE__ */ jsx("p", { children: body })
          ] })
        ] }, n)) })
      ] }) }),
      /* @__PURE__ */ jsx("section", { className: "mktg-section mktg-pricing", id: "pricing", "aria-labelledby": "pricing-title", children: /* @__PURE__ */ jsxs("div", { className: "mktg-pricing-card", children: [
        /* @__PURE__ */ jsxs("div", { className: "mktg-price-copy", children: [
          /* @__PURE__ */ jsx("div", { className: "mktg-section-kicker", children: "One price" }),
          /* @__PURE__ */ jsx("h2", { id: "pricing-title", className: "mktg-section-title", children: "Introductory access for growing opticals." }),
          /* @__PURE__ */ jsx("p", { className: "mktg-pricing-sub", children: "Full-feature trial for 30 days, then one straightforward subscription designed to help stores convert more patient tests into better sales conversations." })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "mktg-price-box", "aria-label": "$15 USD per month introductory price", children: [
          /* @__PURE__ */ jsx("span", { className: "mktg-price-label", children: "Intro price" }),
          /* @__PURE__ */ jsxs("div", { className: "mktg-price", children: [
            /* @__PURE__ */ jsx("sup", { children: "$" }),
            "15",
            /* @__PURE__ */ jsx("span", { children: "USD/mo" })
          ] }),
          /* @__PURE__ */ jsx("p", { children: "One modern SaaS workspace for the optical visit." }),
          /* @__PURE__ */ jsx("a", { href: "#contact", className: "mktg-cta-btn full", children: "Claim the trial" })
        ] })
      ] }) }),
      /* @__PURE__ */ jsxs("section", { className: "mktg-section mktg-compliance", id: "compliance", "aria-labelledby": "compliance-title", children: [
        /* @__PURE__ */ jsx("div", { className: "mktg-section-kicker", children: "Trust, terms, and privacy" }),
        /* @__PURE__ */ jsx("h2", { id: "compliance-title", className: "mktg-section-title", children: "Built with practical regional compliance in mind." }),
        /* @__PURE__ */ jsxs("div", { className: "mktg-compliance-grid", children: [
          /* @__PURE__ */ jsxs("article", { children: [
            /* @__PURE__ */ jsx("h3", { children: "Privacy-first contact" }),
            /* @__PURE__ */ jsxs("p", { children: [
              "Demo requests collect only business contact details needed to respond. Submitting the form confirms permission to contact you about ",
              PRODUCT,
              "."
            ] })
          ] }),
          /* @__PURE__ */ jsxs("article", { children: [
            /* @__PURE__ */ jsx("h3", { children: "Responsible patient data posture" }),
            /* @__PURE__ */ jsx("p", { children: "The product is designed around secure access, role-aware dashboards, and minimal collection for optical visit support. Deployment teams should configure region-appropriate retention and data-processing terms." })
          ] }),
          /* @__PURE__ */ jsxs("article", { children: [
            /* @__PURE__ */ jsx("h3", { children: "Commercial terms made visible" }),
            /* @__PURE__ */ jsx("p", { children: "The trial, introductory price, and cancellation-friendly subscription expectations are presented before a demo conversation so buyers have clear starting terms." })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "mktg-legal-notes", id: "terms", children: [
          /* @__PURE__ */ jsx("h3", { children: "Summary terms" }),
          /* @__PURE__ */ jsx("p", { children: "30-day full-feature trial. Introductory price is $15 USD per month unless superseded by a signed agreement. Access may require accepted subscription, privacy, and data-processing terms before production use." })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "mktg-legal-notes", id: "privacy", children: [
          /* @__PURE__ */ jsx("h3", { children: "Privacy summary" }),
          /* @__PURE__ */ jsx("p", { children: "We use submitted contact information to respond to demo and product inquiries. Do not submit patient health information in the marketing contact form. Regional privacy obligations may vary by customer location and should be finalized in the production agreement." })
        ] })
      ] }),
      /* @__PURE__ */ jsx("section", { className: "mktg-contact", id: "contact", "aria-labelledby": "contact-title", children: /* @__PURE__ */ jsxs("div", { className: "mktg-contact-inner", children: [
        /* @__PURE__ */ jsx("div", { className: "mktg-section-kicker", children: "Contact us" }),
        /* @__PURE__ */ jsx("h2", { id: "contact-title", className: "mktg-section-title", children: "Let's make your optical visits more profitable and more personal." }),
        /* @__PURE__ */ jsx("p", { className: "mktg-contact-sub", children: "Tell us about your store and we'll help you schedule a demo, preview the workflow, and activate your 30-day full-feature trial." }),
        /* @__PURE__ */ jsxs("form", { className: "mktg-contact-form", "aria-label": "Demo request form", onSubmit: handleSubmit, children: [
          /* @__PURE__ */ jsx("label", { className: "sr-only", htmlFor: "mktgName", children: "Your name" }),
          /* @__PURE__ */ jsx("input", { type: "text", id: "mktgName", autoComplete: "name", placeholder: "Your name", className: "mktg-input", maxLength: 120, value: form.name, onChange: (e) => setForm((current) => ({
            ...current,
            name: e.target.value
          })) }),
          /* @__PURE__ */ jsx("label", { className: "sr-only", htmlFor: "mktgEmail", children: "Email address" }),
          /* @__PURE__ */ jsx("input", { type: "email", id: "mktgEmail", autoComplete: "email", placeholder: "Email address", className: "mktg-input", maxLength: 160, value: form.email, onChange: (e) => setForm((current) => ({
            ...current,
            email: e.target.value
          })) }),
          /* @__PURE__ */ jsx("label", { className: "sr-only", htmlFor: "mktgMessage", children: "Practice details" }),
          /* @__PURE__ */ jsx("textarea", { id: "mktgMessage", placeholder: "Tell us about your optical location, team size, and demo goals...", className: "mktg-textarea", maxLength: 1200, value: form.message, onChange: (e) => setForm((current) => ({
            ...current,
            message: e.target.value
          })) }),
          /* @__PURE__ */ jsxs("label", { className: "mktg-consent", children: [
            /* @__PURE__ */ jsx("input", { type: "checkbox", id: "mktgConsent", checked: form.consent, onChange: (e) => setForm((current) => ({
              ...current,
              consent: e.target.checked
            })) }),
            /* @__PURE__ */ jsxs("span", { children: [
              "I agree to be contacted about ",
              PRODUCT,
              " and confirm I will not submit patient health information in this form."
            ] })
          ] }),
          status && /* @__PURE__ */ jsx("p", { className: `mktg-form-status ${status.kind}`, children: status.message }),
          /* @__PURE__ */ jsx("button", { type: "submit", className: "mktg-submit-btn", disabled: submitting, children: submitting ? "Sending..." : "Schedule my demo" })
        ] })
      ] }) })
    ] }),
    /* @__PURE__ */ jsxs("footer", { className: "mktg-footer", children: [
      /* @__PURE__ */ jsxs("span", { children: [
        "© ",
        (/* @__PURE__ */ new Date()).getFullYear(),
        " ",
        PRODUCT,
        ". Optical patient-intelligence software."
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "mktg-footer-links", children: [
        /* @__PURE__ */ jsx("a", { href: "#privacy", children: "Privacy" }),
        /* @__PURE__ */ jsx("a", { href: "#terms", children: "Terms" }),
        /* @__PURE__ */ jsx(Link, { to: "/login", children: "Staff Login" }),
        /* @__PURE__ */ jsx(Link, { to: "/intake/$code", params: {
          code: "demo-clinic"
        }, className: "mktg-cta-btn", children: "Try the demo intake" })
      ] })
    ] })
  ] });
}
export {
  MarketingPage as component
};
