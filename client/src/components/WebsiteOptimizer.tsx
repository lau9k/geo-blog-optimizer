import React, { useState } from 'react';
import { scrapeWebsite, optimizeBatch, BlogPost, ScrapedBlogs } from '../lib/api';
import { validateGEO, ValidationIssue } from '../lib/validation';
import jsPDF from 'jspdf';

export default function WebsiteOptimizer() {
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [targetQuery, setTargetQuery] = useState('');
  const [scrapedData, setScrapedData] = useState<ScrapedBlogs | null>(null);
  const [optimizedPosts, setOptimizedPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState(0);
  const [validationIssues, setValidationIssues] = useState<ValidationIssue[][]>([]);

  const handleScrapeAndOptimize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!websiteUrl.trim()) return;

    setLoading(true);
    setError(null);
    setScrapedData(null);
    setOptimizedPosts([]);
    setValidationIssues([]);

    try {
      // Step 1: Scrape website
      const scraped = await scrapeWebsite(websiteUrl);
      setScrapedData(scraped);

      if (scraped.blogPosts.length === 0) {
        setError('No blog posts found on this website. Please check the URL or try a different website.');
        return;
      }

      // Step 2: Optimize all blog posts
      const result = await optimizeBatch(scraped.blogPosts, targetQuery.trim() || undefined);
      setOptimizedPosts(result.optimizedPosts);

      // Step 3: Validate each optimized post
      const issues = result.optimizedPosts.map(post => 
        post.optimizedContent ? validateGEO(post.optimizedContent) : []
      );
      setValidationIssues(issues);

      setActiveTab(0);
    } catch (err: any) {
      setError(err?.response?.data?.error || err?.message || 'Failed to process website');
    } finally {
      setLoading(false);
    }
  };

  const exportToPDF = (post: BlogPost, index: number) => {
    if (!post.optimizedContent) return;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const contentWidth = pageWidth - (margin * 2);

    // Add title
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text(post.title, margin, 30);

    // Add company info
    if (scrapedData) {
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text(`Company: ${scrapedData.companyName}`, margin, 45);
      doc.text(`Source: ${post.url}`, margin, 55);
    }

    // Add optimized content
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    
    const lines = post.optimizedContent.split('\n');
    let yPosition = 70;
    const lineHeight = 6;

    lines.forEach((line) => {
      if (yPosition > 280) {
        doc.addPage();
        yPosition = 20;
      }

      if (line.startsWith('# ')) {
        // Main title
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text(line.substring(2), margin, yPosition);
        yPosition += 10;
      } else if (line.startsWith('## ')) {
        // Section heading
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text(line.substring(3), margin, yPosition);
        yPosition += 8;
      } else if (line.startsWith('### ')) {
        // Subsection heading
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text(line.substring(4), margin, yPosition);
        yPosition += 6;
      } else if (line.startsWith('- ') || line.startsWith('* ')) {
        // Bullet point
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text('• ' + line.substring(2), margin + 10, yPosition);
        yPosition += lineHeight;
      } else if (line.trim()) {
        // Regular paragraph
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        const splitLines = doc.splitTextToSize(line, contentWidth);
        doc.text(splitLines, margin, yPosition);
        yPosition += splitLines.length * lineHeight;
      } else {
        // Empty line
        yPosition += lineHeight;
      }
    });

    // Save the PDF
    doc.save(`${scrapedData?.companyName || 'Blog'}_${post.title.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
  };

  const exportAllToPDF = () => {
    optimizedPosts.forEach((post, index) => {
      if (post.optimizedContent) {
        setTimeout(() => exportToPDF(post, index), index * 1000);
      }
    });
  };

  return (
    <section className="card">
      <form onSubmit={handleScrapeAndOptimize}>
        <label htmlFor="websiteUrl" style={{ display: 'block', marginBottom: 6, color: '#94a3b8' }}>
          Website URL
        </label>
        <input
          id="websiteUrl"
          type="url"
          value={websiteUrl}
          onChange={(e) => setWebsiteUrl(e.target.value)}
          placeholder="https://example.com"
          className="textarea"
          style={{ minHeight: 0 }}
          required
        />

        <label htmlFor="targetQuery" style={{ display: 'block', margin: '12px 0 6px', color: '#94a3b8' }}>
          Optional Target Query (improves focus)
        </label>
        <input
          id="targetQuery"
          value={targetQuery}
          onChange={(e) => setTargetQuery(e.target.value)}
          placeholder='e.g., "account-based marketing playbook for B2B SaaS"'
          className="textarea"
          style={{ minHeight: 0 }}
        />

        <div className="actions">
          <button className="button" type="submit" disabled={loading || !websiteUrl.trim()}>
            {loading ? 'Processing...' : 'Scrape & Optimize'}
          </button>
          {error && <span className="status err">⛔ {error}</span>}
        </div>
      </form>

      {scrapedData && (
        <div style={{ marginTop: '20px' }}>
          <div className="badge">
            📊 Found {scrapedData.blogPosts.length} blog posts from {scrapedData.companyName}
          </div>
        </div>
      )}

      {optimizedPosts.length > 0 && (
        <div style={{ marginTop: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3>Optimized Blog Posts</h3>
            <button
              className="button"
              onClick={exportAllToPDF}
              style={{ padding: '8px 16px', fontSize: '14px' }}
            >
              📄 Export All PDFs
            </button>
          </div>

          {/* Tab Navigation */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
            {optimizedPosts.map((post, index) => (
              <button
                key={index}
                className={`button ${activeTab === index ? '' : ''}`}
                onClick={() => setActiveTab(index)}
                style={{
                  padding: '8px 12px',
                  fontSize: '12px',
                  backgroundColor: activeTab === index ? 'var(--accent)' : 'var(--border)',
                  color: activeTab === index ? '#001018' : 'var(--text)',
                  border: '1px solid var(--border)',
                  borderRadius: '6px',
                  cursor: 'pointer'
                }}
              >
                {post.title.length > 30 ? post.title.substring(0, 30) + '...' : post.title}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {optimizedPosts[activeTab] && (
            <div className="output">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <div className="badge">
                  {validationIssues[activeTab]?.length === 0 ? '✅ Complete' : '⚠️ Complete with suggestions'}
                </div>
                <button
                  className="button"
                  onClick={() => exportToPDF(optimizedPosts[activeTab], activeTab)}
                  style={{ padding: '6px 12px', fontSize: '12px' }}
                >
                  📄 Export PDF
                </button>
              </div>

              {validationIssues[activeTab]?.length > 0 && (
                <ul style={{ marginTop: 0, marginBottom: 12, paddingLeft: 20, color: '#f59e0b' }}>
                  {validationIssues[activeTab].map((issue, idx) => (
                    <li key={idx}>{issue.message}</li>
                  ))}
                </ul>
              )}

              <textarea
                className="textarea"
                value={optimizedPosts[activeTab].optimizedContent || ''}
                readOnly
                rows={20}
                style={{ fontFamily: 'monospace', fontSize: '12px' }}
              />

              <div style={{ marginTop: '12px', fontSize: '12px', color: '#94a3b8' }}>
                <strong>Original URL:</strong> {optimizedPosts[activeTab].url}
                {optimizedPosts[activeTab].publishedDate && (
                  <span> • <strong>Published:</strong> {optimizedPosts[activeTab].publishedDate}</span>
                )}
                {optimizedPosts[activeTab].author && (
                  <span> • <strong>Author:</strong> {optimizedPosts[activeTab].author}</span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
