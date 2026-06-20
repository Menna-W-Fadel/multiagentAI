// agents/reviewerAgent.js - Reviews Analysis Agent
import { PromptTemplate } from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';
import llmService from '../services/openai.js';
import Logger from '../utils/logger.js';
import { PROMPTS } from '../services/prompts.js';

export class ReviewerAgent {
  constructor() {
    this.model = llmService.getModel();
    this.name = 'ReviewerAgent';
  }

  /**
   * Extract review subject from user request
   */
  extractReviewDetails(userRequest) {
    return {
      subject: this.extractSubject(userRequest),
      type: this.detectType(userRequest),
      reviewsSummary: this.generateSampleReviews(userRequest)
    };
  }

  extractSubject(text) {
    const destinations = ['paris', 'london', 'tokyo', 'new york', 'dubai', 'bali', 'barcelona', 'thailand'];
    const lower = text.toLowerCase();
    for (const dest of destinations) {
      if (lower.includes(dest)) return dest;
    }
    return 'destination';
  }

  detectType(text) {
    const lower = text.toLowerCase();
    if (lower.includes('hotel')) return 'hotel';
    if (lower.includes('airline') || lower.includes('flight')) return 'airline';
    return 'destination';
  }

  generateSampleReviews(userRequest) {
    // In production, this would fetch actual reviews from APIs
    const reviews = [
      'Amazing experience! The service was outstanding.',
      'Beautiful location with great amenities.',
      'Staff was very helpful and friendly.',
      'Some noise issues but overall good value.',
      'Excellent breakfast and clean rooms.',
      'Limited parking but close to attractions.',
      'Would recommend to friends and family.',
      'Great for the price point.'
    ];

    return reviews.join(' | ');
  }

  /**
   * Analyze reviews
   */
  async analyzeReviews(userRequest) {
    const startTime = Date.now();
    Logger.agentLog(this.name, 'Starting review analysis', { userRequest });

    try {
      const reviewDetails = this.extractReviewDetails(userRequest);

      const prompt = PromptTemplate.fromTemplate(PROMPTS.reviews.template);
      const formattedPrompt = await prompt.format({
        subject: reviewDetails.subject,
        type: reviewDetails.type,
        reviewsSummary: reviewDetails.reviewsSummary
      });

      const response = await this.model.invoke(formattedPrompt);
      const analysis = this.parseAnalysis(response.content);

      const duration = Date.now() - startTime;
      Logger.agentLog(this.name, 'Review analysis completed', {
        subject: reviewDetails.subject,
        sentiment: analysis.sentiment || 'unknown',
        duration: `${duration}ms`
      });

      return analysis;
    } catch (error) {
      Logger.error(`${this.name} failed`, { error: error.message });
      throw error;
    }
  }

  /**
   * Parse analysis from LLM response
   */
  parseAnalysis(responseText) {
    try {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          subject: parsed.subject || 'Unknown',
          overallRating: parsed.overallRating || '4.0/5',
          strengths: parsed.strengths || [],
          weaknesses: parsed.weaknesses || [],
          sentiment: parsed.sentiment || 'positive',
          reviewCount: parsed.reviewCount || 0,
          recommendation: parsed.recommendation || 'Recommended',
          summary: parsed.summary || responseText,
          raw: false
        };
      }

      return {
        subject: 'Unknown',
        overallRating: '0/5',
        strengths: [],
        weaknesses: [],
        sentiment: 'neutral',
        reviewCount: 0,
        recommendation: responseText,
        summary: responseText,
        raw: true
      };
    } catch (error) {
      Logger.warn('Error parsing reviews', { error: error.message });
      return {
        subject: 'Unknown',
        overallRating: '0/5',
        strengths: [],
        weaknesses: [],
        sentiment: 'neutral',
        reviewCount: 0,
        recommendation: responseText,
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
export const reviewerAgent = new ReviewerAgent();

/**
 * Main reviewer executor function
 * @param {string} userRequest - User's review analysis request
 * @returns {Promise<Object>} Review analysis and recommendations
 */
export async function reviewerAgentExecutor(userRequest) {
  const agent = new ReviewerAgent();
  return await agent.analyzeReviews(userRequest);
}

export default reviewerAgent;
