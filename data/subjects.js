/* The learning studio's catalogue.
   Adding a subject later means adding one entry here — the studio page renders
   whatever it finds. `status: "soon"` shows a card that is visibly not open yet
   instead of hiding the subject, so the plan stays readable. */
window.PINGPING_SUBJECTS = [
  {
    id: "amc8",
    subject: "Mathematics",
    title: "AMC 8",
    status: "open",
    requiresLogin: true,
    href: "/pingping/amc/",
    blurb:
      "Real past papers worked at a real pace: hints that build up one rung at a time, a 40-minute exam room, and arithmetic drills.",
    facts: [
      ["Papers", "7 seasons"],
      ["Problems", "175 with explanations"],
      ["Exam room", "40 minutes"]
    ],
    accent: "blue",
    icon: "compass"
  },
  {
    id: "english",
    subject: "English",
    title: "Reading & writing",
    status: "soon",
    blurb:
      "Close reading, vocabulary in context and short written responses — the other half of her school week.",
    accent: "plum",
    icon: "book"
  },
  {
    id: "science",
    subject: "Science",
    title: "Science lab",
    status: "soon",
    blurb:
      "Concept checks and experiment write-ups, kept alongside the maths so the two can be compared.",
    accent: "teal",
    icon: "flask"
  }
];
