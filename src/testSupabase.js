
import { supabase } from "./supabaseClient";

async function testConnection() {
    const { error } = await supabase
        .from("profiles")
        .select("*")
        .limit(1);

    if (error) {
        console.log("Supabase Response:", error.message);
    } else {
        console.log("Supabase Connected Successfully! 💗");
    }
}

testConnection();
