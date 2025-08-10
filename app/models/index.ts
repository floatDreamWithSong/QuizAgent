import { createOpenAI } from '@ai-sdk/openai';
import { createProviderRegistry, customProvider, defaultSettingsMiddleware, wrapLanguageModel } from 'ai';
import { AvaliableExecutorModel, AvaliablePlannerModel, AvaliableVisualModel } from '../types';
import { createDeepSeek } from '@ai-sdk/deepseek';

export const llmRegistry = createProviderRegistry({
  image: customProvider({
    languageModels: {
      'reader': wrapLanguageModel({
        model: createOpenAI({
          apiKey: process.env.IMAGE_LLM_PROVIDER_APIKEY,
          baseURL: process.env.IMAGE_LLM_PROVIDER_BASEURL,
        }).chat('Qwen/Qwen2.5-VL-72B-Instruct' satisfies AvaliableVisualModel),
        middleware: defaultSettingsMiddleware({
          settings: {
            providerOptions: {
            },
          },
        }),
      })
    }
  }),
  planner: customProvider({
    languageModels: {
      'knowledge-analyzer': wrapLanguageModel({
        model: createOpenAI({
          apiKey: process.env.PLANNER_LLM_PROVIDER_APIKEY,
          baseURL: process.env.PLANNER_LLM_PROVIDER_BASEURL,
        }).chat('Qwen/Qwen3-235B-A22B-Instruct-2507' satisfies AvaliablePlannerModel),
        middleware: defaultSettingsMiddleware({
          settings: {
            providerOptions: {
              openai: {
                reasoningEffort: 'high',
              },
            },
          },
        }),
      }),
      'question-designer': wrapLanguageModel({
        model: createOpenAI({
          apiKey: process.env.PLANNER_LLM_PROVIDER_APIKEY,
          baseURL: process.env.PLANNER_LLM_PROVIDER_BASEURL,
        }).chat('Qwen/Qwen3-235B-A22B-Thinking-2507' satisfies AvaliablePlannerModel),
        middleware: defaultSettingsMiddleware({
          settings: {
            providerOptions: {
            },
          },
        }),
      })
    }
  }),
  executor: customProvider({
    languageModels: {
      'question-generator': wrapLanguageModel({
        model: createOpenAI({
          apiKey: process.env.EXECUTOR_LLM_PROVIDER_APIKEY,
          baseURL: process.env.EXECUTOR_LLM_PROVIDER_BASEURL,
        }).chat('moonshotai/Kimi-K2-Instruct' satisfies AvaliableExecutorModel),
        middleware: defaultSettingsMiddleware({
          settings: {
            providerOptions: {
            },
          },
        }),
      })
    }
  }),
  test: customProvider({
    languageModels: {
      'test': wrapLanguageModel({
        model: createDeepSeek({
          apiKey: process.env.TEST_LLM_PROVIDER_APIKEY,
          baseURL: process.env.TEST_LLM_PROVIDER_BASEURL,
        }).chat('deepseek-chat'),
        middleware: defaultSettingsMiddleware({
          settings: {
            providerOptions: {
              deepseek: {
                reasoningEffort: 'high',
              },
            },
          },
        }),
      })
    }
  })
});
