// agents/flightAgent.js - Flight Search and Comparison Agent
import { PromptTemplate } from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';
import llmService from '../services/openai.js';
import Logger from '../utils/logger.js';
import { PROMPTS } from '../services/prompts.js';

export class FlightAgent {
  constructor() {
    this.model = llmService.getModel();
    this.name = 'FlightAgent';
  }

  /**
   * Extract flight details from user request
   */
  extractFlightDetails(userRequest) {
    return {
      from: this.extractOrigin(userRequest),
      to: this.extractDestination(userRequest),
      departureDate: this.extractDepartureDate(userRequest),
      returnDate: this.extractReturnDate(userRequest),
      passengers: this.extractPassengers(userRequest),
      budget: this.extractBudget(userRequest)
    };
  }

  extractOrigin(text) {
    const lower = text.toLowerCase();
    if (lower.includes('from') && lower.includes('york')) return 'New York';
    if (lower.includes('from')) {
      const match = text.toLowerCase().match(/from\s+(\w+)/);
      if (match) return match[1];
    }
    return 'Any';
  }

  extractDestination(text) {
    const destinations = ['paris', 'london', 'tokyo', 'new york', 'dubai', 'bali', 'barcelona', 'thailand'];
    const lower = text.toLowerCase();
    for (const dest of destinations) {
      if (lower.includes(dest)) return dest;
    }
    return 'Unspecified';
  }

  extractDepartureDate(text) {
    const match = text.match(/(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/);
    if (match) return match[1];
    return new Date().toISOString().split('T')[0];
  }

  extractReturnDate(text) {
    const dates = text.match(/(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/g);
    if (dates && dates.length > 1) return dates[1];
    return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  }

  extractPassengers(text) {
    const match = text.match(/(\d+)\s*(?:passenger|person|traveler)/i);
    return match ? match[1] : '1';
  }

  extractBudget(text) {
    const match = text.match(/\$(\d+)/);
    return match ? match[1] : '2000';
  }

  /**
   * Search and compare flights
   */
  async searchFlights(userRequest) {
    const startTime = Date.now();
    Logger.agentLog(this.name, 'Starting flight search', { userRequest });

    try {
      const flightDetails = this.extractFlightDetails(userRequest);

      const prompt = PromptTemplate.fromTemplate(PROMPTS.flight.template);
      const formattedPrompt = await prompt.format({
        from: flightDetails.from,
        to: flightDetails.to,
        departureDate: flightDetails.departureDate,
        returnDate: flightDetails.returnDate,
        passengers: flightDetails.passengers,
        budget: flightDetails.budget
      });

      const response = await this.model.invoke(formattedPrompt);
      const flights = this.parseFlights(response.content);

      const duration = Date.now() - startTime;
      Logger.agentLog(this.name, 'Flight search completed', {
        from: flightDetails.from,
        to: flightDetails.to,
        flightsFound: flights.count || 0,
        duration: `${duration}ms`
      });

      return flights;
    } catch (error) {
      Logger.error(`${this.name} failed`, { error: error.message });
      throw error;
    }
  }

  /**
   * Parse flights from LLM response
   */
  parseFlights(responseText) {
    try {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          flights: parsed.flights || [],
          count: parsed.count || 0,
          recommendation: parsed.recommendation || 'No recommendation',
          raw: false
        };
      }

      return {
        flights: [],
        count: 0,
        recommendation: responseText,
        raw: true
      };
    } catch (error) {
      Logger.warn('Error parsing flights', { error: error.message });
      return {
        flights: [],
        count: 0,
        recommendation: responseText,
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
export const flightAgent = new FlightAgent();

/**
 * Main flight executor function
 * @param {string} userRequest - User's flight search request
 * @returns {Promise<Object>} Flight options and recommendations
 */
export async function flightAgentExecutor(userRequest) {
  const agent = new FlightAgent();
  return await agent.searchFlights(userRequest);
}

export default flightAgent;
