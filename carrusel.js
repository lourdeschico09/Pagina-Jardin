const items = document.querySelectorAll(".carrusel-item");
const prev = document.querySelector(".prev");
const next = document.querySelector(".next");
let index = 0;

function mostrarItem(nuevoIndex) {
  items[index].classList.remove("active");
  index = (nuevoIndex + items.length) % items.length;
  items[index].classList.add("active");
}

// Flechas manuales
prev.addEventListener("click", () => mostrarItem(index - 1));
next.addEventListener("click", () => mostrarItem(index + 1));

// 🔹 Cambio automático más lento (cada 8 segundos)
setInterval(() => mostrarItem(index + 1), 8000);




// Burbujas Animacion

document.addEventListener("DOMContentLoaded", () => {
  const burbujas = document.querySelectorAll(".burbuja");
  burbujas.forEach((b, i) => {
    b.style.opacity = 0;
    setTimeout(() => {
      b.style.transition = "opacity 0.6s ease";
      b.style.opacity = 1;
    }, 300 * i);
  });
});





// Destino, Data-Link
document.querySelectorAll(".burbuja, .cancion-card").forEach(b => {
  b.addEventListener("click", () => {
    const destino = b.getAttribute("data-link");
    if (destino) window.location.href = destino;
  });
});

