// Google Maps Integration for Playground Finder
class PlaygroundMap {
    constructor(mapContainerId) {
        this.mapContainer = document.getElementById(mapContainerId);
        this.map = null;
        this.markers = [];
        this.infoWindows = [];
        this.clusters = [];
        this.userMarker = null;
        this.currentBounds = null;
        this.isInitialized = false;
    }

    // Initialize the map
    initMap(center = { lat: 1.3521, lng: 103.8198 }, zoom = 12) {
        if (!this.mapContainer) {
            console.error('Map container not found');
            return false;
        }

        try {
            this.map = new google.maps.Map(this.mapContainer, {
                center: center,
                zoom: zoom,
                styles: this.getMapStyles(),
                mapTypeControl: true,
                streetViewControl: true,
                fullscreenControl: true,
                zoomControl: true,
                mapTypeControlOptions: {
                    position: google.maps.ControlPosition.TOP_RIGHT
                }
            });

            this.isInitialized = true;
            console.log('Map initialized successfully');
            return true;
        } catch (error) {
            console.error('Error initializing map:', error);
            return false;
        }
    }

    // Plot playgrounds on the map
    plotPlaygrounds(playgrounds, fitBounds = true) {
        if (!this.isInitialized) {
            console.warn('Map not initialized');
            return;
        }

        this.clearMarkers();

        if (!playgrounds || playgrounds.length === 0) {
            console.log('No playgrounds to plot');
            return;
        }

        const bounds = new google.maps.LatLngBounds();

        playgrounds.forEach((playground, index) => {
            const marker = this.createMarker(playground, index);
            this.markers.push(marker);
            bounds.extend(marker.getPosition());

            // Create info window
            const infoWindow = this.createInfoWindow(playground);
            this.infoWindows.push(infoWindow);

            // Add click listener
            marker.addListener('click', () => {
                this.closeAllInfoWindows();
                infoWindow.open(this.map, marker);
                
                // Highlight corresponding list item
                this.highlightListItem(playground.id);
            });
        });

        // Fit map to show all markers
        if (fitBounds && this.markers.length > 0) {
            this.map.fitBounds(bounds);
            
            // Adjust zoom if too zoomed in
            google.maps.event.addListenerOnce(this.map, 'bounds_changed', () => {
                if (this.map.getZoom() > 15) {
                    this.map.setZoom(15);
                }
            });
        }

        // Add clustering for better performance with many markers
        if (playgrounds.length > 10) {
            this.addClustering();
        }
    }

    // Create marker for a playground
    createMarker(playground, index) {
        const position = {
            lat: playground.location.coordinates.lat,
            lng: playground.location.coordinates.lng
        };

        const marker = new google.maps.Marker({
            position: position,
            map: this.map,
            title: playground.name,
            icon: this.getMarkerIcon(playground.rating, playground.type),
            zIndex: index
        });

        return marker;
    }

    // Get custom marker icon based on rating and type
    getMarkerIcon(rating, type) {
        // Color based on rating
        const ratingColors = {
            5: '#4CAF50',    // Green
            4: '#8BC34A',    // Light green
            3: '#FFC107',    // Amber
            2: '#FF9800',    // Orange
            1: '#F44336'     // Red
        };

        const color = ratingColors[Math.floor(rating)] || '#9E9E9E';

        // Different icons for indoor/outdoor
        const iconChar = type === 'indoor' ? '🏠' : '🌳';

        return {
            path: google.maps.SymbolPath.CIRCLE,
            fillColor: color,
            fillOpacity: 0.8,
            strokeColor: '#FFFFFF',
            strokeWeight: 2,
            scale: 8,
            labelOrigin: new google.maps.Point(0, -5)
        };
    }

    // Create info window for playground
    createInfoWindow(playground) {
        const content = this.createInfoWindowContent(playground);
        
        return new google.maps.InfoWindow({
            content: content,
            maxWidth: 300
        });
    }

    // Create HTML content for info window
    createInfoWindowContent(playground) {
        const ratingStars = '★'.repeat(Math.floor(playground.rating)) + 
                           (playground.rating % 1 >= 0.5 ? '½' : '') +
                           '☆'.repeat(5 - Math.ceil(playground.rating));

        return `
            <div class="map-info-window">
                <div class="info-header">
                    <h3>${playground.name}</h3>
                    <div class="rating-display">
                        <span class="stars">${ratingStars}</span>
                        <span class="rating-value">${playground.rating.toFixed(1)}</span>
                    </div>
                </div>
                <div class="info-details">
                    <p class="address">${playground.location.address}</p>
                    <div class="info-tags">
                        <span class="tag ${playground.type}">${playground.type}</span>
                        <span class="tag">${playground.cost}</span>
                        <span class="tag">${playground.ageGroups.map(age => 
                            age.split('-')[0].charAt(0).toUpperCase() + age.split('-')[0].slice(1)
                        ).join(', ')}</span>
                    </div>
                    <div class="info-facilities">
                        ${playground.facilities.slice(0, 3).map(facility => 
                            `<span class="facility">${this.getFacilityEmoji(facility)} ${this.capitalizeFirst(facility)}</span>`
                        ).join('')}
                        ${playground.facilities.length > 3 ? `<span class="more">+${playground.facilities.length - 3} more</span>` : ''}
                    </div>
                </div>
                <div class="info-actions">
                    <button class="btn-small" onclick="showPlaygroundDetails('${playground.id}')">
                        View Details
                    </button>
                    <button class="btn-small" onclick="getDirections(${playground.location.coordinates.lat}, ${playground.location.coordinates.lng})">
                        Get Directions
                    </button>
                </div>
            </div>
        `;
    }

    // Close all info windows
    closeAllInfoWindows() {
        this.infoWindows.forEach(infoWindow => {
            infoWindow.close();
        });
    }

    // Clear all markers
    clearMarkers() {
        this.markers.forEach(marker => marker.setMap(null));
        this.markers = [];
        this.infoWindows = [];
        this.closeAllInfoWindows();
        
        // Clear clusters
        if (this.clusters.length > 0) {
            this.clusters.forEach(cluster => cluster.remove());
            this.clusters = [];
        }
    }

    // Add marker clustering
    addClustering() {
        if (typeof MarkerClusterer !== 'undefined') {
            const clusterer = new MarkerClusterer(this.map, this.markers, {
                imagePath: 'https://developers.google.com/maps/documentation/javascript/examples/markerclusterer/m',
                gridSize: 60,
                maxZoom: 15
            });
            this.clusters.push(clusterer);
        }
    }

    // Center map on specific playground
    centerOnPlayground(playground) {
        if (!this.isInitialized || !playground) return;

        const position = {
            lat: playground.location.coordinates.lat,
            lng: playground.location.coordinates.lng
        };

        this.map.setCenter(position);
        this.map.setZoom(16);

        // Find and open the corresponding info window
        const markerIndex = this.markers.findIndex(marker => 
            marker.getPosition().lat() === position.lat && 
            marker.getPosition().lng() === position.lng
        );

        if (markerIndex !== -1) {
            this.closeAllInfoWindows();
            this.infoWindows[markerIndex].open(this.map, this.markers[markerIndex]);
        }
    }

    // Show user's current location
    showUserLocation() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const userPos = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    };

                    // Remove existing user marker
                    if (this.userMarker) {
                        this.userMarker.setMap(null);
                    }

                    // Add user location marker
                    this.userMarker = new google.maps.Marker({
                        position: userPos,
                        map: this.map,
                        title: 'Your Location',
                        icon: {
                            path: google.maps.SymbolPath.CIRCLE,
                            fillColor: '#4285F4',
                            fillOpacity: 1,
                            strokeColor: '#FFFFFF',
                            strokeWeight: 2,
                            scale: 10
                        }
                    });

                    // Center map on user location
                    this.map.setCenter(userPos);
                    this.map.setZoom(14);
                },
                (error) => {
                    console.error('Error getting user location:', error);
                    alert('Unable to get your location. Please enable location services.');
                }
            );
        } else {
            alert('Geolocation is not supported by your browser.');
        }
    }

    // Get directions to playground
    getDirectionsToPlayground(playground) {
        if (!playground) return;

        const destination = `${playground.location.coordinates.lat},${playground.location.coordinates.lng}`;
        
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const origin = `${position.coords.latitude},${position.coords.longitude}`;
                    const directionsUrl = `https://www.google.com/maps/dir/${origin}/${destination}`;
                    window.open(directionsUrl, '_blank');
                },
                () => {
                    // Fallback: open directions with just destination
                    const directionsUrl = `https://www.google.com/maps/dir//${destination}`;
                    window.open(directionsUrl, '_blank');
                }
            );
        } else {
            // Fallback: open directions with just destination
            const directionsUrl = `https://www.google.com/maps/dir//${destination}`;
            window.open(directionsUrl, '_blank');
        }
    }

    // Highlight corresponding list item
    highlightListItem(playgroundId) {
        // Remove previous highlights
        document.querySelectorAll('.playground-card.highlighted').forEach(card => {
            card.classList.remove('highlighted');
        });

        // Highlight matching card
        const card = document.querySelector(`.playground-card[data-id="${playgroundId}"]`);
        if (card) {
            card.classList.add('highlighted');
            card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }

    // Custom map styles
    getMapStyles() {
        return [
            {
                "featureType": "poi.park",
                "elementType": "geometry",
                "stylers": [{ "color": "#e3f2fd" }]
            },
            {
                "featureType": "poi.park",
                "elementType": "labels.text.fill",
                "stylers": [{ "color": "#667eea" }]
            },
            {
                "featureType": "road",
                "elementType": "geometry",
                "stylers": [{ "color": "#ffffff" }]
            },
            {
                "featureType": "water",
                "elementType": "geometry",
                "stylers": [{ "color": "#bbdefb" }]
            }
        ];
    }

    // Helper methods
    capitalizeFirst(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    getFacilityEmoji(facility) {
        const emojis = {
            'slides': '🎢',
            'swings': '🎪',
            'climbing': '🧗',
            'sandpit': '🏖️',
            'water-play': '💦',
            'sports': '⚽'
        };
        return emojis[facility] || '🎪';
    }

    // Search for playgrounds in current map view
    searchInView() {
        if (!this.map) return [];
        
        const bounds = this.map.getBounds();
        const ne = bounds.getNorthEast();
        const sw = bounds.getSouthWest();
        
        // This would typically call the data manager to filter by bounds
        // For now, return all playgrounds
        return [];
    }

    // Add search box to map
    addSearchBox() {
        const input = document.getElementById('map-search-input');
        if (!input) return;

        const searchBox = new google.maps.places.SearchBox(input);
        
        this.map.controls[google.maps.ControlPosition.TOP_LEFT].push(input);

        searchBox.addListener('places_changed', () => {
            const places = searchBox.getPlaces();
            if (places.length === 0) return;

            const bounds = new google.maps.LatLngBounds();
            
            places.forEach(place => {
                if (!place.geometry || !place.geometry.location) return;
                
                bounds.extend(place.geometry.location);
            });
            
            this.map.fitBounds(bounds);
        });
    }

    // Check if map is initialized
    isReady() {
        return this.isInitialized && this.map !== null;
    }

    // Get current map center
    getCenter() {
        return this.map ? this.map.getCenter() : null;
    }

    // Get current zoom level
    getZoom() {
        return this.map ? this.map.getZoom() : null;
    }
}