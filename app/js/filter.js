const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");
const cards = document.querySelectorAll(".card");

function filterCards() {
  const searchText = searchInput.value.toLowerCase();
  const selectedType = typeFilter.value;

  cards.forEach(card => {
    const name = card.dataset.name.toLowerCase();
    const supplier = card.dataset.supplier.toLowerCase();
    const type = card.dataset.type;

    const matchSearch =
      name.includes(searchText) || supplier.includes(searchText);

    const matchType =
      selectedType === "" || type === selectedType;

    if (matchSearch && matchType) {
      card.style.display = "";
    } else {
      card.style.display = "none";
    }
  });
}

searchInput.addEventListener("input", filterCards);
typeFilter.addEventListener("change", filterCards);
