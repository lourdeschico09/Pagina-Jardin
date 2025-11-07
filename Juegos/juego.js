const preguntas = [
  ..."ABCDEFGHIJKLMNÑOPQRSTUVWXYZ".split("").map(letra => ({
    tipo: "letra",
    imagen: `letra_${letra.toLowerCase()}.png`,
    pregunta: "¿QUÉ LETRA ES?",
    opciones: mezclar([`LETRA ${letra}`, ...generarDistractores(letra, "letra").map(l => `LETRA ${l}`)]),
    respuesta: `LETRA ${letra}`
  })),
  ...[1,2,3,4,5,6,7,8,9,10].map(num => ({
    tipo: "número",
    imagen: `numero_${num}.png`,
    pregunta: "¿QUÉ NÚMERO ES?",
    opciones: mezclar([num.toString(), ...generarDistractores(num.toString(), "número")].map(n => n.toUpperCase())),
    respuesta: num.toString().toUpperCase()
  })),
  ...["perro", "gato", "vaca", "caballo", "pato", "león", "elefante", "mono", "lobo", "oveja", "gallina", "conejo", "jirafa", "tigre", "zorro"].map(animal => ({
    tipo: "animal",
    imagen: `${animal}.png`,
    pregunta: "¿QUÉ ANIMAL ES?",
    opciones: mezclar([animal, ...generarDistractores(animal, "animal")].map(a => a.toUpperCase())),
    respuesta: animal.toUpperCase()
  }))
];

let preguntasMezcladas = [];
let preguntaActual = 0;
let respuestasCorrectas = 0;
let nivelDificultad = null;
let tiempoRestante = 0;
let temporizador = null;
let lecturaActual = "";
let juegoActivo = false;
let lecturaEnCurso = false;
let opcionesActivas = false;
let lecturaCompleta = false;

function capitalizar(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function generarDistractores(correcta, tipo) {
  const bancos = {
    letra: "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ".split("").filter(l => l !== correcta),
    número: ["1","2","3","4","5","6","7","8","9","10"].filter(n => n !== correcta),
    animal: ["perro","gato","vaca","caballo","pato","león","elefante","mono","lobo","oveja","gallina","conejo","jirafa","tigre","zorro"].filter(a => a !== correcta.toLowerCase())
  };

  const distractores = [];
  while (distractores.length < 3) {
    const candidato = bancos[tipo][Math.floor(Math.random() * bancos[tipo].length)];
    if (!distractores.includes(candidato)) distractores.push(candidato);
  }
  return distractores;
}

function mezclar(array) {
  return array.sort(() => Math.random() - 0.5);
}

function seleccionarNivel(nivel) {
  if (juegoActivo) return;
  nivelDificultad = nivel;
  const tiempos = { 1: 60, 2: 45, 3: 30, 4: 15 };
  const mensaje = `Nivel ${nivel} seleccionado. Tendrás ${tiempos[nivel]} segundos para responder cada pregunta.`;
  document.getElementById("mensajeTiempo").textContent = `⏱ ${mensaje}`;
  leerTexto(mensaje);
  document.getElementById("botonInicio").disabled = false;
}

function iniciarJuego() {
  if (!nivelDificultad) return;
  juegoActivo = true;
  document.getElementById("configuracion").style.display = "none";
  preguntasMezcladas = mezclar([...preguntas]);
  preguntaActual = 0;
  respuestasCorrectas = 0;
  cargarPregunta();
}

function obtenerTiempoPorNivel(nivel) {
  return { 1: 60, 2: 45, 3: 30, 4: 15 }[nivel] || 60;
}

function iniciarTemporizador(respuestaCorrecta) {
  clearInterval(temporizador);
  tiempoRestante = obtenerTiempoPorNivel(nivelDificultad);
  document.getElementById("tiempo").textContent = `⏳ Tiempo restante: ${tiempoRestante}s`;

  temporizador = setInterval(() => {
    tiempoRestante--;
    document.getElementById("tiempo").textContent = `⏳ Tiempo restante: ${tiempoRestante}s`;
    if (tiempoRestante <= 0) {
      clearInterval(temporizador);
      detenerLectura();
      opcionesActivas = false;
      lecturaCompleta = false;
      mostrarRespuestaAutomatica(respuestaCorrecta);
      leerTexto(`Se acabó el tiempo. La respuesta correcta era ${respuestaCorrecta}.`);
      setTimeout(() => pasarASiguientePregunta(false), 5000);
    }
  }, 1000);
}

function leerTexto(texto, callback) {
  detenerLectura();
  const voz = new SpeechSynthesisUtterance(texto);
  voz.lang = "es-ES";
  voz.rate = 1.1;
  lecturaEnCurso = true;
  voz.onend = () => {
    lecturaEnCurso = false;
    if (callback) callback();
  };
  speechSynthesis.speak(voz);
}

function detenerLectura() {
  if (lecturaEnCurso || speechSynthesis.speaking) {
    speechSynthesis.cancel();
    lecturaEnCurso = false;
  }
}

function cargarPregunta() {
  detenerLectura();
  clearInterval(temporizador);
  opcionesActivas = false;
  lecturaCompleta = false;

  const datos = preguntasMezcladas[preguntaActual];
  document.getElementById("tituloPregunta").textContent = datos.pregunta.toUpperCase();
  document.getElementById("imagen").src = datos.imagen;
  document.getElementById("imagen").style.display = "block";
  document.getElementById("contador").textContent = `Pregunta: ${preguntaActual + 1}/${preguntasMezcladas.length}`;
  document.getElementById("resultadoFinal").style.display = "none";
  document.getElementById("repetir").style.display = "inline-block";

  const contenedorOpciones = document.getElementById("opciones");
  contenedorOpciones.innerHTML = "";

  lecturaActual = datos.pregunta;

  datos.opciones.forEach(opcion => {
    const boton = document.createElement("button");
    boton.textContent = opcion;
    boton.className = "opcion";
    boton.disabled = true;
    boton.onclick = () => verificarRespuesta(opcion, datos.respuesta, boton, datos.tipo);
    boton.onmouseover = () => {
      if (opcionesActivas && lecturaCompleta) {
        detenerLectura();
        leerTexto(opcion);
      }
    };
    contenedorOpciones.appendChild(boton);
  });

  leerTexto(datos.pregunta, () => {
    let opcionesTexto = datos.opciones.join(", ");
    lecturaActual += `. ${opcionesTexto}`;
    setTimeout(() => {
      leerTexto(opcionesTexto, () => {
        document.querySelectorAll(".opcion").forEach(b => b.disabled = false);
        opcionesActivas = true;
        lecturaCompleta = true;
        iniciarTemporizador(datos.respuesta);
      });
    }, 500);
  });

  document.getElementById("repetir").onmouseover = () => {
    if (!lecturaEnCurso && lecturaCompleta) leerTexto(lecturaActual);
  };
}

function repetirPregunta() {
  if (!lecturaEnCurso && lecturaCompleta) leerTexto(lecturaActual);
}

function verificarRespuesta(seleccionada, correcta, boton, tipo) {
  clearInterval(temporizador);
  detenerLectura();
  opcionesActivas = false;
  lecturaCompleta = false;

  const botones = document.querySelectorAll(".opcion");
  botones.forEach(b => {
    b.disabled = true;
    if (b.textContent === correcta) {
      b.classList.add("correcta");
    } else {
      b.classList.add("incorrecta");
    }
  });

  if (seleccionada === correcta) {
    respuestasCorrectas++;
    const aplausos = document.getElementById("aplausos");
    if (aplausos) aplausos.play();
  } else {
    leerTexto(`No. La respuesta correcta es ${correcta}.`);
  }

  setTimeout(() => pasarASiguientePregunta(true), 5000);
}

function mostrarRespuestaAutomatica(correcta) {
  const botones = document.querySelectorAll(".opcion");
  botones.forEach(b => {
    b.disabled = true;
    if (b.textContent === correcta) {
      b.classList.add("correcta");
    } else {
      b.classList.add("incorrecta");
    }
  });
}

function pasarASiguientePregunta(respondio) {
  preguntaActual++;

  if (preguntaActual < preguntasMezcladas.length) {
    setTimeout(() => cargarPregunta(), 5000);
  } else {
    juegoActivo = false;
    document.getElementById("opciones").innerHTML = "";
    document.getElementById("imagen").style.display = "none";
    document.getElementById("tituloPregunta").textContent = "¡JUEGO TERMINADO!";
    document.getElementById("contador").textContent = "";
    document.getElementById("tiempo").textContent = "";
    document.getElementById("resultadoFinal").style.display = "block";
    document.getElementById("resultadoFinal").textContent = `Respuestas correctas: ${respuestasCorrectas}/${preguntasMezcladas.length}`;
    leerTexto(`Juego terminado. Respondiste correctamente ${respuestasCorrectas} de ${preguntasMezcladas.length} preguntas.`);

    document.getElementById("configuracion").style.display = "block";
    document.getElementById("botonInicio").disabled = true;
    document.getElementById("mensajeTiempo").textContent = "";
  }
}
