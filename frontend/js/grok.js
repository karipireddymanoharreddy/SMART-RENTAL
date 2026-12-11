// grok.js – Grok AI Chat Widget
// Uses xAI Grok API: https://api.x.ai/v1/chat/completions

(function () {
  // ========================
  // STATE
  // ========================
  let chatOpen = false;
  const conversationHistory = [
    {
      role: "system",
      content:
        "You are a helpful AI assistant for the Smart Rental Platform. Help users find rental items, understand pricing, make bookings, and answer questions about electronics, vehicles, furniture, cameras, sports equipment, and tools available for rent. Be friendly, concise, and informative.",
    },
  ];

  // ========================
  // CREATE WIDGET HTML
  // ========================
  function createWidget() {
    const widget = document.createElement("div");
    widget.innerHTML = `
      <!-- Grok FAB Button -->
      <button id="grokFab" title="Ask AI Assistant" style="
        position:fixed;
        bottom:90px;
        right:24px;
        width:56px;
        height:56px;
        border-radius:50%;
        background:linear-gradient(135deg,#1e3a5f,#2563eb);
        color:white;
        border:none;
        cursor:pointer;
        font-size:24px;
        box-shadow:0 4px 16px rgba(37,99,235,0.5);
        z-index:9998;
        display:flex;
        align-items:center;
        justify-content:center;
        transition:transform .2s;
      ">🤖</button>

      <!-- Grok Chat Panel -->
      <div id="grokPanel" style="
        display:none;
        position:fixed;
        bottom:158px;
        right:24px;
        width:360px;
        height:500px;
        background:white;
        border-radius:18px;
        box-shadow:0 8px 40px rgba(0,0,0,0.22);
        z-index:9997;
        flex-direction:column;
        overflow:hidden;
        font-family:'Poppins',sans-serif;
      ">
        <!-- Header -->
        <div style="
          background:linear-gradient(135deg,#1e3a5f,#2563eb);
          color:white;
          padding:16px 18px;
          display:flex;
          align-items:center;
          justify-content:space-between;
        ">
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="font-size:22px;">🤖</span>
            <div>
              <div style="font-weight:700;font-size:15px;">Grok AI Assistant</div>
              <div style="font-size:11px;opacity:.8;">Powered by xAI</div>
            </div>
          </div>
          <button id="grokClose" style="background:none;border:none;color:white;font-size:20px;cursor:pointer;padding:4px;">✕</button>
        </div>

        <!-- Messages -->
        <div id="grokMessages" style="
          flex:1;
          overflow-y:auto;
          padding:16px;
          display:flex;
          flex-direction:column;
          gap:12px;
          background:#f6f7f9;
        "></div>

        <!-- Input -->
        <div style="
          padding:12px 14px;
          background:white;
          border-top:1px solid #e5e7eb;
          display:flex;
          gap:8px;
          align-items:center;
        ">
          <input id="grokInput" type="text" placeholder="Ask me anything..." style="
            flex:1;
            padding:10px 14px;
            border:1px solid #d1d5db;
            border-radius:24px;
            font-size:14px;
            outline:none;
            font-family:'Poppins',sans-serif;
          ">
          <button id="grokSend" style="
            width:40px;
            height:40px;
            border-radius:50%;
            background:linear-gradient(135deg,#1e3a5f,#2563eb);
            color:white;
            border:none;
            cursor:pointer;
            font-size:18px;
            display:flex;
            align-items:center;
            justify-content:center;
          ">➤</button>
        </div>
      </div>
    `;
    document.body.appendChild(widget);
  }

  // ========================
  // ADD MESSAGE BUBBLE
  // ========================
  function addMessage(role, text) {
    const container = document.getElementById("grokMessages");
    if (!container) return;

    const isUser = role === "user";
    const bubble = document.createElement("div");
    bubble.style.cssText = `
      max-width:85%;
      padding:10px 14px;
      border-radius:${isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px"};
      background:${isUser ? "linear-gradient(135deg,#1e3a5f,#2563eb)" : "white"};
      color:${isUser ? "white" : "#1f2937"};
      font-size:14px;
      line-height:1.5;
      align-self:${isUser ? "flex-end" : "flex-start"};
      box-shadow:0 2px 8px rgba(0,0,0,0.08);
      white-space:pre-wrap;
      word-break:break-word;
    `;
    bubble.textContent = text;
    container.appendChild(bubble);
    container.scrollTop = container.scrollHeight;
  }

  // ========================
  // LOADING INDICATOR
  // ========================
  function addLoadingBubble() {
    const container = document.getElementById("grokMessages");
    if (!container) return null;
    const bubble = document.createElement("div");
    bubble.id = "grokLoadingBubble";
    bubble.style.cssText = `
      max-width:85%;
      padding:10px 14px;
      border-radius:18px 18px 18px 4px;
      background:white;
      color:#9ca3af;
      font-size:14px;
      align-self:flex-start;
      box-shadow:0 2px 8px rgba(0,0,0,0.08);
    `;
    bubble.textContent = "Thinking…";
    container.appendChild(bubble);
    container.scrollTop = container.scrollHeight;
    return bubble;
  }

  // ========================
  // CALL GROK API
  // ========================
  async function callGrokAPI(userMessage) {
    const apiKey = window.GROK_API_KEY;
    if (!apiKey) {
      addMessage("assistant", "❌ API key not configured. Please check config.js.");
      return;
    }

    conversationHistory.push({ role: "user", content: userMessage });

    const loadingBubble = addLoadingBubble();
    const sendBtn = document.getElementById("grokSend");
    const input = document.getElementById("grokInput");
    if (sendBtn) sendBtn.disabled = true;
    if (input) input.disabled = true;

    try {
      const response = await fetch("https://api.x.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "grok-3-mini",
          messages: conversationHistory,
          max_tokens: 512,
          temperature: 0.7,
        }),
      });

      const data = await response.json();

      if (loadingBubble) loadingBubble.remove();

      if (response.ok && data?.choices?.[0]?.message?.content) {
        const reply = data.choices[0].message.content;
        conversationHistory.push({ role: "assistant", content: reply });
        addMessage("assistant", reply);
      } else {
        const errMsg = data?.error?.message || "Service unavailable. Please try again.";
        addMessage("assistant", "⚠️ " + errMsg);
        conversationHistory.pop(); // remove failed user message
      }
    } catch (err) {
      if (loadingBubble) loadingBubble.remove();
      console.error("Grok API error:", err);
      addMessage("assistant", "❌ Network error. Please check your connection.");
      conversationHistory.pop();
    } finally {
      if (sendBtn) sendBtn.disabled = false;
      if (input) {
        input.disabled = false;
        input.focus();
      }
    }
  }

  // ========================
  // TOGGLE PANEL
  // ========================
  function togglePanel() {
    chatOpen = !chatOpen;
    const panel = document.getElementById("grokPanel");
    if (!panel) return;
    panel.style.display = chatOpen ? "flex" : "none";
    if (chatOpen) {
      // Show greeting on first open
      const msgs = document.getElementById("grokMessages");
      if (msgs && msgs.children.length === 0) {
        addMessage(
          "assistant",
          "👋 Hi! I'm Grok, your Smart Rental AI assistant. How can I help you today?\n\nYou can ask me about:\n• Finding rental items\n• Pricing & bookings\n• How to list your items\n• Any platform questions!"
        );
      }
      const input = document.getElementById("grokInput");
      if (input) setTimeout(() => input.focus(), 100);
    }
  }

  // ========================
  // SEND MESSAGE
  // ========================
  function sendMessage() {
    const input = document.getElementById("grokInput");
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    addMessage("user", text);
    callGrokAPI(text);
  }

  // ========================
  // INIT
  // ========================
  function init() {
    createWidget();

    const fab = document.getElementById("grokFab");
    const closeBtn = document.getElementById("grokClose");
    const sendBtn = document.getElementById("grokSend");
    const input = document.getElementById("grokInput");

    if (fab) {
      fab.addEventListener("click", togglePanel);
      fab.addEventListener("mouseenter", () => (fab.style.transform = "scale(1.1)"));
      fab.addEventListener("mouseleave", () => (fab.style.transform = "scale(1)"));
    }
    if (closeBtn) closeBtn.addEventListener("click", togglePanel);
    if (sendBtn) sendBtn.addEventListener("click", sendMessage);
    if (input) {
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          sendMessage();
        }
      });
    }

    // Also wire up any existing .grok-btn on the page
    const legacyBtn = document.querySelector(".grok-btn");
    if (legacyBtn) legacyBtn.addEventListener("click", togglePanel);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
