import { streamText } from 'ai';
import { createGroq } from '@ai-sdk/groq';
import { AgentState, Message, ToolResult } from '../types';
import {
  searchKnowledgeBase,
  createTicket,
  draftResponse,
  escalateToHuman
} from '../tools';

const SYSTEM_PROMPT = `You are an AI Support Operations Orchestrator.

AVAILABLE TOOLS:
1. search_knowledge_base(query: string) - ALWAYS use this FIRST
2. create_ticket(subject, description, priority, category, userEmail)
3. draft_response(context, tone)
4. escalate_to_human(reason, urgency)

Be concise and professional.`;

export async function processAgentMessage(
  messages: Message[],
  state: AgentState
): Promise<{
  response: string;
  newState: AgentState;
  toolResults?: ToolResult[];
}> {
  const groq = createGroq({ apiKey: process.env.GROQ_API_KEY! });
  const lastMessage = messages[messages.length - 1]?.content || '';

  const tools = {
    search_knowledge_base: {
      description: 'Search knowledge base for answers',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string' }
        },
        required: ['query']
      }
    },
    create_ticket: {
      description: 'Create a support ticket',
      parameters: {
        type: 'object',
        properties: {
          subject: { type: 'string' },
          description: { type: 'string' },
          priority: { type: 'string', enum: ['low', 'medium', 'high'] },
          category: { type: 'string' },
          userEmail: { type: 'string' }
        },
        required: ['subject', 'description', 'priority', 'category']
      }
    },
    draft_response: {
      description: 'Draft a professional response',
      parameters: {
        type: 'object',
        properties: {
          context: { type: 'string' },
          tone: { type: 'string', enum: ['professional', 'friendly', 'technical'] }
        },
        required: ['context']
      }
    },
    escalate_to_human: {
      description: 'Escalate to human support agent',
      parameters: {
        type: 'object',
        properties: {
          reason: { type: 'string' },
          urgency: { type: 'string', enum: ['normal', 'urgent'] }
        },
        required: ['reason', 'urgency']
      }
    }
  };

  try {
    const result = await streamText({
      model: groq('llama-3.3-70b-versatile'),
      system: SYSTEM_PROMPT,
      messages: messages.map(m => ({ role: m.role, content: m.content })),
      tools: tools as any,
      temperature: 0.3
    });

    const toolResults: ToolResult[] = [];
    let finalResponse = '';

    for await (const chunk of result.fullStream) {
      if (chunk.type === 'tool-call') {
        const toolCall = chunk as any;
        const toolName = toolCall.toolName;
        const args = toolCall.args || {};

        console.log(`🔧 Calling: ${toolName}`, args);

        let toolResult: ToolResult;

        try {
          switch (toolName) {
            case 'search_knowledge_base': {
              const query = typeof args.query === 'string' ? args.query : lastMessage;
              console.log(`🔍 Searching: "${query}"`);
              toolResult = await searchKnowledgeBase(query);
              break;
            }

            case 'create_ticket': {
              toolResult = await createTicket(
                args.subject || `Issue: ${lastMessage.substring(0, 30)}`,
                args.description || lastMessage,
                args.priority || 'medium',
                args.category || 'general',
                args.userEmail
              );
              break;
            }

            case 'draft_response': {
              toolResult = await draftResponse(
                args.context || lastMessage,
                args.tone || 'professional'
              );
              break;
            }

            case 'escalate_to_human': {
              toolResult = await escalateToHuman(
                args.reason || 'User requested assistance',
                args.urgency || 'normal',
                lastMessage
              );
              break;
            }

            default:
              toolResult = { success: false, error: `Unknown tool: ${toolName}`, requiresApproval: false };
          }

          toolResults.push(toolResult);

          if (toolResult.success && toolResult.data?.ticket) {
            state.conversationContext.ticketId = toolResult.data.ticket.id;
          }
        } catch (toolError) {
          console.error(`Tool ${toolName} failed:`, toolError);
          toolResults.push({
            success: false,
            error: toolError instanceof Error ? toolError.message : 'Tool failed',
            requiresApproval: false
          });
        }
      } else if (chunk.type === 'text-delta') {
        const textChunk = chunk as any;
        finalResponse += textChunk.textDelta;
      }
    }

    if (toolResults.length === 0 && finalResponse.trim() === '') {
      finalResponse = "I've received your request. Let me search for information.";
    }

    state.messages.push({
      role: 'assistant',
      content: finalResponse || 'Response generated',
      timestamp: Date.now()
    });

    return {
      response: finalResponse || 'Response generated',
      newState: state,
      toolResults
    };
  } catch (error) {
    console.error('Agent error:', error);
    return {
      response: 'I apologize, but I encountered an error.',
      newState: state,
      toolResults: []
    };
  }
}