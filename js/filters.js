// Filtering System for Playground Finder
class PlaygroundFilter {
    constructor(dataManager) {
        this.dataManager = dataManager;
        this.currentFilters = {
            search: '',
            region: '',
            ageGroup: '',
            type: '',
            weather: [],
            cost: '',
            rating: 0,
            facilities: [],
            features: {}
        };
        this.filteredResults = [];
    }

    // Apply all active filters
    applyFilters() {
        let results = [...this.dataManager.playgrounds];

        // Apply search filter first
        if (this.currentFilters.search) {
            results = this.dataManager.searchPlaygrounds(this.currentFilters.search);
        }

        // Apply all other filters
        results = results.filter(playground => {
            // Region filter
            if (this.currentFilters.region && 
                playground.location.region !== this.currentFilters.region) {
                return false;
            }

            // Age group filter
            if (this.currentFilters.ageGroup && 
                !playground.ageGroups.includes(this.currentFilters.ageGroup)) {
                return false;
            }

            // Type filter
            if (this.currentFilters.type && 
                playground.type !== this.currentFilters.type) {
                return false;
            }

            // Weather suitability filter
            if (this.currentFilters.weather.length > 0) {
                const weatherMatch = this.currentFilters.weather.some(weather => 
                    playground.weatherSuitable.includes(weather)
                );
                if (!weatherMatch) return false;
            }

            // Cost filter
            if (this.currentFilters.cost && 
                playground.cost !== this.currentFilters.cost) {
                return false;
            }

            // Rating filter
            if (this.currentFilters.rating > 0 && 
                playground.rating < this.currentFilters.rating) {
                return false;
            }

            // Facilities filter (must have ALL selected facilities)
            if (this.currentFilters.facilities.length > 0) {
                const hasAllFacilities = this.currentFilters.facilities.every(facility => 
                    playground.facilities.includes(facility)
                );
                if (!hasAllFacilities) return false;
            }

            // Features filter
            const featureEntries = Object.entries(this.currentFilters.features);
            if (featureEntries.length > 0) {
                const hasRequiredFeatures = featureEntries.every(([feature, required]) => {
                    if (!required) return true;
                    return playground.features[feature] === true;
                });
                if (!hasRequiredFeatures) return false;
            }

            return true;
        });

        this.filteredResults = results;
        this.dataManager.updateFilteredPlaygrounds(results);
        return results;
    }

    // Update individual filter
    updateFilter(filterType, value) {
        switch (filterType) {
            case 'search':
                this.currentFilters.search = value;
                break;
            case 'region':
                this.currentFilters.region = value;
                break;
            case 'ageGroup':
                this.currentFilters.ageGroup = value;
                break;
            case 'type':
                this.currentFilters.type = value;
                break;
            case 'weather':
                this.updateArrayFilter('weather', value);
                break;
            case 'cost':
                this.currentFilters.cost = value;
                break;
            case 'rating':
                this.currentFilters.rating = parseFloat(value) || 0;
                break;
            case 'facilities':
                this.updateArrayFilter('facilities', value);
                break;
            case 'features':
                this.updateFeaturesFilter(value);
                break;
        }
    }

    // Handle array-based filters (weather, facilities)
    updateArrayFilter(filterType, value) {
        const currentValue = this.currentFilters[filterType];
        const index = currentValue.indexOf(value);
        
        if (index > -1) {
            // Remove value if it exists
            currentValue.splice(index, 1);
        } else {
            // Add value if it doesn't exist
            currentValue.push(value);
        }
    }

    // Handle features filter object
    updateFeaturesFilter(featureData) {
        const { feature, checked } = featureData;
        this.currentFilters.features[feature] = checked;
    }

    // Get current filter state
    getCurrentFilters() {
        return { ...this.currentFilters };
    }

    // Reset all filters
    resetFilters() {
        this.currentFilters = {
            search: '',
            region: '',
            ageGroup: '',
            type: '',
            weather: [],
            cost: '',
            rating: 0,
            facilities: [],
            features: {}
        };
        this.filteredResults = [...this.dataManager.playgrounds];
        this.dataManager.updateFilteredPlaygrounds(this.filteredResults);
        return this.filteredResults;
    }

    // Reset specific filter
    resetFilter(filterType) {
        switch (filterType) {
            case 'search':
                this.currentFilters.search = '';
                break;
            case 'region':
                this.currentFilters.region = '';
                break;
            case 'ageGroup':
                this.currentFilters.ageGroup = '';
                break;
            case 'type':
                this.currentFilters.type = '';
                break;
            case 'weather':
                this.currentFilters.weather = [];
                break;
            case 'cost':
                this.currentFilters.cost = '';
                break;
            case 'rating':
                this.currentFilters.rating = 0;
                break;
            case 'facilities':
                this.currentFilters.facilities = [];
                break;
            case 'features':
                this.currentFilters.features = {};
                break;
        }
    }

    // Sort results
    sortResults(results, sortBy) {
        const sortedResults = [...results];
        
        switch (sortBy) {
            case 'rating':
                return sortedResults.sort((a, b) => b.rating - a.rating);
            case 'name':
                return sortedResults.sort((a, b) => a.name.localeCompare(b.name));
            case 'distance':
                // Would need user location for distance sorting
                return sortedResults.sort((a, b) => a.name.localeCompare(b.name));
            case 'relevance':
            default:
                // Default sorting by rating, then by number of reviews
                return sortedResults.sort((a, b) => {
                    if (b.rating !== a.rating) {
                        return b.rating - a.rating;
                    }
                    return b.reviews - a.reviews;
                });
        }
    }

    // Get filter summary for display
    getFilterSummary() {
        const activeFilters = [];
        
        if (this.currentFilters.search) {
            activeFilters.push(`Search: "${this.currentFilters.search}"`);
        }
        
        if (this.currentFilters.region) {
            activeFilters.push(`Region: ${this.getRegionName(this.currentFilters.region)}`);
        }
        
        if (this.currentFilters.ageGroup) {
            activeFilters.push(`Age: ${this.getAgeGroupName(this.currentFilters.ageGroup)}`);
        }
        
        if (this.currentFilters.type) {
            activeFilters.push(`Type: ${this.currentFilters.type.charAt(0).toUpperCase() + this.currentFilters.type.slice(1)}`);
        }
        
        if (this.currentFilters.weather.length > 0) {
            const weatherNames = this.currentFilters.weather.map(w => 
                w.charAt(0).toUpperCase() + w.slice(1)
            );
            activeFilters.push(`Weather: ${weatherNames.join(', ')}`);
        }
        
        if (this.currentFilters.cost) {
            activeFilters.push(`Cost: ${this.currentFilters.cost.charAt(0).toUpperCase() + this.currentFilters.cost.slice(1)}`);
        }
        
        if (this.currentFilters.rating > 0) {
            activeFilters.push(`Min Rating: ${this.currentFilters.rating}+ stars`);
        }
        
        if (this.currentFilters.facilities.length > 0) {
            const facilityNames = this.currentFilters.facilities.map(f => 
                f.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
            );
            activeFilters.push(`Facilities: ${facilityNames.join(', ')}`);
        }
        
        const featureCount = Object.values(this.currentFilters.features).filter(Boolean).length;
        if (featureCount > 0) {
            activeFilters.push(`${featureCount} feature${featureCount > 1 ? 's' : ''} selected`);
        }
        
        return activeFilters;
    }

    // Helper methods for display names
    getRegionName(regionKey) {
        const regionNames = {
            'central': 'Central',
            'north': 'North',
            'south': 'South',
            'east': 'East',
            'west': 'West'
        };
        return regionNames[regionKey] || regionKey;
    }

    getAgeGroupName(ageKey) {
        const ageNames = {
            'toddlers': 'Toddlers (1-3)',
            'preschoolers': 'Preschoolers (4-6)',
            'school-age': 'School Age (7-12)',
            'teens': 'Teens (13+)'
        };
        return ageNames[ageKey] || ageKey;
    }

    getFacilityName(facilityKey) {
        const facilityNames = {
            'slides': 'Slides',
            'swings': 'Swings',
            'climbing': 'Climbing',
            'sandpit': 'Sandpit',
            'water-play': 'Water Play',
            'sports': 'Sports',
            'basic': 'Basic Equipment'
        };
        return facilityNames[facilityKey] || facilityKey.split('-').map(word => 
            word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
    }

    getFeatureName(featureKey) {
        const featureNames = {
            'shaded': 'Shaded Areas',
            'covered': 'Covered',
            'toilets': 'Toilets',
            'parking': 'Parking',
            'wheelchair': 'Wheelchair Accessible',
            'food': 'Near Food'
        };
        return featureNames[featureKey] || featureKey.split('-').map(word => 
            word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
    }

    getWeatherIcon(weather) {
        const icons = {
            'sunny': '☀️',
            'rainy': '🌧️',
            'hot': '🥵'
        };
        return icons[weather] || '🌤️';
    }

    getFacilityIcon(facility) {
        const icons = {
            'slides': '🎢',
            'swings': '🎪',
            'climbing': '🧗',
            'sandpit': '🏖️',
            'water-play': '💦',
            'sports': '⚽',
            'basic': '🎠'
        };
        return icons[facility] || '🎪';
    }

    getFeatureIcon(feature) {
        const icons = {
            'shaded': '🌳',
            'covered': '☂️',
            'toilets': '🚻',
            'parking': '🅿️',
            'wheelchair': '♿',
            'food': '🍽️'
        };
        return icons[feature] || '✅';
    }

    // Export current filter state
    exportFilters() {
        return JSON.stringify(this.currentFilters);
    }

    // Import filter state
    importFilters(filterState) {
        try {
            const parsed = typeof filterState === 'string' ? JSON.parse(filterState) : filterState;
            this.currentFilters = { ...this.currentFilters, ...parsed };
            return true;
        } catch (error) {
            console.error('Error importing filters:', error);
            return false;
        }
    }

    // Save current filters as preset
    savePreset(name) {
        try {
            const presets = JSON.parse(localStorage.getItem('filter_presets') || '{}');
            presets[name] = this.currentFilters;
            localStorage.setItem('filter_presets', JSON.stringify(presets));
            return true;
        } catch (error) {
            console.error('Error saving preset:', error);
            return false;
        }
    }

    // Load saved preset
    loadPreset(name) {
        try {
            const presets = JSON.parse(localStorage.getItem('filter_presets') || '{}');
            if (presets[name]) {
                this.currentFilters = { ...presets[name] };
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error loading preset:', error);
            return false;
        }
    }

    // Get all saved presets
    getPresets() {
        try {
            return JSON.parse(localStorage.getItem('filter_presets') || '{}');
        } catch (error) {
            console.error('Error getting presets:', error);
            return {};
        }
    }

    // Delete preset
    deletePreset(name) {
        try {
            const presets = JSON.parse(localStorage.getItem('filter_presets') || '{}');
            delete presets[name];
            localStorage.setItem('filter_presets', JSON.stringify(presets));
            return true;
        } catch (error) {
            console.error('Error deleting preset:', error);
            return false;
        }
    }
}