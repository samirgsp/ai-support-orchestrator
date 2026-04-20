import { NextRequest, NextResponse } from 'next/server';
import { processAgentMessage } from '@/lib/agent/orchestrator';
import { Message, AgentState } from '@/lib/types';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const { messages, state } = await req.json();

    if (!messages || messages.length === 0) {
      return NextResponse.json(
        { error: 'No messages provided' },
        { status: 400 }
      );
    }

    const initialState: AgentState = state || {
      messages: [],
      conversationContext: {}
    };

    const result = await processAgentMessage(messages, initialState);

    return NextResponse.json({
      response: result.response,
      newState: result.newState,
      toolResults: result.toolResults,
      success: true
    });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}