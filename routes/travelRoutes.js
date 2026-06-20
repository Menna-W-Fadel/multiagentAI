// routes/travelRoutes.js - Express routes for travel assistant
import express from 'express';
import {
  processTravelRequest,
  healthCheck,
  getAvailableAgents
} from '../controllers/travelController.js';

const router = express.Router();

/**
 * POST /api/travel/process
 * Main endpoint to process travel requests
 */
router.post('/process', processTravelRequest);

/**
 * GET /api/travel/health
 * Health check endpoint
 */
router.get('/health', healthCheck);

/**
 * GET /api/travel/agents
 * Get list of available agents
 */
router.get('/agents', getAvailableAgents);

export default router;
