# QUICKSTART - Multi-Agent Travel Assistant

## 🚀 Get Started in 5 Minutes

### Step 1: Install Dependencies (1 min)
```bash
npm install
```

### Step 2: Configure API Key (1 min)
```bash
cp .env.example .env
# Edit .env with your OpenAI API key
```

Example `.env`:
```env
LLM_PROVIDER=openai
OPENAI_API_KEY=sk-your-key-here
OPENAI_MODEL=gpt-4
PORT=5000
NODE_ENV=development
```

### Step 3: Start Server (1 min)
```bash
npm start
```

You should see:
```
🚀 Multi-Agent Travel Assistant Server Started
📍 Server Running At | url: http://localhost:5000
```

### Step 4: Open Browser (1 min)
```
http://localhost:5000
```

### Step 5: Test It (1 min)
Type in the chat: `"Plan me a trip to Paris"`

Done! 🎉

---

## 📝 What Just Happened?

1. **You**: Typed "Plan me a trip to Paris"
2. **Supervisor**: Used AI to decide which agents needed to run
3. **Agents**: Ran in parallel or sequence to gather information
   - Flight agent searched flights
   - Hotel agent found hotels
   - Planning agent created itinerary
   - Reviews agent analyzed destination
4. **Results**: Displayed beautifully in the UI

---

## 🎯 Try These Examples

Copy & paste into the chat:

1. **Full Trip Planning**
   ```
   Plan a 7-day trip to Tokyo with flights, hotels, and detailed itinerary
   ```

2. **Just Flights**
   ```
   Find the cheapest flights to New York
   ```

3. **Just Hotels**
   ```
   Show me luxury 5-star hotels in Barcelona with good reviews
   ```

4. **Reviews Only**
   ```
   Tell me about reviews for Paris hotels
   ```

5. **Complex Trip**
   ```
   Plan a 2-week adventure in Thailand with budget accommodations, direct flights, and cultural activities
   ```

---

## 🔧 Development Mode

Want to see detailed logs and auto-reload?

```bash
npm run dev
```

This enables:
- ✅ File watching (auto-reload on changes)
- ✅ Detailed console logs
- ✅ Debug information

---

## 📊 Check System Status

### Health Check
```bash
curl http://localhost:5000/api/health
```

### Available Agents
```bash
curl http://localhost:5000/api/travel/agents
```

### Test API
```bash
curl -X POST http://localhost:5000/api/travel/process \
  -H "Content-Type: application/json" \
  -d '{"userRequest":"Plan a trip to Paris"}'
```

---

## 🎨 UI Features

Once running, explore:

- **Dark/Light Mode**: Click moon icon 🌙
- **Chat Interface**: Type your travel request
- **Activity Panel**: See supervisor decisions
- **Agent Log**: Track which agents are running
- **Results Display**: View structured outputs
- **Mobile Responsive**: Works on phones too

---

## ⚙️ Key Files to Know

| File | Purpose |
|------|---------|
| `index.js` | Server entry point |
| `agents/*.js` | Individual agents |
| `services/openai.js` | LLM configuration |
| `ui/index.html` | Web interface |
| `ui/app.js` | Frontend logic |
| `.env` | Configuration (create this) |

---

## 🚨 Troubleshooting

### Error: "API key not found"
```bash
# Check if .env exists
ls -la .env

# Check if key is set
cat .env | grep OPENAI_API_KEY
```

### Error: "Cannot find module"
```bash
npm install
```

### Error: "Port 5000 already in use"
Edit `.env`:
```env
PORT=5001
```

### Error: "LLM service unavailable"
- Verify API key is correct
- Check internet connection
- Try different model in `.env`

---

## 📚 Learn More

### Documentation Files
- `README.md` - Full documentation
- `API.md` - API reference
- `ARCHITECTURE.md` - System design
- `SETUP.md` - Detailed setup guide

### Key Concepts to Understand

1. **Supervisor Agent**: Makes intelligent routing decisions
   - No hardcoded keywords
   - Uses LLM to understand requests
   - Decides which agents to run

2. **Specialized Agents**: Each handles one task
   - Flight Agent: Search flights
   - Hotel Agent: Find hotels
   - Planning Agent: Create itineraries
   - Reviews Agent: Analyze feedback

3. **LangChain Integration**: AI framework
   - PromptTemplate: Structured prompts
   - ChatOpenAI: LLM interaction
   - invoke(): Execute chains

---

## 🎓 Next Steps

### 1. Explore the Code
```
Read: agents/supervisorAgent.js
Understand: How supervisor makes decisions
```

### 2. Customize Prompts
```
Edit: services/prompts.js
Improve: Agent behavior with better prompts
```

### 3. Add New Agent
```
Create: agents/customAgent.js
Pattern: Follow existing agent structure
```

### 4. Enhance UI
```
Edit: ui/style.css
Update: ui/app.js for new features
```

### 5. Deploy to Production
```
See: SETUP.md for deployment options
Docker, Heroku, or cloud platforms
```

---

## 💡 Pro Tips

### 1. Use Detailed Requests
```
❌ Bad: "trip"
✅ Good: "Plan a 7-day luxury trip to Paris with flights and 5-star hotels"
```

### 2. Check Agent Status
Watch the Activity Panel to see:
- Which supervisor decision was made
- Which agents are running
- Execution timeline

### 3. Enable Debug Logging
```env
LOG_LEVEL=debug
```

Then restart server to see detailed logs.

### 4. Test Individual Agents
Use curl to test each endpoint:
```bash
# Test travel endpoint
curl -X POST http://localhost:5000/api/travel/process ...
```

### 5. Monitor Performance
- Check response times in UI
- Watch console for execution time
- Optimize with parallel execution

---

## 🔐 Security Notes

⚠️ **IMPORTANT:**
- Never commit `.env` file
- Never share API keys
- Always use environment variables
- Rotate keys regularly

✅ **Do:**
- Store keys in `.env`
- Use `.env.example` as template
- Keep keys secret
- Use production API keys in production

---

## 🎉 You're Ready!

Everything is set up. Now:

1. ✅ Start the server
2. ✅ Open the UI
3. ✅ Ask about travel
4. ✅ See AI work

**Problems?** Check `SETUP.md` for detailed troubleshooting.

**Want to learn?** Read `ARCHITECTURE.md` for deep dive.

**Need API info?** Check `API.md` for complete reference.

---

## 🚀 System Highlights

What makes this system special:

1. **LLM-Based Routing**
   - No hardcoded keyword matching
   - Intelligent request understanding
   - Scalable agent discovery

2. **Production Ready**
   - Error handling
   - Comprehensive logging
   - Structured responses
   - Clean architecture

3. **Modern UI**
   - Glassmorphism design
   - Dark/light theme
   - Responsive layout
   - Real-time status

4. **Modular Design**
   - Independent agents
   - Easy to extend
   - Clear separation of concerns
   - Reusable components

5. **Performance**
   - Parallel agent execution
   - Sequential when needed
   - Fast responses
   - Optimized architecture

---

## 📞 Quick Commands Reference

```bash
# Start server (production)
npm start

# Start server (development with auto-reload)
npm run dev

# Install dependencies
npm install

# Check health
curl http://localhost:5000/api/health

# List agents
curl http://localhost:5000/api/travel/agents

# Test API
curl -X POST http://localhost:5000/api/travel/process \
  -H "Content-Type: application/json" \
  -d '{"userRequest":"Plan a trip to Paris"}'
```

---

## 🎊 What's Next?

Now that you have it running:

1. **Explore**: Try different travel requests
2. **Understand**: Read the agent code
3. **Customize**: Modify prompts for better results
4. **Extend**: Add new agents for other services
5. **Deploy**: Put it live on the internet

---

**Enjoy your Multi-Agent Travel Assistant! ✈️🌍**

For more information, see the documentation files in the project root.
