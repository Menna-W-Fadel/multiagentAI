// agents/supervisorAgent.js - Supervisor Agent with LLM-based dynamic routing
import { ChatPromptTemplate, PromptTemplate } from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';
import llmService from '../services/openai.js';
import Logger from '../utils/logger.js';
import { PROMPTS } from '../services/prompts.js';

export class SupervisorAgent {
  constructor() {
    this.model = llmService.getModel();
    this.name = 'SupervisorAgent';
  }

  /**
   * Make LLM-based routing decision
   * Determines which agents should be activated based on user request
   */
  async makeDecision(userRequest) {
    const startTime = Date.now();
    Logger.supervisorLog('Making routing decision', { userRequest });

    try {
      const decisionPrompt = PROMPTS.supervisor.template;

      // Create prompt with user request
      const prompt = PromptTemplate.fromTemplate(decisionPrompt);
      const formattedPrompt = await prompt.format({ userRequest });

      // Invoke LLM for decision
      const response = await this.model.invoke(formattedPrompt);
      const responseText = response.content;

      // Parse JSON response
      let decision = this.parseDecision(responseText);

      const duration = Date.now() - startTime;
      Logger.supervisorLog('Decision made', {
        selectedAgents: decision.selectedAgents,
        duration: `${duration}ms`,
        requiresSequential: decision.requiresSequentialExecution
      });

      return decision;
    } catch (error) {
      Logger.error('Supervisor decision failed', { error: error.message });
      throw error;
    }
  }

  /**
   * Parse LLM response to extract agent decisions
   */
  parseDecision(responseText) {
    try {
      // Try to extract JSON from response
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          selectedAgents: parsed.selectedAgents || [],
          reasoning: parsed.reasoning || 'No reasoning provided',
          requiresSequentialExecution: parsed.requiresSequentialExecution !== false
        };
      }

      // If no JSON found, log warning and return empty decision
      Logger.warn('Could not parse supervisor decision', { response: responseText });
      return {
        selectedAgents: [],
        reasoning: 'Failed to parse decision',
        requiresSequentialExecution: false
      };
    } catch (error) {
      Logger.error('Error parsing supervisor decision', { error: error.message });
      return {
        selectedAgents: [],
        reasoning: 'Error parsing decision',
        requiresSequentialExecution: false
      };
    }
  }

  /**
   * Validate selected agents
   */
  validateAgents(selectedAgents) {
    const validAgents = ['flight', 'hotel', 'reviews', 'planning'];
    return selectedAgents.filter(agent =>
      validAgents.includes(agent.toLowerCase())
    );
  }

  /**
   * Get name of this agent
   */
  getName() {
    return this.name;
  }
}

// Create singleton instance
export const supervisorAgent = new SupervisorAgent();

/**
 * Main supervisor function - orchestrates agent execution
 * @param {string} userRequest - The user's travel request
 * @param {Object} agents - Available agents to execute
 * @returns {Promise<Object>} Combined results from executed agents
 */
export async function runSupervisor(userRequest, agents) {
  Logger.supervisorLog('Supervisor starting', { userRequest });

  const supervisor = new SupervisorAgent();

  try {
    // Step 1: Make decision on which agents to run
    const decision = await supervisor.makeDecision(userRequest);

    // Step 2: Validate selected agents
    const validatedAgents = supervisor.validateAgents(decision.selectedAgents);
    Logger.supervisorLog('Validated agents', {
      requested: decision.selectedAgents,
      validated: validatedAgents
    });

    // Step 3: Prepare agent execution
    const agentResults = {};
    let executionOrder = validatedAgents;

    // Step 4: Execute agents
    Logger.supervisorLog('Starting agent execution', {
      agents: validatedAgents,
      sequential: decision.requiresSequentialExecution
    });

    if (decision.requiresSequentialExecution || !process.env.ENABLE_PARALLEL_EXECUTION) {
      // Sequential execution
      for (const agentName of executionOrder) {
        if (agents[agentName]) {
          try {
            Logger.supervisorLog(`Executing agent sequentially: ${agentName}`);
            const result = await agents[agentName](userRequest);
            agentResults[agentName] = result;
            Logger.supervisorLog(`Agent ${agentName} completed`);
          } catch (error) {
            Logger.error(`Agent ${agentName} failed`, { error: error.message });
            agentResults[agentName] = { error: error.message };
          }
        }
      }
    } else {
      // Parallel execution
      Logger.supervisorLog('Executing agents in parallel');
      const promises = validatedAgents.map(agentName => {
        if (agents[agentName]) {
          return agents[agentName](userRequest)
            .then(result => ({ agentName, result }))
            .catch(error => ({ agentName, error }));
        }
        return Promise.resolve({ agentName, result: null });
      });

      const results = await Promise.all(promises);
      results.forEach(({ agentName, result, error }) => {
        if (error) {
          Logger.error(`Agent ${agentName} failed`, { error: error.message });
          agentResults[agentName] = { error: error.message };
        } else {
          agentResults[agentName] = result;
        }
      });
    }

    Logger.supervisorLog('All agents completed', {
      completedAgents: Object.keys(agentResults)
    });

    return {
      success: true,
      supervisorDecision: decision,
      agentResults,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    Logger.error('Supervisor failed', { error: error.message });
    return {
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
}

export default supervisorAgent;
