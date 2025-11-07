let actual = null;

function playSong(id) {
  const audio = document.getElementById(id);

  if (actual && actual !== audio) {
    actual.pause();
    actual.currentTime = 0;
  }

  if (audio.paused) {
    audio.play();
    actual = audio;
  } else {
    audio.pause();
  }
}





// Destino, Data-Link
document.querySelectorAll(".burbuja, .cancion-card").forEach(b => {
  b.addEventListener("click", () => {
    const destino = b.getAttribute("data-link");
    if (destino) window.location.href = destino;
  });
});