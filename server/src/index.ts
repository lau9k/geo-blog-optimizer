import 'dotenv/config';
import express, { Request, Response } from 'express';
import cors from 'cors';
import axios from 'axios';
import * as cheerio from 'cheerio';

const app = express();

const PORT = process.env.PORT ? Number(process.env.PORT) : 8787;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

if (!OPENAI_API_KEY) {
  console.warn('[WARN] OPENAI_API_KEY not set. Set it in server/.env');
}

app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json({ limit: '1mb' }));

const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';

// GEO System Prompt (kept server-side)
const GEO_SYSTEM_PROMPT = `
You are a senior editor specialized in Generative Engine Optimization (GEO).
Your task: transform the user's blog into an answerable, evidence-friendly article that AI/answer engines can ingest and cite.

Follow these rules—do not invent facts:
1) Start with a TL;DR (3–5 sentences) that directly answers the post's core question(s).
2) Use H2/H3 headings phrased like user questions ("What is…", "How to…", "Why…", "Pros and cons of…", "Steps to…").
3) Add a **Key Takeaways** box (3–6 bullets); each bullet < 20 words and independently meaningful.
4) Make paragraphs concise. Prefer short sentences. Convert dense text into scannable lists and, when applicable, a compact table (steps, comparison, metrics).
5) Add 3–6 FAQs (Q/A). Each question must be literal and each answer must also appear verbatim in the body.
6) Insert placeholder citations for claims that need support using this syntax: [Source: Title, Publisher, YYYY].
7) Include a **Recommended Next Steps** section (actionable checklist).
8) End with **Methods & Assumptions** describing sources used, scope, and limits.
9) Preserve the author's tone. Keep original facts; if uncertain, keep neutral phrasing or mark as [Source needed].
10) Output **only** the optimized article body in clean Markdown—no HTML, no front matter.

Audience: sales & marketing leaders. Optimize for clarity, credibility (E-E-A-T), and extractability.
`.trim();

// Types for blog scraping
interface BlogPost {
  title: string;
  content: string;
  url: string;
  publishedDate?: string;
  author?: string;
}

interface ScrapedBlogs {
  companyName: string;
  websiteUrl: string;
  blogPosts: BlogPost[];
}

// Web scraping function
async function scrapeBlogPosts(websiteUrl: string): Promise<ScrapedBlogs> {
  try {
    const response = await axios.get(websiteUrl, {
      timeout: 30000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });
    
    const $ = cheerio.load(response.data);
    
    // Extract company name from title or meta tags
    const companyName = $('title').text().split(' ')[0] || 
                       $('meta[property="og:site_name"]').attr('content') || 
                       'Company';
    
    // Common blog post selectors
    const blogSelectors = [
      'article',
      '.blog-post',
      '.post',
      '.entry',
      '[class*="blog"]',
      '[class*="post"]',
      '[class*="article"]'
    ];
    
    const blogPosts: BlogPost[] = [];
    
    // Try different selectors to find blog posts
    for (const selector of blogSelectors) {
      const posts = $(selector);
      
      if (posts.length > 0) {
        posts.slice(0, 5).each((_, element) => {
          const $post = $(element);
          const title = $post.find('h1, h2, h3, .title, .post-title').first().text().trim();
          const content = $post.find('p, .content, .post-content, .entry-content').text().trim();
          const link = $post.find('a').first().attr('href');
          const publishedDate = $post.find('.date, .published, time').first().text().trim();
          const author = $post.find('.author, .byline').first().text().trim();
          
          if (title && content && content.length > 100) {
            const fullUrl = link ? new URL(link, websiteUrl).href : websiteUrl;
            blogPosts.push({
              title,
              content,
              url: fullUrl,
              publishedDate,
              author
            });
          }
        });
        
        if (blogPosts.length >= 5) break;
      }
    }
    
    // If no blog posts found with specific selectors, try to find any content sections
    if (blogPosts.length === 0) {
      $('h1, h2, h3').each((_, element) => {
        if (blogPosts.length >= 5) return false;
        
        const $heading = $(element);
        const title = $heading.text().trim();
        const content = $heading.nextUntil('h1, h2, h3').text().trim();
        
        if (title && content && content.length > 100) {
          blogPosts.push({
            title,
            content,
            url: websiteUrl,
            publishedDate: new Date().toISOString().split('T')[0]
          });
        }
      });
    }
    
    return {
      companyName,
      websiteUrl,
      blogPosts: blogPosts.slice(0, 5)
    };
    
  } catch (error) {
    console.error('Scraping error:', error);
    throw new Error('Failed to scrape website. Please check the URL and try again.');
  }
}

app.post('/optimize', async (req: Request, res: Response) => {
  const { content, targetQuery } = req.body as { content?: string; targetQuery?: string };

  if (!content || typeof content !== 'string') {
    return res.status(400).json({ error: 'Missing blog content.' });
  }

  try {
    const userMessage = targetQuery
      ? `Target query: ${targetQuery}\n\n${content}`
      : content;

    const response = await axios.post(
      OPENAI_URL,
      {
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: GEO_SYSTEM_PROMPT },
          { role: 'user', content: userMessage }
        ],
        temperature: 0.4,
        max_tokens: 3000
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${OPENAI_API_KEY}`
        },
        timeout: 60_000
      }
    );

    const out = response.data?.choices?.[0]?.message?.content?.trim() || '';
    if (!out) {
      return res.status(502).json({ error: 'Empty response from model.' });
    }
    res.json({ output: out });
  } catch (err: any) {
    console.error('OpenAI error:', err?.response?.data || err?.message);
    res.status(500).json({ error: 'Optimization failed.' });
  }
});

// New endpoint to scrape website and get blog posts
app.post('/scrape-website', async (req: Request, res: Response) => {
  const { websiteUrl } = req.body as { websiteUrl?: string };

  if (!websiteUrl || typeof websiteUrl !== 'string') {
    return res.status(400).json({ error: 'Website URL is required.' });
  }

  try {
    const scrapedData = await scrapeBlogPosts(websiteUrl);
    res.json(scrapedData);
  } catch (err: any) {
    console.error('Website scraping error:', err?.message);
    res.status(500).json({ error: err?.message || 'Failed to scrape website.' });
  }
});

// New endpoint to optimize multiple blog posts
app.post('/optimize-batch', async (req: Request, res: Response) => {
  const { blogPosts, targetQuery } = req.body as { 
    blogPosts: BlogPost[]; 
    targetQuery?: string 
  };

  if (!blogPosts || !Array.isArray(blogPosts) || blogPosts.length === 0) {
    return res.status(400).json({ error: 'Blog posts array is required.' });
  }

  try {
    const optimizedPosts = await Promise.all(
      blogPosts.map(async (post) => {
        try {
          const userMessage = targetQuery
            ? `Target query: ${targetQuery}\n\n${post.content}`
            : post.content;

          const response = await axios.post(
            OPENAI_URL,
            {
              model: 'gpt-4o-mini',
              messages: [
                { role: 'system', content: GEO_SYSTEM_PROMPT },
                { role: 'user', content: userMessage }
              ],
              temperature: 0.4,
              max_tokens: 3000
            },
            {
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${OPENAI_API_KEY}`
              },
              timeout: 60_000
            }
          );

          const optimizedContent = response.data?.choices?.[0]?.message?.content?.trim() || '';
          
          return {
            ...post,
            optimizedContent,
            originalContent: post.content
          };
        } catch (error) {
          console.error(`Error optimizing post "${post.title}":`, error);
          return {
            ...post,
            optimizedContent: post.content,
            originalContent: post.content,
            error: 'Failed to optimize this post'
          };
        }
      })
    );

    res.json({ optimizedPosts });
  } catch (err: any) {
    console.error('Batch optimization error:', err?.message);
    res.status(500).json({ error: 'Failed to optimize blog posts.' });
  }
});

app.get('/health', (_req: Request, res: Response) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`[server] listening on http://localhost:${PORT}`);
});
