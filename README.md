# GEO Blog Optimizer

A React + Express application that optimizes blog content for Generative Engine Optimization (GEO) and AI searchability.

## 🚀 Features

- 🌐 **Website Scraper**: Scrape up to 5 blog posts from any website
- 📝 **Single Blog Optimizer**: Optimize individual blog posts
- 🤖 **AI-Powered**: Uses OpenAI GPT-4o-mini for content optimization
- 📊 **Validation**: Client-side validation against GEO best practices
- 📄 **PDF Export**: Export optimized content as PDF
- 🎨 **Modern UI**: Clean, dark-themed interface

## 🔐 Security & Setup

### Prerequisites
- Node.js 20+ 
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

### Quick Start

1. **Clone and install dependencies:**
   ```bash
   git clone https://github.com/YOUR_USERNAME/geo-blog-optimizer.git
   cd geo-blog-optimizer
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   # Copy the example environment file
   cp server/.env.example server/.env
   
   # Edit server/.env and add your OpenAI API key
   # NEVER commit the .env file!
   ```

3. **Add your OpenAI API key:**
   ```bash
   # Edit server/.env file
   OPENAI_API_KEY=sk-your-actual-api-key-here
   ```

4. **Run development servers:**
   ```bash
   npm run dev
   ```

5. **Access the app:**
   - Frontend: http://localhost:5173
   - API: http://localhost:8787

## 🛡️ Security Best Practices

### API Key Protection
- ✅ `.env` files are in `.gitignore` and will NOT be committed
- ✅ Use `server/.env.example` as a template
- ✅ Never share your actual API key
- ✅ Rotate your API key regularly

### Environment Variables
- **Development**: Uses `server/.env` (local file)
- **Production**: Set environment variables on your hosting platform
- **Never commit**: `.env`, `.env.local`, `.env.production`

## 🏗️ Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Backend**: Express.js, TypeScript
- **AI**: OpenAI GPT-4o-mini
- **Web Scraping**: Axios + Cheerio
- **PDF Generation**: html2canvas + jsPDF

## 📁 Project Structure

```
geo-blog-optimizer/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── lib/           # API client & validation
│   │   └── styles.css     # Global styles
│   └── package.json
├── server/                # Express backend
│   ├── src/
│   │   └── index.ts       # Main server file
│   ├── .env.example       # Environment template
│   └── package.json
├── specs/                 # Documentation
│   └── GEO-Blog-Optimizer.md
└── package.json           # Root workspace config
```

## 🚀 Deployment

### Local Development
```bash
npm run dev    # Start both client and server
npm run build  # Build both client and server
npm run start  # Start production server
```

### Production Deployment
1. Set environment variables on your hosting platform
2. Build the application: `npm run build`
3. Start the server: `npm run start`

## 📝 API Endpoints

- `POST /optimize` - Optimize single blog post
- `POST /scrape-website` - Scrape website for blog posts
- `POST /optimize-batch` - Optimize multiple blog posts
- `GET /health` - Health check

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes
4. Commit: `git commit -m "Add feature"`
5. Push: `git push origin feature-name`
6. Create a Pull Request

## 📄 License

MIT License - see LICENSE file for details

## ⚠️ Important Security Notes

- **Never commit API keys** to version control
- **Use environment variables** for all sensitive data
- **Rotate API keys** regularly
- **Monitor API usage** to prevent unexpected charges
- **Use HTTPS** in production

## 🆘 Troubleshooting

### Port Already in Use
```bash
# Kill processes on ports 5173 and 8787
lsof -ti:5173 | xargs kill -9
lsof -ti:8787 | xargs kill -9
```

### Missing API Key
- Ensure `server/.env` exists and contains `OPENAI_API_KEY`
- Check that the API key is valid and has credits
- Verify the `.env` file is not committed to git

### Build Errors
- Clear node_modules: `rm -rf node_modules && npm install`
- Check TypeScript errors: `npm run build`
- Ensure all dependencies are installed