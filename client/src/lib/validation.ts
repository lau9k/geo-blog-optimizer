// Simple client-side validator to check the GEO spec before showing "Complete".
export type ValidationIssue = { type: 'warn' | 'error'; message: string };

export function validateGEO(markdown: string): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const lines = markdown.split(/\r?\n/);

  // Title present (# heading)
  if (!/^#\s+.+/m.test(markdown)) {
    issues.push({ type: 'warn', message: 'Missing H1 title (`# Title`).' });
  }

  // TL;DR 3–5 sentences (rough check)
  const tldrIdx = lines.findIndex(l => l.toLowerCase().includes('tldr'));
  if (tldrIdx === -1) {
    issues.push({ type: 'warn', message: 'Missing TL;DR (3–5 sentences).' });
  }

  // Key Takeaways 3–6 bullets
  const takeawaysStart = lines.findIndex(l => /^(\*\*|)key takeaways/i.test(l.trim()));
  if (takeawaysStart >= 0) {
    let bullets = 0;
    for (let i = takeawaysStart + 1; i < lines.length; i++) {
      const ln = lines[i].trim();
      if (!ln) continue;
      if (/^##\s/.test(ln)) break;
      if (/^[-*]\s+/.test(ln)) bullets++;
    }
    if (bullets < 3 || bullets > 6) {
      issues.push({ type: 'warn', message: 'Key Takeaways should have 3–6 bullets.' });
    }
  } else {
    issues.push({ type: 'warn', message: 'Missing **Key Takeaways** section.' });
  }

  // FAQ 3–6 items: "## FAQ" then "### " questions
  const faqStart = lines.findIndex(l => /^##\s+faq/i.test(l.trim()));
  if (faqStart >= 0) {
    let qCount = 0;
    for (let i = faqStart + 1; i < lines.length; i++) {
      const ln = lines[i].trim();
      if (/^##\s/.test(ln)) break;
      if (/^###\s+/.test(ln)) qCount++;
    }
    if (qCount < 3 || qCount > 6) {
      issues.push({ type: 'warn', message: 'FAQ should contain 3–6 Q&A items.' });
    }
  } else {
    issues.push({ type: 'warn', message: 'Missing FAQ section.' });
  }

  // At least two placeholder citations
  const citations = markdown.match(/\[Source:\s.*?,\s.*?,\s\d{4}\]/g) || [];
  if (citations.length < 2) {
    issues.push({ type: 'warn', message: 'Add at least two placeholder citations like [Source: Title, Publisher, YYYY].' });
  }

  return issues;
}