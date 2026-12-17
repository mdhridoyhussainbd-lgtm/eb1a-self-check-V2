/*
 * EB-1A Self-Check: content and settings.
 * To adapt for a firm, edit only this file (firm name, links, theme, wording).
 * Criteria follow the public list in 8 CFR 204.5(h)(3). All wording here is original demo text.
 */
window.SELF_CHECK = {
  firm: {
    name: "Demo Immigration Law",
    bookingUrl: "#book-demo",
    bookingLabel: "Book a consultation",
    // Where the lead form posts (JSON). null = demo mode: nothing is sent.
    // Example for a live site: "https://formspree.io/f/xxxxxxx"
    leadEndpoint: null,
    // The firm's privacy policy page (shown under the report gate form).
    privacyUrl: "#privacy-demo"
  },

  defaultTheme: "navy",
  themes: {
    navy: "Navy & Orange",
    teal: "Teal & Gold",
    plum: "Plum & Mint"
  },

  // Two versions of the same app. Pick one in the footer or with ?version=lead in the URL.
  //   report: version 1, the full report with a simple form at the end.
  //   lead:   version 2, the last page is built to collect leads.
  defaultVersion: "report",
  versions: {
    report: "Version 1: Report",
    lead: "Version 2: Lead capture"
  },

  // Report gate (plan B): the 4 steps are free; name and email unlock the report.
  // versions: which versions show the gate. Use [] to turn it off.
  // The newsletter box is separate and never pre-ticked: only people who tick it get the newsletter.
  gate: {
    versions: ["lead"],
    eyebrow: "All 4 steps done",
    title: "Your report is ready",
    text: "Enter your name and email to see your personal results.",
    insideTitle: "Inside your report",
    inside: [
      "Your score across the 10 USCIS criteria",
      "Your strong areas, and the ones that need more proof",
      "What to gather next, with examples for your field"
    ],
    newsletter: "Send me EB-1A tips and updates by email (newsletter). I can unsubscribe at any time.",
    button: "See my report",
    privacyText: "We use your details only as described in our",
    privacyLabel: "privacy policy",
    thanks: "Thanks, {name}. Here is your report."
  },

  // Version 2 only. Every offer below is an EXAMPLE: the firm decides what it really offers.
  leadPage: {
    banner: {
      title: "Free attorney review of this report",
      text: "Send your results and get a free checklist plus a short review call.",
      button: "Claim my free review"
    },
    eyebrow: "Your free next step",
    headlines: {
      strong: "You may be ready. Let's confirm it.",
      good: "Strong areas. Let's check the reach of your acclaim.",
      mid: "Find out which areas to strengthen first.",
      low: "Build your plan, or find a better-fit visa."
    },
    intro: "A score is a starting point. An attorney looks at the quality of your evidence, not just the count.",
    whyTitle: "Why talk to an attorney now",
    why: [
      { icon: "target", title: "Know where you really stand", text: "Learn which of your areas USCIS is likely to see as strong, and which need more proof." },
      { icon: "shield", title: "Find gaps early", text: "Spot weak or missing evidence before you file, while there is still time to build it." },
      { icon: "path", title: "Compare your options", text: "See whether EB-1A, EB-2 NIW or another path fits your profile best." }
    ],
    freeTitle: "What you get, free",
    free: [
      { title: "Attorney review of your report", text: "An attorney reads your answers before you talk." },
      { title: "EB-1A evidence checklist (PDF)", text: "What to gather for each criterion, for your field." },
      { title: "15-minute call", text: "Ask your questions and hear your next steps." }
    ],
    formTitle: "Get my free review",
    goalLabel: "What are you most interested in?",
    goals: ["EB-1A", "EB-2 NIW", "Not sure yet"],
    button: "Get my free review",
    secondary: "Or book a consultation now",
    trust: ["No cost and no obligation", "We reply within 1 business day", "Your answers stay private"],
    successTitle: "You're all set",
    successSteps: [
      "Check your email for the evidence checklist.",
      "An attorney reviews your report.",
      "We contact you to schedule your free call."
    ],
    demoNote: "Demo: the offers on this page are examples. Each firm chooses its own."
  },

  disclaimer:
    "This self-check is for general education only. It is not legal advice and does not create an attorney-client relationship. Only a licensed attorney who reviews your full record can advise you about your case.",

  consent:
    "I agree that the firm may contact me about my results. Sending this form does not create an attorney-client relationship. Please don't include confidential details.",

  fields: [
    { id: "tech", label: "Engineering & tech", desc: "Software, hardware, AI, product" },
    { id: "research", label: "Science & research", desc: "Academia, labs, R&D" },
    { id: "business", label: "Business & startups", desc: "Founders, executives, investors" },
    { id: "arts", label: "Arts, media & sports", desc: "Creative work, performance, athletics" }
  ],

  majorAward: {
    question: "Have you received a major, internationally recognized award?",
    lead: "Think of awards at the level of a Nobel Prize or an Olympic medal. This is very rare: almost everyone answers No.",
    options: [
      { value: "no", label: "No", desc: "Continue to the 10 criteria" },
      { value: "yes", label: "Yes", desc: "I hold a major, internationally recognized award" }
    ]
  },

  acclaim: {
    question: "How far does your recognition reach today?",
    lead: "EB-1A looks for sustained national or international acclaim. Pick what fits best right now.",
    options: [
      { value: "international", label: "International", desc: "Known by peers in several countries" },
      { value: "national", label: "National", desc: "Known by peers across the country" },
      { value: "regional", label: "Regional", desc: "Known in my region or industry niche" },
      { value: "local", label: "Mostly local", desc: "Known mainly within my company or city" }
    ]
  },

  answerOptions: [
    { value: "strong", label: "Yes, documented" },
    { value: "partial", label: "Somewhat" },
    { value: "none", label: "Not yet" }
  ],

  criteria: [
    {
      id: "awards",
      title: "Awards",
      question: "Prizes or awards for excellence, recognized nationally or internationally.",
      examples: {
        tech: "Industry awards, innovation or hackathon prizes, best-paper awards at major conferences.",
        research: "Best-paper awards, competitive national fellowships or grants awarded for excellence.",
        business: "Recognized startup or industry awards, honors from major business publications.",
        arts: "Festival awards, national competitions, industry honors."
      },
      tips: {
        strong: "Keep the award notice, the selection criteria and proof of how competitive it was.",
        partial: "Gather proof of how well known the award is and how many people competed for it.",
        none: "Competitive awards in your field can become evidence over time."
      }
    },
    {
      id: "membership",
      title: "Selective membership",
      question: "Membership in an association that admits members for outstanding achievement.",
      examples: {
        tech: "Senior or fellow grades that require proven achievement. Paid membership alone doesn't count.",
        research: "Fellowship in academies or societies that elect members for their achievements.",
        business: "Invitation-only bodies that admit members for outstanding achievement.",
        arts: "Guilds or academies that admit members based on achievement, judged by experts."
      },
      tips: {
        strong: "Keep the membership rules that show admission requires outstanding achievement.",
        partial: "Check the association's admission rules. Paid-dues membership alone is usually not enough.",
        none: "Senior or fellow grades in professional bodies can become evidence later."
      }
    },
    {
      id: "press",
      title: "Published material about you",
      question: "Articles about you and your work in professional, trade or major media.",
      examples: {
        tech: "Articles about you or your product in tech press, trade journals or major media.",
        research: "News coverage of your research in major media or professional publications.",
        business: "Coverage of you or your company in business press or major media.",
        arts: "Reviews or features about your work in major or trade media."
      },
      tips: {
        strong: "Save full copies of each article with the date, author and the publication's reach.",
        partial: "Check that the articles focus on you or your work, and collect data on each publication's audience.",
        none: "Coverage of your work in industry or major media can become evidence."
      }
    },
    {
      id: "judging",
      title: "Judging the work of others",
      question: "Serving as a judge of others' work in your field.",
      examples: {
        tech: "Peer review for conferences or journals, hackathon judging, technical review panels.",
        research: "Peer review for journals, grant review panels, thesis committees.",
        business: "Judging startup competitions, pitch panels, accelerator selection.",
        arts: "Jury member for festivals, competitions or awards."
      },
      tips: {
        strong: "Keep invitations and confirmations that show you completed each review.",
        partial: "Collect written proof of each review, not only the invitation.",
        none: "Peer review for journals or conferences is a common way to build this area."
      }
    },
    {
      id: "contributions",
      title: "Original contributions",
      question: "Original contributions of major significance to your field.",
      examples: {
        tech: "Patents in use, technology adopted by other companies, widely used open-source work.",
        research: "Widely cited findings, methods adopted by other labs, research used in industry.",
        business: "Innovations other companies adopted, products with major industry impact.",
        arts: "Original work that influenced others in your field, shown by expert opinion."
      },
      tips: {
        strong: "Gather proof of impact: citations, adoption, licensing, and letters from independent experts.",
        partial: "Focus on showing how others in the field use or rely on your work.",
        none: "Document the impact of your work as it grows: usage, citations, adoption."
      }
    },
    {
      id: "authorship",
      title: "Scholarly articles",
      question: "Articles you wrote in professional journals, major trade publications or major media.",
      examples: {
        tech: "Papers in peer-reviewed venues, technical articles in major industry publications.",
        research: "Peer-reviewed journal and conference papers, book chapters.",
        business: "Articles you wrote in major business or trade publications.",
        arts: "Articles you wrote about your field in professional or major publications."
      },
      tips: {
        strong: "List each article with where it was published and how often it is cited.",
        partial: "Collect details on each publication's standing in your field.",
        none: "Publishing your work in respected venues can build this area."
      }
    },
    {
      id: "exhibitions",
      title: "Exhibitions or showcases",
      question: "Display of your work at artistic exhibitions or showcases.",
      examples: {
        all: "This one is mainly for artists and designers. Most people in your field answer Not yet.",
        arts: "Gallery shows, featured showcases, curated exhibitions."
      },
      tips: {
        strong: "Keep programs, invitations and proof of each venue's reputation.",
        partial: "Check whether the events were artistic exhibitions, as this criterion requires.",
        none: "This area mostly applies to artistic work, so it's common to leave it empty."
      }
    },
    {
      id: "role",
      title: "Leading or critical role",
      question: "A leading or critical role in organizations with a distinguished reputation.",
      examples: {
        tech: "Lead engineer on a key product, founder, CTO, tech lead at a well-known company.",
        research: "Principal investigator, lab lead, lead role on a major project.",
        business: "Founder, CEO or senior leader of a distinguished organization.",
        arts: "Lead role in distinguished productions, companies or studios."
      },
      tips: {
        strong: "Gather letters that explain your role, plus proof of the organization's reputation.",
        partial: "Show clearly why your role was critical, not only your job title.",
        none: "Leading key projects at respected organizations can build this area."
      }
    },
    {
      id: "salary",
      title: "High salary",
      question: "Salary or total pay that is high compared with others in your field.",
      examples: {
        all: "Pay well above others in your role and region, shown with offers, pay records, equity grants and public wage data."
      },
      tips: {
        strong: "Collect pay records and public wage data that show how your pay compares.",
        partial: "Compare your total pay with reliable wage surveys for your role and region.",
        none: "This area can change as your career grows."
      }
    },
    {
      id: "commercial",
      title: "Commercial success in the performing arts",
      question: "Commercial success shown by box office, sales or streaming results.",
      examples: {
        all: "This one is only for the performing arts. Most people in your field answer Not yet.",
        arts: "Box office, sales, streaming or chart results compared with peers."
      },
      tips: {
        strong: "Keep sales, box office or streaming reports from reliable sources.",
        partial: "Collect numbers that compare your results with others in the field.",
        none: "This area only applies to the performing arts, so it's common to leave it empty."
      }
    }
  ]
};
