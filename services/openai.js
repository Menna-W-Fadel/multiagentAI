// services/openai.js - LLM configuration and initialization
import dotenv from 'dotenv';
import { ChatOpenAI } from '@langchain/openai';
import { ChatPromptTemplate, PromptTemplate } from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';
import Logger from '../utils/logger.js';

// Ensure environment variables are loaded before the model is initialized
dotenv.config();

export class LLMService {
  constructor() {
    this.modelName = process.env.OPENAI_MODEL?.trim() || 'gpt-3.5-turbo';
    this.fallbackModels = ['gpt-4o-mini', 'gpt-3.5-turbo'];
    this.openaiKey = process.env.OPENAI_API_KEY?.trim();
    this.model = this.initializeModel(this.modelName);

    Logger.info('LLMService initialized', {
      provider: process.env.LLM_PROVIDER || 'openai',
      openAIApiKeyLoaded: !!this.openaiKey,
      modelName: this.modelName
    });
  }

  initializeModel(modelName) {
    const provider = process.env.LLM_PROVIDER || 'openai';

    if (!this.openaiKey) {
      throw new Error('OPENAI_API_KEY is required for LLM initialization');
    }

    const modelConfig = {
      openAIApiKey: this.openaiKey,
      modelName,
      temperature: 0.7,
      maxTokens: 2000
    };

    if (provider === 'openai') {
      return new ChatOpenAI(modelConfig);
    }

    // Default to OpenAI for now
    return new ChatOpenAI(modelConfig);
  }

  async invoke(messages) {
    try {
      return await this.model.invoke(messages);
    } catch (error) {
      Logger.error('LLM invocation error', {
        error: error.message,
        modelName: this.modelName
      });

      const unsupportedModel = /does not have access to model|Model .* is not available|invalid model/i.test(error.message);
      if (unsupportedModel) {
        const fallbackModel = this.getFallbackModel(this.modelName);
        if (fallbackModel) {
          Logger.warn('Falling back to alternative model', {
            from: this.modelName,
            to: fallbackModel
          });
          this.modelName = fallbackModel;
          this.model = this.initializeModel(fallbackModel);
          return await this.model.invoke(messages);
        }
      }

      throw error;
    }
  }

  getFallbackModel(currentModel) {
    const index = this.fallbackModels.indexOf(currentModel);
    if (index === -1 || index === this.fallbackModels.length - 1) {
      return null;
    }
    return this.fallbackModels[index + 1];
  }

  async invokeWithPrompt(prompt, variables = {}) {
    try {
      const formattedPrompt = await prompt.format(variables);
      const response = await this.model.invoke(formattedPrompt);
      return response.content;
    } catch (error) {
      Logger.error('LLM prompt invocation error', { error: error.message });
      throw error;
    }
  }

  createPromptTemplate(template, inputVariables) {
    return PromptTemplate.fromTemplate(template);
  }

  createChatPromptTemplate(messages) {
    return ChatPromptTemplate.fromMessages(messages);
  }

  getModel() {
    return this.model;
  }
}

// Singleton instance
export const llmService = new LLMService();

export default llmService;
