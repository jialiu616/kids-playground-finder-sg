// Main Application Controller for Playground Finder
class PlaygroundFinderApp {
    constructor() {
        this.dataManager = new PlaygroundDataManager();
        this.filterSystem = new PlaygroundFilter(this.dataManager);
        this.map = new PlaygroundMap('map-container');
        this.uiElements = {};
        this.currentView = 'list'; // 'list' or 'map'
        this.isLoading = false;
        this.init();
    }

    // Initialize the application
    async init() {
        this.bindUIElements();
        this.setupEventListeners();
        this.loadInitialData();
        this.setupMap();
        this.updateFavoritesCount();
    }

    // Bind UI elements to properties
    bindUIElements() {
        this.uiElements = {
            // Search elements
            searchInput: document.getElementById('search-input'),
            searchBtn: document.getElementById('search-btn'),
            
            // Filter elements
            filterForm: document.getElementById('playground-filter-form'),
            toggleFiltersBtn: document.getElementById('toggle-filters'),
            filtersPanel: document.getElementById('filters-panel'),
            
            // Results elements
            resultsContainer: document.getElementById('results-container'),
            resultsCount: document.getElementById('results-count'),
            sortBy: document.getElementById('sort-by'),
            
            // View controls
            listViewToggle: document.getElementById('list-view-toggle'),
            mapViewToggle: document.getElementById('map-view-toggle'),
            
            // Navigation
            favoritesBtn: document.getElementById('favorites-btn'),
            favoritesCount: document.getElementById('favorites-count'),
            aboutBtn: document.getElementById('about-btn'),
            
            // Modal
            modal: document.getElementById('playground-modal'),
            modalBody: document.getElementById('modal-body'),
            closeBtn: document.querySelector('.close-btn')
        };
    }

    // Setup event listeners
    setupEventListeners() {
        // Search functionality
        this.uiElements.searchBtn.addEventListener('click', () => this.handleSearch());
        this.uiElements.searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleSearch();
        });

        // Filter toggling
        this.uiElements.toggleFiltersBtn.addEventListener('click', () => this.toggleFilters());

        // Filter form submission
        this.uiElements.filterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.applyFilters();
        });

        // Filter form reset
        this.uiElements.filterForm.addEventListener('reset', () => {
            setTimeout(() => this.resetFilters(), 100);
        });

        // Checkbox and radio change events
        this.setupFilterChangeListeners();

        // Sort change
        this.uiElements.sortBy.addEventListener('change', () => this.handleSortChange());

        // View toggles
        this.uiElements.listViewToggle.addEventListener('click', () => this.switchToView('list'));
        this.uiElements.mapViewToggle.addEventListener('click', () => this.switchToView('map'));

        // Favorites
        this.uiElements.favoritesBtn.addEventListener('click', () => this.showFavorites());

        // Modal
        this.uiElements.closeBtn.addEventListener('click', () => this.closeModal());
        this.uiElements.modal.addEventListener('click', (e) => {
            if (e.target === this.uiElements.modal) this.closeModal();
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));

        // Window resize handling
        window.addEventListener('resize', () => this.handleResize());
    }

    // Setup individual filter change listeners
    setupFilterChangeListeners() {
        // Region filter
        document.getElementById('region-filter').addEventListener('change', (e) => {
            this.filterSystem.updateFilter('region', e.target.value);
            this.applyFilters();
        });

        // Age group filter
        document.getElementById('age-filter').addEventListener('change', (e) => {
            this.filterSystem.updateFilter('ageGroup', e.target.value);
            this.applyFilters();
        });

        // Type filter
        document.getElementById('type-filter').addEventListener('change', (e) => {
            this.filterSystem.updateFilter('type', e.target.value);
            this.applyFilters();
        });

        // Cost filter
        document.getElementById('cost-filter').addEventListener('change', (e) => {
            this.filterSystem.updateFilter('cost', e.target.value);
            this.applyFilters();
        });

        // Rating filter
        document.getElementById('rating-filter').addEventListener('change', (e) => {
            this.filterSystem.updateFilter('rating', e.target.value);
            this.applyFilters();
        });

        // Weather checkboxes
        document.querySelectorAll('input[name="weather"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                this.filterSystem.updateFilter('weather', e.target.value);
                this.applyFilters();
            });
        });

        // Facilities checkboxes
        document.querySelectorAll('input[name="facilities"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                this.filterSystem.updateFilter('facilities', e.target.value);
                this.applyFilters();
            });
        });

        // Features checkboxes
        document.querySelectorAll('input[name="features"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                this.filterSystem.updateFilter('features', {
                    feature: e.target.value,
                    checked: e.target.checked
                });
                this.applyFilters();
            });
        });
    }

    // Load initial data
    async loadInitialData() {
        this.showLoading();
        
        try {
            await this.dataManager.loadPlaygroundData();
            this.displayPlaygrounds(this.dataManager.playgrounds);
            this.updateResultsCount(this.dataManager.playgrounds.length);
        } catch (error) {
            console.error('Error loading data:', error);
            this.showError('Failed to load playground data. Please try again later.');
        } finally {
            this.hideLoading();
        }
    }

    // Setup map
    setupMap() {
        // Initialize map when map view is first accessed
        let mapInitialized = false;
        
        this.uiElements.mapViewToggle.addEventListener('click', () => {
            if (!mapInitialized) {
                setTimeout(() => {
                    if (this.map.initMap()) {
                        this.map.plotPlaygrounds(this.dataManager.filteredPlaygrounds);
                        mapInitialized = true;
                    }
                }, 100);
            }
        });
    }

    // Handle search
    handleSearch() {
        const query = this.uiElements.searchInput.value.trim();
        this.filterSystem.updateFilter('search', query);
        this.applyFilters();
    }

    // Apply filters
    applyFilters() {
        if (this.isLoading) return;

        this.showLoading();
        
        try {
            const filteredResults = this.filterSystem.applyFilters();
            const sortedResults = this.filterSystem.sortResults(filteredResults, this.uiElements.sortBy.value);
            
            this.displayPlaygrounds(sortedResults);
            this.updateResultsCount(sortedResults.length);
            
            // Update map if in map view
            if (this.currentView === 'map' && this.map.isReady()) {
                this.map.plotPlaygrounds(sortedResults);
            }
            
            this.updateFilterSummary();
        } catch (error) {
            console.error('Error applying filters:', error);
            this.showError('Error applying filters. Please try again.');
        } finally {
            this.hideLoading();
        }
    }

    // Reset filters
    resetFilters() {
        this.filterSystem.resetFilters();
        this.clearFilterForm();
        this.applyFilters();
        this.updateFilterSummary();
    }

    // Clear filter form UI
    clearFilterForm() {
        this.uiElements.filterForm.reset();
        // Reset checkboxes
        this.uiElements.filterForm.querySelectorAll('input[type="checkbox"]').forEach(cb => {
            cb.checked = false;
        });
    }

    // Display playgrounds in list view
    displayPlaygrounds(playgrounds) {
        if (!playgrounds || playgrounds.length === 0) {
            this.uiElements.resultsContainer.innerHTML = `
                <div class="no-results">
                    <h3>No playgrounds found</h3>
                    <p>Try adjusting your filters or search terms.</p>
                    <button class="btn-primary" onclick="app.resetFilters()">Reset Filters</button>
                </div>
            `;
            return;
        }

        const playgroundCards = playgrounds.map(playground => 
            this.createPlaygroundCard(playground)
        ).join('');

        this.uiElements.resultsContainer.innerHTML = playgroundCards;

        // Add event listeners to cards
        this.setupCardEventListeners();
    }

    // Create playground card HTML
    createPlaygroundCard(playground) {
        const isFavorite = this.dataManager.isFavorite(playground.id);
        const ratingStars = '★'.repeat(Math.floor(playground.rating)) + 
                           (playground.rating % 1 >= 0.5 ? '½' : '') +
                           '☆'.repeat(5 - Math.ceil(playground.rating));

        return `
            <div class="playground-card" data-id="${playground.id}">
                <div class="card-image">
                    <img src="/assets/images/playground-${Math.floor(Math.random() * 5) + 1}.jpg" 
                         alt="${playground.name}" 
                         onerror="this.src='https://placehold.co/400x200?text=Playground+Image'">
                    <div class="rating-badge">${playground.rating.toFixed(1)} ★</div>
                    <button class="favorite-btn ${isFavorite ? 'favorited' : ''}" 
                            onclick="app.toggleFavorite('${playground.id}')">
                        ${isFavorite ? '❤️' : '🤍'}
                    </button>
                </div>
                <div class="card-content">
                    <h3>${playground.name}</h3>
                    <div class="location-info">
                        <span class="region-tag">${this.filterSystem.getRegionName(playground.location.region)}</span>
                        <span class="distance">📍 ${playground.location.address.split(',')[0]}</span>
                    </div>
                    <div class="facilities-tags">
                        ${playground.facilities.map(facility => 
                            `<span class="facility-tag">${this.filterSystem.getFacilityIcon(facility)} ${this.filterSystem.getFacilityName(facility)}</span>`
                        ).join('')}
                    </div>
                    <div class="features-list">
                        ${Object.entries(playground.features)
                          .filter(([key, value]) => value)
                          .map(([key]) => 
                            `<span class="feature">${this.filterSystem.getFeatureIcon(key)} ${this.filterSystem.getFeatureName(key)}</span>`
                          ).join('')}
                    </div>
                    <div class="operating-hours">
                        <strong>Hours:</strong> ${playground.operatingHours}
                    </div>
                    <div class="actions">
                        <button class="btn-primary-small" onclick="app.showPlaygroundDetails('${playground.id}')">
                            📋 View Details
                        </button>
                        <button class="btn-secondary-small" onclick="app.getDirections(${playground.location.coordinates.lat}, ${playground.location.coordinates.lng})">
                            📍 Directions
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    // Setup event listeners for cards
    setupCardEventListeners() {
        // Card click handlers are inline in the HTML template
        // This method can be expanded for additional interactions
    }

    // Show playground details in modal
    showPlaygroundDetails(playgroundId) {
        const playground = this.dataManager.getPlaygroundById(playgroundId);
        if (!playground) return;

        const isFavorite = this.dataManager.isFavorite(playgroundId);
        const ratingStars = '★'.repeat(Math.floor(playground.rating)) + 
                           (playground.rating % 1 >= 0.5 ? '½' : '') +
                           '☆'.repeat(5 - Math.ceil(playground.rating));

        this.uiElements.modalBody.innerHTML = `
            <div class="modal-header">
                <h2>${playground.name}</h2>
                <div class="modal-rating">
                    <span class="stars">${ratingStars}</span>
                    <span class="rating-value">(${playground.rating.toFixed(1)})</span>
                    <span class="reviews">(${playground.reviews} reviews)</span>
                </div>
            </div>
            <div class="modal-content">
                <div class="modal-section">
                    <h3>📍 Location</h3>
                    <p>${playground.location.address}</p>
                    <p><strong>Postal Code:</strong> ${playground.location.postalCode}</p>
                    <p><strong>Region:</strong> ${this.filterSystem.getRegionName(playground.location.region)}</p>
                </div>
                
                <div class="modal-section">
                    <h3>🎯 Details</h3>
                    <div class="detail-grid">
                        <div><strong>Type:</strong> <span class="tag ${playground.type}">${playground.type}</span></div>
                        <div><strong>Cost:</strong> <span class="tag ${playground.cost}">${playground.cost}</span></div>
                        <div><strong>Age Groups:</strong> ${playground.ageGroups.map(age => 
                            `<span class="tag">${this.filterSystem.getAgeGroupName(age)}</span>`
                        ).join('')}</div>
                        <div><strong>Weather Suitable:</strong> ${playground.weatherSuitable.map(weather => 
                            `<span class="tag">${this.filterSystem.getWeatherIcon(weather)} ${weather}</span>`
                        ).join('')}</div>
                    </div>
                </div>
                
                <div class="modal-section">
                    <h3>🎪 Facilities</h3>
                    <div class="facilities-list">
                        ${playground.facilities.map(facility => 
                            `<span class="facility-item">${this.filterSystem.getFacilityIcon(facility)} ${this.filterSystem.getFacilityName(facility)}</span>`
                        ).join('')}
                    </div>
                </div>
                
                <div class="modal-section">
                    <h3>✨ Features</h3>
                    <div class="features-list">
                        ${Object.entries(playground.features)
                          .filter(([key, value]) => value)
                          .map(([key]) => 
                            `<span class="feature-item">${this.filterSystem.getFeatureIcon(key)} ${this.filterSystem.getFeatureName(key)}</span>`
                          ).join('')}
                    </div>
                </div>
                
                <div class="modal-section">
                    <h3>⏰ Operating Hours</h3>
                    <p>${playground.operatingHours}</p>
                </div>
            </div>
            <div class="modal-actions">
                <button class="btn-primary" onclick="app.getDirections(${playground.location.coordinates.lat}, ${playground.location.coordinates.lng})">
                    📍 Get Directions
                </button>
                <button class="btn-secondary" onclick="app.toggleFavorite('${playgroundId}')">
                    ${isFavorite ? '❤️ Remove from Favorites' : '🤍 Add to Favorites'}
                </button>
                <button class="btn-secondary" onclick="app.sharePlayground('${playgroundId}')">
                    📤 Share
                </button>
            </div>
        `;

        this.uiElements.modal.classList.add('active');
    }

    // Close modal
    closeModal() {
        this.uiElements.modal.classList.remove('active');
    }

    // Toggle favorite status
    toggleFavorite(playgroundId) {
        const isCurrentlyFavorite = this.dataManager.isFavorite(playgroundId);
        
        if (isCurrentlyFavorite) {
            this.dataManager.removeFavorite(playgroundId);
        } else {
            this.dataManager.saveFavorite(playgroundId);
        }
        
        this.updateFavoritesCount();
        
        // Update UI if modal is open
        if (this.uiElements.modal.classList.contains('active')) {
            const playground = this.dataManager.getPlaygroundById(playgroundId);
            if (playground) {
                this.showPlaygroundDetails(playgroundId);
            }
        }
        
        // Update card UI
        const favoriteBtn = document.querySelector(`.playground-card[data-id="${playgroundId}"] .favorite-btn`);
        if (favoriteBtn) {
            const isFavorite = this.dataManager.isFavorite(playgroundId);
            favoriteBtn.innerHTML = isFavorite ? '❤️' : '🤍';
            favoriteBtn.classList.toggle('favorited', isFavorite);
        }
    }

    // Show favorites
    showFavorites() {
        const favorites = this.dataManager.getFavorites();
        const favoritePlaygrounds = this.dataManager.playgrounds.filter(p => 
            favorites.includes(p.id)
        );
        
        if (favoritePlaygrounds.length === 0) {
            alert('You have no favorite playgrounds yet!');
            return;
        }
        
        this.filterSystem.resetFilters();
        this.clearFilterForm();
        this.displayPlaygrounds(favoritePlaygrounds);
        this.updateResultsCount(favoritePlaygrounds.length);
        this.switchToView('list');
    }

    // Get directions to playground
    getDirections(lat, lng) {
        this.map.getDirectionsToPlayground({ location: { coordinates: { lat, lng } } });
    }

    // Share playground
    sharePlayground(playgroundId) {
        const playground = this.dataManager.getPlaygroundById(playgroundId);
        if (!playground) return;

        const shareText = `Check out ${playground.name} - a great playground in ${playground.location.region} Singapore!`;
        const shareUrl = `${window.location.origin}${window.location.pathname}#${playgroundId}`;

        if (navigator.share) {
            navigator.share({
                title: playground.name,
                text: shareText,
                url: shareUrl
            }).catch(console.error);
        } else {
            // Fallback: copy to clipboard
            const shareContent = `${shareText}\n${shareUrl}`;
            navigator.clipboard.writeText(shareContent).then(() => {
                alert('Share link copied to clipboard!');
            }).catch(() => {
                prompt('Copy this link to share:', shareContent);
            });
        }
    }

    // Switch between list and map views
    switchToView(view) {
        this.currentView = view;
        
        // Update UI buttons
        this.uiElements.listViewToggle.classList.toggle('active', view === 'list');
        this.uiElements.mapViewToggle.classList.toggle('active', view === 'map');
        
        // Show/hide views
        document.getElementById('list-view').classList.toggle('active', view === 'list');
        document.getElementById('map-view').classList.toggle('active', view === 'map');
        
        // Update map if switching to map view
        if (view === 'map' && this.map.isReady()) {
            this.map.plotPlaygrounds(this.dataManager.filteredPlaygrounds);
        }
    }

    // Handle sort change
    handleSortChange() {
        this.applyFilters();
    }

    // Toggle filters panel
    toggleFilters() {
        this.uiElements.filtersPanel.classList.toggle('active');
    }

    // Update results count display
    updateResultsCount(count) {
        const total = this.dataManager.playgrounds.length;
        const showingText = count === total ? 
            `Showing all ${total} playgrounds` : 
            `Showing ${count} of ${total} playgrounds`;
        
        this.uiElements.resultsCount.textContent = showingText;
    }

    // Update favorites count
    updateFavoritesCount() {
        const count = this.dataManager.getFavoriteCount();
        this.uiElements.favoritesCount.textContent = count;
    }

    // Update filter summary
    updateFilterSummary() {
        const activeFilters = this.filterSystem.getFilterSummary();
        
        if (activeFilters.length > 0) {
            console.log('Active filters:', activeFilters);
            // Could display this in UI if needed
        }
    }

    // Show loading state
    showLoading() {
        this.isLoading = true;
        this.uiElements.resultsContainer.innerHTML = `
            <div class="loading-placeholder">
                <div class="spinner"></div>
                <p>Loading playgrounds...</p>
            </div>
        `;
    }

    // Hide loading state
    hideLoading() {
        this.isLoading = false;
    }

    // Show error message
    showError(message) {
        this.uiElements.resultsContainer.innerHTML = `
            <div class="error-message">
                <h3>⚠️ Error</h3>
                <p>${message}</p>
                <button class="btn-primary" onclick="app.loadInitialData()">Try Again</button>
            </div>
        `;
    }

    // Handle keyboard shortcuts
    handleKeyboardShortcuts(e) {
        // Escape key to close modal
        if (e.key === 'Escape' && this.uiElements.modal.classList.contains('active')) {
            this.closeModal();
        }
        
        // Ctrl/Cmd + K for search focus
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            this.uiElements.searchInput.focus();
        }
    }

    // Handle window resize
    handleResize() {
        // Could add responsive behavior here
        if (this.currentView === 'map' && this.map.isReady()) {
            google.maps.event.trigger(this.map.map, 'resize');
        }
    }

    // Utility method for global access
    static getInstance() {
        return window.app;
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new PlaygroundFinderApp();
});

// Global functions for map integration
function showPlaygroundDetails(playgroundId) {
    if (window.app) {
        window.app.showPlaygroundDetails(playgroundId);
    }
}

function getDirections(lat, lng) {
    if (window.app) {
        window.app.getDirections(lat, lng);
    }
}