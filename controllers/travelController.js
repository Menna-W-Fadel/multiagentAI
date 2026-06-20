// controllers/travelController.js - Main travel request controller
import { runSupervisor } from '../agents/supervisorAgent.js';
import { plannerAgentExecutor } from '../agents/plannerAgent.js';
import { flightAgentExecutor } from '../agents/flightAgent.js';
import { hotelAgentExecutor } from '../agents/hotelAgent.js';
import { reviewerAgentExecutor } from '../agents/reviewerAgent.js';
import Logger from '../utils/logger.js';
import { Formatter } from '../utils/formatter.js';

/**
 * Agent executors mapping
 */
const agentExecutors = {
  planning: plannerAgentExecutor,
  flight: flightAgentExecutor,
  hotel: hotelAgentExecutor,
  reviews: reviewerAgentExecutor
};

/**
 * Main travel request handler
 */
export async function processTravelRequest(req, res) {
  const { userRequest } = req.body;

  if (!userRequest || userRequest.trim() === '') {
    return res.status(400).json({
      success: false,
      error: 'User request is required'
    });
  }

  Logger.info('Processing travel request', { userRequest });

  try {
    // Run supervisor to determine which agents to execute
    const result = await runSupervisor(userRequest, agentExecutors);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: result.error || 'Supervisor processing failed',
        timestamp: result.timestamp
      });
    }

    // Format response
    const formattedResponse = Formatter.formatTravelResponse(
      result.supervisorDecision,
      result.agentResults
    );

    Logger.info('Travel request completed successfully', {
      agents: Object.keys(result.agentResults),
      timestamp: formattedResponse.timestamp
    });

    return res.json({
      success: true,
      data: formattedResponse,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    Logger.error('Travel request processing failed', { error: error.message });
    return res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
}

/**
 * Health check endpoint
 */
export async function healthCheck(req, res) {
  return res.json({
    success: true,
    status: 'ok',
    timestamp: new Date().toISOString(),
    agents: Object.keys(agentExecutors)
  });
}

/**
 * Get available agents
 */
export async function getAvailableAgents(req, res) {
  return res.json({
    success: true,
    agents: [
      {
        name: 'planning',
        description: 'Creates travel itineraries and day-by-day plans'
      },
      {
        name: 'flight',
        description: 'Searches and compares flight options'
      },
      {
        name: 'hotel',
        description: 'Finds and recommends hotels'
      },
      {
        name: 'reviews',
        description: 'Analyzes reviews and provides insights'
      }
    ],
    timestamp: new Date().toISOString()
  });
}

export default {
  processTravelRequest,
  healthCheck,
  getAvailableAgents
};
