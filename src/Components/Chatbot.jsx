
import { useState } from "react";
import {
  Heart,
  Send,
  Plus,
  MessageCircle,
  Calculator,
  Trash2
} from "lucide-react";
import "./Chatbot.css";

function Chatbot() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);

  const sendMessage = () => {
    if (message.trim() === "") return;

    setMessages([
      ...messages,
      { text: message, sender: "user" }
    ]);

    setMessage("");
  };

  return (
    <div className="chatbot-page">

      <aside className="chat-sidebar">

        <div className="chat-logo">
          <Heart size={28} />
          <h2>Pinkie AI</h2>
        </div>

        <button className="new-chat-btn">
          <Plus size={18} />
          New Chat
        </button>

        <h4>Recent Chats</h4>

        <div className="chat-history">
          <MessageCircle size={18} />
          <span>Welcome Chat</span>
        </div>

        <div className="sidebar-bottom">
          <button>
            <Calculator size={18} />
            Calculator
          </button>
        </div>

      </aside>

      <main className="chat-main">

        <header className="chat-header">
          <div>
            <h2>Pinkie Assistant 💗</h2>
            <p>Your friendly AI math companion</p>
          </div>
        </header>

        <section className="chat-messages">

          {messages.length === 0 ? (
            <div className="chat-welcome">
              <Heart size={50} />
              <h1>Hi! I'm Pinkie 💗</h1>
              <p>How can I help you today?</p>
            </div>
          ) : (
            messages.map((msg, index) => (
              <div
                key={index}
                className={`message ${msg.sender}`}
              >
                {msg.text}
              </div>
            ))
          )}

        </section>

        <div className="chat-input-area">

          <input
            type="text"
            placeholder="Ask Pinkie anything..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") sendMessage();
            }}
          />

          <button onClick={sendMessage}>
            <Send size={20} />
          </button>

        </div>

      </main>

    </div>
  );
}

export default Chatbot;
