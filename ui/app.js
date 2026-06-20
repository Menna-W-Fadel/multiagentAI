// ui/app.js - Frontend application logic

const API_BASE_URL = '/api/travel';
let conversationHistory = [];
let isProcessing = false;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
  initializeTheme();
  setupEventListeners();
  logStatus('Application initialized');
});

/**
 * Initialize theme (dark/light mode)
 */
function initializeTheme() {
  const savedTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon();
}

/**
 * Toggle theme
 */
document.getElementById('themeToggle')?.addEventListener('click', () => {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);
  updateThemeIcon();
});

function updateThemeIcon() {
  const theme = document.documentElement.getAttribute('data-theme');
  const icon = document.querySelector('.theme-icon');
  if (icon) {
    icon.textContent = theme === 'light' ? '🌙' : '☀️';
  }
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
  const userInput = document.getElementById('userInput');
  const sendButton = document.getElementById('sendButton');

  // Send on button click
  sendButton?.addEventListener('click', sendMessage);

  // Send on Enter (Ctrl/Cmd + Enter for multiline)
  userInput?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });
}

/**
 * Set sample query
 */
function setSampleQuery(query) {
  const input = document.getElementById('userInput');
  if (input) {
    input.value = query;
    input.focus();
  }
}

/**
 * Send message to server
 */
async function sendMessage() {
  const userInput = document.getElementById('userInput');
  const message = userInput?.value.trim();

  if (!message) return;

  if (isProcessing) {
    alert('Already processing a request. Please wait...');
    return;
  }

  // Add user message to UI
  addMessageToUI('user', message);
  conversationHistory.push({ role: 'user', content: message });

  // Clear input
  userInput.value = '';

  // Show loading state
  showLoadingState();
  isProcessing = true;
  updateStatusIndicator('processing', 'Processing...');

  try {
    // Send to backend
    const response = await fetch(`${API_BASE_URL}/process`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userRequest: message })
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const result = await response.json();

    if (result.success) {
      // Display supervisor decision
      displaySupervisorDecision(result.data.supervisorDecision);

      // Display agent results
      displayAgentResults(result.data.agents);

      // Add assistant response
      addMessageToUI('assistant', 'Processing complete! Check the results below.');
      
      updateStatusIndicator('ready', 'Ready');
    } else {
      showError(result.error || 'Unknown error occurred');
      updateStatusIndicator('error', 'Error');
    }
  } catch (error) {
    console.error('Error:', error);
    showError(`Error: ${error.message}`);
    updateStatusIndicator('error', 'Error');
  } finally {
    hideLoadingState();
    isProcessing = false;
  }
}

/**
 * Display supervisor decision
 */
function displaySupervisorDecision(decision) {
  const supervisorStatus = document.getElementById('supervisorStatus');
  if (!supervisorStatus) return;

  const agents = decision.selectedAgents || [];
  const reasoning = decision.reasoning || 'No reasoning provided';

  const html = `
    <div class="supervisor-decision">
      <p><strong>Agents Selected:</strong> ${agents.length > 0 ? agents.join(', ').toUpperCase() : 'None'}</p>
      <p><strong>Reasoning:</strong> ${reasoning}</p>
    </div>
  `;

  supervisorStatus.innerHTML = html;
  logStatus(`Supervisor selected agents: ${agents.join(', ')}`);
}

/**
 * Display agent results
 */
function displayAgentResults(agents) {
  const resultsSection = document.getElementById('resultsSection');
  if (!resultsSection) return;

  resultsSection.style.display = 'block';

  // Clear previous results
  document.getElementById('flightResult').style.display = 'none';
  document.getElementById('hotelResult').style.display = 'none';
  document.getElementById('reviewsResult').style.display = 'none';
  document.getElementById('planningResult').style.display = 'none';

  // Display flight results
  if (agents.flight) {
    displayFlightResults(agents.flight);
  }

  // Display hotel results
  if (agents.hotel) {
    displayHotelResults(agents.hotel);
  }

  // Display reviews results
  if (agents.reviews) {
    displayReviewsResults(agents.reviews);
  }

  // Display planning results
  if (agents.planning) {
    displayPlanningResults(agents.planning);
  }

  // Update agent activity log
  updateAgentActivityLog(Object.keys(agents));
}

function createDetailsSection(title, contentHtml, open = true) {
  return `
    <details class="detail-block" ${open ? 'open' : ''}>
      <summary>${title}</summary>
      <div class="detail-content">${contentHtml}</div>
    </details>
  `;
}

function formatArrayItems(items) {
  if (!items || items.length === 0) return '<span class="detail-empty">None</span>';
  return `<ul>${items.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
}

function formatKeyValueList(data) {
  if (!data || Object.keys(data).length === 0) return '<span class="detail-empty">No details</span>';
  return `<div class="detail-keyvalues">${Object.entries(data).map(([key, value]) => {
    if (Array.isArray(value)) {
      return `<div><strong>${escapeHtml(key)}:</strong> ${formatArrayItems(value)}</div>`;
    }
    return `<div><strong>${escapeHtml(key)}:</strong> ${escapeHtml(String(value))}</div>`;
  }).join('')}</div>`;
}

/**
 * Display flight results
 */
function displayFlightResults(data) {
  const flightResult = document.getElementById('flightResult');
  const flightContent = document.getElementById('flightContent');

  if (!data.error && data.flights && data.flights.length > 0) {
    let html = '';
    html += `<div class="result-section">`;

    html += `<p><strong>Total Flights:</strong> ${data.flights.length}</p>`;
    if (data.recommendation) {
      html += `<p><strong>Recommendation:</strong> ${escapeHtml(data.recommendation)}</p>`;
    }

    const flightDetails = data.flights.map((flight, index) => {
      return `
        <div class="detail-card">
          <h5>#${index + 1} ${escapeHtml(flight.airline || 'Flight Option')}</h5>
          <p>💰 Price: $${escapeHtml(flight.price || 'N/A')}</p>
          <p>⏱️ Duration: ${escapeHtml(flight.duration || 'N/A')}</p>
          <p>✈️ Stops: ${escapeHtml(String(flight.stops || 0))}</p>
          <p>🕒 ${escapeHtml(flight.departTime || 'N/A')} → ${escapeHtml(flight.arriveTime || 'N/A')}</p>
          <p>⭐ Rating: ${escapeHtml(String(flight.rating || 'N/A'))}/5</p>
        </div>
      `;
    }).join('');

    html += createDetailsSection('View flight options', flightDetails, true);
    html += '</div>';

    flightContent.innerHTML = html;
    flightResult.style.display = 'block';
    logStatus(`✈️ Flight agent: ${data.flights.length} options found`);
  } else if (data.error) {
    flightContent.innerHTML = `<p style="color: #ef4444;">Error: ${escapeHtml(data.error)}</p>`;
    flightResult.style.display = 'block';
  }
}

/**
 * Display hotel results
 */
function displayHotelResults(data) {
  const hotelResult = document.getElementById('hotelResult');
  const hotelContent = document.getElementById('hotelContent');

  if (!data.error && data.hotels && data.hotels.length > 0) {
    let html = '';
    html += `<div class="result-section">`;
    html += `<p><strong>Total Hotels:</strong> ${data.hotels.length}</p>`;
    if (data.recommendation) {
      html += `<p><strong>Recommendation:</strong> ${escapeHtml(data.recommendation)}</p>`;
    }

    const hotelDetails = data.hotels.map((hotel, index) => {
      return `
        <div class="detail-card">
          <h5>#${index + 1} ${escapeHtml(hotel.name || 'Hotel Option')}</h5>
          <p>💰 Price per night: $${escapeHtml(hotel.pricePerNight || 'N/A')}</p>
          <p>📍 Location: ${escapeHtml(hotel.location || 'N/A')}</p>
          <p>⭐ Rating: ${escapeHtml(hotel.rating || 'N/A')}/5</p>
          <p>🛎️ Amenities: ${hotel.amenities && hotel.amenities.length > 0 ? escapeHtml(hotel.amenities.join(', ')) : 'N/A'}</p>
          <p>🧾 Total price: ${escapeHtml(hotel.totalPrice || 'N/A')}</p>
          <p>📝 Review summary: ${escapeHtml(hotel.review_summary || 'N/A')}</p>
        </div>
      `;
    }).join('');

    html += createDetailsSection('View hotel options', hotelDetails, true);
    html += '</div>';

    hotelContent.innerHTML = html;
    hotelResult.style.display = 'block';
    logStatus(`🏨 Hotel agent: ${data.hotels.length} options found`);
  } else if (data.error) {
    hotelContent.innerHTML = `<p style="color: #ef4444;">Error: ${escapeHtml(data.error)}</p>`;
    hotelResult.style.display = 'block';
  }
}

/**
 * Display reviews results
 */
function displayReviewsResults(data) {
  const reviewsResult = document.getElementById('reviewsResult');
  const reviewsContent = document.getElementById('reviewsContent');

  if (!data.error) {
    let html = '';
    html += `<div class="result-section">`;
    html += `<p><strong>Subject:</strong> ${escapeHtml(data.subject || 'N/A')}</p>`;
    html += `<p><strong>Overall Rating:</strong> ${escapeHtml(data.overallRating || 'N/A')}</p>`;
    html += `<p><strong>Sentiment:</strong> ${escapeHtml(data.sentiment || 'N/A')}</p>`;

    const strengthsHtml = data.strengths && data.strengths.length > 0 ? formatArrayItems(data.strengths) : '<span class="detail-empty">No strengths listed</span>';
    const weaknessesHtml = data.weaknesses && data.weaknesses.length > 0 ? formatArrayItems(data.weaknesses) : '<span class="detail-empty">No weaknesses listed</span>';

    html += createDetailsSection('View review analysis', `
      <p><strong>Strengths:</strong></p>${strengthsHtml}
      <p><strong>Weaknesses:</strong></p>${weaknessesHtml}
      <p><strong>Recommendation:</strong> ${escapeHtml(data.recommendation || 'N/A')}</p>
      <p><strong>Summary:</strong> ${escapeHtml(data.summary || 'N/A')}</p>
    `, true);

    html += '</div>';
    reviewsContent.innerHTML = html;
    reviewsResult.style.display = 'block';
    logStatus(`⭐ Reviews agent: Analysis complete`);
  } else {
    reviewsContent.innerHTML = `<p style="color: #ef4444;">Error: ${escapeHtml(data.error)}</p>`;
    reviewsResult.style.display = 'block';
  }
}

/**
 * Display planning results
 */
function displayPlanningResults(data) {
  const planningResult = document.getElementById('planningResult');
  const planningContent = document.getElementById('planningContent');

  if (!data.error) {
    let html = '';
    html += `<div class="result-section">`;
    html += `<p><strong>Destination:</strong> ${escapeHtml(data.destination || 'N/A')}</p>`;
    html += `<p><strong>Total Days:</strong> ${escapeHtml(String(data.totalDays || 0))}</p>`;

    if (data.days && data.days.length > 0) {
      const dayDetails = data.days.map(day => {
        const activities = Array.isArray(day.activities) ? formatArrayItems(day.activities) : escapeHtml(String(day.activities || 'N/A'));
        const tips = Array.isArray(day.tips) ? formatArrayItems(day.tips) : escapeHtml(String(day.tips || 'N/A'));
        const meals = day.meals ? formatKeyValueList(day.meals) : '<span class="detail-empty">No meal details</span>';

        return `
          <div class="detail-card">
            <h5>Day ${escapeHtml(String(day.day || 'N/A'))}: ${escapeHtml(day.theme || 'Travel')}</h5>
            <p><strong>Activities:</strong></p>${activities}
            <p><strong>Meals:</strong></p>${meals}
            <p><strong>Tips:</strong></p>${tips}
          </div>
        `;
      }).join('');

      html += createDetailsSection('View full itinerary details', dayDetails, true);
    }

    if (data.summary) {
      html += `<div class="result-summary"><strong>Summary:</strong> ${escapeHtml(data.summary)}</div>`;
    }

    html += '</div>';
    planningContent.innerHTML = html;
    planningResult.style.display = 'block';
    logStatus(`📅 Planning agent: ${data.totalDays} day itinerary created`);
  } else {
    planningContent.innerHTML = `<p style="color: #ef4444;">Error: ${escapeHtml(data.error)}</p>`;
    planningResult.style.display = 'block';
  }
}

/**
 * Update agent activity log
 */
function updateAgentActivityLog(agents) {
  const agentsLog = document.getElementById('agentsLog');
  if (!agentsLog) return;

  if (agents.length === 0) {
    agentsLog.innerHTML = '<p class="empty-state">No agents executed</p>';
    return;
  }

  let html = '';
  const agentLabels = {
    flight: '✈️ Flight Agent',
    hotel: '🏨 Hotel Agent',
    reviews: '⭐ Reviews Agent',
    planning: '📅 Planning Agent'
  };

  agents.forEach(agent => {
    html += `
      <div class="agent-item">
        <span class="agent-status agent-completed">
          <span class="agent-icon">✓</span>
          <span class="agent-name">${agentLabels[agent] || agent}</span>
        </span>
      </div>
    `;
  });

  agentsLog.innerHTML = html;
}

/**
 * Add message to UI
 */
function addMessageToUI(role, content) {
  const messagesContainer = document.getElementById('messagesContainer');
  if (!messagesContainer) return;

  // Remove welcome message if present
  const welcomeMsg = messagesContainer.querySelector('.welcome-message');
  if (welcomeMsg && role === 'user') {
    welcomeMsg.remove();
  }

  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${role}`;
  messageDiv.innerHTML = `<div class="message-content">${escapeHtml(content)}</div>`;

  messagesContainer.appendChild(messageDiv);

  // Scroll to bottom
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

/**
 * Escape HTML
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Show loading state
 */
function showLoadingState() {
  const loadingSkeleton = document.getElementById('loadingSkeleton');
  if (loadingSkeleton) {
    loadingSkeleton.style.display = 'flex';
  }
}

/**
 * Hide loading state
 */
function hideLoadingState() {
  const loadingSkeleton = document.getElementById('loadingSkeleton');
  if (loadingSkeleton) {
    loadingSkeleton.style.display = 'none';
  }
}

/**
 * Show error
 */
function showError(message) {
  addMessageToUI('assistant', `❌ Error: ${message}`);
}

/**
 * Update status indicator
 */
function updateStatusIndicator(status, text) {
  const indicator = document.getElementById('statusIndicator');
  if (!indicator) return;

  const statusDot = indicator.querySelector('.status-dot');
  const statusText = indicator.querySelector('.status-text');

  if (statusDot) {
    if (status === 'processing') {
      statusDot.style.background = '#f59e0b';
    } else if (status === 'ready') {
      statusDot.style.background = '#22c55e';
    } else if (status === 'error') {
      statusDot.style.background = '#ef4444';
    }
  }

  if (statusText) {
    statusText.textContent = text;
  }
}

/**
 * Log status to activity panel
 */
function logStatus(message) {
  const timeline = document.getElementById('executionTimeline');
  if (!timeline) return;

  if (timeline.querySelector('.empty-state')) {
    timeline.innerHTML = '';
  }

  const timestamp = new Date().toLocaleTimeString();
  const logItem = document.createElement('div');
  logItem.style.fontSize = '0.85rem';
  logItem.style.marginBottom = '0.5rem';
  logItem.style.padding = '0.5rem';
  logItem.style.backgroundColor = 'var(--bg-primary)';
  logItem.style.borderRadius = '6px';
  logItem.innerHTML = `<span style="color: var(--text-secondary);">${timestamp}</span> ${message}`;

  timeline.appendChild(logItem);
  timeline.scrollTop = timeline.scrollHeight;
}

/**
 * Close results
 */
function closeResults() {
  const resultsSection = document.getElementById('resultsSection');
  if (resultsSection) {
    resultsSection.style.display = 'none';
  }
}
