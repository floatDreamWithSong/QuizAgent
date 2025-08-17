import { KnowledgeToolSet } from './knowledge';
import { SwitchAgentToolSet } from './switchAgent';
import { ExamDesignToolSet } from './exam-design';

export const AvaliableTools = {
  ...SwitchAgentToolSet,
  ...KnowledgeToolSet,
  ...ExamDesignToolSet,
}

export type AvaliableToolName = keyof typeof AvaliableTools

export type AvaliableToolPartType = `tool-${AvaliableToolName}`