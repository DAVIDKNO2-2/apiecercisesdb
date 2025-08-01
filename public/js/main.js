document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const searchTermInput = document.getElementById('search-term');
    const bodyPartSelect = document.getElementById('body-part-select');
    const equipmentSelect = document.getElementById('equipment-select');
    const targetSelect = document.getElementById('target-select');
    const clearFiltersBtn = document.getElementById('clear-filters-btn');
    const exerciseCount = document.getElementById('exercise-count');
    const exerciseGrid = document.getElementById('exercise-grid');
    const paginationContainer = document.getElementById('pagination');
    const loadingIndicator = document.getElementById('loading');
    const noResultsMessage = document.getElementById('no-results');

    // App State
    const state = {
        exercises: [],
        filteredExercises: [],
        bodyParts: [],
        equipment: [],
        targets: [],
        searchTerm: '',
        selectedBodyPart: 'all',
        selectedEquipment: 'all',
        selectedTarget: 'all',
        currentPage: 1,
        exercisesPerPage: 12,
    };

    // --- DATA FETCHING ---
    const fetchData = async (endpoint) => {
        try {
            const response = await fetch(`/api${endpoint}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error(`Failed to fetch ${endpoint}:`, error);
            return [];
        }
    };

    const loadInitialData = async () => {
        showLoading(true);
        const [exercises, bodyParts, equipment, targets] = await Promise.all([
            fetchData('/exercises'),
            fetchData('/bodyparts'),
            fetchData('/equipment'),
            fetchData('/targets'),
        ]);

        state.exercises = exercises;
        state.filteredExercises = exercises;
        state.bodyParts = bodyParts;
        state.equipment = equipment;
        state.targets = targets;

        populateFilters();
        applyFiltersAndRender();
        showLoading(false);
    };

    // --- RENDERING ---
    const populateFilters = () => {
        populateSelect(bodyPartSelect, state.bodyParts);
        populateSelect(equipmentSelect, state.equipment);
        populateSelect(targetSelect, state.targets);
    };

    const populateSelect = (selectElement, items) => {
        items.forEach(item => {
            const option = document.createElement('option');
            option.value = item;
            option.textContent = item.charAt(0).toUpperCase() + item.slice(1);
            selectElement.appendChild(option);
        });
    };

    const renderExercises = () => {
        exerciseGrid.innerHTML = '';
        noResultsMessage.style.display = 'none';

        if (state.filteredExercises.length === 0) {
            noResultsMessage.style.display = 'block';
            exerciseCount.textContent = '0 ejercicios encontrados';
            renderPagination(); // Clear pagination
            return;
        }

        const startIndex = (state.currentPage - 1) * state.exercisesPerPage;
        const endIndex = startIndex + state.exercisesPerPage;
        const currentExercises = state.filteredExercises.slice(startIndex, endIndex);

        currentExercises.forEach(exercise => {
            const card = document.createElement('div');
            card.className = 'exercise-card';
            card.innerHTML = `
                <img src="${exercise.gifUrl}" alt="${exercise.name}" loading="lazy">
                <div class="exercise-card-content">
                    <h3>${exercise.name}</h3>
                    <div class="tags">
                        <span class="tag target">${exercise.target}</span>
                        <span class="tag">${exercise.bodyPart}</span>
                    </div>
                </div>
            `;
            exerciseGrid.appendChild(card);
        });

        exerciseCount.textContent = `${state.filteredExercises.length} ejercicios encontrados`;
        renderPagination();
    };

    const renderPagination = () => {
        paginationContainer.innerHTML = '';
        const totalPages = Math.ceil(state.filteredExercises.length / state.exercisesPerPage);

        if (totalPages <= 1) return;

        // Previous Button
        const prevButton = document.createElement('button');
        prevButton.textContent = 'Anterior';
        prevButton.disabled = state.currentPage === 1;
        prevButton.addEventListener('click', () => {
            if (state.currentPage > 1) {
                state.currentPage--;
                renderExercises();
            }
        });
        paginationContainer.appendChild(prevButton);

        // Page numbers (simplified)
        for (let i = 1; i <= totalPages; i++) {
            const pageButton = document.createElement('button');
            pageButton.textContent = i;
            pageButton.className = state.currentPage === i ? 'active' : '';
            pageButton.addEventListener('click', () => {
                state.currentPage = i;
                renderExercises();
            });
            paginationContainer.appendChild(pageButton);
        }

        // Next Button
        const nextButton = document.createElement('button');
        nextButton.textContent = 'Siguiente';
        nextButton.disabled = state.currentPage === totalPages;
        nextButton.addEventListener('click', () => {
            if (state.currentPage < totalPages) {
                state.currentPage++;
                renderExercises();
            }
        });
        paginationContainer.appendChild(nextButton);
    };

    const showLoading = (isLoading) => {
        loadingIndicator.style.display = isLoading ? 'block' : 'none';
        exerciseGrid.style.display = isLoading ? 'none' : 'grid';
    };

    // --- LOGIC ---
    const applyFiltersAndRender = () => {
        let filtered = state.exercises;

        if (state.searchTerm) {
            const term = state.searchTerm.toLowerCase();
            filtered = filtered.filter(ex =>
                ex.name.toLowerCase().includes(term) ||
                ex.target.toLowerCase().includes(term) ||
                ex.bodyPart.toLowerCase().includes(term)
            );
        }

        if (state.selectedBodyPart !== 'all') {
            filtered = filtered.filter(ex => ex.bodyPart === state.selectedBodyPart);
        }
        if (state.selectedEquipment !== 'all') {
            filtered = filtered.filter(ex => ex.equipment === state.selectedEquipment);
        }
        if (state.selectedTarget !== 'all') {
            filtered = filtered.filter(ex => ex.target === state.selectedTarget);
        }

        state.filteredExercises = filtered;
        state.currentPage = 1;
        renderExercises();
    };

    // --- EVENT LISTENERS ---
    searchTermInput.addEventListener('input', (e) => {
        state.searchTerm = e.target.value;
        applyFiltersAndRender();
    });
    bodyPartSelect.addEventListener('change', (e) => {
        state.selectedBodyPart = e.target.value;
        applyFiltersAndRender();
    });
    equipmentSelect.addEventListener('change', (e) => {
        state.selectedEquipment = e.target.value;
        applyFiltersAndRender();
    });
    targetSelect.addEventListener('change', (e) => {
        state.selectedTarget = e.target.value;
        applyFiltersAndRender();
    });
    clearFiltersBtn.addEventListener('click', () => {
        searchTermInput.value = '';
        bodyPartSelect.value = 'all';
        equipmentSelect.value = 'all';
        targetSelect.value = 'all';

        state.searchTerm = '';
        state.selectedBodyPart = 'all';
        state.selectedEquipment = 'all';
        state.selectedTarget = 'all';

        applyFiltersAndRender();
    });

    // --- INITIALIZATION ---
    loadInitialData();
});
