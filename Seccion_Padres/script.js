document.addEventListener('DOMContentLoaded', () => {
    // --- LÓGICA DE FILTROS (sin cambios) --- //
    const roleCheckboxes = document.querySelectorAll('input[name="role"]');
    const disabilityCheckboxes = document.querySelectorAll('input[name="disability"]');
    const contentCards = document.querySelectorAll('.content-feed .card');

    const filterContent = () => {
        const selectedRoles = Array.from(roleCheckboxes).filter(i => i.checked).map(i => i.value);
        const selectedDisabilities = Array.from(disabilityCheckboxes).filter(i => i.checked).map(i => i.value);
        contentCards.forEach(card => {
            const cardRoles = JSON.parse(card.dataset.role);
            const cardDisabilities = JSON.parse(card.dataset.disability);
            const roleMatch = selectedRoles.length === 0 || selectedRoles.some(role => cardRoles.includes(role));
            const disabilityMatch = selectedDisabilities.length === 0 || selectedDisabilities.some(disability => cardDisabilities.includes(disability));
            card.style.display = (roleMatch && disabilityMatch) ? 'block' : 'none';
        });
    };

    roleCheckboxes.forEach(checkbox => checkbox.addEventListener('change', filterContent));
    disabilityCheckboxes.forEach(checkbox => checkbox.addEventListener('change', filterContent));

    // --- LÓGICA DE LA VENTANA MODAL (ACTUALIZADA) --- //
    const modal = document.getElementById('tool-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const closeModalButton = document.querySelector('.modal-close');
    const toolLinks = document.querySelectorAll('.tool-link');
    let audioContext, oscillator, gainNode; // Para el simulador sensorial
    let flashingInterval; // Para el simulador sensorial

    // --- Contenido y Funcionalidad de las Herramientas --- //
    const modalContent = {
        'banco-recursos': {
            title: 'Banco de Recursos Sensoriales',
            content: `
                <p>Haz clic en un recurso para descargar una guía en formato .txt.</p>
                <div class="resource-item">
                    <span>Guía para Botellas Sensoriales</span>
                    <a href="#" class="download-button" data-content="Guía para Botellas Sensoriales\n\n1. Botella de plástico transparente.\n2. Agua, aceite para bebé o pegamento líquido transparente.\n3. Purpurina, cuentas pequeñas, etc.">Descargar Guía</a>
                </div>
                <div class="resource-item">
                    <span>Creación de Paneles Táctiles</span>
                    <a href="#" class="download-button" data-content="Guía para Paneles Táctiles\n\n1. Cartón grueso.\n2. Diferentes texturas: lija, algodón, tela de pana, etc.\n3. Pegamento fuerte.">Descargar Guía</a>
                </div>
            `
        },
        'creador-historias': {
            title: 'Creador de Historias Sociales',
            content: `
                <p>Completa los campos y genera una historia para imprimir.</p>
                <label for="story-title">Título de la Historia:</label>
                <input type="text" id="story-title" placeholder="Ej: Cuando vamos al dentista">
                <label for="story-text">Texto de la Historia (usa saltos de línea para separar párrafos):</label>
                <textarea id="story-text" rows="5" placeholder="Describe los pasos de la actividad..."></textarea>
                <button id="generate-story-btn" class="cta-button">Generar Historia Imprimible</button>
            `
        },
        'diccionario-lsa': {
            title: 'Diccionario de LSA Interactivo',
            content: `
                <input type="text" id="lsa-search" placeholder="Buscar una seña por nombre...">
                <div id="lsa-grid" class="lsa-grid"></div>
            `
        },
        'simulador-sensorial': {
            title: 'Simulador de Sobrecarga Sensorial',
            content: `
                <p>Usa los controles para experimentar una simulación de sobrecarga.</p>
                <div>
                    <label for="sound-slider">Intensidad de Sonido:</label>
                    <input type="range" id="sound-slider" min="0" max="1" step="0.1" value="0">
                </div>
                <div>
                    <label><input type="checkbox" id="visual-flicker"> Activar parpadeo visual</label>
                </div>
                <p><strong>Nota:</strong> Puede ser una experiencia intensa. Úsalo con precaución.</p>
            `
        },
        'generador-fichas': {
            title: 'Generador de Fichas de Apoyo',
            content: `
                <p>Completa la ficha de apoyo para el niño/a.</p>
                <input type="text" id="ficha-nombre" placeholder="Nombre del niño/a">
                <textarea id="ficha-gustos" rows="3" placeholder="Me gusta mucho..."></textarea>
                <textarea id="ficha-disgustos" rows="3" placeholder="No me gusta..."></textarea>
                <textarea id="ficha-calma" rows="3" placeholder="Lo que me calma es..."></textarea>
                <input type="text" id="ficha-contacto" placeholder="Contacto de emergencia">
                <button id="generate-ficha-btn" class="cta-button">Generar Ficha Imprimible</button>
            `
        },
        'adaptando-entorno': {
            title: 'Guía para Adaptar el Entorno',
            content: `
                <div class="accordion-item">
                    <button class="accordion-header">Iluminación</button>
                    <div class="accordion-content"><p>Prefiere luz natural. Usa luces cálidas y regulables. Evita luces fluorescentes que parpadean.</p></div>
                </div>
                <div class="accordion-item">
                    <button class="accordion-header">Reducción de Ruido</button>
                    <div class="accordion-content"><p>Usa alfombras y cortinas para absorber sonido. Arregla puertas que chirrían. Ofrece auriculares con cancelación de ruido.</p></div>
                </div>
            `
        }
    };

    // --- Funciones para cada Herramienta --- //
    const lsaSigns = [
        { name: 'Hola', img: 'https://via.placeholder.com/100x100.png?text=Hola' },
        { name: 'Gracias', img: 'https://via.placeholder.com/100x100.png?text=Gracias' },
        { name: 'Jugar', img: 'https://via.placeholder.com/100x100.png?text=Jugar' },
        { name: 'Ayuda', img: 'https://via.placeholder.com/100x100.png?text=Ayuda' },
        { name: 'Feliz', img: 'https://via.placeholder.com/100x100.png?text=Feliz' },
        { name: 'Triste', img: 'https://via.placeholder.com/100x100.png?text=Triste' }
    ];

    function renderLsaGrid(filter = '') {
        const grid = document.getElementById('lsa-grid');
        const filteredSigns = lsaSigns.filter(sign => sign.name.toLowerCase().includes(filter.toLowerCase()));
        grid.innerHTML = filteredSigns.map(sign => `
            <div class="lsa-item">
                <img src="${sign.img}" alt="${sign.name}">
                <p>${sign.name}</p>
            </div>
        `).join('');
    }

    function stopSensorySimulation() {
        if (oscillator) oscillator.stop();
        if (gainNode) gainNode.disconnect();
        clearInterval(flashingInterval);
        modal.style.backgroundColor = 'white';
        oscillator = null; // Reset for next time
        flashingInterval = null;
    }

    // --- Lógica para Abrir/Cerrar y Asignar Eventos --- //
    function addModalEventListeners(tool) {
        switch (tool) {
            case 'banco-recursos':
                document.querySelectorAll('.download-button').forEach(button => {
                    button.addEventListener('click', e => {
                        e.preventDefault();
                        const content = e.target.dataset.content;
                        const blob = new Blob([content], { type: 'text/plain' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = e.target.previousElementSibling.textContent.replace(/ /g, '_') + '.txt';
                        a.click();
                        URL.revokeObjectURL(url);
                    });
                });
                break;
            case 'creador-historias':
                document.getElementById('generate-story-btn').addEventListener('click', () => {
                    const title = document.getElementById('story-title').value;
                    const text = document.getElementById('story-text').value.replace(/\n/g, '</p><p>');
                    const newWindow = window.open();
                    newWindow.document.write(`
                        <html>
                            <head><title>${title || 'Mi Historia Social'}</title></head>
                            <body style="font-family: sans-serif; padding: 20px;">
                                <h1>${title || 'Mi Historia Social'}</h1>
                                <p>${text}</p>
                                <button onclick="window.print()">Imprimir</button>
                            </body>
                        </html>
                    `);
                });
                break;
            case 'diccionario-lsa':
                renderLsaGrid();
                document.getElementById('lsa-search').addEventListener('input', e => renderLsaGrid(e.target.value));
                break;
            case 'simulador-sensorial':
                const soundSlider = document.getElementById('sound-slider');
                const visualFlicker = document.getElementById('visual-flicker');
                soundSlider.addEventListener('input', e => {
                    if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
                    if (!oscillator) {
                        oscillator = audioContext.createOscillator();
                        gainNode = audioContext.createGain();
                        oscillator.connect(gainNode);
                        gainNode.connect(audioContext.destination);
                        oscillator.type = 'sawtooth';
                        oscillator.frequency.setValueAtTime(220, audioContext.currentTime);
                        oscillator.start();
                    }
                    gainNode.gain.setValueAtTime(e.target.value, audioContext.currentTime);
                });
                visualFlicker.addEventListener('change', e => {
                    if (e.target.checked) {
                        let isWhite = false;
                        flashingInterval = setInterval(() => {
                            modal.style.backgroundColor = isWhite ? 'white' : '#ffdddd';
                            isWhite = !isWhite;
                        }, 200);
                    } else {
                        clearInterval(flashingInterval);
                        modal.style.backgroundColor = 'white';
                    }
                });
                break;
            case 'generador-fichas':
                document.getElementById('generate-ficha-btn').addEventListener('click', () => {
                    const newWindow = window.open();
                    const nombre = document.getElementById('ficha-nombre').value;
                    newWindow.document.write(`
                        <html>
                            <head><title>Ficha de Apoyo: ${nombre}</title></head>
                            <body style="font-family: sans-serif; padding: 20px; border: 2px solid #007bff;">
                                <h1 style="color: #0056b3;">Ficha de Apoyo: ${nombre}</h1>
                                <h3>Me gusta mucho:</h3><p>${document.getElementById('ficha-gustos').value.replace(/\n/g, '<br>')}</p>
                                <h3>No me gusta:</h3><p>${document.getElementById('ficha-disgustos').value.replace(/\n/g, '<br>')}</p>
                                <h3>Lo que me calma es:</h3><p>${document.getElementById('ficha-calma').value.replace(/\n/g, '<br>')}</p>
                                <hr><h3>Contacto de Emergencia:</h3><p>${document.getElementById('ficha-contacto').value}</p>
                                <button onclick="window.print()">Imprimir Ficha</button>
                            </body>
                        </html>
                    `);
                });
                break;
            case 'adaptando-entorno':
                document.querySelectorAll('.accordion-header').forEach(button => {
                    button.addEventListener('click', () => {
                        const content = button.nextElementSibling;
                        button.classList.toggle('active');
                        // Simple toggle display, you can add animations with CSS transitions on max-height
                        if (content.style.display === 'block') {
                            content.style.display = 'none';
                        } else {
                            content.style.display = 'block';
                        }
                    });
                });
                break;
        }
    }

    const openModal = (tool) => {
        if (modalContent[tool]) {
            modalTitle.textContent = modalContent[tool].title;
            modalBody.innerHTML = modalContent[tool].content;
            modal.classList.remove('hidden');
            addModalEventListeners(tool);
        }
    };

    const closeModal = () => {
        stopSensorySimulation();
        modal.classList.add('hidden');
    };

    toolLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const tool = link.dataset.tool;
            openModal(tool);
        });
    });

    closeModalButton.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    // --- LÓGICA DE NAVEGACIÓN SUAVE (sin cambios) --- //
    document.querySelectorAll('header nav a').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({ behavior: 'smooth' });
        });
    });
    
    filterContent(); // Initial filter on page load
});
