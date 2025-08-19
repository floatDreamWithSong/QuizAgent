export const DATABASE = 'agent'

export const CHAT_TABLE = 'chat'
export const CHAT_HISTORY_KEY = 'chat_history'

export const documentParsers = ['markitdown', 'mineru'] as const;


export const documentParsersSelection = documentParsers.map((parser) => ({
  name: parser,
  value: parser,
}));