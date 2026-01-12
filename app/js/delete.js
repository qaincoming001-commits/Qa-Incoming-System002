import { supabase } from './supabase.js'

document.addEventListener("click", async e => {
  if (e.target.classList.contains("btn-delete")) {
    const id = e.target.dataset.id;

    await supabase
      .from("ingredients")
      .delete()
      .eq("id", id);

    e.target.closest(".card").remove();
  }
});
