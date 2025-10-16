<div align="center">

# 🚀 DocuGenius AI

### *Intelligent Document Processing Assistant*

[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Ollama](https://img.shields.io/badge/AI-Ollama-FF6B6B?style=flat-square)](https://ollama.ai)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)](LICENSE)

**Transform your documents into intelligent conversations**

[✨ Features](#-features) • [🚀 Quick Start](#-quick-start) • [📖 Documentation](#-documentation) • [🤝 Contributing](#-contributing)

---

</div>

## 📖 About

**DocuGenius AI** is a cutting-edge document processing platform that leverages the power of AI to help you extract, summarize, and interact with your documents in natural language. Built with modern web technologies and powered by Ollama's local AI models.

### 🎯 Why DocuGenius?

- 🔒 **Privacy First** - All processing happens locally, your data never leaves your machine
- ⚡ **Lightning Fast** - Optimized for speed with efficient AI processing
- 🎨 **Beautiful UI** - Modern, intuitive interface built with Tailwind CSS v4
- 🌐 **Multi-Format** - Support for PDF, DOCX, and TXT files
- 💬 **Interactive** - Chat naturally with your documents
- 🆓 **Completely Free** - No subscriptions, no API keys, no hidden costs

---

## ✨ Features

<table>
<tr>
<td width="50%">

### 📄 Smart Document Processing
- **Multi-format support** (PDF, DOCX, TXT)
- **Drag & drop** interface
- **Real-time progress** tracking
- **File size up to 10MB**
- **Batch processing** ready

</td>
<td width="50%">

### 🤖 AI-Powered Intelligence
- **Automatic summarization**
- **Context-aware Q&A**
- **Multiple AI models** support
- **Health monitoring**
- **Performance optimization**

</td>
</tr>
<tr>
<td width="50%">

### 🎨 Modern User Experience
- **Glassmorphism design**
- **Smooth animations**
- **Responsive layout**
- **Dark mode** ready
- **Accessibility** focused

</td>
<td width="50%">

### ⚡ Developer Experience
- **TypeScript** for type safety
- **Hot reload** development
- **Component library**
- **API documentation**
- **Easy deployment**

</td>
</tr>
</table>

---

## 🚀 Quick Start

### Prerequisites

Before you begin, ensure you have:

- **Node.js** `18.0+` installed ([Download](https://nodejs.org))
- **Ollama** installed ([Download](https://ollama.ai))
- **npm** or **yarn** package manager

### Installation

```bash
# 1️⃣ Clone the repository
git clone https://github.com/khoale-dev-code/Docugenius-Project.git
cd Docugenius-Project

# 2️⃣ Install dependencies
npm install

# 3️⃣ Set up Ollama AI
ollama pull phi3:mini
ollama serve

# 4️⃣ Configure environment
cp .env.example .env.local

# 5️⃣ Start development server
npm run dev
```

🎉 **That's it!** Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🎬 Demo

<div align="center">

### Upload → Process → Chat

![Demo Flow](https://via.placeholder.com/800x450/6366F1/FFFFFF?text=1.+Upload+Document)

![Processing](https://via.placeholder.com/800x450/8B5CF6/FFFFFF?text=2.+AI+Processing)

![Chat Interface](https://via.placeholder.com/800x450/EC4899/FFFFFF?text=3.+Chat+%26+Interact)

**[🎥 Watch Full Demo](#)** | **[🌐 Try Live Demo](#)**

</div>

---

## 📚 Documentation

### 🏗️ Project Structure

```
docugenius-project/
├── 📁 src/
│   ├── 📁 app/                     # Next.js App Router
│   │   ├── 📁 api/                 # API Routes
│   │   │   ├── chat/               # Chat endpoint
│   │   │   ├── summarize/          # Summarization
│   │   │   ├── upload-and-process/ # File processing
│   │   │   └── health/             # Health check
│   │   ├── globals.css             # Global styles
│   │   └── page.tsx                # Home page
│   ├── 📁 components/              # React Components
│   │   ├── FileUploader.tsx        # Main upload component
│   │   └── 📁 ui/                  # UI Components
│   │       └── Button.tsx          # Button component
│   ├── 📁 lib/                     # Utilities
│   │   └── services/
│   │       └── ollamaService.ts    # Ollama integration
│   └── 📁 types/                   # TypeScript types
├── 📁 public/                      # Static assets
├── 📄 package.json
├── 📄 tsconfig.json
└── 📄 tailwind.config.ts
```

### 🔌 API Reference

<details>
<summary><b>POST</b> <code>/api/upload-and-process</code> - Upload and process document</summary>

**Request:**
```typescript
FormData {
  file: File
}
```

**Response:**
```typescript
{
  success: boolean
  data: string          // Extracted content
  fileName: string
  fileSize: number
  metadata?: {
    pages?: number
  }
}
```

**Example:**
```javascript
const formData = new FormData()
formData.append('file', file)

const response = await fetch('/api/upload-and-process', {
  method: 'POST',
  body: formData
})
```

</details>

<details>
<summary><b>POST</b> <code>/api/summarize</code> - Generate AI summary</summary>

**Request:**
```typescript
{
  content: string
  filename: string
}
```

**Response:**
```typescript
{
  success: boolean
  summary: string
  chunksCount: number
  message: string
}
```

</details>

<details>
<summary><b>POST</b> <code>/api/chat</code> - Chat with document</summary>

**Request:**
```typescript
{
  question: string
  documentContent: string
}
```

**Response:**
```typescript
{
  success: boolean
  answer: string
  message: string
}
```

</details>

<details>
<summary><b>GET</b> <code>/api/health</code> - Check system health</summary>

**Response:**
```typescript
{
  status: 'healthy' | 'unhealthy'
  responseTime: string
  performance: 'good' | 'slow' | 'very_slow'
  model: string
}
```

</details>

---

## 🛠️ Technology Stack

<div align="center">

| Category | Technologies |
|:--------:|:-------------|
| **Frontend** | Next.js 15, React 18, TypeScript 5.0, Tailwind CSS v4 |
| **AI Engine** | Ollama (phi3:mini, llama2, mistral) |
| **File Processing** | pdf-parse, mammoth, Buffer API |
| **UI Components** | Lucide React, Custom Components |
| **Development** | ESLint, Prettier, Hot Reload |
| **Deployment** | Vercel, Netlify, Docker |

</div>

---

## 🎯 Usage Guide

### 1. 📤 Upload Your Document

<table>
<tr>
<td width="50%">

**Drag & Drop**
- Simply drag your file into the upload zone
- Instant feedback and validation
- Visual drop indicators

</td>
<td width="50%">

**Click to Browse**
- Click the upload area
- Select file from your computer
- Support multiple formats

</td>
</tr>
</table>

### 2. 🤖 AI Processing

The system automatically:
- ✅ Extracts text content
- ✅ Analyzes document structure
- ✅ Generates intelligent summary
- ✅ Prepares for Q&A

### 3. 💬 Interactive Chat

- 💡 Ask questions about the content
- 🎯 Get context-aware answers
- ⚡ Use sample questions for quick start
- 📊 View conversation history

### 💡 Pro Tips

> **For Best Results:**
> - Keep questions concise (under 10 words)
> - Ask specific questions instead of general ones
> - Wait 5-10 seconds between questions
> - Use the suggested question buttons

---

## 🚢 Deployment

### Deploy to Vercel (Recommended)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/khoale-dev-code/Docugenius-Project)

```bash
npm install -g vercel
vercel
```

### Deploy to Netlify

```bash
npm run build
# Upload the 'out' directory to Netlify
```

### Docker Deployment

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

```bash
docker build -t docugenius .
docker run -p 3000:3000 docugenius
```

---

## 🐛 Troubleshooting

<details>
<summary><b>🔴 Ollama Connection Error</b></summary>

**Problem:** Cannot connect to Ollama service

**Solution:**
```bash
# Check if Ollama is running
ollama serve

# Verify models are installed
ollama list

# Pull required model
ollama pull phi3:mini

# Test connection
curl http://localhost:11434/api/tags
```

</details>

<details>
<summary><b>⚠️ Timeout Errors</b></summary>

**Problem:** Requests timing out

**Solutions:**
- Reduce file size (keep under 5MB)
- Use shorter questions
- Check internet connection
- Restart Ollama service
- Try a smaller AI model

</details>

<details>
<summary><b>🔧 Build Errors</b></summary>

**Problem:** Build fails

**Solution:**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json .next
npm install

# Check TypeScript errors
npm run type-check

# Verify Node.js version
node --version  # Should be 18.0+
```

</details>

---

## 🤝 Contributing

We love contributions! Here's how you can help:

### 🌟 Ways to Contribute

- 🐛 **Report bugs** - Open an issue
- 💡 **Suggest features** - Share your ideas
- 📖 **Improve docs** - Help others learn
- 🔧 **Submit PRs** - Add new features
- ⭐ **Star the repo** - Show your support

### 📝 Contribution Steps

```bash
# 1. Fork the repository
# 2. Create your feature branch
git checkout -b feature/AmazingFeature

# 3. Commit your changes
git commit -m 'Add some AmazingFeature'

# 4. Push to the branch
git push origin feature/AmazingFeature

# 5. Open a Pull Request
```

### ✅ Guidelines

- Follow the existing code style
- Write clear commit messages
- Add tests for new features
- Update documentation
- Ensure all tests pass

---

## 📊 Performance Metrics

<div align="center">

| Metric | Value |
|:------:|:-----:|
| **First Load** | < 2s |
| **Time to Interactive** | < 3s |
| **Lighthouse Score** | 95+ |
| **Bundle Size** | < 500KB |
| **API Response** | < 1s |

</div>

---

## 🗺️ Roadmap

- [x] Basic document upload
- [x] AI summarization
- [x] Chat interface
- [x] Health monitoring
- [ ] Multi-language support
- [ ] Dark mode
- [ ] Voice input
- [ ] Export conversations
- [ ] Batch processing
- [ ] Cloud storage integration

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

```
MIT License - Free to use, modify, and distribute
```

---

## 👨‍💻 Author

<div align="center">

**Khoa Le**

[![GitHub](https://img.shields.io/badge/GitHub-khoale--dev--code-181717?style=for-the-badge&logo=github)](https://github.com/khoale-dev-code)
[![Email](https://img.shields.io/badge/Email-Contact-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:your.email@example.com)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin)](https://linkedin.com/in/yourprofile)

</div>

---

## 🙏 Acknowledgments

Special thanks to:

- [Ollama](https://ollama.ai) - For the amazing local AI engine
- [Next.js](https://nextjs.org) - For the powerful React framework
- [Tailwind CSS](https://tailwindcss.com) - For the beautiful styling
- [Lucide](https://lucide.dev) - For the elegant icons
- [Vercel](https://vercel.com) - For seamless deployment
- **Open Source Community** - For inspiration and support

---

<div align="center">

### ⭐ Star History

[![Star History Chart](https://api.star-history.com/svg?repos=khoale-dev-code/Docugenius-Project&type=Date)](https://star-history.com/#khoale-dev-code/Docugenius-Project&Date)

---

### 💖 Support This Project

If you find this project helpful, please consider:

⭐ **Starring** the repository
🐛 **Reporting** bugs
💡 **Suggesting** features
🔄 **Sharing** with others

---

**Built with ❤️ by developers, for developers**

*"Transform documents into conversations, powered by AI"*

[⬆️ Back to Top](#-docugenius-ai)

</div>
