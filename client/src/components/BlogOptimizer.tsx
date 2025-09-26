import React, { useMemo, useState } from 'react';
import { optimize } from '../lib/api';
import { validateGEO, ValidationIssue } from '../lib/validation';

export default function BlogOptimizer() {
  const [input, setInput] = useState('');
  const [targetQuery, setTargetQuery] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [issues, setIssues] = useState<ValidationIssue[]>([]);

  const canSubmit = input.trim().length > 0 && !loading;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setComplete(false);
    setError(null);
    setCopied(false);
    setIssues([]);

    try {
      const resp = await optimize(input, targetQuery.trim() || undefined);
      const md = (resp.output || '').trim();
      setOutput(md);

      const problems = validateGEO(md);
      setIssues(problems);
      setComplete(true);
    } catch (err: any) {
      setError('There was an error optimizing your blog. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const allGood = useMemo(
    () => issues.length === 0 && output.length > 0 && complete,
    [issues, output, complete]
  );

  return (
    <section className="card">
      <form onSubmit={handleSubmit}>
        <label htmlFor="target" style={{ display: 'block', marginBottom: 6, color: '#94a3b8' }}>
          Optional Target Query (improves focus)
        </label>
        <input
          id="target"
          value={targetQuery}
          onChange={(e) => setTargetQuery(e.target.value)}
          placeholder='e.g., "account-based marketing playbook for B2B SaaS"'
          className="textarea"
          style={{ minHeight: 0 }}
        />

        <label htmlFor="blog" style={{ display: 'block', margin: '12px 0 6px', color: '#94a3b8' }}>
          Paste Blog Content
        </label>
        <textarea
          id="blog"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="textarea"
          placeholder="Paste your blog content here..."
          required
          rows={14}
        />

        <div className="actions">
          <button className="button" type="submit" disabled={!canSubmit}>
            {loading ? 'Optimizing…' : 'Optimize'}
          </button>
          {complete && (
            <span className={`status ${allGood ? 'ok' : 'warn'}`}>
              {allGood ? '✅ Complete' : '⚠️ Complete with suggestions'}
            </span>
          )}
          {error && <span className="status err">⛔ {error}</span>}
        </div>
      </form>

      {complete && (
        <div className="output">
          <div className="badge">✔ Optimization Complete</div>
          {issues.length > 0 && (
            <ul style={{ marginTop: 0, marginBottom: 12, paddingLeft: 20, color: '#f59e0b' }}>
              {issues.map((i, idx) => (
                <li key={idx}>{i.message}</li>
              ))}
            </ul>
          )}
          <textarea className="textarea" value={output} readOnly rows={16} />
          <div className="actions" style={{ justifyContent: 'space-between' }}>
            <button className="button" onClick={handleCopy} type="button">
              {copied ? 'Copied!' : 'Copy'}
            </button>
            <small style={{ color: '#94a3b8' }}>
              Output is Markdown-only per spec. Add JSON-LD in your CMS/template.
            </small>
          </div>
        </div>
      )}
    </section>
  );
}