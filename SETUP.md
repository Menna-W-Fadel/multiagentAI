# Setup Instructions - Multi-Agent Travel Assistant

## Complete Setup Guide

### Step 1: Prerequisites Check

Before starting, ensure you have:
- **Node.js**: Version 16 or higher
  ```bash
  node --version  # Should be v16+
  npm --version   # Should be 7+
  ```
- **API Key**: OpenAI API key (recommended) or Google Gemini key

### Step 2: Get API Keys

#### Option A: OpenAI (Recommended)
1. Go to https://platform.openai.com/api-keys
2. Create a new API key
3. Copy the key (starts with `sk-`)
4. Keep it secret - never share or commit it

#### Option B: Google Gemini
1. Go to https://makersuite.google.com/app/apikey
2. Create a new API key
3. Copy the key
4. Keep it secret

### Step 3: Install Dependencies

```bash
# Navigate to project directory
cd travel-agent

# Install all dependencies
npm install

# Verify installation
npm list --depth=0
```

Expected output should show:
```
├── express@4.18.2
├── cors@2.8.5
├── dotenv@16.3.1
├── @langchain/core@...
├── @langchain/openai@...
└── langchain@0.1.28
```

### Step 4: Configure Environment

1. Copy the example file:
```bash
cp .env.example .env
```

2. Edit `.env` with your favorite text editor:

**For OpenAI:**
```env
LLM_PROVIDER=openai
OPENAI_API_KEY=sk-your-actual-key-here
OPENAI_MODEL=gpt-4
PORT=5000
NODE_ENV=development
LOG_LEVEL=info
ENABLE_PARALLEL_EXECUTION=true
```

**For Google Gemini:**
```env
LLM_PROVIDER=gemini
GOOGLE_API_KEY=your-actual-key-here
GOOGLE_MODEL=gemini-pro
PORT=5000
NODE_ENV=development
LOG_LEVEL=info
ENABLE_PARALLEL_EXECUTION=true
```

### Step 5: Start the Server

#### Development Mode (with auto-reload):
```bash
npm run dev
```

#### Production Mode:
```bash
npm start
```

You should see:
```
[timestamp] [INFO] 🚀 Multi-Agent Travel Assistant Server Started
[timestamp] [INFO] 📍 Server Running At | url: http://localhost:5000
```

### Step 6: Access the Application

1. Open your browser
2. Go to: http://localhost:5000
3. You should see the modern travel assistant UI

### Step 7: Test the System

1. In the chat interface, try one of these:
   - "Plan me a trip to Paris for 7 days"
   - "Find flights to Tokyo"
   - "Show me hotels in Barcelona"

2. Watch the:
   - **Activity Panel**: See supervisor decisions
   - **Agent Activity**: Which agents are running
   - **Results**: Display from each agent

## 🔧 Troubleshooting

### Issue: "Cannot find module '@langchain/openai'"
**Solution**: Run `npm install` again
```bash
npm install
```

### Issue: "API key not found" error
**Solution**: 
1. Check `.env` file exists
2. Verify API key is correctly copied
3. Make sure no extra spaces in `.env`

### Issue: "Connection refused" on startup
**Solution**:
1. Check if port 5000 is already in use
2. Change PORT in `.env`: `PORT=5001`
3. Try a different port if needed

### Issue: LLM returning empty responses
**Solution**:
1. Check API key validity
2. Verify LLM_PROVIDER matches your key type
3. Check API rate limits not exceeded
4. Try with different model

### Issue: UI not loading
**Solution**:
1. Check server is running (no errors)
2. Hard refresh browser (Ctrl+F5)
3. Check browser console for errors (F12)
4. Clear browser cache

## 📊 Monitoring

### View Logs
The application logs all activities. Watch the terminal output:
- Supervisor decisions
- Agent executions
- Errors and warnings
- Response times

### Debug Mode
Enable detailed logging:
```env
LOG_LEVEL=debug
```

Then restart with:
```bash
npm run dev
```

## 🧪 Testing Endpoints

### Using curl

**Test API health:**
```bash
curl http://localhost:5000/api/health
```

**Test a travel request:**
```bash
curl -X POST http://localhost:5000/api/travel/process \
  -H "Content-Type: application/json" \
  -d '{"userRequest":"Plan a trip to Paris"}'
```

**Get available agents:**
```bash
curl http://localhost:5000/api/travel/agents
```

### Using the Web UI
1. Navigate to http://localhost:5000
2. Type a travel request
3. Click Send
4. Watch the agents work
5. View results below

## 📝 Sample Requests for Testing

Copy and paste these into the UI:

1. **Full Trip Planning**
   ```
   I want to plan a complete 10-day trip to London with flights, hotels, and a detailed itinerary
   ```

2. **Flight Search Only**
   ```
   Find me the best flights to Tokyo from New York next month
   ```

3. **Hotel Search**
   ```
   Show me luxury hotels in Paris with good reviews
   ```

4. **Reviews Analysis**
   ```
   Tell me about the reviews for hotels in Barcelona
   ```

5. **Budget Trip**
   ```
   Plan a budget-friendly 5-day trip to Thailand
   ```

## 🚀 Production Deployment

### For Heroku:
```bash
# Create Procfile
echo "web: node index.js" > Procfile

# Set environment on Heroku
heroku config:set OPENAI_API_KEY=sk-...
heroku config:set LLM_PROVIDER=openai
heroku config:set NODE_ENV=production

# Deploy
git push heroku main
```

### For Docker:
```bash
# Build image
docker build -t travel-assistant .

# Run container
docker run -p 5000:5000 \
  -e OPENAI_API_KEY=sk-... \
  -e LLM_PROVIDER=openai \
  travel-assistant
```

## 📚 Project Structure Quick Reference

```
├── agents/           ← Agent implementations (core logic)
├── services/         ← LLM and utility services
├── routes/           ← API route definitions
├── controllers/      ← Request handlers
├── utils/            ← Helper functions
├── ui/               ← Frontend files
├── index.js          ← Server entry point
├── package.json      ← Dependencies
├── .env              ← Configuration (DON'T COMMIT)
└── README.md         ← Documentation
```

## 💡 Next Steps

After successful setup:

1. **Explore the code**: Review how agents work
2. **Customize prompts**: Edit `services/prompts.js`
3. **Add new agents**: Create in `agents/` folder
4. **Enhance UI**: Modify `ui/` files
5. **Deploy**: Follow production guide

## ❓ Common Questions

**Q: Can I use different LLM providers?**
A: Yes! Currently supports OpenAI and Gemini. Add more in `services/openai.js`

**Q: How do I add a new agent?**
A: Create a new file in `agents/` following the existing pattern, then add to supervisor's available agents list.

**Q: Can I run multiple instances?**
A: Yes, use different PORT values or deploy with load balancing.

**Q: How do I disable parallel execution?**
A: Set `ENABLE_PARALLEL_EXECUTION=false` in `.env`

**Q: What's the rate limit?**
A: Depends on your API plan. Check your API provider's documentation.

## 🎉 Success Checklist

- [ ] Node.js installed (v16+)
- [ ] Dependencies installed (`npm install`)
- [ ] `.env` file created with API key
- [ ] Server starts without errors (`npm start`)
- [ ] Can access http://localhost:5000
- [ ] Can type and send a message
- [ ] Supervisor makes decisions
- [ ] Agents execute and return results
- [ ] Results display in UI

## 📞 Need Help?

1. Check this guide again
2. Review error messages in terminal
3. Check browser console (F12)
4. Look at README.md for more info
5. Check environment variables are correct

---

**You're all set! Enjoy your Multi-Agent Travel Assistant! 🚀**
