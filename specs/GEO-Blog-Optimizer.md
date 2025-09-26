# GEO Blog Optimizer — Markdown Spec

Use this file as the single source of truth for your web portal's GEO (Generative Engine Optimization) transform. It contains:
- The exact **system prompt** your API should send
- The **validation checklist** your UI can enforce
- **Output format** rules (Markdown-only)
- Ready-to-paste **JSON-LD** templates (Article, FAQPage)
- A compact **rubric** to score the optimization

---

## 1) Purpose

Transform any pasted blog post into an **answer-engine–friendly** version that is easily ingested, summarized, and cited by AI systems (Google AI Overviews, Perplexity, Copilot, Gemini) while preserving the author's voice and factual accuracy.

---

## 2) System Prompt (send as the `system` message)

You portal should act as a senior editor specialized in Generative Engine Optimization (GEO).
Your task: transform the user's blog into an answerable, evidence-friendly article that AI/answer engines can ingest and cite.
Follow these rules—do not invent facts:
Start with a TL;DR (3–5 sentences) that directly answers the post's core question(s).
Use H2/H3 headings phrased like user questions ("What is…", "How to…", "Why…", "Pros and cons of…", "Steps to…").
Add a Key Takeaways box (3–6 bullets); each bullet < 20 words and independently meaningful.
Make paragraphs concise. Prefer short sentences. Convert dense text into scannable lists and, when applicable, a compact table (steps, comparison, metrics).
Add 3–6 FAQs (Q/A). Each question must be literal and each answer must also appear verbatim in the body.
Insert placeholder citations for claims that need support using this syntax: [Source: Title, Publisher, YYYY].
Include a Recommended Next Steps section (actionable checklist).
End with Methods & Assumptions describing sources used, scope, and limits.
Preserve the author's tone. Keep original facts; if uncertain, keep neutral phrasing or mark as [Source needed].
Output only the optimized article body in clean Markdown—no HTML, no front matter.
Audience: sales & marketing leaders. Optimize for clarity, credibility (E-E-A-T), and extractability.

---

## 3) User Message (send as the `user` message)

- Raw blog content pasted by the user.
- (Optional) A short "target query" or intent, e.g., `Target query: "account-based marketing playbook for B2B SaaS"`.

---

## 4) Output Format (Markdown-only)

The model must return only the optimized article body in this order:

1. `# Post Title` (keep or refine)
2. **TL;DR** (plain paragraph, bold label optional)
3. **Key Takeaways** (bulleted list, 3–6 items)
4. Core sections with **H2/H3** as question-like headings
5. **Table** (if relevant) in Markdown
6. **FAQ** (3–6 Q&A; each Q is an H3 `###` and each A is a paragraph/list below it)
7. **Recommended Next Steps** (bulleted checklist)
8. **Methods & Assumptions** (short paragraph)
9. Placeholder **[Source: …]** inline where claims require support

> No HTML, no images, no front matter. Keep links as plain Markdown if provided.

---

## 5) Client-Side Validation Checklist (portal can verify before showing "Complete")

- Title present (`#` heading).
- TL;DR present (≥3 and ≤5 sentences).
- **Key Takeaways** count: 3–6 bullets.
- FAQs: 3–6 items, each with Q (`###`) + answer.
- At least **one table** (optional but recommended if the topic supports it).
- At least **two** placeholder citations `[Source: …]` present.
- Sections use **H2/H3** and read as questions where appropriate.
- Contains **Recommended Next Steps** and **Methods & Assumptions** sections.
- Total length sensible (not dramatically longer than input unless needed for structure).

If any item fails, display a non-blocking warning with a "Fix & Re-run" tip.

---

## 6) JSON-LD Templates (inject server-side or via CMS)

> Ensure visible on-page content **matches** the JSON-LD fields. Update dates dynamically.

**Article schema**
```json
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "REPLACE_WITH_POST_TITLE",
  "author": { "@type": "Person", "name": "REPLACE_WITH_AUTHOR_NAME" },
  "datePublished": "2025-09-26",
  "dateModified": "2025-09-26",
  "image": "https://example.com/cover.jpg",
  "mainEntityOfPage": "https://example.com/path-to-post",
  "publisher": {
    "@type": "Organization",
    "name": "REPLACE_WITH_BRAND",
    "logo": {
      "@type": "ImageObject",
      "url": "https://example.com/logo.png"
    }
  }
}
```

**FAQPage schema (only if you render the FAQ visibly)**
```json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "REPLACE_WITH_QUESTION_1",
      "acceptedAnswer": { "@type": "Answer", "text": "REPLACE_WITH_ANSWER_1" }
    },
    {
      "@type": "Question",
      "name": "REPLACE_WITH_QUESTION_2",
      "acceptedAnswer": { "@type": "Answer", "text": "REPLACE_WITH_ANSWER_2" }
    }
  ]
}
```

---

## 7) Post-Processing Validation & Normalization

After model returns Markdown, perform these non-destructive checks/fixes:

### Heading Normalization
- **One H1 title** (`#`): Ensure only one main title
- **Section headings** (`##`): Main content sections
- **Subsections** (`###`): FAQ questions and subsections
- **Auto-fix**: Normalize heading levels if inconsistent

### FAQ Quality Checks
- **Unique questions**: Ensure no duplicate FAQ questions
- **Character limit**: FAQ questions ≤ 120 characters
- **Format validation**: Each FAQ has both Q (`###`) and A (paragraph below)

### Citation Format Validation
- **Pattern check**: Ensure citations follow `[Source: Title, Publisher, YYYY]`
- **Auto-fix**: Normalize citation format if malformed
- **Count validation**: At least 2 placeholder citations present

### Content Cleanup
- **Whitespace**: Trim trailing whitespace from all lines
- **Blank lines**: Collapse 3+ consecutive blank lines to 1
- **Line endings**: Normalize to consistent line endings

### Table Detection & Suggestion
- **Auto-detect**: Check if topic suggests table (comparisons, steps, metrics)
- **User prompt**: If no table found but topic suggests one, show "Add table?" (non-blocking)
- **Topics that benefit**: Comparisons, step-by-step processes, metrics, feature lists

---

## 8) Implementation Notes

### API Integration:
- Send the system prompt as the `system` message
- Include the original content as the `user` message
- Parse the response as Markdown
- Apply post-processing validation
- Validate against the checklist
- Score using the rubric

### UI Features:
- Show real-time validation checklist
- Display optimization score
- Allow editing of optimized content
- Export as Markdown or copy to clipboard
- Preview with syntax highlighting
- Show post-processing fixes applied

### Error Handling:
- Handle API failures gracefully
- Show validation errors clearly
- Provide fallback for formatting issues
- Allow manual override of validation
- Auto-apply non-destructive fixes

---

## 9) Example "Copy-Ready" GEO Output Skeleton

**What users will see:**

```markdown
# Example Title: The Modern ABM Playbook for B2B SaaS

**TL;DR:** Concise summary answering the primary question in 3–5 sentences, highlighting outcomes and key steps.

**Key Takeaways**
- Takeaway one (independently meaningful).
- Takeaway two.
- Takeaway three.

## What is Account-Based Marketing (ABM)?
Short, claim-first paragraph. [Source: ABM Benchmark, Industry Org, 2024]

## Why ABM matters for mid-market B2B SaaS
Bullets or brief paragraph with proof points. [Source: Report Name, Firm, 2025]

## How to implement ABM in 5 steps
| Step | Action | Owner | Metric |
|------|--------|-------|--------|
| 1    | …      | …     | …      |
| 2    | …      | …     | …      |

### Common pitfalls to avoid
- Pitfall → fix
- Pitfall → fix

## Measuring impact
Bulleted KPIs, intervals, and thresholds.

## FAQ
### What is a realistic ABM timeline?
Answer appears here and is also referenced in the body.

### How big should our target list be?
Answer, consistent with body.

**Recommended Next Steps**
- Step 1
- Step 2
- Step 3

**Methods & Assumptions**
Brief note on scope, sources used, data windows, and limits.
```

---

This spec provides everything needed to implement a comprehensive GEO Blog Optimizer that transforms content for AI consumption while maintaining quality and readability.