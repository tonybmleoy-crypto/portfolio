import { CaseStudy } from "@/lib/types";

export const sevenpr: CaseStudy = {
  slug: "7pr",
  title: "Building key flows and maintaining the design system at 7 PRUDOV DEV",
  subtitle:
    "7 Prudov Investments is an investment company that let users register, browse real-estate assets, invest in them, and track their portfolio through a dashboard.",
  coverImage: "/images/7pr/hero-v3.png",
  coverWidth: 3840,
  coverHeight: 2266,
  coverVideo: {
    mp4: "/images/7pr/hero-transactions-v4.mp4",
    webm: "/images/7pr/hero-transactions-v4.webm",
    width: 1920,
    height: 1210,
  },
  brief: {
    problem: "An investment platform needed the investor journey built from scratch, from sign-up to tracking the portfolio, without changing its set business logic.",
    did: "I designed sign-up, the asset catalog with comparable parameters, and the portfolio dashboard, and built a 40+ component UI kit together with a second designer.",
    result: "18% fewer unique interface elements, and new screens are built about 30% faster.",
  },
  sections: [
    { type: "chapter", title: "Context" },
    {
      type: "text",
      heading: "The core task",
      body: [
        "Build key user flows from scratch, ensure consistency, improve readability and navigation — all while respecting the spec and existing business-logic constraints.",
      ],
    },
    {
      type: "text",
      heading: "My role in the project",
      body: [
        "I worked as the product designer. My responsibilities included:",
        "building and evolving the design system;",
        "designing key flows from scratch: registration, dashboards, and part of the property screens;",
        "pairing with another designer to keep the interfaces consistent;",
        "following the spec and business logic while designing.",
        "I also worked closely with engineering, aligned on decisions, and made sure the interfaces stayed scalable as the platform grew.",
      ],
    },
    {
      type: "text",
      heading: "Framing the task",
      body: [
        "Context: a web platform for real-estate investing with a given business logic and set of user scenarios.",
        "Problem: the lack of consistency and a visual system led to high cognitive load for users, lower readability of key scenarios, slower development, and a harder-to-maintain product.",
        "Constraints: every screen built from scratch; user-path logic set by the spec; business scenarios couldn't change; working in a pair with another designer; the interface had to be scalable.",
        "Design task: design interfaces so user scenarios stay clear without changing the underlying logic, key actions and data can be read quickly, and the team can scale the product.",
        "Success criteria: consistent visual and behavioral logic across screens; clear navigation and hierarchy; less visual noise; interfaces ready to scale.",
      ],
    },
    { type: "chapter", title: "Research" },
    {
      type: "text",
      heading: "Discovery",
      body: [
        "Before drawing any screens, I ran research first to better understand the product's context and users.",
      ],
    },
    {
      type: "insight",
      label: "Key insight",
      body: "Users see real-estate investing as a serious, high-stakes decision. The interface needed to convey reliability and transparency — not through words, but through the structure and behavior of the elements themselves.",
    },
    {
      type: "numbered",
      items: [
        {
          number: "1",
          title: "Spec and business-logic audit",
          body: "Read the spec like a map of constraints. Logged contradictions and places where the logic wasn't defined, because that's usually where design problems show up.",
        },
        {
          number: "2",
          title: "Internal data analysis",
          body: "There wasn't much data, but it pointed to three problem areas: registration, the dashboard, and the property catalog — the three key user scenarios.",
        },
        {
          number: "3",
          title: "User interviews",
          body: "A handful of in-depth interviews to gauge the audience's financial literacy and risk tolerance.",
        },
        {
          number: "4",
          title: "Sync with engineering",
          body: "Locked in technical constraints early. That saved several iterations later on.",
        },
      ],
    },
    { type: "chapter", title: "Decisions" },
    {
      type: "text",
      tone: "decision",
      heading: "Design system and UI kit",
      body: [
        "I started by building the design system:",
        "Assembled a UI kit of 40+ components: buttons, input fields, property cards, tables, navigation elements.",
        "Used variant components in Figma so layouts would be easy to update.",
        "Added color tokens for different component states: success, error, warning.",
        "Wrote baseline guidelines for using the components, covering spacing, typography, colors, and states.",
      ],
    },
    {
      type: "image",
      src: "/images/7pr/ui-kit-v2.png",
      alt: "7 Prudov dev design system UI kit",
      width: 3840,
      height: 1690,
      shadow: true,
      flush: true,
    },
    {
      type: "highlight",
      label: "What I ran into",
      body: "The first versions of the components didn't line up: buttons of different sizes, fields with inconsistent behavior. It took several iterations to land on one unified system — longer than I'd planned, but everything after moved faster.",
    },
    {
      type: "text",
      tone: "decision",
      heading: "Key screens",
      body: [
        "Dashboard. I built the hierarchy so key KPIs could be read effortlessly. Details are available but don't compete with the main numbers. Cards segment the information — what matters is visible without scrolling.",
      ],
    },
    {
      type: "image",
      src: "/images/7pr/dashboard-v3.png",
      alt: "7 Prudov dev dashboard — balance and stats",
      width: 3840,
      height: 2482,
      shadow: true,
      flush: true,
    },
    {
      type: "image",
      src: "/images/7pr/dashboard-02-v3.png",
      alt: "7 Prudov dev dashboard — summary and yield charts",
      width: 3840,
      height: 2788,
      shadow: true,
      flush: true,
    },
    {
      type: "image",
      src: "/images/7pr/dashboard-03-v3.png",
      alt: "7 Prudov dev dashboard — transactions",
      width: 3840,
      height: 2418,
      shadow: true,
      flush: true,
    },
    {
      type: "text",
      tone: "decision",
      body: [
        "Property catalog. The main scenario here is comparison and decision-making. I structured the cards so key parameters (yield, entry threshold, term) can be read at a glance. Filters don't reset the context or send users back to the start.",
      ],
    },
    {
      type: "image",
      src: "/images/7pr/hero-v3.png",
      alt: "7 Prudov dev property detail card",
      width: 3840,
      height: 2266,
      shadow: true,
      flush: true,
    },
    {
      type: "image",
      src: "/images/7pr/catalog-v3.png",
      alt: "7 Prudov dev property catalog",
      width: 3840,
      height: 2788,
      shadow: true,
      flush: true,
    },
    { type: "chapter", title: "Outcome" },
    {
      type: "image",
      src: "/images/7pr/results.png",
      alt: "7 Prudov dev design system results",
    },
    {
      type: "text",
      heading: "Results",
      body: [
        "−18% unique interface elements — fewer duplicates and inconsistent patterns. Sped up design reviews and lowered the ongoing cost of maintaining the product.",
        "Fewer discrepancies at QA — unifying the components shrank the gap between design and implementation.",
        "The design system became a working tool — a living library the team builds from when adding new modules.",
        "Speed of building new screens rose by roughly 30%. Developer questions to designers dropped noticeably — from 5–7 questions per screen down to 1–2.",
      ],
    },
    {
      type: "stats",
      items: [
        { value: "−18%", label: "Unique interface elements" },
        { value: "QA ↓", label: "Fewer discrepancies at QA" },
        { value: "+30%", label: "Faster to build new screens" },
        { value: "1–2", label: "Questions per screen, down from 5–7" },
      ],
    },
    {
      type: "text",
      heading: "Reflection",
      body: [
        "When data is scarce, don't invent insights — lean on proven principles, iterate fast, and document decisions so you can revisit them once new data shows up.",
        "A design system is trust inside a team. Without a shared language, every decision gets made from scratch. A conversation with engineering up front is an investment that pays off on every iteration after.",
      ],
    },
  ],
};
