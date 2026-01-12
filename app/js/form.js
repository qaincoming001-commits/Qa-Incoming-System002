import { supabase } from "./supabase.js";

/* =====================
  DOM ELEMENTS
===================== */
const form = document.querySelector("form");

const nameInput = document.getElementById("name");
const supplierInput = document.getElementById("supplier");
const categoryInput = document.getElementById("category");
const descriptionInput = document.getElementById("description");

const goodImageInput = document.getElementById("goodImage");
const badImageInput = document.getElementById("badImage");
const specPdfInput = document.getElementById("specPdfInput"); // ✅ NEW

const goodPreview = document.getElementById("goodPreview");
const badPreview = document.getElementById("badPreview");

/* =====================
  CHECK EDIT MODE
===================== */
const params = new URLSearchParams(window.location.search);
const id = params.get("id");

if (id) {
  setEditMode();
  loadIngredient();
}

/* =====================
  IMAGE PREVIEW
===================== */
function previewImage(input, preview) {
  if (!input.files || !input.files[0]) return;

  const file = input.files[0];
  preview.src = URL.createObjectURL(file);
  preview.style.display = "block";
}

goodImageInput.addEventListener("change", () => {
  previewImage(goodImageInput, goodPreview);
});

badImageInput.addEventListener("change", () => {
  previewImage(badImageInput, badPreview);
});

/* =====================
  UPLOAD IMAGE
===================== */
async function uploadImage(file) {
  const fileName = `${Date.now()}-${file.name}`;

  const { error } = await supabase.storage
    .from("ingredient-images")
    .upload(fileName, file, { upsert: true });

  if (error) {
    console.error("UPLOAD IMAGE ERROR:", error);
    alert("อัปโหลดรูปไม่สำเร็จ");
    return null;
  }

  const { data } = supabase.storage
    .from("ingredient-images")
    .getPublicUrl(fileName);

  return data.publicUrl;
}

/* =====================
  UPLOAD SPEC PDF ✅
===================== */
async function uploadSpecPdf(file, ingredientId) {
  const filePath = `${ingredientId}/spec.pdf`;

  const { error } = await supabase.storage
    .from("ingredient-specs")
    .upload(filePath, file, {
      upsert: true,
      contentType: "application/pdf",
    });

  if (error) {
    console.error("UPLOAD PDF ERROR:", error);
    alert("อัปโหลด PDF ไม่สำเร็จ");
    return null;
  }

  const { data } = supabase.storage
    .from("ingredient-specs")
    .getPublicUrl(filePath);

  return data.publicUrl;
}

/* =====================
  LOAD DATA (EDIT MODE)
===================== */
async function loadIngredient() {
  const { data, error } = await supabase
    .from("ingredients")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error("LOAD ERROR:", error);
    return;
  }

  nameInput.value = data.name;
  supplierInput.value = data.supplier;
  categoryInput.value = data.category;
  descriptionInput.value = data.description || "";

  if (data.good_image_url) {
    goodPreview.src = data.good_image_url;
    goodPreview.style.display = "block";
  }

  if (data.bad_image_url) {
    badPreview.src = data.bad_image_url;
    badPreview.style.display = "block";
  }

  // 📄 PDF (แค่บอกว่ามีไฟล์ ไม่ preload)
  if (data.spec_pdf_url && specPdfInput) {
    specPdfInput.dataset.hasPdf = "true";
  }
}

/* =====================
  FORM SUBMIT
===================== */
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  let goodImageUrl = null;
  let badImageUrl = null;
  let specPdfUrl = null;

  if (goodImageInput.files[0]) {
    goodImageUrl = await uploadImage(goodImageInput.files[0]);
  }

  if (badImageInput.files[0]) {
    badImageUrl = await uploadImage(badImageInput.files[0]);
  }

  // 📄 PDF
  if (specPdfInput && specPdfInput.files[0]) {
    const ingredientId = id || crypto.randomUUID();
    specPdfUrl = await uploadSpecPdf(
      specPdfInput.files[0],
      ingredientId
    );
  }

  const payload = {
    name: nameInput.value.trim(),
    supplier: supplierInput.value.trim(),
    category: categoryInput.value,
    description: descriptionInput.value.trim(),
  };

  if (goodImageUrl) payload.good_image_url = goodImageUrl;
  if (badImageUrl) payload.bad_image_url = badImageUrl;
  if (specPdfUrl) payload.spec_pdf_url = specPdfUrl;

  console.log("PAYLOAD:", payload);

  if (id) {
    const { error } = await supabase
      .from("ingredients")
      .update(payload)
      .eq("id", id);

    if (error) {
      console.error("UPDATE ERROR:", error);
      alert(error.message);
      return;
    }
  } else {
    const { error } = await supabase
      .from("ingredients")
      .insert([payload]);

    if (error) {
      console.error("INSERT ERROR:", error);
      alert(error.message);
      return;
    }
  }

  window.location.href = "index.html";
});

/* =====================
  UI HELPERS
===================== */
function setEditMode() {
  const title = document.querySelector(".page-title");
  const button = document.querySelector(".btn-save");

  if (title) title.textContent = "แก้ไขวัตถุดิบ";
  if (button) button.textContent = "บันทึกการแก้ไข";
}
