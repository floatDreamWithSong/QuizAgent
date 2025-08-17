export const DATABASE = 'agent'

export const CHAT_TABLE = 'chat'
export const CHAT_HISTORY_KEY = 'chat_history'

export const KNOWLEDGE_TABLE = 'knowledge'
export const KNOWLEDGE_HISTORY_KEY = 'knowledge_history'

export const QUESTION_TABLE = 'question'
export const QUESTION_HISTORY_KEY = 'question_history'

export const documentParsers = ['markitdown', 'mineru'] as const;

export const documentParsersSelection = documentParsers.map((parser) => ({
  name: parser,
  value: parser,
}));