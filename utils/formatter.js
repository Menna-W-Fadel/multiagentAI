// utils/formatter.js - Response formatting utilities

export class Formatter {
  static formatTravelResponse(supervisorDecision, agentResults) {
    return {
      timestamp: new Date().toISOString(),
      supervisorDecision: {
        selectedAgents: supervisorDecision.selectedAgents || [],
        reasoning: supervisorDecision.reasoning || 'No reasoning provided'
      },
      agents: agentResults || {},
      summary: this.generateSummary(agentResults)
    };
  }

  static generateSummary(agentResults) {
    const summaries = [];

    if (agentResults.flight) {
      summaries.push(`✈️ Flight Options: ${agentResults.flight.count || 0} options found`);
    }

    if (agentResults.hotel) {
      summaries.push(`🏨 Hotel Options: ${agentResults.hotel.count || 0} options found`);
    }

    if (agentResults.reviews) {
      summaries.push(`⭐ Reviews: ${agentResults.reviews.summary || 'Analyzed'}`);
    }

    if (agentResults.planning) {
      summaries.push(`📅 Itinerary: ${agentResults.planning.days || 0} days planned`);
    }

    return summaries.join(' | ');
  }

  static formatError(agentName, error) {
    return {
      success: false,
      agent: agentName,
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }

  static formatAgentResult(agentName, result, metadata = {}) {
    return {
      agent: agentName,
      result,
      metadata: {
        executedAt: new Date().toISOString(),
        ...metadata
      }
    };
  }
}

export default Formatter;
