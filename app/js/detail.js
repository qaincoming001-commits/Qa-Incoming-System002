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
const closeModal = document.querySelector(".image-modal-close, .modal-close");
const loading = document.getElementById("loadingOverlay");

const specSection = document.getElementById("specSection");
const specPdfLink = document.getElementById("specPdfLink");

/* =====================
   MODAL
===================== */
function openModal(src) {
  if (!src || !modal) return;
  modalImage.src = src;
  modal.style.display = "flex";
}

if (closeModal) {
  closeModal.addEventListener("click", () => {
    modal.style.display = "none";
  });
}

if (modal) {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.style.display = "none";
  });
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal) modal.style.display = "none";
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

  /* ---------- TEXT ---------- */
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
  const goodBox = goodImg.closest(".qa-image-card");

  if (data.good_image_url) {
    goodImg.src = data.good_image_url;
    goodImg.onclick = () => openModal(data.good_image_url);
  } else if (goodBox) {
    goodBox.style.display = "none";
  }

  /* ---------- BAD IMAGE ---------- */
  const badImg = document.getElementById("badImage");
  const badBox = badImg.closest(".qa-image-card");

  if (data.bad_image_url) {
    badImg.src = data.bad_image_url;
    badImg.onclick = () => openModal(data.bad_image_url);
  } else if (badBox) {
    badBox.style.display = "none";
  }

  /* ---------- SPEC PDF ---------- */
  if (data.spec_pdf_url) {
    specPdfLink.href = data.spec_pdf_url;
    specSection.style.display = "block";
  }

  /* ---------- EDIT ---------- */
  const editBtn = document.getElementById("editBtn");
  if (editBtn) {
    editBtn.href = `form.html?id=${id}`;
  }

  loading.style.display = "none";
}

loadDetail();
