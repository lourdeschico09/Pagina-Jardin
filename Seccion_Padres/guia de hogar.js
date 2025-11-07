document.addEventListener('DOMContentLoaded', () => {
    // Elementos del DOM
    const checklistItems = document.querySelectorAll('.checklist-item input[type="checkbox"]');
    const progressFill = document.getElementById('progress-fill');
    const progressPercent = document.getElementById('progress-percent');

    // Agrega este código a tu adaptando-entorno.js
},

document.addEventListener('DOMContentLoaded', () => {
    // ... código existente ...
    
    // Elementos del formulario de tips
    const tipForm = document.querySelector('.add-tips-form');
    const tipTitleInput = document.getElementById('tip-title');
    const tipSectionSelect = document.getElementById('tip-section');
    const tipDifficultySelect = document.getElementById('tip-difficulty');
    const tipDescriptionInput = document.getElementById('tip-description');
    const tipMaterialsInput = document.getElementById('tip-materials');
    const tipStepsInput = document.getElementById('tip-steps');
    const tipResultsInput = document.getElementById('tip-results');
    const addTipBtn = document.getElementById('add-tip-btn');
    const clearTipsBtn = document.getElementById('clear-all-tips');
    
    // Almacenamiento local para tips
    const TIPS_KEY = 'adaptacion_entorno_tips';
    
    // Inicializar funcionalidades de tips
    initTipsFunctionality();
    
    function initTipsFunctionality() {
        // Cargar tips guardados
        loadTips();
        
        // Inicializar contadores de caracteres para tips
        initTipCounters();
        
        // Event listeners
        addTipBtn.addEventListener('click', addTip);
        clearTipsBtn.addEventListener('click', clearAllTips);
    }
    
    function initTipCounters() {
        const tipInputs = [
            { input: tipTitleInput, counter: 'tip-title-counter', max: 80 },
            { input: tipDescriptionInput, counter: 'tip-description-counter', max: 300 },
            { input: tipMaterialsInput, counter: 'tip-materials-counter', max: 200 },
            { input: tipStepsInput, counter: 'tip-steps-counter', max: 500 },
            { input: tipResultsInput, counter: 'tip-results-counter', max: 200 }
        ];
        
        tipInputs.forEach(({ input, counter, max }) => {
            const counterElement = document.getElementById(counter);
            
            function updateCounter() {
                const length = input.value.length;
                counterElement.textContent = `${length}/${max}`;
                
                if (length > max * 0.9) {
                    counterElement.classList.add('error');
                    counterElement.classList.remove('warning');
                } else if (length > max * 0.7) {
                    counterElement.classList.add('warning');
                    counterElement.classList.remove('error');
                } else {
                    counterElement.classList.remove('warning', 'error');
                }
            }
            
            input.addEventListener('input', updateCounter);
            updateCounter(); // Inicializar
        });
    }
    
    function addTip(event) {
        event.preventDefault();
        
        const title = tipTitleInput.value.trim();
        const section = tipSectionSelect.value;
        const difficulty = tipDifficultySelect.value;
        const description = tipDescriptionInput.value.trim();
        const materials = tipMaterialsInput.value.trim();
        const steps = tipStepsInput.value.trim();
        const results = tipResultsInput.value.trim();
        
        // Validaciones
        if (!title || !section || !difficulty || !description || !materials || !steps || !results) {
            showTipFeedback('Por favor, completa todos los campos obligatorios', 'error');
            return;
        }
        
        // Crear objeto tip
        const tip = {
            id: Date.now().toString(),
            title: title,
            section: section,
            difficulty: difficulty,
            description: description,
            materials: materials.split(',').map(item => item.trim()).filter(item => item),
            steps: steps.split('\n').filter(step => step.trim()),
            results: results,
            dateAdded: new Date().toISOString(),
            isUserTip: true
        };
        
        // Guardar tip
        saveTip(tip);
        
        // Mostrar tip en la sección correspondiente
        displayTip(tip);
        
        // Limpiar formulario
        tipForm.reset();
        
        // Reiniciar contadores
        initTipCounters();
        
        // Mostrar mensaje de éxito
        showTipFeedback('¡Tu tip ha sido agregado exitosamente!', 'success');
        
        // Desplazarse a la sección del tip
        setTimeout(() => {
            document.getElementById(section).scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
            });
        }, 500);
    }
    
    function saveTip(tip) {
        const tips = getTips();
        tips.push(tip);
        localStorage.setItem(TIPS_KEY, JSON.stringify(tips));
    }
    
    function getTips() {
        const tipsJson = localStorage.getItem(TIPS_KEY);
        return tipsJson ? JSON.parse(tipsJson) : [];
    }
    
    function loadTips() {
        const tips = getTips();
        tips.forEach(tip => displayTip(tip));
    }
    
    function displayTip(tip) {
        const sectionGrid = document.querySelector(`#${tip.section} .strategies-grid`);
        
        if (!sectionGrid) {
            console.error('Sección no encontrada:', tip.section);
            return;
        }
        
        const tipCard = document.createElement('article');
        tipCard.className = 'strategy-card user-tip-card';
        tipCard.dataset.section = tip.section;
        tipCard.dataset.id = tip.id;
        tipCard.dataset.difficulty = tip.difficulty;
        
        tipCard.innerHTML = `
            <div class="strategy-content">
                <h3>${tip.title}</h3>
                <div class="strategy-meta">
                    <span class="difficulty-badge ${tip.difficulty}">${getDifficultyText(tip.difficulty)}</span>
                    <span class="cost-badge">💡 Tip de Usuario</span>
                    <span class="user-tip-badge">Compartido por ti</span>
                </div>
                <p>${tip.description}</p>
                
                <div class="strategy-details">
                    <h4>🛠️ Materiales Utilizados:</h4>
                    <ul>
                        ${tip.materials.map(material => `<li>${material}</li>`).join('')}
                    </ul>
                    
                    <h4>📝 Pasos para Implementar:</h4>
                    <ol>
                        ${tip.steps.map(step => `<li>${step}</li>`).join('')}
                    </ol>
                    
                    <h4>✅ Resultados Obtenidos:</h4>
                    <p>${tip.results}</p>
                    
                    <div class="tip-meta">
                        <small>Compartido el ${new Date(tip.dateAdded).toLocaleDateString('es-ES')}</small>
                    </div>
                </div>
            </div>
        `;
        
        // Insertar al principio de la sección
        sectionGrid.insertBefore(tipCard, sectionGrid.firstChild);
    }
    
    function getDifficultyText(difficulty) {
        const difficulties = {
            'facil': 'Fácil',
            'medio': 'Medio', 
            'dificil': 'Difícil'
        };
        return difficulties[difficulty] || difficulty;
    }
    
    function showTipFeedback(message, type) {
        const existingFeedback = tipForm.querySelector('.form-feedback');
        if (existingFeedback) {
            existingFeedback.remove();
        }
        
        const feedback = document.createElement('div');
        feedback.className = `form-feedback ${type}`;
        feedback.textContent = message;
        
        tipForm.appendChild(feedback);
        
        setTimeout(() => {
            feedback.remove();
        }, 5000);
    }
    
    function clearAllTips() {
        const confirmationModal = document.createElement('div');
        confirmationModal.className = 'confirmation-modal';
        confirmationModal.innerHTML = `
            <div class="confirmation-content">
                <h3>¿Estás seguro?</h3>
                <p>Esta acción borrará todos los tips que has compartido. Esta operación no se puede deshacer.</p>
                <div class="confirmation-buttons">
                    <button class="confirm-btn">Sí, borrar todos mis tips</button>
                    <button class="cancel-btn">Cancelar</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(confirmationModal);
        
        const confirmBtn = confirmationModal.querySelector('.confirm-btn');
        const cancelBtn = confirmationModal.querySelector('.cancel-btn');
        
        confirmBtn.addEventListener('click', () => {
            // Borrar de localStorage
            localStorage.removeItem(TIPS_KEY);
            
            // Borrar todos los tips del DOM
            document.querySelectorAll('.user-tip-card').forEach(card => {
                card.remove();
            });
            
            confirmationModal.remove();
            showGlobalFeedback('Todos tus tips han sido borrados exitosamente', 'success');
        });
        
        cancelBtn.addEventListener('click', () => {
            confirmationModal.remove();
        });
        
        confirmationModal.addEventListener('click', (e) => {
            if (e.target === confirmationModal) {
                confirmationModal.remove();
            }
        });
    }
    
    function showGlobalFeedback(message, type) {
        const feedback = document.createElement('div');
        feedback.className = `form-feedback ${type}`;
        feedback.style.position = 'fixed';
        feedback.style.top = '20px';
        feedback.style.left = '50%';
        feedback.style.transform = 'translateX(-50%)';
        feedback.style.zIndex = '1001';
        feedback.style.maxWidth = '90%';
        feedback.style.textAlign = 'center';
        feedback.textContent = message;
        
        document.body.appendChild(feedback);
        
        setTimeout(() => {
            feedback.remove();
        }, 5000);
    }
}));    

    // Función para actualizar el progreso del checklist
    function updateProgress() {
        const totalItems = checklistItems.length;
        const checkedItems = Array.from(checklistItems).filter(item => item.checked).length;
        const progressPercentValue = totalItems === 0 ? 0 : Math.round((checkedItems / totalItems) * 100)
        progressFill.style.width = `${progressPercentValue}%`
        progressPercent.textContent = `${progressPercentValue}% Completado`
        }  ;

        