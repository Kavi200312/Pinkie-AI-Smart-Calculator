
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { Heart, Trash2, History as HistoryIcon, Trash } from "lucide-react";
import "./History.css";

function History() {
  const [calculations, setCalculations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setCalculations([]);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("calculation_history")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("History Error:", error.message);
    } else {
      setCalculations(data || []);
    }

    setLoading(false);
  };

  const deleteHistory = async (id) => {
    const confirmed = window.confirm(
      "Do you want to delete this calculation? 💗"
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("calculation_history")
      .delete()
      .eq("id", id);

    if (error) {
      alert("Could not delete calculation.");
    } else {
      fetchHistory();
    }
  };

  // Delete all calculations
  const clearAllHistory = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to clear all your calculation history? 💗"
    );

    if (!confirmed) return;

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return;

    const { error } = await supabase
      .from("calculation_history")
      .delete()
      .eq("user_id", user.id);

    if (error) {
      alert("Could not clear history.");
    } else {
      setCalculations([]);
      alert("All calculation history cleared! 💗");
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <div className="history-page">
      <div className="history-card">

        <div className="history-heading">
          <Heart size={25} />
          <h1>Calculation History</h1>
          <p>Your previous calculations 💗</p>
        </div>

        {!loading && calculations.length > 0 && (
          <div className="history-actions">
            <span>{calculations.length} Calculations</span>

            <button
              className="clear-history-button"
              onClick={clearAllHistory}
            >
              <Trash size={17} />
              Clear All
            </button>
          </div>
        )}

        {loading ? (
          <p>Loading history...</p>
        ) : calculations.length === 0 ? (
          <p>No calculations found yet. Start calculating! 💗</p>
        ) : (
          <div className="history-list">
            {calculations.map((item) => (
              <div className="history-item" key={item.id}>
                <div>
                  <h3>
                    {item.expression} = {item.result}
                  </h3>

                  <small>
                    {new Date(item.created_at).toLocaleString()}
                  </small>
                </div>

                <button
                  onClick={() => deleteHistory(item.id)}
                  aria-label="Delete calculation"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default History;
