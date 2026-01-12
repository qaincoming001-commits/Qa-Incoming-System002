import { supabase } from "./supabase.js";

/* =====================
  DOM ELEMENTS
===================== */
const grid = document.getElementById("ingredientGrid");
const snackbar = document.getElementById("snackbar");
const undoBtn = document.getElementById("undoBtn");

const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");

// 🔹 counter
const countMeat = document.getElementById("countMeat");
const countIngredient = document.getElementById("countIngredient");
const countTotal = document.getElementById("countTotal");

/* =====================
  STATE
===================== */
let allIngredients = [];
let lastDeletedItem = null;
let snackbarTimer = null;

/* =====================
  RENDER CARD
===================== */
function renderCard(item) {
  const imageUrl = item.good_image_url || "images/placeholder.png";

  return `
    <div class="card" data-id="${item.id}">
      <div class="card-image">
        <img src="${imageUrl}" alt="${item.name}">
      </div>

      <div class="card-body">
        <h3 class="card-title">${item.name}</h3>

        <p class="card-meta">
          <span class="badge badge-${item.category.toLowerCase()}">
            ${item.category}
          </span>
          Supplier: ${item.supplier}
        </p>

        <div class="card-actions">
          <a href="detail.html?id=${item.id}" class="card-link">ดูรายละเอียด</a>
          <a href="form.html?id=${item.id}" class="btn-edit">แก้ไข</a>
          <button class="btn-delete" data-id="${item.id}">ลบ</button>
        </div>
      </div>
    </div>
  `;
}

/* =====================
  LOAD INGREDIENTS
===================== */
async function loadIngredients() {
  const { data, error } = await supabase
    .from("ingredients")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);
    grid.innerHTML = "<p>โหลดข้อมูลไม่สำเร็จ</p>";
    return;
  }

  allIngredients = data || [];
  applyFilter(); // 🔹 จะ render + update count ที่นี่
}

loadIngredients();

/* =====================
  SEARCH & FILTER
===================== */
function applyFilter() {
  const keyword = searchInput.value.toLowerCase();
  const type = typeFilter.value;

  const filtered = allIngredients.filter(item => {
    const matchKeyword =
      item.name.toLowerCase().includes(keyword) ||
      item.supplier.toLowerCase().includes(keyword);

    const matchType = !type || item.category === type;

    return matchKeyword && matchType;
  });

  // render
  if (filtered.length === 0) {
    grid.innerHTML = "<p>ไม่พบข้อมูล</p>";
  } else {
    grid.innerHTML = filtered.map(renderCard).join("");
  }

  // 🔹 update counter
  updateCounter(filtered);
}

searchInput.addEventListener("input", applyFilter);
typeFilter.addEventListener("change", applyFilter);

/* =====================
  COUNTER
===================== */
function updateCounter(list) {
  const meatCount = list.filter(i => i.category === "Meat").length;
  const ingredientCount = list.filter(i => i.category === "Ingredient").length;

  countMeat.textContent = `Meat: ${meatCount}`;
  countIngredient.textContent = `Ingredient: ${ingredientCount}`;
  countTotal.textContent = `ทั้งหมด: ${list.length}`;
}

/* =====================
  DELETE + UNDO
===================== */
grid.addEventListener("click", async (e) => {
  if (!e.target.classList.contains("btn-delete")) return;

  const id = e.target.dataset.id;
  const card = e.target.closest(".card");

  if (!confirm("คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลนี้?")) return;

  const { data } = await supabase
    .from("ingredients")
    .select("*")
    .eq("id", id)
    .single();

  lastDeletedItem = data;

  const { error } = await supabase
    .from("ingredients")
    .delete()
    .eq("id", id);

  if (error) {
    alert("ลบข้อมูลไม่สำเร็จ");
    return;
  }

  card.remove();
  allIngredients = allIngredients.filter(i => i.id !== id);
  applyFilter(); // 🔹 update list + counter
  showSnackbar();
});

/* =====================
  SNACKBAR
===================== */
function showSnackbar() {
  snackbar.classList.add("show");

  if (snackbarTimer) clearTimeout(snackbarTimer);

  snackbarTimer = setTimeout(() => {
    snackbar.classList.remove("show");
    lastDeletedItem = null;
  }, 5000);
}

/* =====================
  UNDO BUTTON
===================== */
undoBtn.addEventListener("click", async () => {
  if (!lastDeletedItem) return;

  const { id, created_at, ...restoreData } = lastDeletedItem;

  const { error } = await supabase
    .from("ingredients")
    .insert([restoreData]);

  if (error) {
    alert("กู้คืนข้อมูลไม่สำเร็จ");
    return;
  }

  snackbar.classList.remove("show");
  lastDeletedItem = null;
  loadIngredients(); // 🔹 โหลดใหม่ + counter อัปเดต
});
