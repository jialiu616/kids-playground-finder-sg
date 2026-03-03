// Data Management System for Playground Finder
class PlaygroundDataManager {
    constructor() {
        this.playgrounds = [];
        this.filteredPlaygrounds = [];
        this.isLoading = false;
        this.cacheExpiry = 24 * 60 * 60 * 1000; // 24 hours
        this.dataSources = {
            nparks: 'https://data.gov.sg/api/action/datastore_search?resource_id=d_14d807e20158338fd578c2913953516e',
            onemap: 'https://developers.onemap.gov.sg/maps/getMapInfo',
            community: './data/community_playgrounds.json'
        };
    }

    // Load all playground data from multiple sources
    async loadPlaygroundData() {
        if (this.isLoading) return;
        
        this.isLoading = true;
        
        try {
            // Check cache first
            const cachedData = this.getCachedData('playgrounds_data');
            if (cachedData) {
                this.playgrounds = cachedData;
                this.filteredPlaygrounds = [...cachedData];
                this.isLoading = false;
                return cachedData;
            }

            // Load from multiple sources concurrently
            const sources = [
                this.loadNParksData(),
                this.loadCommunityData(),
                this.loadManualData()
            ];

            const results = await Promise.allSettled(sources);
            
            // Process successful results
            const successfulResults = results
                .filter(result => result.status === 'fulfilled' && result.value)
                .map(result => result.value);

            // Merge and deduplicate data
            this.playgrounds = this.mergeAndDeduplicate(successfulResults.flat());
            this.filteredPlaygrounds = [...this.playgrounds];

            // Cache the merged data
            this.setCachedData('playgrounds_data', this.playgrounds);

            console.log(`Loaded ${this.playgrounds.length} unique playgrounds`);
            
        } catch (error) {
            console.error('Error loading playground data:', error);
            // Fallback to sample data if all sources fail
            this.playgrounds = this.getSampleData();
            this.filteredPlaygrounds = [...this.playgrounds];
        } finally {
            this.isLoading = false;
        }

        return this.playgrounds;
    }

    // Load data from NParks API
    async loadNParksData() {
        try {
            const response = await fetch(this.dataSources.nparks);
            if (!response.ok) throw new Error('NParks API request failed');
            
            const data = await response.json();
            return this.processNParksData(data.result.records);
        } catch (error) {
            console.warn('Failed to load NParks data:', error);
            return [];
        }
    }

    // Process NParks API data
    processNParksData(records) {
        if (!records || !Array.isArray(records)) return [];

        return records.map(record => ({
            id: `nparks_${record._id}`,
            name: record.DESCRIPTION || 'Unnamed Playground',
            location: {
                address: record.ADDRESS || 'Singapore',
                postalCode: record.POSTALCODE || '',
                coordinates: {
                    lat: parseFloat(record.LATITUDE) || 1.3521,
                    lng: parseFloat(record.LONGITUDE) || 103.8198
                },
                region: this.determineRegion(parseFloat(record.LATITUDE), parseFloat(record.LONGITUDE))
            },
            type: 'outdoor',
            weatherSuitable: ['sunny', 'hot'],
            cost: 'free',
            ageGroups: ['toddlers', 'preschoolers', 'school-age'],
            facilities: this.extractFacilities(record.DESCRIPTION),
            features: {
                shaded: true,
                covered: false,
                toilets: false,
                parking: true,
                wheelchairAccessible: false,
                food: false
            },
            operatingHours: 'Dawn to Dusk',
            rating: Math.random() * 2 + 3, // Random rating between 3-5
            reviews: Math.floor(Math.random() * 50) + 5,
            lastUpdated: new Date().toISOString(),
            source: 'nparks'
        }));
    }

    // Load community-curated data
    async loadCommunityData() {
        try {
            const response = await fetch(this.dataSources.community);
            if (!response.ok) throw new Error('Community data request failed');
            
            const data = await response.json();
            return this.processCommunityData(data);
        } catch (error) {
            console.warn('Failed to load community data:', error);
            return [];
        }
    }

    // Process community data
    processCommunityData(data) {
        if (!data || !Array.isArray(data)) return [];

        return data.map(item => ({
            id: `community_${item.id}`,
            name: item.name,
            location: {
                address: item.address,
                postalCode: item.postalCode,
                coordinates: {
                    lat: item.coordinates.lat,
                    lng: item.coordinates.lng
                },
                region: item.region
            },
            type: item.type || 'outdoor',
            weatherSuitable: item.weatherSuitable || ['sunny'],
            cost: item.cost || 'free',
            ageGroups: item.ageGroups || ['preschoolers', 'school-age'],
            facilities: item.facilities || [],
            features: {
                shaded: item.features?.shaded || false,
                covered: item.features?.covered || false,
                toilets: item.features?.toilets || false,
                parking: item.features?.parking || false,
                wheelchairAccessible: item.features?.wheelchairAccessible || false,
                food: item.features?.food || false
            },
            operatingHours: item.operatingHours || 'Unknown',
            rating: item.rating || 4.0,
            reviews: item.reviews || 0,
            lastUpdated: item.lastUpdated || new Date().toISOString(),
            source: 'community'
        }));
    }

    // Load manually curated sample data
    async loadManualData() {
        // Return sample data for demonstration
        return this.getSampleData();
    }

    // Sample data for demonstration purposes
    getSampleData() {
        return [
            {
                id: 'sample_1',
                name: 'Bishan-Ang Mo Kio Park Playground',
                location: {
                    address: '1399 Ang Mo Kio Ave 1, Singapore 569981',
                    postalCode: '569981',
                    coordinates: { lat: 1.3691, lng: 103.8471 },
                    region: 'central'
                },
                type: 'outdoor',
                weatherSuitable: ['sunny', 'hot'],
                cost: 'free',
                ageGroups: ['toddlers', 'preschoolers', 'school-age'],
                facilities: ['slides', 'swings', 'climbing', 'sandpit'],
                features: {
                    shaded: true,
                    covered: false,
                    toilets: true,
                    parking: true,
                    wheelchairAccessible: true,
                    food: true
                },
                operatingHours: '5:00 AM - 12:00 AM',
                rating: 4.7,
                reviews: 156,
                lastUpdated: new Date().toISOString(),
                source: 'manual'
            },
            {
                id: 'sample_2',
                name: 'Jurong Lake Gardens Playground',
                location: {
                    address: '15 Yuan Ching Rd, Singapore 618653',
                    postalCode: '618653',
                    coordinates: { lat: 1.3400, lng: 103.7364 },
                    region: 'west'
                },
                type: 'outdoor',
                weatherSuitable: ['sunny', 'rainy'],
                cost: 'free',
                ageGroups: ['preschoolers', 'school-age', 'teens'],
                facilities: ['slides', 'swings', 'climbing', 'water-play', 'sports'],
                features: {
                    shaded: true,
                    covered: true,
                    toilets: true,
                    parking: true,
                    wheelchairAccessible: true,
                    food: true
                },
                operatingHours: '6:00 AM - 10:00 PM',
                rating: 4.8,
                reviews: 203,
                lastUpdated: new Date().toISOString(),
                source: 'manual'
            },
            {
                id: 'sample_3',
                name: 'HortPark Children\'s Garden',
                location: {
                    address: '350 Bukit Timah Rd, Singapore 589773',
                    postalCode: '589773',
                    coordinates: { lat: 1.3150, lng: 103.7950 },
                    region: 'west'
                },
                type: 'indoor',
                weatherSuitable: ['rainy', 'hot'],
                cost: 'free',
                ageGroups: ['toddlers', 'preschoolers'],
                facilities: ['slides', 'swings', 'sandpit', 'water-play'],
                features: {
                    shaded: true,
                    covered: true,
                    toilets: true,
                    parking: true,
                    wheelchairAccessible: true,
                    food: false
                },
                operatingHours: '8:30 AM - 6:00 PM',
                rating: 4.5,
                reviews: 89,
                lastUpdated: new Date().toISOString(),
                source: 'manual'
            },
            {
                id: 'sample_4',
                name: 'East Coast Park Playground',
                location: {
                    address: '1220 East Coast Parkway, Singapore 449889',
                    postalCode: '449889',
                    coordinates: { lat: 1.3050, lng: 103.9250 },
                    region: 'east'
                },
                type: 'outdoor',
                weatherSuitable: ['sunny'],
                cost: 'free',
                ageGroups: ['toddlers', 'preschoolers', 'school-age', 'teens'],
                facilities: ['slides', 'swings', 'climbing', 'sports', 'water-play'],
                features: {
                    shaded: false,
                    covered: false,
                    toilets: true,
                    parking: true,
                    wheelchairAccessible: true,
                    food: true
                },
                operatingHours: '5:00 AM - 12:00 AM',
                rating: 4.6,
                reviews: 312,
                lastUpdated: new Date().toISOString(),
                source: 'manual'
            },
            {
                id: 'sample_5',
                name: 'Gardens by the Bay - Children\'s Garden',
                location: {
                    address: '18 Marina Gardens Dr, Singapore 018953',
                    postalCode: '018953',
                    coordinates: { lat: 1.2824, lng: 103.8641 },
                    region: 'central'
                },
                type: 'indoor',
                weatherSuitable: ['rainy', 'hot'],
                cost: 'paid',
                ageGroups: ['toddlers', 'preschoolers', 'school-age'],
                facilities: ['slides', 'swings', 'climbing', 'water-play'],
                features: {
                    shaded: true,
                    covered: true,
                    toilets: true,
                    parking: true,
                    wheelchairAccessible: true,
                    food: true
                },
                operatingHours: '9:00 AM - 9:00 PM',
                rating: 4.9,
                reviews: 445,
                lastUpdated: new Date().toISOString(),
                source: 'manual'
            },
            {
                id: 'sample_6',
                name: 'KidZania Singapore',
                location: {
                    address: '50 Jurong Gateway Road, #03-01/02, Singapore 608549',
                    postalCode: '608549',
                    coordinates: { lat: 1.3333, lng: 103.7425 },
                    region: 'west'
                },
                type: 'indoor',
                weatherSuitable: ['rainy', 'hot', 'sunny'],
                cost: 'paid',
                ageGroups: ['toddlers', 'preschoolers', 'school-age', 'teens'],
                facilities: ['role-play', 'educational', 'interactive', 'creative'],
                features: {
                    shaded: true,
                    covered: true,
                    toilets: true,
                    parking: true,
                    wheelchairAccessible: true,
                    food: true
                },
                operatingHours: '10:00 AM - 7:00 PM',
                rating: 4.7,
                reviews: 2341,
                lastUpdated: new Date().toISOString(),
                source: 'manual'
            },
            {
                id: 'sample_7',
                name: 'Suntec City Sky Garden Playground',
                location: {
                    address: '3 Temasek Boulevard, #04-01, Singapore 038983',
                    postalCode: '038983',
                    coordinates: { lat: 1.2950, lng: 103.8590 },
                    region: 'central'
                },
                type: 'indoor',
                weatherSuitable: ['rainy', 'hot'],
                cost: 'free',
                ageGroups: ['toddlers', 'preschoolers', 'school-age'],
                facilities: ['slides', 'ball pit', 'soft play', 'interactive'],
                features: {
                    shaded: true,
                    covered: true,
                    toilets: true,
                    parking: true,
                    wheelchairAccessible: true,
                    food: true
                },
                operatingHours: '10:00 AM - 10:00 PM',
                rating: 4.2,
                reviews: 567,
                lastUpdated: new Date().toISOString(),
                source: 'manual'
            },
            {
                id: 'sample_8',
                name: 'Ang Mo Kio Hub Community Playground',
                location: {
                    address: '257A Ang Mo Kio Avenue 2, Singapore 561257',
                    postalCode: '561257',
                    coordinates: { lat: 1.3700, lng: 103.8480 },
                    region: 'north'
                },
                type: 'outdoor',
                weatherSuitable: ['sunny', 'hot'],
                cost: 'free',
                ageGroups: ['toddlers', 'preschoolers', 'school-age'],
                facilities: ['slides', 'swings', 'climbing', 'sandpit'],
                features: {
                    shaded: true,
                    covered: false,
                    toilets: true,
                    parking: true,
                    wheelchairAccessible: true,
                    food: false
                },
                operatingHours: 'Dawn to Dusk',
                rating: 4.1,
                reviews: 67,
                lastUpdated: new Date().toISOString(),
                source: 'manual'
            }
        ];
    }

    // Merge and deduplicate playground data from multiple sources
    mergeAndDeduplicate(dataArrays) {
        const allPlaygrounds = dataArrays.flat();
        const uniquePlaygrounds = new Map();

        allPlaygrounds.forEach(playground => {
            // Create a unique key based on location and name
            const key = `${playground.location.coordinates.lat.toFixed(4)},${playground.location.coordinates.lng.toFixed(4)}_${playground.name}`;
            
            if (!uniquePlaygrounds.has(key)) {
                uniquePlaygrounds.set(key, playground);
            } else {
                // Merge duplicate entries, preferring more complete data
                const existing = uniquePlaygrounds.get(key);
                uniquePlaygrounds.set(key, this.mergePlaygroundData(existing, playground));
            }
        });

        return Array.from(uniquePlaygrounds.values());
    }

    // Merge two playground objects, preferring more complete data
    mergePlaygroundData(existing, newData) {
        return {
            ...existing,
            ...newData,
            facilities: [...new Set([...(existing.facilities || []), ...(newData.facilities || [])])],
            features: { ...existing.features, ...newData.features },
            rating: (existing.rating + newData.rating) / 2,
            reviews: Math.max(existing.reviews || 0, newData.reviews || 0)
        };
    }

    // Extract facilities from description text
    extractFacilities(description) {
        if (!description) return [];
        
        const facilityKeywords = {
            'slides': ['slide', 'sliding'],
            'swings': ['swing'],
            'climbing': ['climb', 'climbing frame'],
            'sandpit': ['sand', 'sandbox'],
            'water-play': ['water', 'splash'],
            'sports': ['basketball', 'football', 'soccer']
        };

        const facilities = [];
        const descLower = description.toLowerCase();

        Object.entries(facilityKeywords).forEach(([facility, keywords]) => {
            if (keywords.some(keyword => descLower.includes(keyword))) {
                facilities.push(facility);
            }
        });

        return facilities.length > 0 ? facilities : ['basic'];
    }

    // Determine region based on coordinates
    determineRegion(lat, lng) {
        // Simplified region determination for Singapore
        if (!lat || !lng) return 'central';
        
        // Approximate boundaries for Singapore regions
        if (lat > 1.36) return 'north';
        if (lat < 1.30) return 'south';
        if (lng > 103.85) return 'east';
        if (lng < 103.75) return 'west';
        return 'central';
    }

    // Cache management
    getCachedData(key) {
        try {
            const cached = localStorage.getItem(key);
            const timestamp = localStorage.getItem(`${key}_timestamp`);
            
            if (!cached || !timestamp) return null;
            
            const age = Date.now() - parseInt(timestamp);
            if (age > this.cacheExpiry) {
                localStorage.removeItem(key);
                localStorage.removeItem(`${key}_timestamp`);
                return null;
            }
            
            return JSON.parse(cached);
        } catch (error) {
            console.error('Error retrieving cached data:', error);
            return null;
        }
    }

    setCachedData(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            localStorage.setItem(`${key}_timestamp`, Date.now().toString());
        } catch (error) {
            console.error('Error caching data:', error);
        }
    }

    // Favorites management
    getFavorites() {
        try {
            const favorites = localStorage.getItem('playground_favorites');
            return favorites ? JSON.parse(favorites) : [];
        } catch (error) {
            console.error('Error loading favorites:', error);
            return [];
        }
    }

    saveFavorite(playgroundId) {
        try {
            const favorites = this.getFavorites();
            if (!favorites.includes(playgroundId)) {
                favorites.push(playgroundId);
                localStorage.setItem('playground_favorites', JSON.stringify(favorites));
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error saving favorite:', error);
            return false;
        }
    }

    removeFavorite(playgroundId) {
        try {
            const favorites = this.getFavorites();
            const index = favorites.indexOf(playgroundId);
            if (index > -1) {
                favorites.splice(index, 1);
                localStorage.setItem('playground_favorites', JSON.stringify(favorites));
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error removing favorite:', error);
            return false;
        }
    }

    isFavorite(playgroundId) {
        return this.getFavorites().includes(playgroundId);
    }

    getFavoriteCount() {
        return this.getFavorites().length;
    }

    // Search functionality
    searchPlaygrounds(query) {
        if (!query || query.trim() === '') {
            return this.playgrounds;
        }

        const searchTerm = query.toLowerCase().trim();
        
        return this.playgrounds.filter(playground => 
            playground.name.toLowerCase().includes(searchTerm) ||
            playground.location.address.toLowerCase().includes(searchTerm) ||
            playground.location.region.toLowerCase().includes(searchTerm) ||
            playground.facilities.some(facility => facility.toLowerCase().includes(searchTerm))
        );
    }

    // Get playground by ID
    getPlaygroundById(id) {
        return this.playgrounds.find(playground => playground.id === id);
    }

    // Update filtered results
    updateFilteredPlaygrounds(filteredData) {
        this.filteredPlaygrounds = filteredData;
    }

    // Get statistics
    getStatistics() {
        const stats = {
            total: this.playgrounds.length,
            byRegion: {},
            byType: {},
            byAgeGroup: {},
            averageRating: 0
        };

        let totalRatings = 0;
        let ratingCount = 0;

        this.playgrounds.forEach(playground => {
            // Region statistics
            stats.byRegion[playground.location.region] = (stats.byRegion[playground.location.region] || 0) + 1;
            
            // Type statistics
            stats.byType[playground.type] = (stats.byType[playground.type] || 0) + 1;
            
            // Age group statistics
            playground.ageGroups.forEach(ageGroup => {
                stats.byAgeGroup[ageGroup] = (stats.byAgeGroup[ageGroup] || 0) + 1;
            });
            
            // Rating statistics
            if (playground.rating) {
                totalRatings += playground.rating;
                ratingCount++;
            }
        });

        stats.averageRating = ratingCount > 0 ? (totalRatings / ratingCount).toFixed(1) : 0;

        return stats;
    }
}