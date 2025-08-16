import { createOpenAI } from '@ai-sdk/openai';
import { createProviderRegistry, customProvider, defaultSettingsMiddleware, wrapLanguageModel } from 'ai';
import { AvaliableVisualModel } from '../types';
import { createDeepSeek } from '@ai-sdk/deepseek';
import { cerebras } from '@ai-sdk/cerebras';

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
        model:
          process.env.SPEED_TEST 
          ? cerebras('gpt-oss-120b')
          : createDeepSeek({
          apiKey: process.env.PLANNER_LLM_PROVIDER_APIKEY,
          baseURL: process.env.PLANNER_LLM_PROVIDER_BASEURL,
        }).chat('deepseek-chat'),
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
        model:
          process.env.SPEED_TEST 
          ? cerebras('gpt-oss-120b')
          : createDeepSeek({
          apiKey: process.env.PLANNER_LLM_PROVIDER_APIKEY,
          baseURL: process.env.PLANNER_LLM_PROVIDER_BASEURL,
        }).chat('deepseek-chat'),
        middleware: defaultSettingsMiddleware({
          settings: {
            providerOptions: {
            },
          },
        }),
      }),
    }
  }),
  executor: customProvider({
    languageModels: {
      'task-scheduler': wrapLanguageModel({
        model:
          process.env.SPEED_TEST 
          ? cerebras('qwen-3-235b-a22b-instruct-2507')
          : createDeepSeek({
          apiKey: process.env.EXECUTOR_LLM_PROVIDER_APIKEY,
          baseURL: process.env.EXECUTOR_LLM_PROVIDER_BASEURL,
        }).languageModel('deepseek-chat'),
        middleware: defaultSettingsMiddleware({
          settings: {
            providerOptions: {
            },
          },
        }),
      }),
      'question-builder': wrapLanguageModel({
        model:
          process.env.SPEED_TEST 
          ? cerebras('qwen-3-235b-a22b-instruct-2507')
          : createDeepSeek({
          apiKey: process.env.EXECUTOR_LLM_PROVIDER_APIKEY,
          baseURL: process.env.EXECUTOR_LLM_PROVIDER_BASEURL,
        }).languageModel('deepseek-chat'),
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
                // reasoningEffort: 'high',
              },
            },
          },
        }),
      })
    }
  })
});
