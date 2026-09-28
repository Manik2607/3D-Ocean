import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FaRobot,
  FaPaperPlane,
  FaTimes,
  FaTrashAlt,
  FaCompressAlt,
  FaExpandAlt,
  FaCompass,
  FaCopy,
  FaCheck,
  FaAngleRight,
} from "react-icons/fa";
import { sendChatMessage, getRouteContext } from "../../services/geminiChatService";
import "./Chatbot.css";

const INITIAL_GREETING = {
  id: "welcome-1",
  sender: "model",
  timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  text: `👋 Hello! I am **OceanAI**, your intelligent copilot for the **INCOIS 3D Ocean Visualization & Analytics Platform** (SIH 2026 #26067).

I have full context on the **CMEMS numerical model** (36 depth levels, 23 time steps), **123 Argo floats**, **underwater gliders**, and **marine hazard analytics**.

How can I help you explore the Indian Ocean today?`,
};

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputMessage, setInputMessage] = useState("");
  const [messages, setMessages] = useState([INITIAL_GREETING]);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [showTooltip, setShowTooltip] = useState(true);

  const location = useLocation();
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const routeContext = getRouteContext(location.pathname);

  // Auto-scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      inputRef.current?.focus();
    }
  }, [messages, isOpen, isLoading]);

  // Hide floating tooltip after 8 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowTooltip(false);
    }, 8000);
    return () => clearTimeout(timer);
  }, []);

  const handleSendMessage = async (textToSend) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isLoading) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: "user",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      text: text,
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInputMessage("");
    setIsLoading(true);

    try {
      // Send conversation history up to last 10 messages for context
      const historyToSend = newMessages.slice(-10);
      const reply = await sendChatMessage(historyToSend, location.pathname);

      const botMsg = {
        id: `bot-${Date.now()}`,
        sender: "model",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        text: reply,
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.error("Chatbot request failed:", err);
      const errorMsg = {
        id: `err-${Date.now()}`,
        sender: "model",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        text: `⚠️ **Unable to connect to Gemini at the moment.** (${err.message || "Network Error"})\n\nPlease try asking again in a moment. You can also explore pages directly using the navigation bar.`,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const clearChat = () => {
    setMessages([
      {
        ...INITIAL_GREETING,
        id: `welcome-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  };

  const copyToClipboard = (text, id) => {
    // Strip NAV tags for clean text copying
    const cleanText = text.replace(/\[NAV:([^|\]]+)\|([^\]]+)\]/g, "$2 ($1)");
    navigator.clipboard.writeText(cleanText);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleNavClick = (path) => {
    navigate(path);
  };

  /**
   * Custom parser that converts Markdown formatting and [NAV:/path|Label] tags into interactive elements
   */
  const renderMessageContent = (rawText) => {
    // Split text by lines to process headers, lists, and navigation blocks
    const lines = rawText.split("\n");
    const elements = [];

    lines.forEach((line, lineIdx) => {
      // Check for navigation tags: [NAV:/route|Label]
      const navRegex = /\[NAV:([^|\]]+)\|([^\]]+)\]/g;
      const navMatches = [...line.matchAll(navRegex)];

      if (navMatches.length > 0) {
        // Line has navigation button(s)
        const parts = [];
        let lastIdx = 0;

        navMatches.forEach((match, matchIdx) => {
          const matchStart = match.index;
          if (matchStart > lastIdx) {
            parts.push(line.substring(lastIdx, matchStart));
          }
          const navPath = match[1];
          const navLabel = match[2];

          parts.push(
            <button
              key={`nav-${lineIdx}-${matchIdx}`}
              className="chatbot-nav-btn"
              onClick={() => handleNavClick(navPath)}
              title={`Go to ${navPath}`}
            >
              <span>{navLabel}</span>
              <FaAngleRight className="chatbot-nav-btn-icon" />
            </button>
          );
          lastIdx = matchStart + match[0].length;
        });

        if (lastIdx < line.length) {
          parts.push(line.substring(lastIdx));
        }

        elements.push(
          <div key={`line-${lineIdx}`} className="chatbot-nav-line">
            {parts}
          </div>
        );
        return;
      }

      // Headers (### or ##)
      if (line.startsWith("### ")) {
        elements.push(
          <h4 key={`h4-${lineIdx}`} className="chatbot-msg-h4">
            {formatInline(line.replace("### ", ""))}
          </h4>
        );
        return;
      }
      if (line.startsWith("## ")) {
        elements.push(
          <h3 key={`h3-${lineIdx}`} className="chatbot-msg-h3">
            {formatInline(line.replace("## ", ""))}
          </h3>
        );
        return;
      }

      // Horizontal rule
      if (line.trim() === "---") {
        elements.push(<hr key={`hr-${lineIdx}`} className="chatbot-msg-hr" />);
        return;
      }

      // List item
      if (line.trim().startsWith("* ") || line.trim().startsWith("- ")) {
        const itemContent = line.trim().substring(2);
        elements.push(
          <div key={`li-${lineIdx}`} className="chatbot-msg-li">
            <span className="chatbot-bullet">•</span>
            <span>{formatInline(itemContent)}</span>
          </div>
        );
        return;
      }

      // Numbered item
      const numMatch = line.trim().match(/^(\d+)\.\s+(.+)$/);
      if (numMatch) {
        elements.push(
          <div key={`num-${lineIdx}`} className="chatbot-msg-li">
            <span className="chatbot-num-bullet">{numMatch[1]}.</span>
            <span>{formatInline(numMatch[2])}</span>
          </div>
        );
        return;
      }

      // Empty line
      if (!line.trim()) {
        elements.push(<div key={`sp-${lineIdx}`} className="chatbot-msg-spacer" />);
        return;
      }

      // Normal paragraph line
      elements.push(
        <p key={`p-${lineIdx}`} className="chatbot-msg-p">
          {formatInline(line)}
        </p>
      );
    });

    return elements;
  };

  /**
   * Formats inline Markdown: **bold**, *italic*, and `code`
   */
  const formatInline = (text) => {
    // Regex for bold, italic, code
    const tokens = [];
    const regex = /(\*\*.*?\*\*|\*.*?\*|`.*?`)/g;
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        tokens.push(text.substring(lastIndex, match.index));
      }
      const token = match[0];
      if (token.startsWith("**") && token.endsWith("**")) {
        tokens.push(<strong key={match.index}>{token.slice(2, -2)}</strong>);
      } else if (token.startsWith("*") && token.endsWith("*")) {
        tokens.push(<em key={match.index}>{token.slice(1, -1)}</em>);
      } else if (token.startsWith("`") && token.endsWith("`")) {
        tokens.push(<code key={match.index} className="chatbot-inline-code">{token.slice(1, -1)}</code>);
      }
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
      tokens.push(text.substring(lastIndex));
    }

    return tokens;
  };

  return (
    <div className="chatbot-container">
      {/* Floating Trigger Button */}
      {!isOpen && (
        <div className="chatbot-fab-wrapper">
          {showTooltip && (
            <div className="chatbot-tooltip animate-fade-in">
              <span className="tooltip-dot" />
              <span>Ask <strong>OceanAI</strong> about 3D data, Argo floats, & alerts!</span>
              <button
                className="tooltip-close"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowTooltip(false);
                }}
              >
                ×
              </button>
            </div>
          )}

          <button
            className="chatbot-fab"
            onClick={() => {
              setIsOpen(true);
              setShowTooltip(false);
            }}
            aria-label="Open OceanAI Chat"
            title="Chat with OceanAI"
          >
            <div className="chatbot-fab-glow" />
            <div className="chatbot-fab-icon-wrap">
              <FaRobot className="chatbot-fab-icon" />
              <span className="chatbot-fab-status-dot" />
            </div>
            <span className="chatbot-fab-text">OceanAI</span>
          </button>
        </div>
      )}

      {/* Main Chatbot Window */}
      {isOpen && (
        <div
          className={`chatbot-window ${isExpanded ? "chatbot-window-expanded" : ""} animate-scale-in`}
        >
          {/* Header */}
          <div className="chatbot-header">
            <div className="chatbot-header-left">
              <div className="chatbot-header-avatar">
                <FaRobot />
                <span className="chatbot-avatar-live-dot" />
              </div>
              <div className="chatbot-header-titles">
                <div className="chatbot-title-row">
                  <h3 className="chatbot-title">OceanAI Assistant</h3>
                  <span className="chatbot-model-badge">Gemini Flash</span>
                </div>
                <div className="chatbot-current-page">
                  <FaCompass className="chatbot-page-icon" />
                  <span>{routeContext.name}</span>
                </div>
              </div>
            </div>

            <div className="chatbot-header-actions">
              <button
                className="chatbot-hdr-btn"
                onClick={clearChat}
                title="Clear conversation"
                aria-label="Clear conversation"
              >
                <FaTrashAlt />
              </button>
              <button
                className="chatbot-hdr-btn"
                onClick={() => setIsExpanded(!isExpanded)}
                title={isExpanded ? "Compress window" : "Expand window"}
                aria-label="Toggle size"
              >
                {isExpanded ? <FaCompressAlt /> : <FaExpandAlt />}
              </button>
              <button
                className="chatbot-hdr-btn chatbot-hdr-close"
                onClick={() => setIsOpen(false)}
                title="Close chat"
                aria-label="Close chat"
              >
                <FaTimes />
              </button>
            </div>
          </div>

          {/* Quick Context Chip / Suggestions Bar */}
          <div className="chatbot-suggestions-bar">
            <span className="chatbot-suggestions-label">Suggestions:</span>
            <div className="chatbot-chips-scroll">
              {routeContext.suggestedQuestions.map((q, idx) => (
                <button
                  key={idx}
                  className="chatbot-chip"
                  onClick={() => handleSendMessage(q)}
                  disabled={isLoading}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Message List */}
          <div className="chatbot-messages">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`chatbot-msg-row ${
                  m.sender === "user" ? "chatbot-row-user" : "chatbot-row-bot"
                }`}
              >
                {m.sender === "model" && (
                  <div className="chatbot-msg-avatar">
                    <FaRobot />
                  </div>
                )}

                <div
                  className={`chatbot-bubble ${
                    m.sender === "user" ? "chatbot-bubble-user" : "chatbot-bubble-bot"
                  }`}
                >
                  <div className="chatbot-bubble-header">
                    <span className="chatbot-bubble-sender">
                      {m.sender === "user" ? "You" : "OceanAI"}
                    </span>
                    <div className="chatbot-bubble-meta">
                      <span className="chatbot-bubble-time">{m.timestamp}</span>
                      {m.sender === "model" && (
                        <button
                          className="chatbot-copy-btn"
                          onClick={() => copyToClipboard(m.text, m.id)}
                          title="Copy response"
                        >
                          {copiedId === m.id ? (
                            <FaCheck className="copy-ok" />
                          ) : (
                            <FaCopy />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="chatbot-bubble-body">
                    {renderMessageContent(m.text)}
                  </div>
                </div>
              </div>
            ))}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="chatbot-msg-row chatbot-row-bot animate-fade-in">
                <div className="chatbot-msg-avatar">
                  <FaRobot />
                </div>
                <div className="chatbot-bubble chatbot-bubble-bot chatbot-bubble-loading">
                  <div className="chatbot-loading-dots">
                    <span className="dot dot-1" />
                    <span className="dot dot-2" />
                    <span className="dot dot-3" />
                  </div>
                  <span className="chatbot-loading-text">
                    Analyzing ocean data with Gemini...
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="chatbot-input-area">
            <div className="chatbot-input-box">
              <textarea
                ref={inputRef}
                rows={1}
                className="chatbot-textarea"
                placeholder="Ask about ocean depths, Argo floats, currents, or alerts..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
              />
              <button
                className={`chatbot-send-btn ${
                  !inputMessage.trim() || isLoading ? "chatbot-send-disabled" : ""
                }`}
                onClick={() => handleSendMessage()}
                disabled={!inputMessage.trim() || isLoading}
                title="Send message (Enter)"
                aria-label="Send message"
              >
                <FaPaperPlane />
              </button>
            </div>
            <div className="chatbot-footer-hint">
              <span>Press <strong>Enter</strong> to send, <strong>Shift+Enter</strong> for new line</span>
              <span>· SIH 2026 INCOIS Copilot</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
