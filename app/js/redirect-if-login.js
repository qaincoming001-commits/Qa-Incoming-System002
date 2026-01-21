import { supabase } from "./supabase.js";

async function redirectIfLoggedIn() {
  const { data } = await supabase.auth.getSession();

  if (data.session) {
    window.location.replace("index.html");
  }
}

redirectIfLoggedIn();
