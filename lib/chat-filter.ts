const topics = new Set(`
  assessment assessments assignment assignments deadline deadlines due report presentation
  coursework submission submissions submit project dates date tasks task exam exams
  εργασια εργασιες εργασιων εργασιας παρουσιαση παρουσιασης προθεσμια προθεσμιες
  παραδοση παραδοσης παραδωσω υποβολη υποβολης υποβαλω ληγει ληγουν ημερομηνια ημερομηνιες
  εξεταση εξετασεις αναφορα αναφορας αξιολογηση
`.trim().split(/\s+/));

const connectors = new Set(`
  hello hi hey please what when which how many much time left until about and for in on of at
  is are s do does did have has i we my our a an the this that it its module course class
  can could you tell show give list me all upcoming next need to by there any available
  scheduled posted published set yet final other also
  γεια σου σας καλημερα καλησπερα παρακαλω ποτε ποια ποιες ποιο τι και με για την τη το
  η οι τα τις του της των στο στην στη στον ειναι εχω εχουμε εχει υπαρχει υπαρχουν
  πρεπει να μου μας μπορεις πεις δειξεις δειξε πες μεχρι μαθημα μαθηματος αυτο αυτη
  τελικη τελικης επομενη αλλες
`.trim().split(/\s+/));

export function localReply(question: string, explicitCode?: string, previous?: string) {
  const greek = /\p{Script=Greek}/u.test(question);
  const words = question.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
    .match(/[\p{L}\p{N}]+/gu) ?? [];
  const phrase = words.join(" ");
  if (/^(hi|hello|hey|good (morning|evening)|how are you|what can you do|γεια( σου| σας)?|καλημερα|καλησπερα|τι κανεις|👋)$/.test(phrase || question.trim())) {
    return greek ? "Γεια σου! Μπορώ να σε βοηθήσω με εργασίες και προθεσμίες μαθημάτων. Δοκίμασε το DEMO101."
      : "Hi! I can help with assessments and deadlines. Try asking about DEMO101.";
  }
  if (/^(thanks|thank you|ευχαριστω( πολυ)?)$/.test(phrase)) {
    return greek ? "Παρακαλώ!" : "You're welcome!";
  }

  const terms = words.filter(word => word !== explicitCode?.toLowerCase());
  const relevant = explicitCode || terms.some(word => topics.has(word))
    || (previous && /^(when|when is it|ποτε|ποτε ειναι)$/.test(phrase));
  if (!relevant || terms.some(word => !topics.has(word) && !connectors.has(word))) {
    return greek ? "Μπορώ να βοηθήσω μόνο με εργασίες και προθεσμίες. Δοκίμασε: «Πότε λήγει η εργασία του DEMO101;»"
      : "I can only help with assessments and deadlines. Try “When is the DEMO101 report due?”";
  }
  if (!explicitCode && !previous) {
    return greek ? "Για ποιο μάθημα ρωτάς; Γράψε τον κωδικό, π.χ. DEMO101."
      : "Which module do you mean? Enter a code such as DEMO101.";
  }
}
