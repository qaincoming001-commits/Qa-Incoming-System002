const bar = document.getElementById("bar");
const btn = document.getElementById("enterBtn");

const targetURL = "https://qaincoming001-commits.github.io/Qa-Incoming-System-01/"; // 👈 ใส่เว็บหลักตรงนี้

let progress = 0;
let redirected = false;

// โหลด progress
const loader = setInterval(() => {
  progress += 20;
  bar.style.width = progress + "%";

  if (progress >= 100) {
    clearInterval(loader);
    goToSite();
  }
}, 800);

// ปุ่มกดเข้า
btn.addEventListener("click", goToSite);

function goToSite() {
  if (redirected) return;
  redirected = true;

  // fade out ก่อนเข้าเว็บ
  document.body.style.transition = "opacity 0.8s";
  document.body.style.opacity = 0;

  setTimeout(() => {
    window.location.href = targetURL;
  }, 800);
}
