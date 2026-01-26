import { supabase } from "./supabase.js";

/* =========================
   TOAST
========================= */
function showToast(message, type = "error") {
  const toast = document.getElementById("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.className = `toast show ${type}`;

  setTimeout(() => {
    toast.className = "toast";
  }, 3000);
}

/* =========================
   LOGIN
========================= */
let isLoggingIn = false;

export async function login(email, password) {
  if (isLoggingIn) return;
  isLoggingIn = true;

  const btn = document.getElementById("loginBtn");
  if (btn) {
    btn.classList.add("loading");
    btn.disabled = true;
  }

  try {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      if (error.message === "Invalid login credentials") {
        showToast("อีเมลหรือรหัสผ่านไม่ถูกต้อง", "error");
      } else {
        showToast("ไม่สามารถเข้าสู่ระบบได้", "error");
      }
      throw error;
    }

    showToast("เข้าสู่ระบบสำเร็จ", "success");

    setTimeout(() => {
      window.location.href = "index.html";
    }, 500);

  } catch (err) {
    console.error(err);
  } finally {
    isLoggingIn = false;
    if (btn) {
      btn.classList.remove("loading");
      btn.disabled = false;
    }
  }
}

/* =========================
   LOGOUT
========================= */
export async function logout() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    showToast("ไม่สามารถออกจากระบบได้", "error");
    return;
  }

  showToast("ออกจากระบบเรียบร้อย", "success");

  setTimeout(() => {
    window.location.href = "login.html";
  }, 500);
}
