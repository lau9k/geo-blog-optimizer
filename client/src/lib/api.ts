import axios from 'axios';

// Use local server for all environments
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8787';

export interface BlogPost {
  title: string;
  content: string;
  url: string;
  publishedDate?: string;
  author?: string;
  optimizedContent?: string;
  originalContent?: string;
  error?: string;
}

export interface ScrapedBlogs {
  companyName: string;
  websiteUrl: string;
  blogPosts: BlogPost[];
}

export async function optimize(content: string, targetQuery?: string) {
  const resp = await axios.post(`${API_BASE}/optimize`, { content, targetQuery }, { timeout: 60000 });
  return resp.data as { output: string };
}

export async function scrapeWebsite(websiteUrl: string) {
  const resp = await axios.post(`${API_BASE}/scrape-website`, { websiteUrl }, { timeout: 60000 });
  return resp.data as ScrapedBlogs;
}

export async function optimizeBatch(blogPosts: BlogPost[], targetQuery?: string) {
  const resp = await axios.post(`${API_BASE}/optimize-batch`, { blogPosts, targetQuery }, { timeout: 120000 });
  return resp.data as { optimizedPosts: BlogPost[] };
}