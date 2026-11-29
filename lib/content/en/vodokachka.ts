import { CaseStudy } from "@/lib/types";

export const vodokachka: CaseStudy = {
  slug: "vodokachka",
  title: "VODOKACHKA",
  subtitle: "Designed a QR food-ordering service for a 120-seat bar from scratch",
  coverImage: "/images/vodokachka/cover.png",
  coverWidth: 1040,
  coverHeight: 2072,
  coverPlain: true,
  coverSide: true,
  brief: {
    problem: "At peak hours waiters couldn't keep up with orders: a guest waited 12 minutes for the order to reach the system.",
    did: "As the only designer, I measured the service, found the bottleneck, chose QR ordering with no app to install, and designed the service on top of iiko.",
    result: "Orders reached the system twice as fast, and the average check per guest grew 30%.",
  },
  sections: [
    { type: "chapter", title: "Context" },
    {
      type: "lead",
      body: "At peak hours waiters couldn't keep up, and a guest waited 12 minutes for the order to enter the system before the kitchen even saw it. I designed a service where guests order from their own phones. Waiters no longer take food orders, the kitchen works as before, and the bar has used the service since launch.",
    },
    {
      type: "list",
      heading: "Project details",
      items: [
        "Role: product designer, the only one on the project",
        "Timeline: 4 months, including 2 weeks of development by the banking partner's external team",
        "Technical scope: QR → web app, no install, integrated with iiko, payment on the bank's side",
        "Status: rolled out across the whole floor, still running today",
      ],
    },
    {
      type: "text",
      heading: "Context",
      body: [
        "Vodokachka is a 120-seat bar in Tyumen. A regular evening brings 70–90 guests and 2–3 waiters; a party brings 200–250 guests to the same seats with 5–6 waiters. At that load a waiter can't reach every table. Drinks bring in 70% of revenue, so I judged the result by operational metrics.",
      ],
    },
    {
      type: "text",
      heading: "The problem",
      body: [
        "The client came with a ready answer: \"we need an online menu.\" I timed the floor first: at peak, guests got their food 20–25 minutes later than on a quiet night.",
      ],
    },
    { type: "chapter", title: "Research" },
    {
      type: "insight",
      label: "The diagnosis",
      body: "The kitchen kept up with the volume. The delay built up at order-taking: waiters couldn't \"turn\" that many orders and sent them to the kitchen in uneven batches. I found this before drawing the first screen. With the kitchen as the bottleneck, self-ordering would have made things worse.",
    },
    {
      type: "list",
      heading: "Scope and constraints",
      items: [
        "Alcohol stays out of scope: the service covers 30% of revenue, and guests order drinks from a waiter",
        "The banking partner had 2 weeks to build it, so I cut from v1 whatever didn't fit",
        "The menu comes from iiko, so prices, the stop-list and availability update on their own",
        "Web instead of an app: a guest comes for one evening, and asking for an install would scare them off",
      ],
    },
    {
      type: "list",
      heading: "Three ways to take load off order-taking",
      items: [
        "Hire more waiters. Rejected: paying them year-round for a few peak nights costs too much",
        "Route orders through floor managers. Rejected: the bottleneck moves to the managers",
        "QR ordering from the guest's phone. Chosen: order volume no longer depends on headcount",
      ],
    },
    {
      type: "insight",
      label: "Hypothesis",
      body: "Take the waiter out of order-taking, and the time for an order to reach the system stops depending on headcount. Ordering also gets easy enough that guests order more than once an evening.",
    },
    { type: "chapter", title: "Decisions" },
    {
      type: "text",
      tone: "decision",
      heading: "Design",
      body: [
        "A guest scans the QR code on the table, builds an order and pays on the bank's side. The waiter brings the dish to the table the order came from. I was competing with the waiter: ordering had to take no longer than raising a hand, so I dropped registration and every other mandatory step.",
      ],
    },
    {
      type: "imageGrid",
      images: [
        { src: "/images/vodokachka/screen-menu.png", alt: "The menu screen", width: 1040, height: 2072 },
        { src: "/images/vodokachka/screen-dish.png", alt: "Dish card with composition and weight", width: 1040, height: 2072 },
        { src: "/images/vodokachka/screen-checkout.png", alt: "Checkout screen", width: 1040, height: 2072 },
        { src: "/images/vodokachka/screen-success.png", alt: "Payment success screen", width: 1040, height: 2072 },
      ],
    },
    {
      type: "numbered",
      tone: "decision",
      heading: "Key decisions",
      style: "cards",
      items: [
        {
          number: "01",
          title: "Large dish photography",
          body: "A guest picks food in the dark in a loud room, where reading text is hard. A photo shows what will arrive, so they order with more confidence.",
        },
        {
          number: "02",
          title: "An accent color on the QR sticker",
          body: "Guests enter the service through a sticker on the table. I made it contrast with the interior so they can spot it in low light.",
        },
        {
          number: "03",
          title: "\"Add\" is pinned to the bottom",
          body: "A guest holds the phone in one hand and reaches the button with a thumb. The price on the button stays in view while scrolling, so there's no need to scroll back up.",
        },
        {
          number: "04",
          title: "Full and shortened menus",
          body: "At parties the bar switched on a short menu of appetizers to keep orders flowing evenly to the kitchen.",
        },
      ],
    },
    {
      type: "highlight",
      label: "Where this solution's boundary sits",
      body: "I left out order status for guests: the waiter brought dishes within two or three minutes. At a 250-guest party that breaks, and a guest who has paid doesn't know what's happening. I'd add status first in v2.",
    },
    {
      type: "list",
      heading: "What v1 didn't cover",
      items: [
        "Guests order alcohol only from a waiter",
        "A guest on the dance floor: the QR code belongs to a table, and part of a party crowd never sits down",
        "Splitting the bill: everyone orders and pays alone, because a shared cart didn't fit into 2 weeks of development",
        "Order status and a ready-time estimate: I gave them up to hit the deadline",
      ],
    },
    {
      type: "text",
      tone: "decision",
      heading: "Design system",
      body: [
        "An external team built the service, and I didn't talk to them daily. For them I built a UI kit on atomic design: around 50 components, tokens and a type scale in Navigo.",
      ],
    },
    {
      type: "imageGrid",
      equalHeight: true,
      images: [
        { src: "/images/vodokachka/case-uikit-components.png", alt: "Reusable component tree in the UI kit", width: 408, height: 465 },
        { src: "/images/vodokachka/case-uikit-buttons.png", alt: "Button set and states in the UI kit", width: 408, height: 465 },
        { src: "/images/vodokachka/case-uikit-font.png", alt: "Navigo typeface type scale", width: 584, height: 460 },
        { src: "/images/vodokachka/case-uikit-cart.png", alt: "Dish card and cart components", width: 585, height: 465 },
      ],
    },
    { type: "chapter", title: "Outcome" },
    {
      type: "text",
      heading: "Testing",
      body: [
        "I built an interactive prototype for management, and we used it for a usability test inside the holding company, which has around 1,000 staff. The dish card lacked ingredients and weight: a waiter used to mention them, and without one guests hesitated. I added both to the card.",
      ],
    },
    {
      type: "text",
      heading: "Launch",
      body: [
        "We launched across the whole floor at once. Trouble in the first weeks came on weekday evenings: older guests couldn't order on their own, and waiters took their orders in person. Guests aged 20–35 used it fine. A pilot on part of the floor would have shown this sooner.",
      ],
    },
    {
      type: "text",
      heading: "Results",
      body: [
        "I took some metrics from iiko and timed others on the floor by hand.",
      ],
    },
    {
      type: "stats",
      items: [
        { value: "55%", label: "Share of orders via QR during weekday peak hours" },
        { value: "70%", label: "Share of orders via QR at events" },
        { value: "−50%", label: "Time to order entering the system: 12 → 6 min" },
        { value: "+30%", label: "Average check per guest: ₽2,000 → ₽2,600" },
      ],
    },
    {
      type: "table",
      columns: ["Metric", "Source", "Limitation"],
      rows: [
        [
          "Time to order entering the system: 12 → 6 min",
          "Manual floor timing",
          "Trust the order of magnitude, not the exact figures",
        ],
        [
          "Average check: ₽2,000 → ₽2,600",
          "iiko reports, month to month",
          "No control group, so seasonality and novelty effects remain possible",
        ],
        [
          "Orders per guest per evening: 1–2 → 2–3",
          "iiko reports",
          "Explains where the higher check came from",
        ],
      ],
    },
    {
      type: "list",
      heading: "The cost of the solution",
      items: [
        "Waiter tips: the order skips the waiter, so guests have fewer reasons to tip",
        "The venue's story: a waiter used to tell it while taking the order, and that conversation is gone",
        "Older guests: the service got in their way, and waiters took their orders themselves",
      ],
    },
    {
      type: "list",
      heading: "What I'd design differently",
      items: [
        "Order status for parties: the bigger the crowd, the more anxious a guest gets waiting after payment with no news",
        "Modifiers and upselling in the card: guests ordered more often, which raised the check, and the interface had no upsell mechanic",
      ],
    },
  ],
};
