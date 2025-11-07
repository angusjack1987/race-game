// Race Game Application
class RaceGame {
    constructor() {
        this.map = null;
        this.directionsService = null;
        this.directionsRenderer = null;
        this.city = null; // 'melbourne' or 'sydney'
        this.finishLine = null;
        this.startPoints = []; // Array of start points, one per participant
        this.vehicles = [];
        this.currentParticipants = [];
        this.allParticipants = [];
        this.isRaceRunning = false;
        this.winner = null;
        this.lastWinner = null;
        this.animationFrameId = null;
        
        // City centers
        this.cityCenters = {
            melbourne: { lat: -37.8136, lng: 144.9631 },
            sydney: { lat: -33.8688, lng: 151.2093 }
        };

        // Vehicle types
        this.vehicleTypes = ['car', 'motorbike', 'bicycle'];
        this.vehicleIcons = {
            car: 'images/car.svg',
            motorbike: 'images/motorbike.svg',
            bicycle: 'images/bicycle.svg'
        };

        // Firebase config (optional)
        this.firebaseConfig = {
            apiKey: "YOUR_FIREBASE_API_KEY",
            authDomain: "YOUR_FIREBASE_AUTH_DOMAIN",
            projectId: "YOUR_FIREBASE_PROJECT_ID",
            storageBucket: "YOUR_FIREBASE_STORAGE_BUCKET",
            messagingSenderId: "YOUR_FIREBASE_MESSAGING_SENDER_ID",
            appId: "YOUR_FIREBASE_APP_ID"
        };
        this.firebaseEnabled = false;
        this.db = null;

        this.init();
    }

    async init() {
        this.loadParticipants();
        this.loadLastWinner();
        this.setupEventListeners();
        this.initMap();
        this.updateUI();
        
        // Check if Firebase is enabled and initialize
        await this.checkAndInitFirebase();
    }

    async checkAndInitFirebase() {
        // First check for config in codebase (firebase-config.js)
        if (typeof FIREBASE_CONFIG !== 'undefined' && FIREBASE_CONFIG.enabled) {
            if (FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.apiKey !== 'YOUR_FIREBASE_API_KEY') {
                await this.initFirebase(FIREBASE_CONFIG);
                return;
            }
        }
        
        // Fallback to localStorage config (from settings page)
        const firebaseConfig = localStorage.getItem('firebaseConfig');
        if (firebaseConfig) {
            try {
                const config = JSON.parse(firebaseConfig);
                if (config.enabled && config.apiKey) {
                    await this.initFirebase(config);
                }
            } catch (e) {
                console.error('Error loading Firebase config:', e);
            }
        }
    }

    initMap() {
        const mapElement = document.getElementById('map');
        if (!mapElement) {
            console.error('Map element not found');
            return;
        }

        // Ensure map container is visible and has dimensions
        mapElement.style.display = 'block';
        mapElement.style.visibility = 'visible';
        mapElement.style.width = '100%';
        mapElement.style.height = '800px';
        mapElement.style.minHeight = '800px';
        
        // Randomly choose city
        this.city = Math.random() > 0.5 ? 'melbourne' : 'sydney';
        const center = this.cityCenters[this.city];

        // Create map with minimal styling first to ensure it renders
        this.map = new google.maps.Map(mapElement, {
            zoom: 15,
            center: center,
            mapTypeId: google.maps.MapTypeId.ROADMAP,
            disableDefaultUI: false,
            zoomControl: true,
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: true
        });

        // Wait for map to be ready before continuing
        google.maps.event.addListenerOnce(this.map, 'tilesloaded', () => {
            console.log('Map tiles loaded successfully');
            
            // Now apply custom styles
            this.map.setOptions({
                styles: [
                    {
                        featureType: 'road.highway',
                        elementType: 'geometry',
                        stylers: [{ visibility: 'simplified' }, { saturation: -100 }]
                    },
                    {
                        featureType: 'road.highway.controlled_access',
                        elementType: 'geometry',
                        stylers: [{ visibility: 'simplified' }, { saturation: -100 }]
                    },
                    {
                        featureType: 'transit',
                        stylers: [{ visibility: 'off' }]
                    }
                ]
            });
        });

        this.directionsService = new google.maps.DirectionsService();
        this.directionsRenderer = new google.maps.DirectionsRenderer({
            map: this.map,
            suppressMarkers: true
        });

        // Force a resize to ensure map renders
        setTimeout(() => {
            google.maps.event.trigger(this.map, 'resize');
            this.map.setCenter(center);
        }, 200);

        console.log('Map initialized successfully');
    }

    setupEventListeners() {
        document.getElementById('addParticipantBtn').addEventListener('click', () => this.addParticipant());
        document.getElementById('startRaceBtn').addEventListener('click', () => this.startRace());
        document.getElementById('restartBtn').addEventListener('click', () => this.restartRace());
        document.getElementById('continueBtn').addEventListener('click', () => this.closeWinnerModal());
        document.getElementById('settingsBtn').addEventListener('click', () => {
            window.location.href = 'settings.html';
        });

        document.getElementById('participantSelect').addEventListener('change', (e) => {
            if (e.target.value === 'ADD_ALL') {
                this.addAllParticipants();
            }
        });
    }

    async loadParticipants() {
        // First try to load from Firebase if enabled (for cross-device sync)
        if (this.firebaseEnabled && this.db) {
            try {
                const doc = await this.db.collection('participants').doc('master').get();
                if (doc.exists && doc.data().participants) {
                    this.allParticipants = doc.data().participants;
                    // Also save to localStorage as backup
                    localStorage.setItem('allParticipants', JSON.stringify(this.allParticipants));
                    this.updateParticipantSelect();
                    return;
                }
            } catch (err) {
                console.error('Firebase load error, using localStorage:', err);
            }
        }
        
        // Fallback to localStorage (always works, persists between sessions)
        const saved = localStorage.getItem('allParticipants');
        if (saved) {
            this.allParticipants = JSON.parse(saved);
        } else {
            // Default participants
            this.allParticipants = [
                { name: 'Alice', photo: null, vehicleType: null },
                { name: 'Bob', photo: null, vehicleType: null },
                { name: 'Charlie', photo: null, vehicleType: null },
                { name: 'Diana', photo: null, vehicleType: null },
                { name: 'Eve', photo: null, vehicleType: null }
            ];
            this.saveParticipants();
        }
        this.updateParticipantSelect();
    }

    saveParticipants() {
        // Always save to localStorage (works offline, persists between sessions)
        localStorage.setItem('allParticipants', JSON.stringify(this.allParticipants));
        
        // Also save to Firebase if enabled (for cross-device sync)
        if (this.firebaseEnabled && this.db) {
            this.db.collection('participants').doc('master').set({
                participants: this.allParticipants,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            })
            .then(() => {
                console.log('✅ Participants saved to Firebase:', this.allParticipants.length, 'participants');
            })
            .catch(err => {
                console.error('❌ Firebase save error:', err);
            });
        }
    }

    updateParticipantSelect() {
        const select = document.getElementById('participantSelect');
        const currentValue = select.value;
        select.innerHTML = '<option value="">Select a participant...</option><option value="ADD_ALL">ADD ALL</option>';
        
        this.allParticipants.forEach((p, index) => {
            if (!this.currentParticipants.find(cp => cp.name === p.name)) {
                const option = document.createElement('option');
                option.value = index;
                option.textContent = p.name;
                select.appendChild(option);
            }
        });
        
        if (currentValue && currentValue !== 'ADD_ALL') {
            select.value = currentValue;
        }
    }

    addParticipant() {
        const select = document.getElementById('participantSelect');
        const vehicleSelect = document.getElementById('vehicleTypeSelect');
        const index = parseInt(select.value);
        
        if (isNaN(index) || index < 0 || index >= this.allParticipants.length) {
            return;
        }

        const participant = this.allParticipants[index];
        if (!this.currentParticipants.find(p => p.name === participant.name)) {
            // Use selected vehicle type, or participant's default, or random
            let vehicleType = vehicleSelect.value;
            if (!vehicleType) {
                vehicleType = participant.vehicleType || this.getRandomVehicleType();
            }
            
            this.currentParticipants.push({
                name: participant.name,
                photo: participant.photo,
                vehicleType: vehicleType
            });
            this.updateUI();
        }
        
        select.value = '';
        vehicleSelect.value = ''; // Reset to "Auto"
    }

    addAllParticipants() {
        const vehicleSelect = document.getElementById('vehicleTypeSelect');
        const selectedVehicleType = vehicleSelect.value; // Get selected vehicle type
        
        this.allParticipants.forEach(p => {
            if (!this.currentParticipants.find(cp => cp.name === p.name)) {
                // Use selected vehicle type for all, or participant's default, or random
                let vehicleType = selectedVehicleType;
                if (!vehicleType) {
                    vehicleType = p.vehicleType || this.getRandomVehicleType();
                }
                
                this.currentParticipants.push({
                    name: p.name,
                    photo: p.photo,
                    vehicleType: vehicleType
                });
            }
        });
        this.updateUI();
        document.getElementById('participantSelect').value = '';
        vehicleSelect.value = ''; // Reset to "Auto"
    }

    getRandomVehicleType() {
        return this.vehicleTypes[Math.floor(Math.random() * this.vehicleTypes.length)];
    }

    updateUI() {
        this.updateParticipantSelect();
        this.updateCurrentlyRacing();
        this.updateStartButton();
    }

    updateCurrentlyRacing() {
        const container = document.getElementById('currentlyRacing');
        container.innerHTML = '';
        
        if (this.currentParticipants.length === 0) {
            container.innerHTML = '<span style="color: #999;">No participants added</span>';
            return;
        }

        this.currentParticipants.forEach((p, index) => {
            const tag = document.createElement('span');
            tag.className = 'participant-tag';
            
            // Create name span
            const nameSpan = document.createElement('span');
            nameSpan.textContent = p.name;
            nameSpan.style.marginRight = '8px';
            tag.appendChild(nameSpan);
            
            // Create vehicle type selector
            const vehicleSelect = document.createElement('select');
            vehicleSelect.value = p.vehicleType || 'car';
            vehicleSelect.innerHTML = `
                <option value="car">🚗 Car</option>
                <option value="motorbike">🏍️ Motorbike</option>
                <option value="bicycle">🚲 Bicycle</option>
            `;
            vehicleSelect.addEventListener('change', (e) => {
                p.vehicleType = e.target.value;
                this.updateCurrentlyRacing(); // Refresh display
            });
            tag.appendChild(vehicleSelect);
            
            // Create remove button
            const removeBtn = document.createElement('button');
            removeBtn.textContent = '×';
            removeBtn.title = 'Remove from race';
            removeBtn.addEventListener('click', () => {
                // Find and remove by name to avoid index issues
                const participantIndex = this.currentParticipants.findIndex(cp => cp.name === p.name);
                if (participantIndex !== -1) {
                    this.currentParticipants.splice(participantIndex, 1);
                    this.updateUI();
                }
            });
            tag.appendChild(removeBtn);
            
            container.appendChild(tag);
        });
    }

    updateStartButton() {
        const startBtn = document.getElementById('startRaceBtn');
        startBtn.disabled = this.currentParticipants.length === 0 || this.isRaceRunning;
    }

    async startRace() {
        if (this.currentParticipants.length === 0 || this.isRaceRunning) return;

        // Ensure map is initialized
        if (!this.map) {
            console.error('Map not initialized');
            alert('Map is not initialized. Please refresh the page.');
            return;
        }

        this.isRaceRunning = true;
        this.updateStartButton();
        document.getElementById('restartBtn').disabled = false;
        document.getElementById('raceStatus').textContent = 'Setting up race...';

        // Clear previous vehicles
        this.vehicles.forEach(v => {
            if (v.marker) v.marker.setMap(null);
        });
        this.vehicles = [];

        // Clear previous directions
        if (this.directionsRenderer) {
            this.directionsRenderer.setDirections({ routes: [] });
        }

        try {
            // Ensure map is visible and rendered
            const mapElement = document.getElementById('map');
            if (mapElement) {
                mapElement.style.display = 'block';
                mapElement.style.visibility = 'visible';
                mapElement.style.width = '100%';
                mapElement.style.height = '800px';
                mapElement.style.minHeight = '800px';
            }

            // Generate random finish line
            document.getElementById('raceStatus').textContent = 'Finding finish line...';
            await this.generateFinishLine();
            
            // Calculate start points ~2km from finish (one per participant)
            document.getElementById('raceStatus').textContent = 'Calculating routes...';
            await this.calculateStartPoints();

            // Calculate routes for all vehicles
            await this.calculateRoutes();

            // Force map resize and ensure it's visible
            if (this.map && this.startPoints.length > 0) {
                setTimeout(() => {
                    google.maps.event.trigger(this.map, 'resize');
                    // Center on first start point temporarily to ensure map renders
                    this.map.setCenter(this.startPoints[0]);
                }, 100);
            }

            // Start race animation
            document.getElementById('raceStatus').textContent = 'Race starting...';
            this.startRaceAnimation();
            document.getElementById('raceStatus').textContent = 'Race in progress!';
        } catch (error) {
            console.error('Error starting race:', error);
            document.getElementById('raceStatus').textContent = 'Error starting race: ' + error.message;
            this.isRaceRunning = false;
            this.updateStartButton();
        }
    }

    async generateFinishLine() {
        const center = this.cityCenters[this.city];
        
        // Use faster fallback approach - try a few random points, but don't wait too long
        const suburbs = this.city === 'melbourne' 
            ? [
                { lat: -37.8142, lng: 144.9632 }, // CBD
                { lat: -37.8070, lng: 144.9780 }, // Carlton
                { lat: -37.8290, lng: 144.9550 }, // South Melbourne
                { lat: -37.7860, lng: 144.9520 }, // North Melbourne
                { lat: -37.8200, lng: 144.9800 }, // East Melbourne
                { lat: -37.8000, lng: 144.9400 }, // West Melbourne
                { lat: -37.8500, lng: 144.9700 }, // South Yarra
                { lat: -37.7800, lng: 144.9900 }  // Fitzroy
            ]
            : [
                { lat: -33.8688, lng: 151.2093 }, // CBD
                { lat: -33.8857, lng: 151.2082 }, // Surry Hills
                { lat: -33.8705, lng: 151.2070 }, // Haymarket
                { lat: -33.8800, lng: 151.2200 }, // Paddington
                { lat: -33.8600, lng: 151.2000 }, // Pyrmont
                { lat: -33.9000, lng: 151.2100 }, // Redfern
                { lat: -33.8500, lng: 151.2200 }, // Potts Point
                { lat: -33.8900, lng: 151.1900 }  // Newtown
            ];
        
        // Try to find a valid location quickly (max 3 attempts)
        const maxAttempts = 3;
        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            // Generate random point within city bounds
            const radius = 0.08 + Math.random() * 0.12; // 5-15km radius
            const angle = Math.random() * 2 * Math.PI;
            const lat = center.lat + radius * Math.cos(angle);
            const lng = center.lng + radius * Math.sin(angle);

            // Quick check - try geocoding but don't wait too long
            try {
                const geocoder = new google.maps.Geocoder();
                const result = await Promise.race([
                    new Promise((resolve, reject) => {
                        geocoder.geocode({ location: { lat, lng } }, (results, status) => {
                            if (status === 'OK' && results[0]) {
                                resolve(results[0]);
                            } else {
                                reject(status);
                            }
                        });
                    }),
                    new Promise((_, reject) => setTimeout(() => reject('timeout'), 2000))
                ]);

                // Check if it's a valid address (not water)
                const addressType = result.types.find(t => 
                    t.includes('street_address') || 
                    t.includes('premise') || 
                    t.includes('subpremise') ||
                    t.includes('route') ||
                    t.includes('neighborhood')
                );

                if (addressType) {
                    this.finishLine = { lat, lng };
                    return;
                }
            } catch (e) {
                // Continue to next attempt or fallback
                continue;
            }
        }

        // Fallback: use a random suburb from the list
        const randomSuburb = suburbs[Math.floor(Math.random() * suburbs.length)];
        this.finishLine = randomSuburb;
    }

    async calculateStartPoints() {
        // Generate slightly different start points for each participant
        // Start them closer together with small offsets rather than evenly spaced
        const numParticipants = this.currentParticipants.length;
        const baseRadius = 1500; // meters - base distance from finish
        const radiusVariation = 200; // Small variation in distance (200m)
        
        this.startPoints = [];
        
        const lat1 = this.finishLine.lat * Math.PI / 180;
        const lng1 = this.finishLine.lng * Math.PI / 180;
        
        // Distribute participants with slight variations
        for (let i = 0; i < numParticipants; i++) {
            // Small angle variation around a base direction
            const baseAngle = (360 / numParticipants) * i;
            const angleVariation = (Math.random() - 0.5) * 40; // ±20 degrees variation
            const bearing = baseAngle + angleVariation;
            
            // Small radius variation
            const radius = baseRadius + (Math.random() - 0.5) * radiusVariation;
            const d = radius / 6371000; // Earth radius in meters
            
            const lat2 = Math.asin(
                Math.sin(lat1) * Math.cos(d) +
                Math.cos(lat1) * Math.sin(d) * Math.cos(bearing * Math.PI / 180)
            );
            const lng2 = lng1 + Math.atan2(
                Math.sin(bearing * Math.PI / 180) * Math.sin(d) * Math.cos(lat1),
                Math.cos(d) - Math.sin(lat1) * Math.sin(lat2)
            );

            this.startPoints.push({
                lat: lat2 * 180 / Math.PI,
                lng: lng2 * 180 / Math.PI
            });
        }
    }

    async calculateRoutes() {
        const promises = this.currentParticipants.map(async (participant, index) => {
            return new Promise((resolve, reject) => {
                // Use each participant's individual start point
                const startPoint = this.startPoints[index];
                
                this.directionsService.route({
                    origin: startPoint,
                    destination: this.finishLine,
                    travelMode: google.maps.TravelMode.DRIVING
                }, (result, status) => {
                    if (status === 'OK') {
                        const route = result.routes[0];
                        let path = [];
                        
                        // Extract path from route
                        if (route.overview_path && route.overview_path.length > 0) {
                            path = route.overview_path.map(point => ({
                                lat: point.lat(),
                                lng: point.lng()
                            }));
                        } else if (route.legs && route.legs.length > 0) {
                            route.legs.forEach(leg => {
                                if (leg.steps) {
                                    leg.steps.forEach(step => {
                                        if (step.path) {
                                            step.path.forEach(point => {
                                                path.push({
                                                    lat: point.lat(),
                                                    lng: point.lng()
                                                });
                                            });
                                        }
                                    });
                                }
                            });
                        }
                        
                        // Ensure we have at least start and end points
                        if (path.length === 0) {
                            path = [
                                { lat: startPoint.lat, lng: startPoint.lng },
                                { lat: this.finishLine.lat, lng: this.finishLine.lng }
                            ];
                        }
                        
                        // Calculate race duration - each vehicle moves at consistent speed
                        // All vehicles use same base duration, but different speeds create different finish times
                        const baseRaceDuration = 35000; // 35 seconds base duration
                        
                        // Each vehicle has a fixed speed (different from others, but consistent for itself)
                        const speedMultiplier = 0.75 + Math.random() * 0.35; // 75%-110% speed variation
                        // Faster vehicles (higher multiplier) finish in less time
                        const vehicleDuration = baseRaceDuration / speedMultiplier;

                        this.vehicles.push({
                            participant: participant,
                            route: path,
                            startPoint: startPoint,
                            totalDistance: route.legs[0]?.distance?.value || 2000,
                            duration: vehicleDuration, // Fixed duration for this vehicle
                            speedMultiplier: speedMultiplier,
                            currentIndex: 0,
                            progress: 0,
                            startTime: null,
                            marker: null,
                            directionsResult: result
                        });
                        
                        resolve();
                    } else {
                        console.error('Route error:', status);
                        // Fallback: create simple route
                        const fallbackPath = [
                            { lat: startPoint.lat, lng: startPoint.lng },
                            { lat: this.finishLine.lat, lng: this.finishLine.lng }
                        ];
                        this.vehicles.push({
                            participant: participant,
                            route: fallbackPath,
                            startPoint: startPoint,
                            totalDistance: 2000,
                            duration: 35000 / (0.75 + Math.random() * 0.35), // Consistent speed per vehicle
                            speedMultiplier: 0.75 + Math.random() * 0.35,
                            currentIndex: 0,
                            progress: 0,
                            startTime: null,
                            marker: null,
                            directionsResult: null
                        });
                        resolve();
                    }
                });
            });
        });

        await Promise.all(promises);
        
        // Ensure we have vehicles
        if (this.vehicles.length === 0) {
            throw new Error('No routes calculated');
        }
    }

    startRaceAnimation() {
        const startTime = Date.now();
        
        this.vehicles.forEach(vehicle => {
            vehicle.startTime = startTime;
            
            // Create marker with custom icon - smaller size for better road visibility
            let iconUrl = this.vehicleIcons[vehicle.participant.vehicleType] || this.vehicleIcons.car;
            
            const icon = {
                url: iconUrl,
                scaledSize: new google.maps.Size(40, 40), // Smaller: 40x40 instead of 64x64
                anchor: new google.maps.Point(20, 40) // Bottom touches road
            };

            vehicle.marker = new google.maps.Marker({
                map: this.map,
                position: new google.maps.LatLng(vehicle.route[0].lat, vehicle.route[0].lng),
                icon: icon,
                title: vehicle.participant.name,
                zIndex: 1000,
                label: {
                    text: vehicle.participant.name,
                    color: 'white',
                    fontSize: '11px',
                    fontWeight: '600',
                    className: 'vehicle-name-label'
                }
            });
        });

        // Draw route using directions renderer if available
        try {
            if (this.vehicles.length > 0 && this.vehicles[0].directionsResult) {
                // For multiple routes converging, we'll draw each route individually
                // Don't use directionsRenderer for multiple routes
                this.vehicles.forEach(vehicle => {
                    if (vehicle.directionsResult) {
                        const tempRenderer = new google.maps.DirectionsRenderer({
                            map: this.map,
                            suppressMarkers: true,
                            preserveViewport: true
                        });
                        tempRenderer.setDirections(vehicle.directionsResult);
                    } else if (vehicle.route) {
                        // Fallback: draw polyline for each route
                        const polyline = new google.maps.Polyline({
                            path: vehicle.route.map(p => new google.maps.LatLng(p.lat, p.lng)),
                            geodesic: true,
                            strokeColor: '#667eea',
                            strokeOpacity: 0.6,
                            strokeWeight: 3
                        });
                        polyline.setMap(this.map);
                    }
                });
            } else if (this.vehicles.length > 0 && this.vehicles[0].route) {
                // Fallback: draw polylines for all routes
                this.vehicles.forEach(vehicle => {
                    const polyline = new google.maps.Polyline({
                        path: vehicle.route.map(p => new google.maps.LatLng(p.lat, p.lng)),
                        geodesic: true,
                        strokeColor: '#667eea',
                        strokeOpacity: 0.6,
                        strokeWeight: 3
                    });
                    polyline.setMap(this.map);
                });
            }
        } catch (error) {
            console.error('Error drawing route:', error);
        }

        // Draw finish line marker
        new google.maps.Marker({
            map: this.map,
            position: this.finishLine,
            icon: {
                url: 'http://maps.google.com/mapfiles/ms/icons/flag.png',
                scaledSize: new google.maps.Size(32, 32)
            },
            title: 'Finish Line'
        });

        // Fit map to show all routes converging - zoom in more with padding
        setTimeout(() => {
            google.maps.event.trigger(this.map, 'resize');
            const bounds = new google.maps.LatLngBounds();
            
            // Add finish line
            bounds.extend(new google.maps.LatLng(this.finishLine.lat, this.finishLine.lng));
            
            // Add all start points
            this.startPoints.forEach(startPoint => {
                bounds.extend(new google.maps.LatLng(startPoint.lat, startPoint.lng));
            });
            
            // Add points along routes to ensure full visibility
            this.vehicles.forEach(vehicle => {
                if (vehicle.route && vehicle.route.length > 0) {
                    vehicle.route.forEach(point => {
                        bounds.extend(new google.maps.LatLng(point.lat, point.lng));
                    });
                }
            });
            
            // Fit bounds with minimal padding to zoom in 50% more
            // Reduce padding significantly for more zoom
            this.map.fitBounds(bounds, {
                top: 10,
                right: 10,
                bottom: 10,
                left: 10
            });
            
            // Additional zoom - increase zoom level after fitBounds
            setTimeout(() => {
                const currentZoom = this.map.getZoom();
                if (currentZoom) {
                    this.map.setZoom(currentZoom + 1); // Zoom in one more level
                }
            }, 300);
        }, 200);

        // Start animation loop
        this.animateVehicles();
    }

    animateVehicles() {
        const now = Date.now();
        let allFinished = true;

        this.vehicles.forEach(vehicle => {
            if (!vehicle.startTime) return;

            const elapsed = now - vehicle.startTime;
            // Calculate progress as linear function of time - ensures constant speed
            // Each vehicle maintains its own consistent speed throughout the race
            const progress = Math.min(elapsed / vehicle.duration, 1);

            if (progress < 1) {
                allFinished = false;
            }

            // Calculate position along route based on progress
            // Linear interpolation ensures smooth, constant-speed movement
            const totalPoints = vehicle.route.length;
            const exactPosition = progress * (totalPoints - 1);
            const index = Math.floor(exactPosition);
            const fraction = exactPosition - index;

            if (index < vehicle.route.length - 1) {
                const p1 = vehicle.route[index];
                const p2 = vehicle.route[index + 1];
                // Linear interpolation for smooth movement
                const lat = p1.lat + (p2.lat - p1.lat) * fraction;
                const lng = p1.lng + (p2.lng - p1.lng) * fraction;

                vehicle.marker.setPosition({ lat, lng });
                // Label updates automatically with marker position
            } else {
                // Reached finish
                vehicle.marker.setPosition(this.finishLine);
                // Label updates automatically with marker position
            }

            vehicle.progress = progress;
        });

        // Check for winner
        if (!this.winner && this.isRaceRunning) {
            const finished = this.vehicles.filter(v => v.progress >= 1);
            if (finished.length > 0) {
                // Find the one that finished first
                const sortedFinished = finished.sort((a, b) => 
                    (a.startTime + a.duration) - (b.startTime + b.duration)
                );
                this.winner = sortedFinished[0].participant;
                this.isRaceRunning = false; // Stop race when winner is found
                this.showWinnerModal();
            }
        }

        if (!allFinished && this.isRaceRunning) {
            this.animationFrameId = requestAnimationFrame(() => this.animateVehicles());
        } else {
            this.isRaceRunning = false;
        }
    }

    showWinnerModal() {
        // Confetti animation
        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
        });

        document.getElementById('winnerName').textContent = this.winner.name;
        document.getElementById('winnerModal').classList.add('show');
        
        // Save as last winner (persists between sessions)
        this.lastWinner = this.winner.name;
        localStorage.setItem('lastWinner', this.lastWinner);
        
        // Also save to Firebase if enabled
        if (this.firebaseEnabled && this.db) {
            this.db.collection('winners').add({
                name: this.winner.name,
                date: firebase.firestore.FieldValue.serverTimestamp()
            })
            .then((docRef) => {
                console.log('✅ Winner saved to Firebase:', this.winner.name, '| Document ID:', docRef.id);
            })
            .catch(err => {
                console.error('❌ Firebase winner save error:', err);
            });
        }
        
        document.getElementById('lastWinner').textContent = this.lastWinner;
    }

    closeWinnerModal() {
        document.getElementById('winnerModal').classList.remove('show');
        // Don't set winner to null here - keep it so we know who won
        // The winner will be cleared when restarting or starting a new race
    }

    restartRace() {
        // Remove winner from current participants
        if (this.winner) {
            this.currentParticipants = this.currentParticipants.filter(
                p => p.name !== this.winner.name
            );
        }

        // Clear vehicles and markers
        this.vehicles.forEach(v => {
            if (v.marker) {
                v.marker.setMap(null);
            }
        });
        this.vehicles = [];

        // Clear directions renderer
        if (this.directionsRenderer) {
            this.directionsRenderer.setDirections({ routes: [] });
        }

        // Clear polyline if it exists
        if (this.currentPolyline) {
            this.currentPolyline.setMap(null);
            this.currentPolyline = null;
        }

        // Cancel animation
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }

        this.winner = null;
        this.isRaceRunning = false;
        this.updateUI();
        document.getElementById('raceStatus').textContent = '';
        document.getElementById('restartBtn').disabled = true;

        // Generate new finish line and restart
        this.startRace();
    }

    loadLastWinner() {
        const saved = localStorage.getItem('lastWinner');
        if (saved) {
            this.lastWinner = saved;
            document.getElementById('lastWinner').textContent = saved;
        }
    }

    async initFirebase(config) {
        try {
            // Check if Firebase is available
            if (typeof firebase === 'undefined') {
                console.error('Firebase SDK not loaded. Make sure Firebase scripts are in index.html');
                return;
            }

            // Initialize Firebase
            if (!firebase.apps.length) {
                firebase.initializeApp({
                    apiKey: config.apiKey,
                    authDomain: config.authDomain,
                    projectId: config.projectId,
                    storageBucket: config.storageBucket,
                    messagingSenderId: config.messagingSenderId,
                    appId: config.appId
                });
            }

            // Initialize Firestore
            this.db = firebase.firestore();
            this.firebaseEnabled = true;

            console.log('✅ Firebase initialized successfully');
            console.log('📊 Firebase Status:', {
                enabled: true,
                projectId: config.projectId,
                database: 'Firestore'
            });

            // Set up real-time listener for participants (syncs across devices)
            this.db.collection('participants').doc('master').onSnapshot((doc) => {
                if (doc.exists && doc.data().participants) {
                    const firebaseParticipants = doc.data().participants;
                    // Only update if different (avoid infinite loops)
                    if (JSON.stringify(firebaseParticipants) !== JSON.stringify(this.allParticipants)) {
                        this.allParticipants = firebaseParticipants;
                        localStorage.setItem('allParticipants', JSON.stringify(this.allParticipants));
                        this.updateParticipantSelect();
                        console.log('🔄 Participants synced from Firebase:', firebaseParticipants.length, 'participants');
                    }
                }
            }, (err) => {
                console.error('Firebase listener error:', err);
            });

            // Reload participants from Firebase
            await this.loadParticipants();

        } catch (error) {
            console.error('Firebase initialization error:', error);
            this.firebaseEnabled = false;
            alert('Firebase initialization failed. Using localStorage only.');
        }
    }
}

// The RaceGame will be initialized by the initMap callback in index.html
// This ensures Google Maps API is fully loaded before creating the game instance

