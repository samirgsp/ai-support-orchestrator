'use client';

import { useState, useRef, useEffect } from 'react';
import { Message, AgentState, ToolResult } from '@/lib/types';
import { 
  Send, 
  Loader2, 
  MessageSquare, 
  Ticket, 
  Search, 
  UserCog,
  AlertCircle,
  CheckCircle2,
  XCircle
} from 'lucide-react';

export default function AgentChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [toolResults, setToolResults] = useState<ToolResult[]>([]);
  const [state, setState] = useState<AgentState>({
    messages: [],
    conversationContext: {}
  });
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, toolResults]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: input.trim(),
      timestamp: Date.now()
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setIsLoading(true);
    setToolResults([]);

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedMessages,
          state
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get response');
      }

      if (data.toolResults && data.toolResults.length > 0) {
        setToolResults(data.toolResults);
      }

      setState(data.newState);
    } catch (error) {
      console.error('Error:', error);
      const errorMessage: Message = {
        role: 'assistant',
        content: 'I apologize, but I encountered an error. Please try again or request escalation to a human agent.',
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const getToolIcon = (toolName?: string) => {
    switch (toolName) {
      case 'search_knowledge_base':
        return <Search className="w-4 h-4" />;
      case 'create_ticket':
        return <Ticket className="w-4 h-4" />;
      case 'draft_response':
        return <MessageSquare className="w-4 h-4" />;
      case 'escalate_to_human':
        return <UserCog className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto p-4 bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-200 pb-4 mb-4">
        <h1 className="text-2xl font-bold text-blue-600">
          🤖 AI Support Orchestrator
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Multi-tool agent for automated support operations
        </p>
        {state.conversationContext.ticketId && (
          <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
            <Ticket className="w-4 h-4" />
            Ticket: {state.conversationContext.ticketId}
          </div>
        )}
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto mb-4 space-y-4 p-2">
        {messages.length === 0 && (
          <div className="text-center text-gray-400 mt-10">
            <MessageSquare className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">Welcome to AI Support</p>
            <p className="mt-2">Try asking:</p>
            <ul className="mt-2 space-y-1 text-sm">
              <li>• "How do I update my payment method?"</li>
              <li>• "I need help with API rate limits"</li>
              <li>• "Create a ticket for billing issue"</li>
              <li>• "I want to speak with a human agent"</li>
            </ul>
          </div>
        )}

        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${
              message.role === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            <div
              className={`max-w-[80%] p-4 rounded-lg shadow-sm ${
                message.role === 'user'
                  ? 'bg-blue-600 text-white rounded-br-none'
                  : 'bg-white border border-gray-200 rounded-bl-none'
              }`}
            >
              <p className="whitespace-pre-wrap text-sm">{message.content}</p>
              {message.timestamp && (
                <p className="text-xs mt-2 opacity-70">
                  {new Date(message.timestamp).toLocaleTimeString()}
                </p>
              )}
            </div>
          </div>
        ))}

        {/* Tool Results */}
        {toolResults.length > 0 && (
          <div className="space-y-3">
            {toolResults.map((result, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border text-sm ${
                  result.success
                    ? 'bg-blue-50 border-blue-200'
                    : 'bg-red-50 border-red-200'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  {result.success ? (
                    <CheckCircle2 className="w-5 h-5 text-blue-600" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-600" />
                  )}
                  <span className="font-semibold text-gray-800">
                    {result.action || (result.success ? 'Success' : 'Error')}
                  </span>
                  {result.requiresApproval && (
                    <span className="ml-auto text-xs bg-yellow-200 text-yellow-800 px-2 py-1 rounded font-medium">
                      Requires Approval
                    </span>
                  )}
                </div>
                
                {/* Formatar resultados específicos */}
                {result.data && (
                  <div className="mt-2 space-y-2">
                    {/* Knowledge Base Results */}
                    {result.data.articles && (
                      <div className="space-y-3">
                        <p className="font-medium text-gray-700">
                          📚 Found {result.data.total} article(s):
                        </p>
                        {result.data.articles.map((article: any, i: number) => (
                          <div key={article.id || i} className="bg-white p-3 rounded border border-blue-100">
                            <div className="flex items-start gap-2">
                              <Search className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                              <div className="flex-1">
                                <p className="font-medium text-gray-800 mb-1">
                                  {article.question}
                                </p>
                                <p className="text-gray-600 text-xs mb-2">
                                  Category: <span className="font-medium">{article.category}</span>
                                </p>
                                <p className="text-gray-700 text-sm leading-relaxed">
                                  {article.answer}
                                </p>
                                {article.tags && article.tags.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-2">
                                    {article.tags.map((tag: string, j: number) => (
                                      <span
                                        key={j}
                                        className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded"
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {/* Ticket Results */}
                    {result.data.ticket && (
                      <div className="bg-white p-3 rounded border border-blue-100">
                        <div className="flex items-start gap-2">
                          <Ticket className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                          <div className="flex-1">
                            <p className="font-medium text-gray-800 mb-1">
                              Ticket Created: {result.data.ticket.id}
                            </p>
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">Subject:</span> {result.data.ticket.subject}
                            </p>
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">Priority:</span>{' '}
                              <span className={`font-medium ${
                                result.data.ticket.priority === 'high' ? 'text-red-600' :
                                result.data.ticket.priority === 'medium' ? 'text-yellow-600' :
                                'text-green-600'
                              }`}>
                                {result.data.ticket.priority}
                              </span>
                            </p>
                            <p className="text-sm text-gray-600 mt-1">
                              {result.data.ticket.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {/* Escalation Results */}
                    {result.data.escalation && (
                      <div className="bg-white p-3 rounded border border-orange-100">
                        <div className="flex items-start gap-2">
                          <UserCog className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                          <div className="flex-1">
                            <p className="font-medium text-gray-800 mb-1">
                              Escalated to Human Agent
                            </p>
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">ID:</span> {result.data.escalation.id}
                            </p>
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">Urgency:</span>{' '}
                              <span className={`font-medium ${
                                result.data.escalation.urgency === 'urgent' ? 'text-red-600' : 'text-blue-600'
                              }`}>
                                {result.data.escalation.urgency}
                              </span>
                            </p>
                            <p className="text-sm text-gray-600 mt-1">
                              {result.data.escalation.reason}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {/* Draft Response */}
                    {result.data.draft && (
                      <div className="bg-white p-3 rounded border border-green-100">
                        <div className="flex items-start gap-2">
                          <MessageSquare className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                          <div className="flex-1">
                            <p className="font-medium text-gray-800 mb-2">
                              Draft Response ({result.data.tone}):
                            </p>
                            <div className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                              {result.data.draft}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {/* Fallback: mostrar outros dados formatados */}
                    {!result.data.articles && !result.data.ticket && !result.data.escalation && !result.data.draft && (
                      <pre className="mt-2 p-2 bg-white/70 rounded text-xs overflow-auto text-gray-700">
                        {JSON.stringify(result.data, null, 2)}
                      </pre>
                    )}
                  </div>
                )}
                
                {result.error && (
                  <p className="mt-2 text-sm text-red-700 bg-red-100 p-2 rounded">
                    ⚠️ {result.error}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-200 rounded-lg rounded-bl-none p-4 shadow-sm">
              <div className="flex items-center gap-2 text-gray-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">Processing...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Describe your issue or question..."
          disabled={isLoading}
          className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 text-black"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-2"
        >
          {isLoading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Send className="w-5 h-5" />
          )}
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>

      {/* Footer */}
      <footer className="mt-4 text-center text-xs text-gray-400">
        <p>Powered by Groq (Llama 3.3 70B) • Next.js 15 • Agentic Orchestration</p>
      </footer>
    </div>
  );
}