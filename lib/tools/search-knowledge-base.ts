import { ToolResult } from '../types';

const knowledgeBase = [
  {
    id: 'kb-001',
    category: 'billing',
    question: 'How do I update my payment method?',
    answer: 'Go to Settings > Billing > Payment Methods. Click "Add New Card" and enter your details. The new card will be charged on your next billing cycle.',
    tags: ['payment', 'billing', 'credit card']
  },
  {
    id: 'kb-002',
    category: 'technical',
    question: 'API rate limits',
    answer: 'Free tier: 100 requests/hour. Pro tier: 1,000 requests/hour. Enterprise: Custom limits. If you exceed limits, you\'ll receive a 429 status code.',
    tags: ['api', 'rate limit', 'technical']
  },
  {
    id: 'kb-003',
    category: 'account',
    question: 'How to reset password',
    answer: 'Click "Forgot Password" on the login page. Enter your email address. You\'ll receive a reset link valid for 24 hours.',
    tags: ['password', 'login', 'security']
  }
];

export async function searchKnowledgeBase(query: string): Promise<ToolResult> {
  try {
    if (!query) {
      return { success: false, error: 'Empty query provided', requiresApproval: false };
    }

    const queryLower = query.toLowerCase();
    // Aceita palavras menores para garantir match com 'help', 'pay', etc.
    const queryWords = queryLower.split(' ').filter(w => w.length > 2); 

    const scoredResults = knowledgeBase.map(article => {
      let score = 0;
      const searchText = `${article.question} ${article.answer} ${article.tags.join(' ')}`.toLowerCase();

      // 1. Match direto na categoria (Forte indicador)
      if (article.category.toLowerCase() === queryLower || article.category.toLowerCase().includes(queryLower)) {
        score += 50;
      }

      // 2. Match na pergunta exata ou parcial
      if (article.question.toLowerCase().includes(queryLower)) score += 100;
      
      // 3. Match por palavras chave
      queryWords.forEach(word => {
        if (searchText.includes(word)) score += 10;
        if (article.tags.some(t => t.includes(word))) score += 20;
      });

      return { article, score };
    });

    // Ordena por score
    scoredResults.sort((a, b) => b.score - a.score);

    // Retorna os top 3 se tiverem score > 0
    const bestResults = scoredResults.filter(r => r.score > 0).slice(0, 3);

    if (bestResults.length === 0) {
      return {
        success: false,
        error: 'No relevant articles found in knowledge base',
        requiresApproval: false
      };
    }

    return {
      success: true,
      data: {
        articles: bestResults.map(r => r.article),
        total: bestResults.length
      },
      requiresApproval: false
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Search failed',
      requiresApproval: false
    };
  }
}