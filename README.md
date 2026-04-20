# 🤖 AI Support & Operations Orchestrator

An intelligent multi-tool agent that automates customer support operations with human-in-the-loop approval. Built to demonstrate production-ready AI engineering skills for remote opportunities.

## 🚀 Demo

**Live Demo:** [Deploy on Vercel](https://vercel.com/new)

## ✨ Features

- **Multi-Tool Orchestration**: Search knowledge base, create tickets, draft responses, escalate to humans
- **Human-in-the-Loop**: Critical actions require approval before execution
- **Context-Aware**: Maintains conversation state and ticket context
- **Production-Ready**: Error handling, logging, and structured JSON outputs
- **Low Latency**: Powered by Groq's Llama 3.3 70B (sub-second responses)

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 15, TypeScript, Tailwind CSS |
| **Agent Core** | Vercel AI SDK with tool calling |
| **LLM** | Groq (Llama 3.3 70B / Mixtral 8x22B) |
| **Tools** | Custom integrations (KB search, ticketing, escalation) |
| **Deployment** | Vercel (Edge + Node.js runtime) |

## 📋 Prerequisites

- Node.js 18+ 
- Groq API key ([Get yours](https://console.groq.com))
- npm or yarn

## 🔧 Installation

```bash
# Clone repository
git clone https://github.com/yourusername/ai-support-orchestrator.git
cd ai-support-orchestrator

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local and add your GROQ_API_KEY

# Run development server
npm run dev