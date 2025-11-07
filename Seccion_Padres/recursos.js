document.addEventListener('DOMContentLoaded', () => {
    // Elementos del DOM
    const resourceForm = document.querySelector('.add-resource-form');
    const resourceTitleInput = document.getElementById('resource-title');
    const resourceSectionSelect = document.getElementById('resource-section');
    const resourceDescriptionInput = document.getElementById('resource-description');
    const resourceMaterialsInput = document.getElementById('resource-materials');
    const resourceInstructionsInput = document.getElementById('resource-instructions');
    const addResourceBtn = document.getElementById('add-resource-btn');
    const clearButton = document.getElementById('clear-all-resources');
    
    // Almacenamiento local para recursos
    const RESOURCES_KEY = 'banco_recursos_sensoriales';
    
    // Cargar recursos guardados al iniciar
    loadResources();
    
    // Función para agregar recurso
    function addResource(event) {
        event.preventDefault();
        
        const title = resourceTitleInput.value.trim();
        const section = resourceSectionSelect.value;
        const description = resourceDescriptionInput.value.trim();
        const materials = resourceMaterialsInput.value.trim();
        const instructions = resourceInstructionsInput.value.trim();
        
        // Validaciones
        if (!title || !section || !description || !materials || !instructions) {
            showFeedback('Por favor, completa todos los campos obligatorios', 'error');
            return;
        }
        
        // Crear objeto de recurso
        const resource = {
            id: Date.now().toString(),
            title: title,
            section: section,
            description: description,
            materials: materials.split(',').map(item => item.trim()).filter(item => item),
            instructions: instructions.split('\n').filter(step => step.trim()),
            dateAdded: new Date().toISOString()
        };
        
        // Guardar recurso
        saveResource(resource);
        
        // Mostrar recurso en la sección correspondiente
        displayResource(resource);
        
        // Limpiar formulario
        resourceForm.reset();
        
        // Mostrar mensaje de éxito
        showFeedback('¡Recurso agregado exitosamente al banco!', 'success');
        
        // Desplazarse a la sección del recurso
        setTimeout(() => {
            document.getElementById(section).scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
            });
        }, 500);
    }
    
    // Función para guardar recurso en localStorage
    function saveResource(resource) {
        const resources = getResources();
        resources.push(resource);
        localStorage.setItem(RESOURCES_KEY, JSON.stringify(resources));
    }
    
    // Función para obtener recursos guardados
    function getResources() {
        const resourcesJson = localStorage.getItem(RESOURCES_KEY);
        return resourcesJson ? JSON.parse(resourcesJson) : [];
    }
    
    // Función para cargar recursos guardados
    function loadResources() {
        const resources = getResources();
        resources.forEach(resource => displayResource(resource));
    }
    
    // Función para mostrar recurso en la sección correspondiente
    function displayResource(resource) {
        const sectionGrid = document.getElementById(`resources-${resource.section}`);
        
        if (!sectionGrid) {
            console.error('Sección no encontrada:', resource.section);
            return;
        }
        
        const resourceCard = document.createElement('article');
        resourceCard.className = 'resource-card';
        resourceCard.dataset.section = resource.section;
        resourceCard.dataset.id = resource.id;
        
        resourceCard.innerHTML = `
            <div class="resource-header">
                <h3>${resource.title}</h3>
                <span class="resource-section-badge">${getSectionName(resource.section)}</span>
            </div>
            <div class="resource-content">
                <p class="resource-description">${resource.description}</p>
                
                <div class="resource-details">
                    <h4>Materiales Necesarios:</h4>
                    <ul>
                        ${resource.materials.map(material => `<li>${material}</li>`).join('')}
                    </ul>
                    
                    <h4>Instrucciones:</h4>
                    <ol>
                        ${resource.instructions.map(instruction => `<li>${instruction}</li>`).join('')}
                    </ol>
                </div>
            </div>
        `;
        
        sectionGrid.appendChild(resourceCard);
    }
    
    // Función para obtener nombre legible de la sección
    function getSectionName(sectionKey) {
        const sections = {
            'tacto': 'Tacto',
            'oido': 'Oído',
            'olfato': 'Olfato'
        };
        
        return sections[sectionKey] || sectionKey;
    }
    
    // Función para mostrar mensajes de feedback
    function showFeedback(message, type) {
        // Remover mensajes anteriores
        const existingFeedback = document.querySelector('.form-feedback');
        if (existingFeedback) {
            existingFeedback.remove();
        }
        
        // Crear nuevo mensaje
        const feedback = document.createElement('div');
        feedback.className = `form-feedback ${type}`;
        feedback.textContent = message;
        
        resourceForm.appendChild(feedback);
        
        // Auto-remover después de 5 segundos
        setTimeout(() => {
            feedback.remove();
        }, 5000);
    }
    
    // FUNCIÓN PARA BORRAR TODOS LOS RECURSOS
    function clearAllResources() {
        const confirmationModal = document.createElement('div');
        confirmationModal.className = 'confirmation-modal';
        confirmationModal.innerHTML = `
            <div class="confirmation-content">
                <h3>¿Estás seguro?</h3>
                <p>Esta acción borrará todos los recursos del banco. Esta operación no se puede deshacer.</p>
                <div class="confirmation-buttons">
                    <button class="confirm-btn">Sí, borrar todo</button>
                    <button class="cancel-btn">Cancelar</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(confirmationModal);
        
        const confirmBtn = confirmationModal.querySelector('.confirm-btn');
        const cancelBtn = confirmationModal.querySelector('.cancel-btn');
        
        confirmBtn.addEventListener('click', () => {
            // Borrar de localStorage
            localStorage.removeItem(RESOURCES_KEY);
            
            // Borrar todos los recursos del DOM (excepto los predefinidos)
            document.querySelectorAll('.resource-card[data-id]').forEach(card => {
                card.remove();
            });
            
            confirmationModal.remove();
            showGlobalFeedback('Todos los recursos han sido borrados exitosamente', 'success');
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
    
    // Función para mostrar mensajes globales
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
    
    // Event Listeners
    addResourceBtn.addEventListener('click', addResource);
    clearButton.addEventListener('click', clearAllResources);
    
    // Navegación suave
    document.querySelectorAll('header nav a').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            if (this.getAttribute('href').startsWith('#')) {
                e.preventDefault();
                const targetSection = document.querySelector(this.getAttribute('href'));
                if (targetSection) {
                    targetSection.scrollIntoView({ 
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });
    
    // Mostrar contador de recursos (opcional)
    const resourceCount = getResources().length;
    console.log(`Recursos en el banco: ${resourceCount}`);
});

// Funcionalidades adicionales para el formulario mejorado
function initFormEnhancements() {
    // Contadores de caracteres
    const titleInput = document.getElementById('resource-title');
    const descriptionInput = document.getElementById('resource-description');
    const materialsInput = document.getElementById('resource-materials');
    const instructionsInput = document.getElementById('resource-instructions');
    
    const titleCounter = document.getElementById('title-counter');
    const descriptionCounter = document.getElementById('description-counter');
    const materialsCounter = document.getElementById('materials-counter');
    const instructionsCounter = document.getElementById('instructions-counter');
    
    // Actualizar contadores
    function updateCounter(input, counter, maxLength) {
        const length = input.value.length;
        counter.textContent = `${length}/${maxLength}`;
        
        // Cambiar color según el uso
        if (length > maxLength * 0.9) {
            counter.classList.add('error');
            counter.classList.remove('warning');
        } else if (length > maxLength * 0.7) {
            counter.classList.add('warning');
            counter.classList.remove('error');
        } else {
            counter.classList.remove('warning', 'error');
        }
    }
    
    // Event listeners para contadores
    titleInput.addEventListener('input', () => updateCounter(titleInput, titleCounter, 100));
    descriptionInput.addEventListener('input', () => updateCounter(descriptionInput, descriptionCounter, 300));
    materialsInput.addEventListener('input', () => updateCounter(materialsInput, materialsCounter, 500));
    instructionsInput.addEventListener('input', () => updateCounter(instructionsInput, instructionsCounter, 1000));
    
    // Inicializar contadores
    updateCounter(titleInput, titleCounter, 100);
    updateCounter(descriptionInput, descriptionCounter, 300);
    updateCounter(materialsInput, materialsCounter, 500);
    updateCounter(instructionsInput, instructionsCounter, 1000);
    
    // Validación en tiempo real
    const formInputs = [titleInput, descriptionInput, materialsInput, instructionsInput];
    
    formInputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (this.value.trim() && !this.checkValidity()) {
                this.style.borderColor = '#e53e3e';
                this.style.backgroundColor = '#fff5f5';
            }
        });
        
        input.addEventListener('input', function() {
            if (this.checkValidity()) {
                this.style.borderColor = '#38a169';
                this.style.backgroundColor = '#f0fff4';
            } else {
                this.style.borderColor = '#e2e8f0';
                this.style.backgroundColor = 'white';
            }
        });
    });
}

// Llamar la función después del DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
    // ... tu código existente ...
    
    // Inicializar mejoras del formulario
    initFormEnhancements();
});