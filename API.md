# API Documentation - Multi-Agent Travel Assistant

## Base URL
```
http://localhost:5000
```

## Authentication
Currently, the API does not require authentication. For production, implement API key authentication.

---

## Endpoints

### 1. Process Travel Request
Process a user travel request and execute appropriate agents.

**Endpoint:** `POST /api/travel/process`

**Description:** Main endpoint that routes the request to the Supervisor Agent, which decides which specialized agents to execute.

**Request Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "userRequest": "Plan me a trip to Paris for 7 days with flights and hotels"
}
```

**Request Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| userRequest | string | Yes | Natural language travel request |

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "timestamp": "2024-01-15T10:30:45.123Z",
    "supervisorDecision": {
      "selectedAgents": ["flight", "hotel", "planning", "reviews"],
      "reasoning": "User requested a complete trip plan with flights, hotels, and itinerary",
      "requiresSequentialExecution": true
    },
    "agents": {
      "flight": {
        "flights": [
          {
            "airline": "Air France",
            "duration": "7 hours",
            "price": "450",
            "stops": 0,
            "departTime": "10:00",
            "arriveTime": "22:00",
            "rating": "4.5"
          }
        ],
        "count": 3,
        "recommendation": "Air France offers the best value"
      },
      "hotel": {
        "hotels": [
          {
            "name": "Le Marais Hotel",
            "pricePerNight": "150",
            "rating": "4.8",
            "location": "Central Paris",
            "amenities": ["wifi", "breakfast", "gym"],
            "totalPrice": "1050",
            "review_summary": "Excellent location and service"
          }
        ],
        "count": 5,
        "recommendation": "Le Marais Hotel - best location"
      },
      "reviews": {
        "subject": "Paris Hotels",
        "overallRating": "4.6/5",
        "strengths": ["Great locations", "Clean rooms", "Friendly staff"],
        "weaknesses": ["Expensive breakfast", "Limited parking"],
        "sentiment": "positive",
        "reviewCount": 1250,
        "recommendation": "Highly recommended destination",
        "summary": "Overall positive sentiment with excellent reviews"
      },
      "planning": {
        "destination": "Paris",
        "totalDays": 7,
        "days": [
          {
            "day": 1,
            "theme": "Arrival and Louvre Museum",
            "activities": ["Arrive at airport", "Check-in", "Louvre Museum tour"],
            "meals": {"breakfast": "Hotel", "lunch": "Café de Flore", "dinner": "Bistro"},
            "tips": ["Get metro pass", "Book Louvre ahead"]
          }
        ],
        "summary": "7-day Paris adventure covering major attractions"
      }
    },
    "summary": "✈️ Flight Options: 3 options found | 🏨 Hotel Options: 5 options found | ⭐ Reviews: Analyzed | 📅 Itinerary: 7 days planned"
  },
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

**Error Response (400 - Bad Request):**
```json
{
  "success": false,
  "error": "User request is required"
}
```

**Error Response (500 - Server Error):**
```json
{
  "success": false,
  "error": "Internal server error occurred",
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

**Response Schema:**
```typescript
interface TravelResponse {
  success: boolean;
  data?: {
    timestamp: string;
    supervisorDecision: {
      selectedAgents: string[];
      reasoning: string;
      requiresSequentialExecution: boolean;
    };
    agents: {
      flight?: FlightResult;
      hotel?: HotelResult;
      reviews?: ReviewsResult;
      planning?: PlanningResult;
    };
    summary: string;
  };
  error?: string;
  timestamp: string;
}
```

**Example cURL:**
```bash
curl -X POST http://localhost:5000/api/travel/process \
  -H "Content-Type: application/json" \
  -d '{
    "userRequest": "Plan a trip to Paris"
  }'
```

**Example JavaScript/Fetch:**
```javascript
const response = await fetch('/api/travel/process', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    userRequest: 'Plan me a trip to Paris'
  })
});

const result = await response.json();
console.log(result);
```

**Example Python/Requests:**
```python
import requests

response = requests.post(
  'http://localhost:5000/api/travel/process',
  json={'userRequest': 'Plan a trip to Paris'}
)

data = response.json()
print(data)
```

---

### 2. Get Available Agents
Retrieve information about all available agents.

**Endpoint:** `GET /api/travel/agents`

**Description:** Get a list of all available agents and their descriptions.

**Success Response (200):**
```json
{
  "success": true,
  "agents": [
    {
      "name": "planning",
      "description": "Creates travel itineraries and day-by-day plans"
    },
    {
      "name": "flight",
      "description": "Searches and compares flight options"
    },
    {
      "name": "hotel",
      "description": "Finds and recommends hotels"
    },
    {
      "name": "reviews",
      "description": "Analyzes reviews and provides insights"
    }
  ],
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

**Example cURL:**
```bash
curl http://localhost:5000/api/travel/agents
```

---

### 3. Health Check
Check if the server is running and healthy.

**Endpoint:** `GET /api/health`

**Description:** Simple health check endpoint to verify server status.

**Success Response (200):**
```json
{
  "success": true,
  "status": "Server running",
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

**Example cURL:**
```bash
curl http://localhost:5000/api/health
```

---

### 4. Travel Health Check
Detailed health check for travel endpoints.

**Endpoint:** `GET /api/travel/health`

**Success Response (200):**
```json
{
  "success": true,
  "status": "ok",
  "agents": ["flight", "hotel", "reviews", "planning"],
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

---

## Agent Response Schemas

### Flight Agent Response
```json
{
  "flights": [
    {
      "airline": "string",
      "duration": "string (hours)",
      "price": "string (USD)",
      "stops": "number",
      "departTime": "string (HH:MM)",
      "arriveTime": "string (HH:MM)",
      "rating": "string (out of 5)"
    }
  ],
  "count": "number",
  "recommendation": "string",
  "raw": "boolean",
  "parseError": "boolean (optional)"
}
```

### Hotel Agent Response
```json
{
  "hotels": [
    {
      "name": "string",
      "pricePerNight": "string (USD)",
      "rating": "string (out of 5)",
      "location": "string",
      "amenities": ["string"],
      "totalPrice": "string (USD)",
      "review_summary": "string"
    }
  ],
  "count": "number",
  "recommendation": "string",
  "raw": "boolean",
  "parseError": "boolean (optional)"
}
```

### Reviews Agent Response
```json
{
  "subject": "string",
  "overallRating": "string (out of 5)",
  "strengths": ["string"],
  "weaknesses": ["string"],
  "sentiment": "string (positive|mixed|negative)",
  "reviewCount": "number",
  "recommendation": "string",
  "summary": "string",
  "raw": "boolean",
  "parseError": "boolean (optional)"
}
```

### Planning Agent Response
```json
{
  "destination": "string",
  "totalDays": "number",
  "days": [
    {
      "day": "number",
      "theme": "string",
      "activities": ["string"],
      "meals": {
        "breakfast": "string",
        "lunch": "string",
        "dinner": "string"
      },
      "tips": ["string"]
    }
  ],
  "summary": "string",
  "raw": "boolean",
  "parseError": "boolean (optional)"
}
```

---

## Supervisor Agent Decision Making

The Supervisor Agent uses LLM-based routing to decide which agents to activate:

**Decision Logic:**
1. Analyze user request
2. Query LLM for agent selection
3. Return structured decision
4. Validate against available agents
5. Execute selected agents

**Example Decision Process:**

```
User Request: "I want to fly to Tokyo and find a hotel"

↓

Supervisor Analysis:
- Keywords detected: "fly", "Tokyo", "hotel"
- LLM output: Needs flight search + hotel search

↓

Decision:
{
  "selectedAgents": ["flight", "hotel"],
  "reasoning": "User needs flights to Tokyo and hotel accommodation",
  "requiresSequentialExecution": false
}

↓

Execution: Parallel execution of flight and hotel agents
```

---

## Error Handling

### Error Codes
| Code | Meaning | Solution |
|------|---------|----------|
| 400 | Bad Request | Check request parameters |
| 404 | Not Found | Check endpoint URL |
| 500 | Server Error | Check server logs |
| 503 | Service Unavailable | Check API keys |

### Error Response Format
```json
{
  "success": false,
  "error": "Descriptive error message",
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

### Common Errors
```json
// Missing API key
{
  "success": false,
  "error": "API key not found. Check .env file"
}

// LLM service unavailable
{
  "success": false,
  "error": "LLM service unavailable. Check API key validity"
}

// Agent execution failed
{
  "success": false,
  "error": "Agent execution failed",
  "agents": {
    "flight": { "error": "Could not fetch flights" }
  }
}
```

---

## Rate Limiting

Current implementation has no rate limiting. For production:

```javascript
// Recommended: Use express-rate-limit
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

---

## Best Practices

### Request Handling
```javascript
// ✅ Good: Natural language requests
"Plan a 10-day trip to Paris with flights and hotels"

// ✅ Good: Specific requests
"Find luxury hotels in Tokyo under $200/night with reviews"

// ❌ Avoid: Vague requests
"trip"

// ❌ Avoid: Multiple unrelated requests
"Tell me a joke and find flights to Paris"
```

### Response Processing
```javascript
// Always check success flag
if (response.success) {
  // Process results
  const agents = response.data.agents;
} else {
  // Handle error
  console.error(response.error);
}
```

### Error Handling
```javascript
try {
  const response = await fetch('/api/travel/process', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userRequest })
  });
  
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  
  const data = await response.json();
  
  if (!data.success) {
    throw new Error(data.error);
  }
  
  // Process data
} catch (error) {
  console.error('Error:', error);
}
```

---

## Performance Considerations

### Request Timeout
- Default: 30 seconds
- Agents run in parallel when possible
- Sequential execution when dependencies exist

### Response Time
Typical response times:
- Supervisor decision: ~2-3 seconds
- Single agent: ~3-5 seconds
- Multiple agents (parallel): ~5-8 seconds
- Full trip planning: ~8-12 seconds

### Optimization Tips
1. Use parallel execution (default)
2. Provide detailed requests for better routing
3. Cache results for similar requests
4. Monitor API usage

---

## Testing Examples

### Test Case 1: Simple Flight Search
```bash
curl -X POST http://localhost:5000/api/travel/process \
  -H "Content-Type: application/json" \
  -d '{"userRequest":"Find flights to New York"}'
```

### Test Case 2: Complete Trip
```bash
curl -X POST http://localhost:5000/api/travel/process \
  -H "Content-Type: application/json" \
  -d '{"userRequest":"Plan a 5-day trip to Barcelona with flights, hotels, and itinerary"}'
```

### Test Case 3: Reviews Only
```bash
curl -X POST http://localhost:5000/api/travel/process \
  -H "Content-Type: application/json" \
  -d '{"userRequest":"Show me reviews for London hotels"}'
```

---

## Webhook Support (Future)

Webhooks for long-running requests will be supported in future versions:

```json
{
  "userRequest": "...",
  "webhook": "https://example.com/callback"
}
```

---

## Changelog

### Version 1.0.0 (Current)
- ✅ LLM-based supervisor routing
- ✅ 5 specialized agents
- ✅ Modern web UI
- ✅ Error handling
- ✅ Logging system
- ✅ Parallel/sequential execution

### Planned Features
- [ ] Webhook support
- [ ] Request caching
- [ ] Rate limiting
- [ ] Authentication
- [ ] API versioning
- [ ] Database integration

---

## Support

For API issues:
1. Check this documentation
2. Review error messages
3. Check server logs
4. Verify configuration
5. Test with simple requests

---

**Last Updated:** January 2024
**API Version:** 1.0.0
