// agents/plannerAgent.js - Travel Planning Agent
import { PromptTemplate } from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';
import llmService from '../services/openai.js';
import Logger from '../utils/logger.js';
import { PROMPTS } from '../services/prompts.js';

export class PlannerAgent {
  constructor() {
    this.model = llmService.getModel();
    this.name = 'PlannerAgent';
  }

  /**
   * Extract travel details from user request
   */
  extractTravelDetails(userRequest) {
    // Default values - in production, this would use NLP or entity extraction
    return {
      destination: this.extractDestination(userRequest),
      duration: this.extractDuration(userRequest),
      travelStyle: 'adventure',
      interests: this.extractInterests(userRequest)
    };
  }

  extractDestination(text) {
    const destinations = ['paris', 'london', 'tokyo', 'new york', 'dubai', 'bali', 'barcelona', 'thailand'];
    const lower = text.toLowerCase();
    for (const dest of destinations) {
      if (lower.includes(dest)) return dest;
    }
    return 'unspecified destination';
  }

  extractDuration(text) {
    const match = text.match(/(\d+)\s*(?:day|night|week)/i);
    return match ? match[1] : '7';
  }

  extractInterests(text) {
    const interests = [];
    const keywords = {
      'cultural': ['museum', 'culture', 'history', 'historic'],
      'adventure': ['adventure', 'hike', 'trek', 'explore'],
      'relaxation': ['relax', 'beach', 'spa', 'rest'],
      'food': ['food', 'cuisine', 'eat', 'restaurant', 'cook']
    };

    for (const [interest, keywords_list] of Object.entries(keywords)) {
      if (keywords_list.some(keyword => text.toLowerCase().includes(keyword))) {
        interests.push(interest);
      }
    }

    return interests.length > 0 ? interests.join(', ') : 'diverse activities';
  }

  /**
   * Generate travel itinerary
   */
  async generateItinerary(userRequest) {
    const startTime = Date.now();
    Logger.agentLog(this.name, 'Starting itinerary generation', { userRequest });

    try {
      const travelDetails = this.extractTravelDetails(userRequest);

      const prompt = PromptTemplate.fromTemplate(PROMPTS.planning.template);
      const formattedPrompt = await prompt.format({
        destination: travelDetails.destination,
        duration: travelDetails.duration,
        travelStyle: travelDetails.travelStyle,
        interests: travelDetails.interests
      });

      const response = await this.model.invoke(formattedPrompt);
      const itinerary = this.parseItinerary(response.content);

      const duration = Date.now() - startTime;
      Logger.agentLog(this.name, 'Itinerary generated', {
        destination: travelDetails.destination,
        days: itinerary.totalDays || 0,
        duration: `${duration}ms`
      });

      return itinerary;
    } catch (error) {
      Logger.error(`${this.name} failed`, { error: error.message });
      throw error;
    }
  }

  /**
   * Parse itinerary from LLM response
   */
  parseItinerary(responseText) {
    try {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }

      return {
        destination: 'Unknown',
        totalDays: 0,
        days: [],
        summary: responseText,
        raw: true
      };
    } catch (error) {
      Logger.warn('Error parsing itinerary', { error: error.message });
      return {
        destination: 'Unknown',
        totalDays: 0,
        days: [],
        summary: responseText,
        parseError: true
      };
    }
  }

  /**
   * Get agent name
   */
  getName() {
    return this.name;
  }
}

// Singleton instance
export const plannerAgent = new PlannerAgent();

/**
 * Main planner function
 * @param {string} userRequest - User's travel planning request
 * @returns {Promise<Object>} Detailed travel itinerary
 */
export async function plannerAgentExecutor(userRequest) {
  const agent = new PlannerAgent();
  return await agent.generateItinerary(userRequest);
}

export default plannerAgent;
