import React, { useState } from 'react';
import BlogOptimizer from './components/BlogOptimizer';
import WebsiteOptimizer from './components/WebsiteOptimizer';

export default function App() {
  const [activeMode, setActiveMode] = useState<'single' | 'website'>('website');

  return (
    <main className="container">
      <header className="header">
        <h1>GEO Blog Optimizer</h1>
        <p>
          Optimize your blog content for Generative Engine Optimization (GEO) and AI searchability.
          Choose between single blog optimization or website scraping for multiple posts.
        </p>
        
        <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
          <button
            className={`button ${activeMode === 'website' ? '' : ''}`}
            onClick={() => setActiveMode('website')}
            style={{
              padding: '8px 16px',
              backgroundColor: activeMode === 'website' ? 'var(--accent)' : 'var(--border)',
              color: activeMode === 'website' ? '#001018' : 'var(--text)',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            🌐 Website Scraper
          </button>
          <button
            className={`button ${activeMode === 'single' ? '' : ''}`}
            onClick={() => setActiveMode('single')}
            style={{
              padding: '8px 16px',
              backgroundColor: activeMode === 'single' ? 'var(--accent)' : 'var(--border)',
              color: activeMode === 'single' ? '#001018' : 'var(--text)',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            📝 Single Blog
          </button>
        </div>
      </header>

      {activeMode === 'website' ? <WebsiteOptimizer /> : <BlogOptimizer />}

      <footer className="footer">
        <a href="http://localhost:8787/health" target="_blank" rel="noreferrer">API health</a>
        <span> • </span>
        <a href="/specs" onClick={(e) => { e.preventDefault(); window.open('/../specs/GEO-Blog-Optimizer.md'); }}>View Spec</a>
      </footer>
    </main>
  );
}
