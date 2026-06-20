// agents/hotelAgent.js - Hotel Search and Recommendation Agent
import { PromptTemplate } from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';
import llmService from '../services/openai.js';
import Logger from '../utils/logger.js';
import { PROMPTS } from '../services/prompts.js';

export class HotelAgent {
  constructor() {
    this.model = llmService.getModel();
    this.name = 'HotelAgent';
  }

  /**
   * Extract hotel search details from user request
   */
  extractHotelDetails(userRequest) {
    return {
      location: this.extractLocation(userRequest),
      checkIn: this.extractCheckIn(userRequest),
      checkOut: this.extractCheckOut(userRequest),
      guests: this.extractGuests(userRequest),
      budget: this.extractBudget(userRequest),
      amenities: this.extractAmenities(userRequest)
    };
  }

  extractLocation(text) {
    const destinations = ['paris', 'london', 'tokyo', 'new york', 'dubai', 'bali', 'barcelona', 'thailand'];
    const lower = text.toLowerCase();
    for (const dest of destinations) {
      if (lower.includes(dest)) return dest;
    }
    return 'Unspecified location';
  }

  extractCheckIn(text) {
    const match = text.match(/(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/);
    if (match) return match[1];
    return new Date().toISOString().split('T')[0];
  }

  extractCheckOut(text) {
    const dates = text.match(/(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/g);
    if (dates && dates.length > 1) return dates[1];
    return new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  }

  extractGuests(text) {
    const match = text.match(/(\d+)\s*(?:guest|person|traveler|people)/i);
    return match ? match[1] : '2';
  }

  extractBudget(text) {
    const match = text.match(/\$(\d+)/);
    if (match) return match[1];
    if (text.toLowerCase().includes('budget')) return '100';
    if (text.toLowerCase().includes('luxury')) return '500';
    return '200';
  }

  extractAmenities(text) {
    const amenities = [];
    const keywords = {
      'wifi': ['wifi', 'internet', 'connection'],
      'pool': ['pool', 'swimming'],
      'gym': ['gym', 'fitness', 'workout'],
      'spa': ['spa', 'massage'],
      'parking': ['parking', 'parking'],
      'breakfast': ['breakfast', 'brunch'],
      'restaurant': ['restaurant', 'dining'],
      'ac': ['ac', 'air conditioning', 'climate']
    };

    for (const [amenity, keywords_list] of Object.entries(keywords)) {
      if (keywords_list.some(keyword => text.toLowerCase().includes(keyword))) {
        amenities.push(amenity);
      }
    }

    return amenities.length > 0 ? amenities.join(', ') : 'standard amenities';
  }

  /**
   * Search hotels
   */
  async searchHotels(userRequest) {
    const startTime = Date.now();
    Logger.agentLog(this.name, 'Starting hotel search', { userRequest });

    try {
      const hotelDetails = this.extractHotelDetails(userRequest);

      const prompt = PromptTemplate.fromTemplate(PROMPTS.hotel.template);
      const formattedPrompt = await prompt.format({
        location: hotelDetails.location,
        checkIn: hotelDetails.checkIn,
        checkOut: hotelDetails.checkOut,
        guests: hotelDetails.guests,
        budget: hotelDetails.budget,
        amenities: hotelDetails.amenities
      });

      const response = await this.model.invoke(formattedPrompt);
      const hotels = this.parseHotels(response.content);

      const duration = Date.now() - startTime;
      Logger.agentLog(this.name, 'Hotel search completed', {
        location: hotelDetails.location,
        hotelsFound: hotels.count || 0,
        duration: `${duration}ms`
      });

      return hotels;
    } catch (error) {
      Logger.error(`${this.name} failed`, { error: error.message });
      throw error;
    }
  }

  /**
   * Parse hotels from LLM response
   */
  parseHotels(responseText) {
    try {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          hotels: parsed.hotels || [],
          count: parsed.count || 0,
          recommendation: parsed.recommendation || 'No recommendation',
          raw: false
        };
      }

      return {
        hotels: [],
        count: 0,
        recommendation: responseText,
        raw: true
      };
    } catch (error) {
      Logger.warn('Error parsing hotels', { error: error.message });
      return {
        hotels: [],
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
export const hotelAgent = new HotelAgent();

/**
 * Main hotel executor function
 * @param {string} userRequest - User's hotel search request
 * @returns {Promise<Object>} Hotel options and recommendations
 */
export async function hotelAgentExecutor(userRequest) {
  const agent = new HotelAgent();
  return await agent.searchHotels(userRequest);
}

export default hotelAgent;
