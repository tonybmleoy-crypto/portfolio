import { CaseStudy } from "@/lib/types";

export const rentag: CaseStudy = {
  slug: "rentag",
  title: "Rentag: a safe deal for the construction market",
  subtitle:
    "How I protected both sides of a B2B marketplace with staged escrow and deal terms they can change as work goes on",
  coverImage: "/images/rentag/deal-cover.png",
  coverWidth: 2160,
  coverHeight: 1466,
  brief: {
    problem: "Clients and contractors found each other on the platform but left for messengers to agree on payment: the platform had no way to protect the money.",
    did: "I read about 200 chat threads and competitor reviews, then designed a safe deal: staged escrow, deal terms that change as the work goes, and neutral arbitration.",
    result: "Users split over 40% of safe deals into stages and see over 55% through to the archive. Fewer than 10% end in a dispute.",
  },
  sections: [
    { type: "chapter", title: "Context" },
    {
      type: "text",
      heading: "About the project",
      body: [
        "Rentag is a B2B marketplace for construction. Clients and contractors found each other on the platform, then moved to messengers to negotiate, because neither side could be sure the other would keep its word.",
        {
          text: "The PM brought me a support-ticket export and one observation: users started a conversation on Rentag, then vanished. They finished no projects and didn't come back, and the retention curve dropped off on day 7.",
          muted: true,
        },
      ],
    },
    {
      type: "text",
      heading: "The problem",
      body: [
        "The platform worked like a classifieds board: users found each other inside the product, then left to negotiate in messengers. Money went around Rentag because the platform couldn't hold or protect it.",
      ],
    },
    {
      type: "text",
      heading: "The core task",
      body: [
        "I had to design a secure deal that fit how construction works.",
        "Contracts run into tens of millions of rubles, and a client can't freeze the whole sum at once.",
      ],
    },
    { type: "chapter", title: "Research" },
    {
      type: "text",
      heading: "Discovery",
      body: [
        "I started by looking for the moment users make financial decisions. I read around 200 message threads from the last 90 days and marked where each conversation stalled. Two patterns held up:",
        "In about a third of threads, the payment question blocked the conversation within the first two or three messages.",
        "Threads that went quiet almost always broke off on a question about money nobody answered.",
      ],
    },
    {
      type: "insight",
      label: "Key insight",
      body: "30% of conversations on the platform raise the payment question within the first 2–3 messages. Users think about money before they think about order details.",
    },
    {
      type: "text",
      heading: "Competitor anti-patterns",
      body: [
        "Reviews of YouDo and FL.ru gave me the main requirement for arbitration:",
      ],
    },
    {
      type: "quote",
      text: "The platform's arbitration always sides with the client, even when they're clearly wrong",
      author: "The most common complaint contractors had about competitors (YouDo, FL.ru reviews)",
    },
    {
      type: "insight",
      label: "Design requirement",
      body: "The neutrality of arbitration had to be visible in the interface.",
    },
    {
      type: "image",
      src: "/images/rentag/discovery.png",
      alt: "Analysis of Rentag user conversations and competitor anti-patterns",
    },
    {
      type: "tips",
      heading: "Three hypotheses:",
      items: [
        "Contractors are afraid of not getting paid after finishing the work",
        "Clients are afraid of losing their prepayment with no way to get it back",
        "Both sides distrust the platform's neutrality in disputes",
      ],
    },
    { type: "chapter", title: "Decisions" },
    {
      type: "table",
      columns: ["Role", "Main fear", "Solution"],
      rows: [
        [
          "Contractor",
          "Not getting paid after finishing the work",
          "Visible escrow of the amount before work starts",
        ],
        [
          "Client",
          "Losing the prepayment",
          "Control over payout and protection from accidental release",
        ],
        [
          "Both",
          "Not understanding what's happening with the deal",
          "A transparent status model at every stage",
        ],
      ],
    },
    {
      type: "text",
      tone: "decision",
      heading: "A staged deal instead of a single freeze",
      body: [
        "I broke down four staged-payment models, from Upwork to construction ERPs. Rigid milestones don't fit a building site: stages blur, scope shifts mid-project, and weather and deliveries move the dates.",
      ],
    },
    {
      type: "image",
      src: "/images/rentag/flow-form.png",
      width: 2477,
      height: 1628,
      alt: "Rentag deal creation form",
      caption: "Deal creation form: choose a role → set terms → toggle stages → add stages with an amount and date",
    },
    {
      type: "image",
      src: "/images/rentag/info-tabs.png",
      width: 2477,
      height: 1030,
      alt: "Rentag info panel with tabs",
      caption: "Info panel: \"Stages / Status / History\" tabs with different card states",
    },
    {
      type: "highlight",
      body: "The interface is built on a state model: for each stage it defines who acts and what happens to the money. This covers the edge cases.",
    },
    {
      type: "table",
      heading: "Stage status",
      columns: ["Stage status", "Who acts", "What happens"],
      rows: [
        ["Awaiting payment", "Client deposits funds", "Work hasn't started"],
        ["Active", "Contractor is working", "Payout unavailable"],
        ["Under review", "Client: approve / send to revision", "—"],
        ["In revision", "Contractor re-uploads", "Auto-payout timer resets"],
        ["Paid", "—", "Actions are irreversible"],
      ],
    },
    {
      type: "image",
      src: "/images/rentag/tooltips.png",
      alt: "Rentag color-coded status tooltips",
      caption: "Color-coded tooltips: pending acceptance, pending review, completion, rejection",
    },
    {
      type: "text",
      tone: "decision",
      heading: "Changing terms during the work",
      body: [
        "On a building site the scope usually changes after the deal starts. To keep fixed terms from getting in the way, I added revisions: both sides renegotiate the terms and keep the deal's protection.",
        "I proposed a dynamic deal. The sides create it with initial terms and change them along the way through Pending Revision. Either side can propose a change, both have to accept it, and the money stays in escrow the whole time.",
        "Nobody can edit a paid stage or a stage with frozen funds.",
      ],
    },
    {
      type: "image",
      src: "/images/rentag/living-terms.png",
      width: 2477,
      height: 1572,
      alt: "Rentag \"Propose changes\" flow",
      caption: "\"Propose changes\" flow: stage list → edit a specific stage → \"before / after\" comparison",
    },
    {
      type: "image",
      src: "/images/rentag/deal-screen.png",
      width: 2477,
      height: 1789,
      alt: "Rentag safe deal screen",
      caption: "Deal screen: a stage waits for funding, while changing terms and arbitration sit in the \"If something goes wrong\" block",
    },
    {
      type: "text",
      tone: "decision",
      heading: "Revision and arbitration",
      body: [
        "I split two scenarios. A client asks for a revision over a technical error in a document and opens arbitration over work quality or a breach of terms.",
        "The closed list of reasons stops a client from stalling a payout with a \"revision\" when the document is fine.",
      ],
    },
    {
      type: "insight",
      label: "From client interviews",
      body: "In customer interviews, clients already told these two problems apart. I built the closed list of revision reasons on their split.",
    },
    {
      type: "image",
      src: "/images/rentag/revision.png",
      width: 2477,
      height: 1354,
      alt: "Sending a document for revision on Rentag",
      caption: "Sending a document for revision: a closed list of reasons plus a mandatory comment",
    },
    { type: "chapter", title: "Outcome" },
    {
      type: "text",
      heading: "The outcome",
      body: [
        "I designed the platform's first secure deal; before it, Rentag didn't protect transactions. A deal takes any number of stages, the sides change terms through Pending Revision, and document revisions stay separate from disputes over the work.",
      ],
    },
    {
      type: "image",
      src: "/images/rentag/results.png",
      alt: "Rentag launch results",
    },
    {
      type: "text",
      heading: "Shipped to engineering. Metrics from the first 90 days:",
      body: [],
    },
    {
      type: "stats",
      items: [
        { value: ">40%", label: "Of all secure deals were multi-stage" },
        { value: ">55%", label: "Of deals reached the archive" },
        { value: ">70%", label: "Of revisions get accepted" },
        { value: "<10%", label: "Of deals end up in dispute" },
      ],
    },
  ],
};
