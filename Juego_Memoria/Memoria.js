// Sonidos con Web Audio API
function crearSonido(tipo) {
  if (!window.sonidoActivo) return;
  
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.connect(gain);
  gain.connect(ctx.destination);

  if (tipo === 'flip') {
    osc.frequency.value = 400;
    gain.gain.value = 0.1;
    osc.type = 'sine';
  } else if (tipo === 'match') {
    osc.frequency.value = 600;
    gain.gain.value = 0.15;
    osc.type = 'sine';
  } else if (tipo === 'win') {
    osc.frequency.setValueAtTime(523, ctx.currentTime);
    osc.frequency.setValueAtTime(659, ctx.currentTime + 0.2);
    osc.frequency.setValueAtTime(784, ctx.currentTime + 0.4);
    gain.gain.value = 0.2;
    osc.type = 'sine';
  }

  osc.start();
  if (tipo !== 'win') {
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.stop(ctx.currentTime + 0.3);
  } else {
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.stop(ctx.currentTime + 0.6);
  }
}

// 🔢 15 NIVELES – máximo 12 pares (24 cartas)
const niveles = [
  { pares: 2 },
  { pares: 2 },
  { pares: 3 },
  { pares: 3 },
  { pares: 4 },
  { pares: 4 },
  { pares: 5 },
  { pares: 5 },
  { pares: 6 },
  { pares: 6 },
  { pares: 8 },
  { pares: 8 },
  { pares: 10 },
  { pares: 10 },
  { pares: 12 }
];

// 🖼️ IMÁGENES – usando tus archivos
const todasImagenes = [
  'Imagenes_Memoria/Ave.png',
  'Imagenes_Memoria/Conejo.png',
  'Imagenes_Memoria/Delfin.png',
  'Imagenes_Memoria/Elefante.png',
  'Imagenes_Memoria/Gato.png',
  'Imagenes_Memoria/Mariposa.png',
  'Imagenes_Memoria/Oso.png',
  'Imagenes_Memoria/Panda.png',
  'Imagenes_Memoria/Pato.png',
  'Imagenes_Memoria/Perro.png',
  'Imagenes_Memoria/Pez.png',
  'Imagenes_Memoria/Vaca.png'
];

let nivelActual = 0;
let cartasVolteadas = [];
let bloqueo = false;
let aciertos = 0;
window.sonidoActivo = true;

// Elementos
const pantallaBienvenida = document.getElementById('pantalla-bienvenida');
const tablero = document.getElementById('tablero');
const pantallaGanar = document.getElementById('pantalla-ganar');
const btnEmpezar = document.getElementById('btn-empezar');
const btnSiguiente = document.getElementById('btn-siguiente');
const btnReiniciar = document.getElementById('btn-reiniciar');
const nivelNum = document.getElementById('nivel-num');
const btnSonido = document.getElementById('btn-sonido');
const audioFondo = document.getElementById('audio-fondo');

// Eventos
btnEmpezar.addEventListener('click', () => {
  pantallaBienvenida.classList.add('oculta');
  iniciarJuego();
});

btnSiguiente.addEventListener('click', () => {
  if (nivelActual < niveles.length - 1) {
    nivelActual++;
    iniciarJuego();
  } else {
    alert('¡Felicidades! Completaste todos los niveles.');
    nivelActual = 0;
    iniciarJuego();
  }
});

btnReiniciar.addEventListener('click', () => {
  nivelActual = 0;
  iniciarJuego();
});

btnSonido.addEventListener('click', () => {
  window.sonidoActivo = !window.sonidoActivo;
  btnSonido.textContent = window.sonidoActivo ? '🔊' : '🔇';
  if (window.sonidoActivo) {
    audioFondo.play().catch(e => console.log("Audio no permitido"));
  } else {
    audioFondo.pause();
  }
});

function iniciarJuego() {
  pantallaGanar.classList.add('oculta');
  tablero.innerHTML = '';
  cartasVolteadas = [];
  bloqueo = false;
  aciertos = 0;
  nivelNum.textContent = nivelActual + 1;

  const nivel = niveles[nivelActual];
  const imagenesNivel = todasImagenes.slice(0, nivel.pares);
  const cartas = [...imagenesNivel, ...imagenesNivel];

  // Barajar
  for (let i = cartas.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cartas[i], cartas[j]] = [cartas[j], cartas[i]];
  }

  // Ajustar columnas
  const total = cartas.length;
  let cols = 2;
  if (total <= 6) cols = 3;
  else if (total <= 12) cols = 4;
  else if (total <= 20) cols = 5;
  else cols = 6;
  tablero.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;

  // Crear cartas
  cartas.forEach(img => {
    const carta = document.createElement('div');
    carta.classList.add('card');
    carta.innerHTML = `
      <div class="card-inner">
        <div class="card-front">?</div>
        <div class="card-back">
          <img src="${img}" alt="Pictograma">
        </div>
      </div>
    `;
    carta.addEventListener('click', () => voltearCarta(carta, img));
    tablero.appendChild(carta);
  });
}

function voltearCarta(carta, img) {
  if (bloqueo || carta.classList.contains('flipped') || cartasVolteadas.length >= 2) return;

  crearSonido('flip');
  carta.classList.add('flipped');
  cartasVolteadas.push({ carta, img });

  if (cartasVolteadas.length === 2) {
    bloqueo = true;
    const [c1, c2] = cartasVolteadas;

    if (c1.img === c2.img) {
      crearSonido('match');
      aciertos++;
      cartasVolteadas = [];
      bloqueo = false;

      if (aciertos === niveles[nivelActual].pares) {
        setTimeout(() => {
          crearSonido('win');
          pantallaGanar.classList.remove('oculta');
        }, 500);
      }
    } else {
      setTimeout(() => {
        c1.carta.classList.remove('flipped');
        c2.carta.classList.remove('flipped');
        cartasVolteadas = [];
        bloqueo = false;
      }, 1000);
    }
  }
}

// Activar audio al interactuar
document.body.addEventListener('click', () => {
  if (window.sonidoActivo && audioFondo.paused) {
    audioFondo.play().catch(e => console.log("Audio no permitido"));
  }
}, { once: true });