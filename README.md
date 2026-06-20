# Multi-Agent Travel Assistant System

A comprehensive, production-ready multi-agent AI system built with Node.js, Express, and LangChain that intelligently routes user requests to specialized agents for travel planning, flight searches, hotel recommendations, and review analysis.

## 🎯 Key Features

### Architecture
- **LLM-Based Supervisor Agent**: Uses AI to dynamically route requests to appropriate agents (not hardcoded keywords)
- **Specialized Agents**: Modular, independent agents for different tasks
- **Parallel & Sequential Execution**: Flexible execution strategies
- **Production-Ready**: Error handling, logging, and structured responses
- **Modern UI**: Glassmorphism design with dark/light mode

### Agents
1. **Supervisor Agent** (MOST IMPORTANT)
   - Analyzes user requests with LLM
   - Decides which agents to activate dynamically
   - Orchestrates agent execution
   - Combines results

2. **Planning Agent**
   - Creates detailed travel itineraries
   - Suggests attractions and schedules
   - Generates day-by-day plans

3. **Flight Agent**
   - Searches and compares flights
   - Evaluates price, duration, airlines
   - Recommends best options

4. **Hotel Agent**
   - Searches hotels
   - Filters by budget, location, ratings, amenities
   - Returns recommendations

5. **Reviews Agent**
   - Analyzes reviews
   - Summarizes feedback
   - Provides insights and recommendations

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn
- OpenAI API key or Google Gemini API key

### Installation

1. **Clone/Extract the project**
```bash
cd multi-agent-travel-assistant
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment**
```bash
cp .env.example .env
```

Edit `.env` and add your API keys:
```env
# OpenAI
LLM_PROVIDER=openai
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4

# Or Google Gemini
# LLM_PROVIDER=gemini
# GOOGLE_API_KEY=your_google_api_key

PORT=5000
NODE_ENV=development
```

4. **Start the server**
```bash
npm start
```

Server runs at: `http://localhost:5000`

5. **Development mode** (with auto-reload)
```bash
npm run dev
```

## 📋 Project Structure

```
travel-agent/
├── agents/                      # Agent implementations
│   ├── supervisorAgent.js      # Main routing agent
│   ├── plannerAgent.js         # Travel planning
│   ├── flightAgent.js          # Flight search
│   ├── hotelAgent.js           # Hotel search
│   └── reviewerAgent.js        # Reviews analysis
│
├── services/
│   ├── openai.js              # LLM service
│   └── prompts.js             # Prompt templates
│
├── routes/
│   └── travelRoutes.js        # API routes
│
├── controllers/
│   └── travelController.js    # Request handlers
│
├── utils/
│   ├── logger.js              # Logging utility
│   └── formatter.js           # Response formatting
│
├── ui/                        # Frontend UI
│   ├── index.html            # Main page
│   ├── style.css             # Modern styling
│   └── app.js                # Frontend logic
│
├── index.js                   # Server entry point
├── package.json              # Dependencies
├── .env.example              # Environment template
└── README.md                 # This file
```

## 🔌 API Endpoints

### POST /api/travel/process
Process a travel request

**Request:**
```json
{
  "userRequest": "Plan me a trip to Paris"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "supervisorDecision": {
      "selectedAgents": ["flight", "hotel", "planning"],
      "reasoning": "User requested a complete trip plan"
    },
    "agents": {
      "flight": { ...flight data... },
      "hotel": { ...hotel data... },
      "planning": { ...itinerary data... }
    },
    "summary": "✈️ Flight Options | 🏨 Hotel Options | 📅 Itinerary"
  }
}
```

### GET /api/travel/agents
Get available agents

**Response:**
```json
{
  "success": true,
  "agents": [
    { "name": "planning", "description": "..." },
    { "name": "flight", "description": "..." },
    { "name": "hotel", "description": "..." },
    { "name": "reviews", "description": "..." }
  ]
}
```

### GET /api/travel/health
Health check

## 🧠 How It Works

### Flow Diagram
```
User Request
    ↓
Supervisor Agent (LLM-Based Decision)
    ↓
Agent Selection (Dynamic, not hardcoded)
    ↓
Parallel/Sequential Execution
    ↓
Results Combination
    ↓
Formatted Response
    ↓
UI Display
```

### Supervisor Decision Process

The supervisor uses LLM to analyze requests:

```javascript
// Example decision logic
{
  "selectedAgents": ["flight", "hotel", "planning"],
  "reasoning": "User requested flights, hotels, and a complete itinerary",
  "requiresSequentialExecution": true
}
```

**Key Points:**
- NO hardcoded conditions like `if(request.includes("flight"))`
- Pure LLM-based routing using prompts
- Returns structured JSON decisions
- Validates against available agents

## 🎨 Frontend Features

### UI Highlights
- **Glassmorphism Design**: Modern frosted glass effect cards
- **Dark/Light Mode**: Toggle theme with local storage
- **Responsive Design**: Mobile-friendly layout
- **Real-time Status**: Monitor agent execution
- **Agent Activity Log**: See which agents are running
- **Execution Timeline**: Track operation timing
- **Chat Interface**: Conversation-style interaction
- **Results Display**: Organized agent outputs

### Interactions
- Type travel requests
- Sample queries for quick testing
- Real-time status updates
- Dark/light theme toggle
- Responsive on all devices

## 🔧 Configuration

### Environment Variables
```env
# LLM Provider (openai or gemini)
LLM_PROVIDER=openai

# OpenAI
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4

# Google Gemini (alternative)
GOOGLE_API_KEY=...
GOOGLE_MODEL=gemini-pro

# Server
PORT=5000
NODE_ENV=development

# Features
LOG_LEVEL=info
ENABLE_PARALLEL_EXECUTION=true
```

## 📝 Usage Examples

### Example 1: Full Trip Planning
```
User: "Plan me a 5-day trip to Tokyo with flights and hotels"

Supervisor Decision:
- Agents: flight, hotel, planning, reviews
- Reasoning: Complete trip request requires all agents

Results:
- Flight options from origin to Tokyo
- Hotel recommendations in Tokyo
- Reviews of hotels and destination
- Day-by-day itinerary
```

### Example 2: Just Hotels
```
User: "Find me a luxury hotel in Paris"

Supervisor Decision:
- Agents: hotel, reviews
- Reasoning: Hotel search with reviews

Results:
- Hotel options matching criteria
- Review analysis
```

### Example 3: Flight Search
```
User: "What flights are available to New York?"

Supervisor Decision:
- Agents: flight
- Reasoning: Simple flight search

Results:
- Flight options
- Recommendations
```

## 🚀 Advanced Features

### Parallel vs Sequential Execution
```javascript
// Controlled by ENABLE_PARALLEL_EXECUTION env var
// Supervisor decides execution strategy

// Parallel (when agents are independent)
const results = await Promise.all([
  agents.flight(),
  agents.hotel()
]);

// Sequential (when order matters)
const flight = await agents.flight();
const planning = await agents.planning(flight);
```

### Error Handling
```javascript
// Graceful fallback if agent fails
try {
  const result = await agent(request);
} catch (error) {
  agentResults[agent] = { error: error.message };
  // Continue with other agents
}
```

### Logging
```javascript
Logger.supervisorLog('Decision made', { agents: [...] });
Logger.agentLog('FlightAgent', 'Execution completed');
Logger.error('Agent failed', { error: '...' });
```

## 🧪 Testing

### Test the API
```bash
# Using curl
curl -X POST http://localhost:5000/api/travel/process \
  -H "Content-Type: application/json" \
  -d '{"userRequest":"Plan a trip to Paris"}'

# Using the UI
# Visit http://localhost:5000 and use the chat interface
```

### Sample Requests
1. "Plan my Paris vacation for a week"
2. "Find flights to Tokyo next month"
3. "Show me luxury hotels in Barcelona"
4. "What reviews are available for London hotels?"
5. "Complete trip planner for Thailand"

## 📊 Response Examples

### Agent Response Structure

**Flight Agent:**
```json
{
  "flights": [...],
  "count": 5,
  "recommendation": "Best value option...",
  "raw": false
}
```

**Hotel Agent:**
```json
{
  "hotels": [...],
  "count": 10,
  "recommendation": "Best hotel...",
  "raw": false
}
```

**Planning Agent:**
```json
{
  "destination": "Paris",
  "totalDays": 7,
  "days": [...],
  "summary": "Trip overview"
}
```

**Reviews Agent:**
```json
{
  "subject": "Paris",
  "overallRating": "4.5/5",
  "strengths": [...],
  "weaknesses": [...],
  "sentiment": "positive",
  "recommendation": "..."
}
```

## 🔐 Security Considerations

- API keys stored in `.env` (not committed)
- Input validation on all endpoints
- Error messages don't expose sensitive data
- CORS configured appropriately
- Rate limiting recommended for production

## 📈 Performance Tips

1. **Parallel Execution**: Enable for independent agents
2. **Caching**: Implement result caching for common queries
3. **Connection Pooling**: Use for database connections
4. **Load Balancing**: Deploy multiple instances in production

## 🐛 Debugging

### Enable Debug Logging
```env
LOG_LEVEL=debug
```

### Check Server Logs
```bash
npm run dev  # Shows all logs in development
```

### Check UI Console
- Open browser DevTools (F12)
- Check Console tab for client-side errors

## 📚 Code Examples

### Creating a Custom Agent

```javascript
// agents/customAgent.js
export async function customAgentExecutor(userRequest) {
  const agent = new CustomAgent();
  return await agent.execute(userRequest);
}

export class CustomAgent {
  async execute(userRequest) {
    Logger.agentLog('CustomAgent', 'Started');
    try {
      const result = await this.process(userRequest);
      return result;
    } catch (error) {
      Logger.error('CustomAgent failed', { error: error.message });
      throw error;
    }
  }
}
```

### Using the LLM Service

```javascript
import llmService from '../services/openai.js';

const response = await llmService.invoke(userRequest);
const content = response.content;
```

## 🔄 Supervisor Implementation

The Supervisor is the core of this system. It doesn't use hardcoded keywords but instead queries the LLM:

```javascript
// Make LLM-based decision
const decision = await supervisor.makeDecision(userRequest);

// Returns:
{
  "selectedAgents": ["flight", "hotel", "planning"],
  "reasoning": "User wants complete trip planning...",
  "requiresSequentialExecution": true
}
```

This is production-ready because:
- ✅ Dynamic routing based on LLM understanding
- ✅ No hardcoded conditions
- ✅ Scalable to new agents
- ✅ Handles complex requests
- ✅ Provides reasoning for decisions

## 🚀 Deployment

### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

### Environment for Production
```env
LLM_PROVIDER=openai
OPENAI_API_KEY=sk-...
NODE_ENV=production
PORT=5000
LOG_LEVEL=info
```

## 📄 License

MIT License - Feel free to use this project

## 🤝 Contributing

Contributions welcome! Feel free to:
- Add new agents
- Improve UI
- Optimize performance
- Add features

## 📞 Support

For issues or questions:
1. Check the logs
2. Review error messages
3. Verify API keys
4. Check environment variables

## 🎓 Learning Resources

### LangChain Concepts Used
- ChatPromptTemplate
- PromptTemplate
- StringOutputParser
- Model chaining with pipe()
- invoke() method

### Architecture Patterns
- Supervisor pattern for agent coordination
- Modular agent design
- Separation of concerns
- Async/await patterns

---

**Built with ❤️ using Node.js, Express, and LangChain**
