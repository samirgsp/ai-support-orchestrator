export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  id?: string;
  timestamp?: number;
}

export interface ToolResult {
  success: boolean;
  data?: any;
  error?: string;
  requiresApproval?: boolean;
  action?: string;
}

export interface AgentState {
  messages: Message[];
  currentTool?: string;
  pendingAction?: {
    tool: string;
    params: any;
    description: string;
  };
  conversationContext: {
    ticketId?: string;
    userEmail?: string;
    priority?: 'low' | 'medium' | 'high';
    category?: string;
  };
}

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, any>;
  requiresApproval: boolean;
}