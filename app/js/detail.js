import { supabase } from "./supabase.js";

/* =====================
   GET ID
===================== */
const params = new URLSearchParams(window.location.search);
const id = params.get("id");

if (!id) {
  alert("ไม่พบข้อมูลวัตถุดิบ");
  window.location.href = "index.html";
}

/* =====================
   ELEMENTS
===================== */
const modal = document.getElementById("imageModal");
const modalImage = document.getElementById("modalImage");
const closeModal = document.querySelector(".modal-close");
const loading = document.getElementById("loadingOverlay");

// 🔹 PDF
const specSection = document.getElementById("specSection");
const specPdfLink = document.getElementById("specPdfLink");

/* =====================
   MODAL
===================== */
function openModal(src) {
  if (!src) return;
  modalImage.src = src;
  modal.style.display = "flex";
}

closeModal.addEventListener("click", () => {
  modal.style.display = "none";
});

modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.style.display = "none";
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") modal.style.display = "none";
});

/* =====================
   LOAD DETAIL
===================== */
async function loadDetail() {
  loading.style.display = "flex";

  const { data, error } = await supabase
    .from("ingredients")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) {
    loading.style.display = "none";
    alert("โหลดข้อมูลไม่สำเร็จ");
    console.error(error);
    return;
  }

  /* ---------- TEXT INFO ---------- */
  document.getElementById("detailName").textContent = data.name;
  document.getElementById("detailSupplier").textContent = data.supplier;
  document.getElementById("detailDescription").textContent =
    data.description || "-";

  /* ---------- BADGE ---------- */
  const typeBadge = document.getElementById("detailType");
  typeBadge.textContent = data.category;
  typeBadge.className = `badge badge-${data.category.toLowerCase()}`;

  /* ---------- GOOD IMAGE ---------- */
  const goodImg = document.getElementById("goodImage");
  const goodBox = goodImg.closest(".image-box");

  if (data.good_image_url) {
    goodImg.src = data.good_image_url;
    goodImg.classList.add("detail-image");
    goodImg.onclick = () => openModal(data.good_image_url);
  } else {
    goodBox.style.display = "none";
  }

  /* ---------- BAD IMAGE ---------- */
  const badImg = document.getElementById("badImage");
  const badBox = badImg.closest(".image-box");

  if (data.bad_image_url) {
    badImg.src = data.bad_image_url;
    badImg.classList.add("detail-image");
    badImg.onclick = () => openModal(data.bad_image_url);
  } else {
    badBox.style.display = "none";
  }

  /* ---------- SPEC PDF ---------- */
  if (data.spec_pdf_url) {
    specPdfLink.href = data.spec_pdf_url;
    specSection.style.display = "block";
  }

  /* ---------- EDIT BUTTON ---------- */
  const editBtn = document.getElementById("editBtn");
  if (editBtn) {
    editBtn.href = `form.html?id=${id}`;
  }

  loading.style.display = "none";
}

loadDetail();
