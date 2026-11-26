
import { useEffect, useState } from "react";

import {
  Calculator as CalculatorIcon,
  MessageCircle,
  LogOut,
  History as HistoryIcon
} from "lucide-react";

import Calculator from "./Components/Calculator";
import Chatbot from "./Components/Chatbot";
import History from "./Components/History";

import Login from "./Pages/Login";
import Register from "./Pages/Register";

import { supabase } from "./supabaseClient";
import "./App.css";

function App() {
  const [user, setUser] = useState(null);
  const [activePage, setActivePage] = useState("calculator");
  const [authPage, setAuthPage] = useState("login");
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setUser(data.session?.user ?? null);
        setCheckingSession(false);
      }
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setCheckingSession(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    setUser(null);
    setAuthPage("login");
  };

  if (checkingSession) {
    return <p>Loading Pinkie... 💗</p>;
  }

  if (!user) {
    return authPage === "login" ? (
      <Login
        onRegister={() => setAuthPage("register")}
        onLoginSuccess={() => setActivePage("calculator")}
      />
    ) : (
      <Register onLogin={() => setAuthPage("login")} />
    );
  }

  return (
    <div>
      <nav className="main-navigation">
        <h2>💗 Pinkie</h2>

        <div className="nav-links">

          <button
            className={activePage === "calculator" ? "active" : ""}
            onClick={() => setActivePage("calculator")}
          >
            <CalculatorIcon size={18} />
            Calculator
          </button>

          <button
            className={activePage === "chatbot" ? "active" : ""}
            onClick={() => setActivePage("chatbot")}
          >
            <MessageCircle size={18} />
            AI Chatbot
          </button>

          <button
            className={activePage === "history" ? "active" : ""}
            onClick={() => setActivePage("history")}
          >
            <HistoryIcon size={18} />
            History
          </button>

          <button onClick={handleLogout}>
            <LogOut size={18} />
            Logout
          </button>

        </div>
      </nav>

      {activePage === "calculator" ? (
        <Calculator />
      ) : activePage === "chatbot" ? (
        <Chatbot />
      ) : (
        <History />
      )}
    </div>
  );
}

export default App;
