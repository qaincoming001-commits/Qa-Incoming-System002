import { supabase } from "./supabase.js";

async function protectPage() {
  const { data } = await supabase.auth.getSession();

  if (!data.session) {
    // ยังไม่ login
    window.location.replace("login.html");
  }
}

protectPage();
