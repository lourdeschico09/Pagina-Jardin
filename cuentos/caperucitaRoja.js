// --- Configuración inicial ---
const book = document.getElementById('book');
const originalPages = Array.from(document.querySelectorAll('.page'));
const totalPages = originalPages.length; // 24 páginas

// Audio
let currentAudio = null;
let currentPageIndex = 0; // Índice global de página (0 a 23)
let currentSheet = 0;     // Índice de hoja (0 a 11)
let isAudiobookMode = false;
let isNavigating = false; // 🔒 Evita múltiples clics rápidos

// Lista de archivos de audio: 1 por página visual (en orden)
// Lista de archivos de audio: 1 por página visual (en orden)
const audioFiles = [
  'audio/caperucita-roja/portada.mp3',   // Página 0 (portada)
  'audio/caperucita-roja/audio1.mp3',     // Página 1
  'audio/caperucita-roja/audio2.mp3',     // Página 2
  'audio/caperucita-roja/audio3.mp3',     // Página 3
  'audio/caperucita-roja/audio4.mp3',     // Página 4
  'audio/caperucita-roja/audio5.mp3',     // Página 5
  'audio/caperucita-roja/audio6.mp3',     // Página 6
  'audio/caperucita-roja/audio7.mp3',     // Página 7
  'audio/caperucita-roja/audio8.mp3',     // Página 8
  'audio/caperucita-roja/audio9.mp3',     // Página 9
  'audio/caperucita-roja/audio10.mp3',    // Página 10
  'audio/caperucita-roja/audio11.mp3',    // Página 11
  'audio/caperucita-roja/audio12.mp3',    // Página 12
  'audio/caperucita-roja/audio13.mp3',    // Página 13
  'audio/caperucita-roja/audio14.mp3',    // Página 14
  'audio/caperucita-roja/audio15.mp3',    // Página 15
  'audio/caperucita-roja/audio16.mp3',    // Página 16
  'audio/caperucita-roja/audio17.mp3',    // Página 17
  'audio/caperucita-roja/audio18.mp3',    // Página 18
  'audio/caperucita-roja/audio19.mp3',    // Página 19
  'audio/caperucita-roja/audio20.mp3',    // Página 20
  'audio/caperucita-roja/audio21.mp3',    // Página 21
  'audio/caperucita-roja/audio22.mp3',    // Página 22
  'audio/caperucita-roja/audio23.mp3',    // Página 23
  'audio/caperucita-roja/audio24.mp3',    // Página 24
  'audio/caperucita-roja/audio25.mp3',    // Página 25
  'audio/caperucita-roja/audio26.mp3',    // Página 26
  'audio/caperucita-roja/audio27.mp3',    // Página 27
  'audio/caperucita-roja/audio28.mp3',    // Página 28
  'audio/caperucita-roja/audio29.mp3',    // Página 29
  'audio/caperucita-roja/audio30.mp3',    // Página 30
  'audio/caperucita-roja/audio31.mp3',    // Página 31
  'audio/caperucita-roja/audio32.mp3',    // Página 32
];

// Sonido de giro de página
const audioPageTurn = new Audio('audio/sonido_pag.mp3');

// Limpiar contenedor del libro
book.innerHTML = '';

// Asegurar número par de páginas
const pages = [...originalPages];
if (pages.length % 2 === 1) {
  const blank = document.createElement('div');
  blank.className = 'page';
  blank.innerHTML = '<div style="width:100%;height:100%;background:white;"></div>';
  pages.push(blank);
}

book.style.position = 'relative';
book.style.width = '100%';
book.style.height = '100%';
book.style.perspective = '2000px';

const sheetCount = pages.length / 2;
const sheets = [];

for (let i = 0; i < sheetCount; i++) {
  const sheet = document.createElement('div');
  sheet.className = 'sheet';
  sheet.style.position = 'absolute';
  sheet.style.width = '100%';
  sheet.style.height = '100%';
  sheet.style.transformStyle = 'preserve-3d';
  sheet.style.transition = 'transform 1s cubic-bezier(0.645, 0.045, 0.355, 1)';
  sheet.style.transformOrigin = 'left center';

  // Frente (página derecha): pages[2*i]
  const front = document.createElement('div');
  front.className = 'sheet-front';
  front.style.position = 'absolute';
  front.style.width = '100%';
  front.style.height = '100%';
  front.style.backfaceVisibility = 'hidden';
  front.style.borderRadius = '5px';
  front.style.boxShadow = 'inset 0 0 12px rgba(0,0,0,0.03), 0 6px 20px rgba(0,0,0,0.12)';
  front.style.backgroundColor = '#fdfdfd';
  front.style.backgroundImage = 'linear-gradient(45deg, rgba(255,255,255,0.4) 0%, transparent 60%)';
  front.style.display = 'flex';
  front.style.justifyContent = 'center';
  front.style.alignItems = 'center';
  front.style.overflow = 'hidden';

  const imgFront = pages[i * 2].querySelector('img')?.cloneNode(true);
  if (imgFront) {
    imgFront.style.maxWidth = '95%';
    imgFront.style.maxHeight = '95%';
    imgFront.style.objectFit = 'contain';
    imgFront.style.objectPosition = 'center';
    front.appendChild(imgFront);
  }

  // Dorso (página izquierda): pages[2*i + 1]
  const back = document.createElement('div');
  back.className = 'sheet-back';
  back.style.position = 'absolute';
  back.style.width = '100%';
  back.style.height = '100%';
  back.style.backfaceVisibility = 'hidden';
  back.style.borderRadius = '5px';
  back.style.boxShadow = 'inset 0 0 12px rgba(0,0,0,0.03), 0 6px 20px rgba(0,0,0,0.12)';
  back.style.backgroundColor = '#fdfdfd';
  back.style.backgroundImage = 'linear-gradient(45deg, rgba(255,255,255,0.4) 0%, transparent 60%)';
  back.style.display = 'flex';
  back.style.justifyContent = 'center';
  back.style.alignItems = 'center';
  back.style.overflow = 'hidden';

  const imgBack = pages[i * 2 + 1]?.querySelector('img')?.cloneNode(true);
  if (imgBack) {
    imgBack.style.maxWidth = '95%';
    imgBack.style.maxHeight = '95%';
    imgBack.style.objectFit = 'contain';
    imgBack.style.objectPosition = 'center';
    back.appendChild(imgBack);
  }

  sheet.appendChild(front);
  sheet.appendChild(back);
  book.appendChild(sheet);
  sheets.push(sheet);
}

sheets.forEach((sheet, index) => {
  sheet.style.zIndex = sheets.length - index;
});

// --- Reiniciar la vista del libro en modo escritorio ---
function resetBookView() {
  if (document.body.classList.contains('mobile-mode')) return;

  sheets.forEach((sheet, index) => {
    if (index < currentSheet) {
      sheet.style.transform = 'rotateY(-180deg) translateZ(10px)';
      sheet.style.zIndex = index;
    } else {
      sheet.style.transform = 'rotateY(0deg) translateZ(0)';
      sheet.style.zIndex = sheets.length - index;
    }
  });
}

// --- Detectar modo móvil ---
function updateMobileMode() {
  // 🔒 Asegurar que currentPageIndex esté siempre en rango
  if (currentPageIndex < 0) currentPageIndex = 0;
  if (currentPageIndex >= totalPages) currentPageIndex = totalPages - 1;

  const isMobile = window.innerWidth <= 700;
  document.body.classList.toggle('mobile-mode', isMobile);

  if (isMobile) {
    sheets.forEach(sheet => {
      sheet.style.display = 'none';
    });

    let mobileView = document.getElementById('mobile-view');
    if (!mobileView) {
      mobileView = document.createElement('div');
      mobileView.id = 'mobile-view';
      mobileView.style.position = 'absolute';
      mobileView.style.width = '100%';
      mobileView.style.height = '100%';
      mobileView.style.display = 'flex';
      mobileView.style.justifyContent = 'center';
      mobileView.style.alignItems = 'center';
      mobileView.style.background = '#fdfdfd';
      mobileView.style.borderRadius = '5px';
      mobileView.style.boxShadow = 'inset 0 0 12px rgba(0,0,0,0.03), 0 6px 20px rgba(0,0,0,0.12)';
      mobileView.style.overflow = 'hidden';
      book.appendChild(mobileView);
    }

    const imgSrc = originalPages[currentPageIndex].querySelector('img')?.src;
    if (imgSrc) {
      mobileView.innerHTML = `<img src="${imgSrc}" alt="Página ${currentPageIndex + 1}" style="max-width:95%; max-height:95%; object-fit: contain; object-position: center;">`;
    } else {
      mobileView.innerHTML = `<div style="color: #666; font-size: 1.2rem;">Página ${currentPageIndex + 1}</div>`;
    }

  } else {
    sheets.forEach((sheet, index) => {
      sheet.style.display = 'block';
      sheet.style.opacity = '1';
      sheet.style.transform = 'rotateY(0deg)';
      sheet.style.zIndex = sheets.length - index;
    });

    const mobileView = document.getElementById('mobile-view');
    if (mobileView) mobileView.remove();

    currentSheet = Math.ceil(currentPageIndex / 2);
    if (currentSheet >= sheets.length) currentSheet = sheets.length - 1;
    resetBookView();
  }
}

updateMobileMode();
window.addEventListener('resize', updateMobileMode);

// --- Función para reproducir audio ---
function playAudioForPages(pageIndices) {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }

  if (!Array.isArray(pageIndices)) pageIndices = [pageIndices];
  let index = 0;

  const playNext = () => {
    if (index >= pageIndices.length) {
      if (!isAudiobookMode) {
        isAudiobookMode = false;
      }
      return;
    }

    const pageNum = pageIndices[index];
    if (pageNum < 0 || pageNum >= audioFiles.length) {
      index++;
      playNext();
      return;
    }

    currentAudio = new Audio(audioFiles[pageNum]);
    currentAudio.play().catch(e => {
      console.warn("Audio bloqueado. Haz clic para habilitar.");
      alert("Por favor, haz clic en la página para permitir el sonido.");
    });

    currentAudio.onended = () => {
      index++;
      playNext();
    };
  };

  playNext();
}

// --- Reproducir audio de la página actual ---
function playCurrentPageAudio() {
  if (!isAudiobookMode) return;

  let pageIndices = [];

  if (document.body.classList.contains('mobile-mode')) {
    pageIndices = [currentPageIndex];
  } else {
    const leftPage = 2 * currentSheet - 1;
    const rightPage = 2 * currentSheet;

    if (leftPage >= 0 && leftPage < audioFiles.length) {
      pageIndices.push(leftPage);
    }
    if (rightPage >= 0 && rightPage < audioFiles.length) {
      pageIndices.push(rightPage);
    }
  }

  if (pageIndices.length > 0) {
    playAudioForPages(pageIndices);
  }
}

// --- Sonido de giro ---
function playPageTurnSound() {
  audioPageTurn.currentTime = 0;
  audioPageTurn.play().catch(e => console.log("Sonido de página bloqueado"));
}

// --- Navegación con protección contra doble clic ---
document.getElementById('next').addEventListener('click', () => {
  if (isNavigating) return;
  isNavigating = true;
  setTimeout(() => { isNavigating = false; }, 600);

  if (document.body.classList.contains('mobile-mode')) {
    if (currentPageIndex < totalPages - 1) {
      playPageTurnSound();
      currentPageIndex++;
      updateMobileMode();
      playCurrentPageAudio();
    }
  } else {
    if (currentSheet < sheets.length - 1) {
      playPageTurnSound();
      currentSheet++;
      resetBookView();
      playCurrentPageAudio();
    }
  }
});

document.getElementById('prev').addEventListener('click', () => {
  if (isNavigating) return;
  isNavigating = true;
  setTimeout(() => { isNavigating = false; }, 600);

  if (document.body.classList.contains('mobile-mode')) {
    if (currentPageIndex > 0) {
      playPageTurnSound();
      currentPageIndex--;
      updateMobileMode();
      playCurrentPageAudio();
    }
  } else {
    if (currentSheet > 0) {
      playPageTurnSound();
      currentSheet--;
      resetBookView();
      playCurrentPageAudio();
    }
  }
});

// --- Botón volver ---
document.getElementById('btnVolver').addEventListener('click', () => {
  window.location.href = 'index.html';
});

// --- Controles de audio ---
document.getElementById('btnPlayAudio').addEventListener('click', () => {
  isAudiobookMode = true;
  playCurrentPageAudio();
});

document.getElementById('btnPauseAudio').addEventListener('click', () => {
  if (currentAudio) {
    currentAudio.pause();
  }
  isAudiobookMode = false;
});