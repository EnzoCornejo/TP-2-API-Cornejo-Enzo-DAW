const API_URL = "https://rickandmortyapi.com/api/character";

const btnGetAll = document.getElementById('btn-get-all');
const filterForm = document.getElementById('filter-form');
const resultsContainer = document.getElementById('results');
const errorMessage = document.getElementById('error-message');

// Control de errores
const showError = (message) => {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
    resultsContainer.innerHTML = ''; // Limpiar resultados anteriores
};

const hideError = () => {
    errorMessage.classList.add('hidden');
    errorMessage.textContent = '';
};

// Renderiza los personajes en la grilla del DOM
const renderCharacters = (characters) => {
    resultsContainer.innerHTML = ''; 
    
    characters.forEach(char => {
        const card = document.createElement('div');
        card.classList.add('card');
        
        card.innerHTML = `
            <img src="${char.image}" alt="${char.name}" loading="lazy" onload="this.style.opacity='1'" onerror="handleImageError(this)">
            <div class="card-info">
                <h4>${char.name}</h4>
                <p><strong>Status:</strong> ${char.status}</p>
                <p><strong>Species:</strong> ${char.species}</p>
                <p><strong>Type:</strong> ${char.type || 'N/A'}</p>
                <p><strong>Gender:</strong> ${char.gender}</p>
            </div>
        `;
        resultsContainer.appendChild(card);
    });
};

// Petición HTTP
const fetchCharacters = async (url) => {
    try {
        hideError();
        const response = await fetch(url);
        const data = await response.json();

        // La API de Rick and Morty devuelve un error si la búsqueda no arroja resultados
        if (!response.ok) {
            throw new Error(data.error || 'Error al obtener los personajes');
        }

        renderCharacters(data.results);
    } catch (error) {
        // Personalizamos el error cuando no hay coincidencias
        const msg = error.message === 'There is nothing here' 
            ? 'No se encontraron personajes con los filtros aplicados.' 
            : error.message;
        showError(msg);
    }
};

// Obtiene todos los personajes de forma progresiva
const fetchAllCharacters = async () => {
    try {
        hideError();
        resultsContainer.innerHTML = '<p style="text-align:center; grid-column: 1 / -1; font-weight: bold;">Iniciando carga masiva de personajes...</p>';

        // 1. Obtenemos la primera página para saber el total de páginas
        const initialResponse = await fetch(API_URL);
        const initialData = await initialResponse.json();

        if (!initialResponse.ok) throw new Error(initialData.error);

        const totalPages = initialData.info.pages;
        
        // Renderizamos la primera página limpiando el mensaje de carga
        renderCharacters(initialData.results);

        // 2. Bucle secuencial para el resto de las páginas
        for (let i = 2; i <= totalPages; i++) {
            const res = await fetch(`${API_URL}?page=${i}`);
            const data = await res.json();
            
            // 3. Se anexan las nuevas tarjetas al final
            data.results.forEach(char => {
                const card = document.createElement('div');
                card.classList.add('card');
                
                card.innerHTML = `
                    <img src="${char.image}" alt="${char.name}" loading="lazy" onload="this.style.opacity='1'" onerror="handleImageError(this)">
                    <div class="card-info">
                        <h4>${char.name}</h4>
                        <p><strong>Status:</strong> ${char.status}</p>
                        <p><strong>Species:</strong> ${char.species}</p>
                        <p><strong>Type:</strong> ${char.type || 'N/A'}</p>
                        <p><strong>Gender:</strong> ${char.gender}</p>
                    </div>
                `;
                resultsContainer.appendChild(card);
            });
        }
    } catch (error) {
        showError('Error al cargar la lista completa: ' + error.message);
    }
};

// Listener para el botón de "Obtener Todos"
btnGetAll.addEventListener('click', () => {
    fetchAllCharacters();
});

// Listener para el submit del formulario
filterForm.addEventListener('submit', (e) => {
    e.preventDefault(); // Evita que la página se recargue

    // Lee los valores ingresados
    const name = document.getElementById('filter-name').value.trim();
    const status = document.getElementById('filter-status').value.trim();
    const species = document.getElementById('filter-species').value.trim();
    const type = document.getElementById('filter-type').value.trim();
    const gender = document.getElementById('filter-gender').value.trim();

    // Construye la query string
    const queryParams = new URLSearchParams();
    if (name) queryParams.append('name', name);
    if (status) queryParams.append('status', status);
    if (species) queryParams.append('species', species);
    if (type) queryParams.append('type', type);
    if (gender) queryParams.append('gender', gender);

    // Hacemos la request con la URL base concatenando los filtros si existen
    const url = queryParams.toString() ? `${API_URL}?${queryParams.toString()}` : API_URL;
    fetchCharacters(url);
});

// Función para reintentar la carga de imágenes fallidas
window.handleImageError = (imgElement) => {
    const maxRetries = 3; // Reintentos admitidos por imagen
    let attempts = parseInt(imgElement.dataset.retries || 0);
    
    // Imagen invisible para ocultar el ícono roto
    imgElement.style.opacity = '0';
    
    if (attempts < maxRetries) {
        imgElement.dataset.retries = attempts + 1;
        
        // Retraso progresivo para no saturar al servidor
        setTimeout(() => {
            const baseUrl = imgElement.src.split('?')[0];
            imgElement.src = `${baseUrl}?retry=${Date.now()}`;
        }, 1500 * (attempts + 1));
    }
};