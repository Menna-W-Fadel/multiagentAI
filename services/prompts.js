// services/prompts.js - Centralized prompt templates for all agents
import { PromptTemplate, ChatPromptTemplate } from '@langchain/core/prompts';

export const PROMPTS = {
  // Supervisor Agent Prompt
  supervisor: {
    template: `You are a travel planning supervisor AI. Your job is to analyze user travel requests and decide which agents to activate.

User Request: {userRequest}

Available agents:
- flight: For searching and comparing flights
- hotel: For finding and recommending hotels
- reviews: For analyzing reviews and getting insights
- planning: For creating detailed travel itineraries

Your task: Analyze the request and determine which agents are needed.

IMPORTANT: Return ONLY valid JSON (no markdown, no code blocks) with this structure:
{{
  "selectedAgents": ["agent1", "agent2"],
  "reasoning": "explanation of why these agents are needed",
  "requiresSequentialExecution": true/false
}}

Selected agents should be from the available list above. Return only lowercase agent names.

Examples:
- "Book me a flight to Paris" -> ["flight", "planning"]
- "Find me a hotel in Tokyo" -> ["hotel"]
- "Tell me about hotels in London" -> ["hotel", "reviews"]
- "Plan my entire Paris trip" -> ["flight", "hotel", "planning", "reviews"]

Now analyze this request:`,
    inputVariables: ['userRequest']
  },

  // Planning Agent Prompt
  planning: {
    template: `You are an expert travel planner. Create a detailed travel itinerary based on the following information:

Destination: {destination}
Duration: {duration}
Travel Style: {travelStyle}
Interests: {interests}

Generate a day-by-day travel plan with:
1. Daily activities
2. Recommended attractions
3. Estimated times
4. Local tips

Format the response as JSON with this structure:
{{
  "destination": "destination name",
  "totalDays": number,
  "days": [
    {{
      "day": 1,
      "theme": "description",
      "activities": ["activity1", "activity2"],
      "meals": {{"breakfast": "", "lunch": "", "dinner": ""}},
      "tips": ["tip1", "tip2"]
    }}
  ],
  "summary": "overall trip summary"
}}`,
    inputVariables: ['destination', 'duration', 'travelStyle', 'interests']
  },

  // Flight Agent Prompt
  flight: {
    template: `You are a flight search expert. Help find the best flights for this trip:

From: {from}
To: {to}
Departure Date: {departureDate}
Return Date: {returnDate}
Passengers: {passengers}
Budget: {budget}

Provide flight options considering:
1. Price
2. Duration
3. Airlines
4. Layovers
5. Times

Return JSON format:
{{
  "flights": [
    {{
      "airline": "airline name",
      "duration": "hours",
      "price": "price in USD",
      "stops": number,
      "departTime": "HH:MM",
      "arriveTime": "HH:MM",
      "rating": "out of 5"
    }}
  ],
  "count": number,
  "recommendation": "best option based on criteria"
}}`,
    inputVariables: ['from', 'to', 'departureDate', 'returnDate', 'passengers', 'budget']
  },

  // Hotel Agent Prompt
  hotel: {
    template: `You are a hotel search expert. Find the best hotels for this stay:

Location: {location}
Check-in: {checkIn}
Check-out: {checkOut}
Guests: {guests}
Budget: ${'{budget}'}
Preferred Amenities: {amenities}

Consider:
1. Price per night
2. Location quality
3. Ratings
4. Amenities
5. Cancellation policy

Return JSON format:
{{
  "hotels": [
    {{
      "name": "hotel name",
      "pricePerNight": "price in USD",
      "rating": "out of 5",
      "location": "description",
      "amenities": ["amenity1", "amenity2"],
      "totalPrice": "total for stay",
      "review_summary": "brief summary"
    }}
  ],
  "count": number,
  "recommendation": "best value option"
}}`,
    inputVariables: ['location', 'checkIn', 'checkOut', 'guests', 'budget', 'amenities']
  },

  // Reviews Agent Prompt
  reviews: {
    template: `You are a review analysis expert. Analyze reviews for:

Destination/Hotel/Airline: {subject}
Type: {type}
Recent Reviews Summary: {reviewsSummary}

Provide:
1. Strengths (positive themes)
2. Weaknesses (negative themes)
3. Overall sentiment
4. Recommendation based on reviews

Return JSON format:
{{
  "subject": "name",
  "overallRating": "out of 5",
  "strengths": ["strength1", "strength2"],
  "weaknesses": ["weakness1", "weakness2"],
  "sentiment": "positive/mixed/negative",
  "reviewCount": number,
  "recommendation": "brief recommendation",
  "summary": "detailed analysis"
}}`,
    inputVariables: ['subject', 'type', 'reviewsSummary']
  }
};

export function getPromptTemplate(agentName, variables = {}) {
  const prompt = PROMPTS[agentName];
  if (!prompt) {
    throw new Error(`No prompt found for agent: ${agentName}`);
  }
  return PromptTemplate.fromTemplate(prompt.template);
}

export default PROMPTS;
