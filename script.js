// ==============================================
// KAVIN — script.js
// Edit site behaviour here.
// ==============================================

// ---------- Year in footer ----------
document.getElementById("year").textContent = new Date().getFullYear();

// ---------- Order Now modal ----------
function orderNow() {
  const overlay = document.createElement("div");
  overlay.style.cssText = `
    position: fixed; inset: 0;
    background: rgba(0,0,0,0.5);
    backdrop-filter: blur(4px);
    display: flex; align-items: center; justify-content: center;
    z-index: 9999;
    animation: fadeIn 0.2s ease;
  `;

  overlay.innerHTML = `
    <div style="
      background: #fff; border-radius: 20px; padding: 40px;
      max-width: 380px; width: 90%; text-align: center;
      box-shadow: 0 30px 80px rgba(0,0,0,0.3);
      animation: slideUp 0.3s ease;
    ">
      <div style="font-size: 48px; margin-bottom: 16px;">🍽️</div>
      <h3 style="font-family:'Playfair Display',serif; font-size:24px; margin-bottom:8px; color:#1a1208;">
        Ordering System
      </h3>
      <p style="color:#7a6e62; margin-bottom:8px; font-family:'DM Sans',sans-serif;">
        Our ordering portal is launching soon!
      </p>
      <p style="color:#7a6e62; margin-bottom:24px; font-family:'DM Sans',sans-serif;">
        Use code <strong style="color:#e84c1f;">KAVIN20</strong> for 20% off your first order.
      </p>
      <button
        onclick="this.closest('div[style]').parentElement.remove()"
        style="
          background: #e84c1f; color: #fff; border: none;
          padding: 12px 32px; border-radius: 50px;
          font-size: 16px; cursor: pointer;
          font-family: 'DM Sans', sans-serif; font-weight: 500;
        "
      >
        Got it!
      </button>
    </div>
  `;

  // Click outside to close
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) overlay.remove();
  });

  document.body.appendChild(overlay);
}

// ---------- Scroll reveal animations ----------
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  },
  { threshold: 0.12 }
);

document
  .querySelectorAll(".feature-box, .menu-card, .stat")
  .forEach((el) => {
    el.classList.add("reveal");
    revealObserver.observe(el);
  });

// ---------- Navbar shadow on scroll ----------
window.addEventListener("scroll", () => {
  const nav = document.querySelector(".navbar");
  if (window.scrollY > 20) {
    nav.style.boxShadow = "0 4px 24px rgba(30,16,4,0.10)";
  } else {
    nav.style.boxShadow = "none";
  }
});