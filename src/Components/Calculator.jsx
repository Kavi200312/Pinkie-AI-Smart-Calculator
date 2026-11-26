
import { useState } from "react";
import { Heart, Delete } from "lucide-react";
import { supabase } from "../supabaseClient";
import "./Calculator.css";

function Calculator() {
  const [display, setDisplay] = useState("0");
  const [message, setMessage] = useState("");

  const handleClick = async (value) => {
    setMessage("");

    if (value === "AC") {
      setDisplay("0");
    } 
    
    else if (value === "DEL") {
      setDisplay(
        display.length > 1 ? display.slice(0, -1) : "0"
      );
    } 
    
    else if (value === "=") {
      try {
        const expression = display;

        if (!/^[0-9+\-*/%.() ]+$/.test(expression)) {
          setDisplay("Error");
          return;
        }

        const result = Function(
          '"use strict"; return (' + expression + ")"
        )();

        if (!Number.isFinite(result)) {
          setDisplay("Error");
          return;
        }

        const finalResult = String(result);

        setDisplay(finalResult);

        // Get logged-in user
        const { data: { user }, error: userError } =
          await supabase.auth.getUser();

        if (userError || !user) {
          setMessage("Please login to save history.");
          return;
        }

        // Save calculation to Supabase
        const { error } = await supabase
          .from("calculation_history")
          .insert([
            {
              user_id: user.id,
              expression: expression,
              result: finalResult
            }
          ]);

        if (error) {
          console.error("Save Error:", error.message);
          setMessage("Calculation could not be saved.");
        } else {
          setMessage("Calculation saved successfully! 💗");
        }

      } catch {
        setDisplay("Error");
      }
    } 
    
    else {
      setDisplay(
        display === "0" || display === "Error"
          ? value
          : display + value
      );
    }
  };

  const buttons = [
    "AC", "DEL", "%", "/",
    "7", "8", "9", "*",
    "4", "5", "6", "-",
    "1", "2", "3", "+",
    "0", ".", "00", "="
  ];

  return (
    <div className="calculator-page">
      <div className="calculator-card">

        <div className="calculator-heading">
          <Heart size={28} />
          <h1>Pinkie Calculator</h1>
          <p>Your little math companion</p>
        </div>

        <div className="calculator-display">
          <span>{display}</span>
        </div>

        <div className="calculator-buttons">
          {buttons.map((btn) => (
            <button
              key={btn}
              className={
                btn === "="
                  ? "equal-button"
                  : ["+", "-", "*", "/", "%"].includes(btn)
                  ? "operator-button"
                  : ["AC", "DEL"].includes(btn)
                  ? "special-button"
                  : ""
              }
              onClick={() => handleClick(btn)}
            >
              {btn === "DEL" ? <Delete size={20} /> : btn}
            </button>
          ))}
        </div>

        <p>{message}</p>

      </div>
    </div>
  );
}

export default Calculator;
