# Architecture Documentation - Multi-Agent Travel Assistant

## System Overview

This is a production-ready multi-agent AI system that intelligently routes user requests to specialized agents for travel planning. The system uses LLM-based routing (no hardcoded conditions) and modular agent architecture.

```
User Request
    ↓
[Express Server]
    ↓
[Supervisor Agent - LLM-Based Routing]
    ↓
Dynamic Agent Selection
    ↓
Parallel/Sequential Execution
    ↓
Result Aggregation
    ↓
Formatted Response
    ↓
UI Display
```

---

## Core Components

### 1. Supervisor Agent (The Brain)

**File:** `agents/supervisorAgent.js`

**Key Responsibility:** Dynamic routing without hardcoded conditions

**How It Works:**
```
Input: User Request
  ↓
LLM Analysis (using PromptTemplate)
  ↓
Decision Generation (structured JSON)
  ↓
Agent Validation
  ↓
Output: Agent List + Reasoning
```

**Why It's Special:**
- ✅ No `if(request.includes("flight"))` conditions
- ✅ Pure LLM-based decision making
- ✅ Understands context and nuance
- ✅ Scalable (add agents without code changes)
- ✅ Provides reasoning for decisions

**Example Decision:**
```javascript
{
  selectedAgents: ["flight", "hotel", "planning"],
  reasoning: "User requested flights, hotels, and a complete trip plan",
  requiresSequentialExecution: false
}
```

**Code Pattern:**
```javascript
const decision = await supervisor.makeDecision(userRequest);
// LLM queries: "Based on this request, which agents are needed?"
// Returns structured decision
// Validates agent names
// Orchestrates execution
```

### 2. Specialized Agents

Each agent is independent and reusable.

#### Planning Agent (`agents/plannerAgent.js`)
- Creates detailed itineraries
- Suggests attractions
- Generates day-by-day plans
- Extracts travel details from requests

#### Flight Agent (`agents/flightAgent.js`)
- Searches flights
- Compares options
- Evaluates prices and duration
- Extracts flight parameters

#### Hotel Agent (`agents/hotelAgent.js`)
- Searches hotels
- Filters by criteria
- Recommends options
- Extracts hotel parameters

#### Reviews Agent (`agents/reviewerAgent.js`)
- Analyzes reviews
- Summarizes feedback
- Detects patterns
- Provides recommendations

**Agent Pattern:**
```javascript
class Agent {
  async execute(userRequest) {
    // 1. Extract parameters from request
    const params = this.extract(userRequest);
    
    // 2. Create LLM prompt
    const prompt = PromptTemplate.fromTemplate(PROMPTS.agent);
    
    // 3. Invoke LLM
    const response = await this.model.invoke(prompt);
    
    // 4. Parse response
    const result = this.parse(response.content);
    
    // 5. Return structured output
    return result;
  }
}
```

### 3. LLM Service (`services/openai.js`)

**Responsibilities:**
- Initialize LLM models (OpenAI/Gemini)
- Handle API communication
- Manage model configuration
- Error handling

**Key Features:**
```javascript
class LLMService {
  // Initialize model (OpenAI or Gemini)
  initializeModel()
  
  // Invoke with messages
  async invoke(messages)
  
  // Invoke with prompt templates
  async invokeWithPrompt(prompt, variables)
  
  // Get singleton instance
  getModel()
}
```

**Usage Pattern:**
```javascript
const response = await llmService.invoke(messages);
const content = response.content;
```

### 4. Prompt Templates (`services/prompts.js`)

Centralized prompt management for all agents.

**Structure:**
```javascript
PROMPTS = {
  supervisor: {
    template: "...",
    inputVariables: ["userRequest"]
  },
  planning: {
    template: "...",
    inputVariables: ["destination", "duration", ...]
  },
  // ... more prompts
}
```

**Design Benefits:**
- Centralized version control
- Easy to test and iterate
- Clear prompt structure
- Variable substitution
- Reusable across agents

### 5. Express Routes (`routes/travelRoutes.js`)

**Endpoints:**
- `POST /api/travel/process` - Main processing
- `GET /api/travel/health` - Health check
- `GET /api/travel/agents` - List agents

### 6. Controllers (`controllers/travelController.js`)

Request handling and response formatting:
```javascript
// Main handler
async processTravelRequest(req, res)

// Health check
async healthCheck(req, res)

// List agents
async getAvailableAgents(req, res)
```

### 7. Utilities

#### Logger (`utils/logger.js`)
```javascript
Logger.info()      // Info level
Logger.debug()     // Debug level
Logger.warn()      // Warning level
Logger.error()     // Error level
Logger.agentLog()  // Agent-specific
Logger.supervisorLog()  // Supervisor-specific
```

#### Formatter (`utils/formatter.js`)
```javascript
Formatter.formatTravelResponse()
Formatter.formatError()
Formatter.formatAgentResult()
Formatter.generateSummary()
```

---

## Execution Flow

### 1. Request Arrives
```
POST /api/travel/process
{
  "userRequest": "Plan me a Paris trip"
}
```

### 2. Controller Processing
```javascript
// processTravelRequest() in controller
const userRequest = req.body.userRequest;
const result = await runSupervisor(userRequest, agentExecutors);
```

### 3. Supervisor Decision
```javascript
// In supervisorAgent.js
const decision = await supervisor.makeDecision(userRequest);
// Returns: { selectedAgents: [...], reasoning: "..." }
```

### 4. Agent Selection
```javascript
const validatedAgents = supervisor.validateAgents(decision.selectedAgents);
// Ensures only valid agent names are used
```

### 5. Agent Execution
**Sequential:**
```javascript
for (const agentName of validatedAgents) {
  const result = await agents[agentName](userRequest);
  agentResults[agentName] = result;
}
```

**Parallel:**
```javascript
const promises = validatedAgents.map(agentName =>
  agents[agentName](userRequest)
);
const results = await Promise.all(promises);
```

### 6. Result Aggregation
```javascript
{
  success: true,
  supervisorDecision: decision,
  agentResults: {
    flight: {...},
    hotel: {...},
    planning: {...}
  },
  timestamp: "..."
}
```

### 7. Response Formatting
```javascript
const formatted = Formatter.formatTravelResponse(
  decision,
  agentResults
);
res.json({ success: true, data: formatted });
```

---

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         User Request                             │
│                  "Plan a Paris trip"                            │
└────────────────────────────┬────────────────────────────────────┘
                             ↓
┌─────────────────────────────────────────────────────────────────┐
│                      Express Server                              │
│                  POST /api/travel/process                        │
└────────────────────────────┬────────────────────────────────────┘
                             ↓
┌─────────────────────────────────────────────────────────────────┐
│                    Travel Controller                             │
│            processTravelRequest(req, res)                        │
└────────────────────────────┬────────────────────────────────────┘
                             ↓
┌─────────────────────────────────────────────────────────────────┐
│                  Supervisor Agent                                │
│    (LLM-based decision: which agents to run)                    │
│  Decision: ["flight", "hotel", "planning"]                      │
└────────────────────────────┬────────────────────────────────────┘
                             ↓
                    ┌────────┴────────┐
                    ↓                 ↓
        ┌──────────────────┐  ┌──────────────────┐
        │  Flight Agent    │  │   Hotel Agent    │
        │  (Parallel)      │  │   (Parallel)     │
        └────────┬─────────┘  └────────┬─────────┘
                 ↓                     ↓
        ┌──────────────────┐  ┌──────────────────┐
        │  Plan Agent      │
        │ (Sequential)     │
        └────────┬─────────┘
                 ↓
┌─────────────────────────────────────────────────────────────────┐
│                   Result Aggregation                             │
│  { flight: {...}, hotel: {...}, planning: {...} }              │
└────────────────────────────┬────────────────────────────────────┘
                             ↓
┌─────────────────────────────────────────────────────────────────┐
│                  Response Formatting                             │
│        Formatter.formatTravelResponse()                          │
└────────────────────────────┬────────────────────────────────────┘
                             ↓
┌─────────────────────────────────────────────────────────────────┐
│                    JSON Response                                 │
│              { success: true, data: {...} }                     │
└────────────────────────────┬────────────────────────────────────┘
                             ↓
┌─────────────────────────────────────────────────────────────────┐
│                   Frontend UI                                    │
│          Display supervisor decision & results                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## Key Design Patterns

### 1. Supervisor Pattern
```javascript
supervisor.makeDecision()      // Get routing decision
supervisor.validateAgents()    // Validate agent selection
runSupervisor()               // Orchestrate execution
```

### 2. Agent Pattern
```javascript
class Agent {
  extract()        // Extract parameters
  execute()        // Run agent logic
  parse()          // Parse responses
  validate()       // Validate output
}
```

### 3. Service Locator
```javascript
// Single LLM service instance
const llmService = new LLMService();
// Used by all agents
```

### 4. Chain Pattern (LangChain)
```javascript
const chain = prompt
  .pipe(model)
  .pipe(parser);

const result = await chain.invoke(input);
```

### 5. Formatter Pattern
```javascript
// Consistent response format
Formatter.formatTravelResponse(decision, results)
Formatter.formatError(agentName, error)
```

---

## LLM Integration

### LangChain Components Used

1. **PromptTemplate**
   ```javascript
   const prompt = PromptTemplate.fromTemplate(
     "Template: {variable}"
   );
   ```

2. **ChatPromptTemplate**
   ```javascript
   const prompt = ChatPromptTemplate.fromMessages([
     ["system", "system message"],
     ["human", "user message"]
   ]);
   ```

3. **StringOutputParser**
   ```javascript
   const parser = new StringOutputParser();
   ```

4. **invoke() Method**
   ```javascript
   const response = await model.invoke(input);
   ```

5. **Pipe Pattern**
   ```javascript
   const chain = prompt.pipe(model).pipe(parser);
   ```

---

## Error Handling Strategy

### Multi-Level Approach

1. **Supervisor Level**
   ```javascript
   try {
     const decision = await supervisor.makeDecision();
   } catch (error) {
     return { success: false, error: error.message };
   }
   ```

2. **Agent Level**
   ```javascript
   try {
     const result = await agent(request);
   } catch (error) {
     results[agentName] = { error: error.message };
     // Continue with other agents
   }
   ```

3. **Service Level**
   ```javascript
   try {
     const response = await llmService.invoke();
   } catch (error) {
     logger.error('LLM error', error);
     throw error;
   }
   ```

4. **Express Level**
   ```javascript
   app.use((err, req, res, next) => {
     logger.error('Server error', err);
     res.status(500).json({ success: false, error: '...' });
   });
   ```

### Graceful Degradation
- If one agent fails, others continue
- Return partial results
- Include error information
- Log all failures
- Notify user of issues

---

## Performance Optimization

### 1. Parallel Execution
```javascript
// Execute independent agents in parallel
const results = await Promise.all([
  agents.flight(request),
  agents.hotel(request)
]);
```

### 2. Sequential When Needed
```javascript
// Execute dependent agents sequentially
const flight = await agents.flight(request);
const planning = await agents.planning(flight);
```

### 3. Caching (Future)
```javascript
// Cache supervisor decisions
const cached = cache.get(normalizedRequest);
if (cached) return cached;
```

### 4. Response Streaming
```javascript
// Stream responses as they complete
res.write(JSON.stringify(flight));
res.write(JSON.stringify(hotel));
res.end();
```

---

## Scalability Considerations

### Adding New Agents
1. Create agent file in `agents/`
2. Add prompt template in `services/prompts.js`
3. Implement executor function
4. Supervisor automatically discovers it

### Multiple LLM Providers
```javascript
// Easy provider switching
if (provider === 'openai') {
  // Use OpenAI
}
if (provider === 'gemini') {
  // Use Gemini
}
```

### Horizontal Scaling
- Stateless design
- Load balancer friendly
- Session/state in database (if needed)
- Distributed caching

### Vertical Scaling
- Node.js clustering
- Worker threads for heavy operations
- Connection pooling

---

## Testing Strategy

### Unit Tests
- Test individual agents
- Test utility functions
- Test formatters

### Integration Tests
- Test supervisor routing
- Test agent execution
- Test full workflow

### E2E Tests
- Test complete flow
- Test UI interactions
- Test error cases

---

## Security Considerations

1. **API Key Protection**
   ```javascript
   // Never commit .env
   // Validate API keys
   // Use environment variables
   ```

2. **Input Validation**
   ```javascript
   if (!userRequest || userRequest.trim() === '') {
     return res.status(400).json({error: 'Invalid input'});
   }
   ```

3. **Error Messages**
   ```javascript
   // Don't expose sensitive data
   // Log full errors internally
   // Return safe messages to client
   ```

4. **Rate Limiting**
   ```javascript
   // Implement per IP
   // Implement per API key
   // Protect against abuse
   ```

---

## Deployment Architecture

### Development
```
Local Machine
    ↓
npm run dev
    ↓
http://localhost:5000
```

### Production
```
┌─────────────────────────────────────┐
│         Load Balancer              │
└─────────────────────────────────────┘
              ↓
    ┌─────────┴─────────┐
    ↓                   ↓
┌────────────────┐  ┌────────────────┐
│  App Server 1  │  │  App Server 2  │
└────────────────┘  └────────────────┘
    ↓                   ↓
    └─────────┬─────────┘
              ↓
      ┌─────────────────┐
      │  Cache Layer    │
      └─────────────────┘
              ↓
      ┌─────────────────┐
      │  LLM APIs       │
      └─────────────────┘
```

---

## Monitoring & Logging

### Logging Levels
- **DEBUG**: Detailed execution flow
- **INFO**: Important events
- **WARN**: Potential issues
- **ERROR**: Failures

### Key Metrics
- Request count
- Response time
- Agent execution time
- Error rate
- API usage

### Example Logs
```
[2024-01-15T10:30:45.123Z] [INFO] [SUPERVISOR] Making routing decision
[2024-01-15T10:30:46.456Z] [INFO] [AGENT: FlightAgent] Starting flight search
[2024-01-15T10:30:48.789Z] [INFO] [SUPERVISOR] Decision made | agents: flight, hotel
[2024-01-15T10:30:52.012Z] [INFO] All agents completed
```

---

## Future Enhancements

1. **Database Integration**
   - Store conversation history
   - Cache results
   - User preferences

2. **Advanced Features**
   - Multi-turn conversations
   - User context retention
   - Preference learning

3. **Extended Agents**
   - Weather agent
   - Currency agent
   - Activity recommendation agent
   - Car rental agent

4. **Frontend Enhancements**
   - Real-time streaming
   - Agent visualization
   - Performance metrics
   - Dark/light theme persistence

5. **Backend Improvements**
   - GraphQL API
   - WebSocket support
   - Message queuing
   - Database caching

---

## Configuration Reference

### Environment Variables
```env
# LLM Provider
LLM_PROVIDER=openai

# API Keys
OPENAI_API_KEY=sk-...
GOOGLE_API_KEY=...

# Server
PORT=5000
NODE_ENV=development

# Features
LOG_LEVEL=info
ENABLE_PARALLEL_EXECUTION=true
```

### Application Settings
```javascript
// In index.js
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';
```

---

## Conclusion

This architecture provides:
- ✅ **Modularity**: Independent, reusable agents
- ✅ **Scalability**: Easy to add agents and features
- ✅ **Robustness**: Comprehensive error handling
- ✅ **Intelligence**: LLM-based routing (not hardcoded)
- ✅ **Performance**: Parallel execution support
- ✅ **Maintainability**: Clean code structure
- ✅ **Production-Ready**: Logging, validation, formatting

The system is ready for production deployment with proper configuration and monitoring.

---

**Last Updated:** January 2024
**Architecture Version:** 1.0.0
