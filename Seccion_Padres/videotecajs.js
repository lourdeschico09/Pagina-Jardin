document.addEventListener('DOMContentLoaded', () => {
    // Elementos del DOM
    const videoForm = document.querySelector('.add-video-form');
    const videoUrlInput = document.getElementById('video-url');
    const videoTitleInput = document.getElementById('video-title');
    const videoSectionSelect = document.getElementById('video-section');
    const videoDescriptionInput = document.getElementById('video-description');
    const addVideoBtn = document.getElementById('add-video-btn');
    const clearButton = document.getElementById('clear-all-videos');
    
    // Almacenamiento local para videos
    const VIDEOS_KEY = 'videoteca_videos';
    
    // Cargar videos guardados al iniciar
    loadVideos();
    
    // Función para extraer ID de YouTube
    function getYouTubeId(url) {
        const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
        const match = url.match(regExp);
        return (match && match[7].length === 11) ? match[7] : null;
    }
    
    // Función para validar URL de YouTube
    function isValidYouTubeUrl(url) {
        const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.?be)\/.+$/;
        return youtubeRegex.test(url) && getYouTubeId(url) !== null;
    }
    
    // Función para agregar video
    function addVideo(event) {
        event.preventDefault();
        
        const url = videoUrlInput.value.trim();
        const title = videoTitleInput.value.trim();
        const section = videoSectionSelect.value;
        const description = videoDescriptionInput.value.trim();
        
        // Validaciones
        if (!isValidYouTubeUrl(url)) {
            showFeedback('Por favor, ingresa una URL válida de YouTube', 'error');
            return;
        }
        
        if (!title || !section) {
            showFeedback('Por favor, completa todos los campos obligatorios', 'error');
            return;
        }
        
        // Crear objeto de video
        const video = {
            id: Date.now().toString(),
            url: url,
            youtubeId: getYouTubeId(url),
            title: title,
            section: section,
            description: description,
            dateAdded: new Date().toISOString()
        };
        
        // Guardar video
        saveVideo(video);
        
        // Mostrar video en la sección correspondiente
        displayVideo(video);
        
        // Limpiar formulario
        videoForm.reset();
        
        // Mostrar mensaje de éxito
        showFeedback('¡Video agregado exitosamente a la videoteca!', 'success');
        
        // Desplazarse a la sección del video
        setTimeout(() => {
            document.getElementById(section).scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
            });
        }, 500);
    }
    
    // Función para guardar video en localStorage
    function saveVideo(video) {
        const videos = getVideos();
        videos.push(video);
        localStorage.setItem(VIDEOS_KEY, JSON.stringify(videos));
    }
    
    // Función para obtener videos guardados
    function getVideos() {
        const videosJson = localStorage.getItem(VIDEOS_KEY);
        return videosJson ? JSON.parse(videosJson) : [];
    }
    
    // Función para cargar videos guardados
    function loadVideos() {
        const videos = getVideos();
        videos.forEach(video => displayVideo(video));
    }
    
    // Función para mostrar video en la sección correspondiente
    function displayVideo(video) {
        const sectionGrid = document.getElementById(`videos-${video.section}`);
        
        if (!sectionGrid) {
            console.error('Sección no encontrada:', video.section);
            return;
        }
        
        const videoCard = document.createElement('article');
        videoCard.className = 'video-card';
        videoCard.dataset.section = video.section;
        videoCard.dataset.id = video.id;
        
        videoCard.innerHTML = `
            <div class="video-wrapper">
                <iframe src="https://www.youtube.com/embed/${video.youtubeId}" 
                        title="${video.title}" 
                        frameborder="0" 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                        allowfullscreen>
                </iframe>
            </div>
            <div class="video-info">
                <h3>${video.title}</h3>
                ${video.description ? `<p>${video.description}</p>` : ''}
                <span class="video-section-badge">${getSectionName(video.section)}</span>
            </div>
        `;
        
        sectionGrid.appendChild(videoCard);
    }
    
    // Función para obtener nombre legible de la sección
    function getSectionName(sectionKey) {
        const sections = {
            'lenguaje-señas': 'Lenguaje de Señas',
            'tecnicas-terapia': 'Técnicas de Terapia',
            'testimonios': 'Testimonios',
            'tutoriales': 'Tutoriales'
        };
        
        return sections[sectionKey] || sectionKey;
    }
    
    // Función para mostrar mensajes de feedback
    function showFeedback(message, type) {
        const existingFeedback = document.querySelector('.form-feedback');
        if (existingFeedback) {
            existingFeedback.remove();
        }
        
        const feedback = document.createElement('div');
        feedback.className = `form-feedback ${type}`;
        feedback.textContent = message;
        
        videoForm.appendChild(feedback);
        
        setTimeout(() => {
            feedback.remove();
        }, 5000);
    }
    
    // FUNCIÓN PARA BORRAR TODOS LOS VIDEOS
    function clearAllVideos() {
        const confirmationModal = document.createElement('div');
        confirmationModal.className = 'confirmation-modal';
        confirmationModal.innerHTML = `
            <div class="confirmation-content">
                <h3>¿Estás seguro?</h3>
                <p>Esta acción borrará todos los videos de la videoteca. Esta operación no se puede deshacer.</p>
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
            localStorage.removeItem(VIDEOS_KEY);
            
            // Borrar todos los videos del DOM
            document.querySelectorAll('.video-card[data-id]').forEach(card => {
                card.remove();
            });
            
            confirmationModal.remove();
            showGlobalFeedback('Todos los videos han sido borrados exitosamente', 'success');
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
    
    // Validación en tiempo real
    videoUrlInput.addEventListener('input', () => {
        const url = videoUrlInput.value.trim();
        if (url && !isValidYouTubeUrl(url)) {
            videoUrlInput.style.borderColor = '#dc3545';
        } else {
            videoUrlInput.style.borderColor = 'var(--border-color)';
        }
    });
    
    // Event Listeners
    addVideoBtn.addEventListener('click', addVideo);
    clearButton.addEventListener('click', clearAllVideos);
    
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
});