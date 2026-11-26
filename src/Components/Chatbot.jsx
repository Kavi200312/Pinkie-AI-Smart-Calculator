
import { useState, useEffect } from "react";

import {
    Heart,
    Send,
    Plus,
    MessageCircle,
    Calculator,
    Trash2,
    Clock
} from "lucide-react";

import { supabase } from "../supabaseClient";
import "./Chatbot.css";

function Chatbot() {
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState([]);
    const [sessions, setSessions] = useState([]);
    const [sessionId, setSessionId] = useState(null);
    const [loading, setLoading] = useState(false);

    // Format date and time
    const formatDateTime = (date) => {
        if (!date) return "";

        return new Date(date).toLocaleString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        });
    };

    // Load previous chats
    useEffect(() => {
        loadSessions();
    }, []);

    const loadSessions = async () => {
        try {
            const {
                data: { user },
                error: userError
            } = await supabase.auth.getUser();

            if (userError) throw userError;

            if (!user) return;

            const { data, error } = await supabase
                .from("chat_sessions")
                .select("*")
                .eq("user_id", user.id)
                .order("updated_at", { ascending: false });

            if (error) throw error;

            setSessions(data || []);

        } catch (error) {
            console.error("Load Chats Error:", error);
        }
    };

    // Create a new chat session
    const createSession = async (user, title) => {
        const { data, error } = await supabase
            .from("chat_sessions")
            .insert([
                {
                    user_id: user.id,
                    title: title.slice(0, 40)
                }
            ])
            .select()
            .single();

        if (error) throw error;

        setSessionId(data.id);

        setSessions((prev) => [
            data,
            ...prev
        ]);

        return data.id;
    };

    // Save a message to Supabase
    const saveMessage = async (currentSessionId, userId, role, content) => {
        const { error } = await supabase
            .from("chat_messages")
            .insert([
                {
                    session_id: currentSessionId,
                    user_id: userId,
                    role: role,
                    content: content
                }
            ]);

        if (error) throw error;
    };

    // Send message to Gemini AI
    const sendMessage = async () => {
        if (message.trim() === "" || loading) return;

        const userMessage = message.trim();

        setMessages((prev) => [
            ...prev,
            {
                text: userMessage,
                sender: "user"
            }
        ]);

        setMessage("");
        setLoading(true);

        try {
            const {
                data: { user },
                error: userError
            } = await supabase.auth.getUser();

            if (userError) throw userError;

            if (!user) {
                throw new Error("Please login to use Pinkie AI.");
            }

            let currentSessionId = sessionId;

            if (!currentSessionId) {
                currentSessionId = await createSession(
                    user,
                    userMessage
                );
            }

            // Save user message
            await saveMessage(
                currentSessionId,
                user.id,
                "user",
                userMessage
            );

            // Gemini API request
            const response = await fetch(
                "http://localhost:5000/api/chat",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        message: userMessage
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || "Gemini AI request failed."
                );
            }

            const botReply = data.reply;

            // Display AI response
            setMessages((prev) => [
                ...prev,
                {
                    text: botReply,
                    sender: "bot"
                }
            ]);

            // Save AI response
            await saveMessage(
                currentSessionId,
                user.id,
                "assistant",
                botReply
            );

            // Update date and time
            const { error: updateError } = await supabase
                .from("chat_sessions")
                .update({
                    updated_at: new Date().toISOString()
                })
                .eq("id", currentSessionId);

            if (updateError) throw updateError;

            // Refresh recent chats
            await loadSessions();

        } catch (error) {
            console.error("Chatbot Error:", error);

            setMessages((prev) => [
                ...prev,
                {
                    text: error.message ||
                        "Sorry! Pinkie could not respond. Please try again. 💗",
                    sender: "bot"
                }
            ]);

        } finally {
            setLoading(false);
        }
    };

    // Open previous chat
    const openChat = async (session) => {
        if (loading) return;

        try {
            setLoading(true);

            const { data, error } = await supabase
                .from("chat_messages")
                .select("*")
                .eq("session_id", session.id)
                .order("created_at", { ascending: true });

            if (error) throw error;

            const formattedMessages = data.map((msg) => ({
                text: msg.content,
                sender: msg.role === "user" ? "user" : "bot"
            }));

            setMessages(formattedMessages);
            setSessionId(session.id);

        } catch (error) {
            console.error("Open Chat Error:", error);
        } finally {
            setLoading(false);
        }
    };

    // Start a new chat
    const newChat = () => {
        if (loading) return;

        setMessages([]);
        setMessage("");
        setSessionId(null);
    };

    // Delete a chat
    const deleteChat = async (id) => {
        if (loading) return;

        try {
            const { error } = await supabase
                .from("chat_sessions")
                .delete()
                .eq("id", id);

            if (error) throw error;

            setSessions((prev) =>
                prev.filter((session) => session.id !== id)
            );

            if (sessionId === id) {
                setMessages([]);
                setSessionId(null);
            }

        } catch (error) {
            console.error("Delete Chat Error:", error);
        }
    };

    return (
        <div className="chatbot-page">

            <aside className="chat-sidebar">

                <div className="chat-logo">
                    <Heart size={28} />
                    <h2>Pinkie AI</h2>
                </div>

                <button
                    className="new-chat-btn"
                    onClick={newChat}
                    disabled={loading}
                >
                    <Plus size={18} />
                    New Chat
                </button>

                <h4>Recent Chats</h4>

                <div className="chat-history">

                    {sessions.length === 0 ? (
                        <p>No previous chats</p>
                    ) : (
                        sessions.map((session) => (
                            <div
                                key={session.id}
                                className="chat-history-item"
                            >
                                <button
                                    className="chat-history-open"
                                    onClick={() => openChat(session)}
                                    disabled={loading}
                                >
                                    <MessageCircle size={18} />

                                    <div className="chat-history-details">
                                        <span>{session.title}</span>

                                        <small>
                                            <Clock size={12} />
                                            {formatDateTime(session.updated_at)}
                                        </small>
                                    </div>

                                </button>

                                <button
                                    className="delete-chat-btn"
                                    onClick={() => deleteChat(session.id)}
                                    disabled={loading}
                                    title="Delete chat"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))
                    )}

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

                    {loading && (
                        <div className="message bot typing-message">
                            <span>Pinkie is typing</span>
                            <div className="typing-dots">
                                <span></span>
                                <span></span>
                                <span></span>
                            </div>
                            💗
                        </div>
                    )}

                </section>

                <div className="chat-input-area">

                    <input
                        type="text"
                        placeholder="Ask Pinkie anything..."
                        value={message}
                        disabled={loading}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") sendMessage();
                        }}
                    />

                    <button
                        onClick={sendMessage}
                        disabled={loading || message.trim() === ""}
                    >
                        <Send size={20} />
                    </button>

                </div>

            </main>

        </div>
    );
}

export default Chatbot;
