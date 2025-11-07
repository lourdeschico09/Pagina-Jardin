document.addEventListener('DOMContentLoaded', () => {
    // Elementos del DOM
    const senseCheckboxes = document.querySelectorAll('input[name="sense"]');
    const difficultyCheckboxes = document.querySelectorAll('input[name="difficulty"]');
    const timeCheckboxes = document.querySelectorAll('input[name="time"]');
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    const activityCards = document.querySelectorAll('.activity-card');
    const activityModal = document.getElementById('activity-modal');
    const modalTitle = document.getElementById('modal-activity-title');
    const modalContent = document.getElementById('modal-activity-content');
    const closeModalBtn = document.querySelector('#activity-modal .modal-close');

    // Datos de las actividades (podrías expandir esto)
    const activityDetails = {
        'botellas-luz': {
            title: 'Botellas Sensoriales de Luz',
            content: `
                <div class="activity-instructions">
                    <h4>Materiales Necesarios:</h4>
                    <ul>
                        <li>Botellas de plástico transparente</li>
                        <li>Agua</li>
                        <li>Aceite para bebé o mineral</li>
                        <li>Colorantes alimenticios</li>
                        <li>Purpurina (opcional)</li>
                        <li>Pegamento fuerte</li>
                    </ul>
                    
                    <h4>Instrucciones Paso a Paso:</h4>
                    <ol>
                        <li>Llena 1/3 de la botella con agua</li>
                        <li>Agrega 2-3 gotas de colorante y mezcla</li>
                        <li>Añade purpurina si deseas efecto brillante</li>
                        <li>Completa los 2/3 restantes con aceite</li>
                        <li>Sella la tapa con pegamento fuerte</li>
                        <li>¡Agita y observa el efecto mágico!</li>
                    </ol>
                    
                    <h4>Beneficios Sensoriales:</h4>
                    <ul>
                        <li>Estimula el seguimiento visual</li>
                        <li>Promueve la relajación</li>
                        <li>Desarrolla la concentración</li>
                        <li>Estimula la curiosidad</li>
                    </ul>
                    
                    <div class="activity-tips">
                        <strong>💡 Consejo:</strong> Usa diferentes colores para crear variedad de estímulos.
                    </div>
                </div>
            `
        },
        'caja-luz': {
            title: 'Caja de Luz DIY',
            content: `
                <div class="activity-instructions">
                    <h4>Materiales Necesarios:</h4>
                    <ul>
                        <li>Caja de cartón resistente</li>
                        <li>Tira de luces LED</li>
                        <li>Papel vegetal o acetato</li>
                        <li>Cinta adhesiva</li>
                        <li>Tijeras</li>
                        <li>Objetos translúcidos</li>
                    </ul>
                    
                    <h4>Instrucciones:</h4>
                    <ol>
                        <li>Corta una ventana en la tapa de la caja</li>
                        <li>Cubre la ventana con papel vegetal</li>
                        <li>Pega las luces LED en el interior</li>
                        <li>Decora el exterior de la caja</li>
                        <li>Coloca objetos translúcidos sobre la luz</li>
                    </ol>

                    <h4>Beneficios Sensoriales:</h4>
                    <ul>
                        <li>Estimulación visual y táctil</li>
                        <li>Desarrollo de la motricidad fina</li>
                        <li>Atención y concentración</li>
                        <li>Creatividad e imaginación</li>
                    </ul>
                </div>
            `
        },
        'botellas-sonoras': {
            title: 'Botellas Sonoras',
            content: `
                <div class="activity-instructions">
                    <h4>Materiales Necesarios:</h4>
                    <ul>
                        <li>Botellas idénticas (6-8 unidades)</li>
                        <li>Arroz, lentejas, piedras pequeñas</li>
                        <li>Frijoles, semillas, arena</li>
                        <li>Cinta adhesiva colorida</li>
                    </ul>
                    
                    <h4>Instrucciones:</h4>
                    <ol>
                        <li>Llena cada botella con un material diferente</li>
                        <li>Asegura las tapas con cinta adhesiva</li>
                        <li>Crea pares de botellas con sonidos similares</li>
                        <li>Invita a emparejar por sonido</li>
                    </ol>
                </div>
            `
        },
        'jardin-sonoro': {
            title: 'Jardín Sonoro',
            content: `
                <div class="activity-instructions">
                    <h4>Materiales Necesarios:</h4>
                    <ul>
                        <li>Campanillas de viento</li>
                        <li>Plantas con hojas sonoras</li>
                        <li>Fuente de agua pequeña</li>
                        <li>Instrumentos musicales simples</li>
                    </ul>
                </div>
            `
        },
        'panel-texturas': {
            title: 'Panel de Texturas',
            content: `
                <div class="activity-instructions">
                    <h4>Materiales Necesarios:</h4>
                    <ul>
                        <li>Tabla de madera</li>
                        <li>Lija de diferentes gruesos</li>
                        <li>Algodón, esponja, felpa</li>
                        <li>Plástico de burbujas</li>
                        <li>Pegamento fuerte</li>
                    </ul>
                </div>
            `
        },
        'botellas-aromaticas': {
            title: 'Botellas Aromáticas',
            content: `
                <div class="activity-instructions">
                    <h4>Materiales Necesarios:</h4>
                    <ul>
                        <li>Frascos pequeños con tapa perforada</li>
                        <li>Canela en rama y molida</li>
                        <li>Clavos de olor</li>
                        <li>Romero fresco</li>
                        <li>Lavanda</li>
                        <li>Cáscaras de cítricos</li>
                    </ul>
                </div>
            `
        }
    };

    // Sistema de Filtrado
    function filterActivities() {
        const selectedSenses = Array.from(senseCheckboxes).filter(cb => cb.checked).map(cb => cb.value);
        const selectedDifficulties = Array.from(difficultyCheckboxes).filter(cb => cb.checked).map(cb => cb.value);
        const selectedTimes = Array.from(timeCheckboxes).filter(cb => cb.checked).map(cb => cb.value);
        const searchTerm = searchInput.value.toLowerCase();

        activityCards.forEach(card => {
            const cardSense = card.dataset.sense;
            const cardTema = card.dataset.difficulty;
            const cardTime = card.dataset.time;
            const cardTags = card.dataset.tags.toLowerCase();

            const senseMatch = selectedSenses.length === 0 || selectedSenses.includes(cardSense);
            const difficultyMatch = selectedDifficulties.length === 0 || selectedDifficulties.includes(cardTema);
            const timeMatch = selectedTimes.length === 0 || selectedTimes.includes(cardTime);
            const searchMatch = searchTerm === '' || 
                               card.querySelector('h3').textContent.toLowerCase().includes(searchTerm) ||
                               cardTags.includes(searchTerm);

            if (senseMatch && difficultyMatch && timeMatch && searchMatch) {
                card.style.display = 'block';
                card.classList.add('highlight');
                setTimeout(() => card.classList.remove('highlight'), 1000);
            } else {
                card.style.display = 'none';
            }
        });
    }

    // Event Listeners para filtros
    senseCheckboxes.forEach(cb => cb.addEventListener('change', filterActivities));
    difficultyCheckboxes.forEach(cb => cb.addEventListener('change', filterActivities));
    timeCheckboxes.forEach(cb => cb.addEventListener('change', filterActivities));
    searchBtn.addEventListener('click', filterActivities);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') filterActivities();
    });

    // Sistema de Modal para Detalles
    function openActivityModal(activityId) {
        if (activityDetails[activityId]) {
            modalTitle.textContent = activityDetails[activityId].title;
            modalContent.innerHTML = activityDetails[activityId].content;
            activityModal.classList.remove('hidden');
        }
    }

    function closeActivityModal() {
        activityModal.classList.add('hidden');
    }

    // Event Listeners para botones de detalles
    document.querySelectorAll('.activity-details-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const activityId = btn.dataset.activity;
            openActivityModal(activityId);
        });
    });

    closeModalBtn.addEventListener('click', closeActivityModal);
    activityModal.addEventListener('click', (e) => {
        if (e.target === activityModal) closeActivityModal();
    });

    // Navegación suave
    document.querySelectorAll('header nav a').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            if (this.getAttribute('href').startsWith('#')) {
                e.preventDefault();
                document.querySelector(this.getAttribute('href')).scrollIntoView({ 
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Inicializar filtros
    filterActivities();
});