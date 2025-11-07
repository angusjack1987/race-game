// Settings Page JavaScript
class SettingsManager {
    constructor() {
        this.allParticipants = [];
        this.init();
    }

    async init() {
        this.loadParticipants();
        this.setupEventListeners();
        this.renderParticipants();
        this.loadFirebaseConfig();
        
        // Initialize Firebase if configured in codebase
        if (typeof FIREBASE_CONFIG !== 'undefined' && FIREBASE_CONFIG.enabled) {
            if (FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.apiKey !== 'YOUR_FIREBASE_API_KEY') {
                await this.initFirebase(FIREBASE_CONFIG);
            }
        }
    }

    setupEventListeners() {
        document.getElementById('backBtn').addEventListener('click', () => {
            window.location.href = 'index.html';
        });

        document.getElementById('addBtn').addEventListener('click', () => this.addParticipant());
        
        document.getElementById('bulkAddBtn').addEventListener('click', () => this.bulkAddParticipants());
        
        document.getElementById('enableFirebase').addEventListener('change', (e) => {
            document.getElementById('firebaseConfig').style.display = 
                e.target.checked ? 'block' : 'none';
        });

        document.getElementById('saveFirebaseBtn').addEventListener('click', () => {
            this.saveFirebaseConfig();
        });

        // Allow Enter key to add participant
        document.getElementById('newParticipantName').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addParticipant();
            }
        });
    }

    async loadParticipants() {
        // First try Firebase if enabled (for cross-device sync)
        // Check codebase config first, then localStorage config
        let firebaseConfig = null;
        
        if (typeof FIREBASE_CONFIG !== 'undefined' && FIREBASE_CONFIG.enabled) {
            if (FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.apiKey !== 'YOUR_FIREBASE_API_KEY') {
                firebaseConfig = FIREBASE_CONFIG;
            }
        }
        
        if (!firebaseConfig) {
            const saved = localStorage.getItem('firebaseConfig');
            if (saved) {
                try {
                    firebaseConfig = JSON.parse(saved);
                } catch (e) {
                    console.error('Error parsing Firebase config:', e);
                }
            }
        }
        
        if (firebaseConfig && firebaseConfig.enabled && window.db) {
            try {
                const doc = await window.db.collection('participants').doc('master').get();
                if (doc.exists && doc.data().participants) {
                    this.allParticipants = doc.data().participants;
                    // Also save to localStorage as backup
                    localStorage.setItem('allParticipants', JSON.stringify(this.allParticipants));
                    this.renderParticipants();
                    return;
                }
            } catch (e) {
                console.error('Firebase load error, using localStorage:', e);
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
    }

    saveParticipants() {
        // Always save to localStorage (works offline, persists between sessions)
        localStorage.setItem('allParticipants', JSON.stringify(this.allParticipants));
        
        // Also save to Firebase if enabled (for cross-device sync)
        // Check codebase config first, then localStorage config
        let firebaseConfig = null;
        
        if (typeof FIREBASE_CONFIG !== 'undefined' && FIREBASE_CONFIG.enabled) {
            if (FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.apiKey !== 'YOUR_FIREBASE_API_KEY') {
                firebaseConfig = FIREBASE_CONFIG;
            }
        }
        
        if (!firebaseConfig) {
            const saved = localStorage.getItem('firebaseConfig');
            if (saved) {
                try {
                    firebaseConfig = JSON.parse(saved);
                } catch (e) {
                    console.error('Error parsing Firebase config:', e);
                }
            }
        }
        
        if (firebaseConfig && firebaseConfig.enabled && window.db) {
            window.db.collection('participants').doc('master').set({
                participants: this.allParticipants,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            }).catch(err => console.error('Firebase save error:', err));
        }
    }

    addParticipant() {
        const nameInput = document.getElementById('newParticipantName');
        const photoInput = document.getElementById('participantPhoto');
        const name = nameInput.value.trim();

        if (!name) {
            alert('Please enter a participant name');
            return;
        }

        // Check if name already exists
        if (this.allParticipants.find(p => p.name.toLowerCase() === name.toLowerCase())) {
            alert('This participant already exists');
            return;
        }

        // Handle photo upload
        let photoData = null;
        if (photoInput.files && photoInput.files[0]) {
            const file = photoInput.files[0];
            const reader = new FileReader();
            reader.onload = (e) => {
                photoData = e.target.result;
                const participant = {
                    name: name,
                    photo: photoData,
                    vehicleType: this.getRandomVehicleType()
                };
                this.allParticipants.push(participant);
                this.saveParticipants();
                this.renderParticipants();
                nameInput.value = '';
                photoInput.value = '';
            };
            reader.readAsDataURL(file);
        } else {
            const participant = {
                name: name,
                photo: null,
                vehicleType: this.getRandomVehicleType()
            };
            this.allParticipants.push(participant);
            this.saveParticipants();
            this.renderParticipants();
            nameInput.value = '';
        }
    }

    bulkAddParticipants() {
        const bulkInput = document.getElementById('bulkParticipantNames');
        const namesText = bulkInput.value.trim();

        if (!namesText) {
            alert('Please enter at least one participant name');
            return;
        }

        // Parse comma-separated names
        const names = namesText
            .split(',')
            .map(name => name.trim())
            .filter(name => name.length > 0); // Remove empty strings

        if (names.length === 0) {
            alert('No valid names found. Please enter names separated by commas.');
            return;
        }

        // Track added and skipped names
        const added = [];
        const skipped = [];
        const duplicates = [];

        names.forEach(name => {
            // Check if name already exists (case-insensitive)
            const exists = this.allParticipants.find(
                p => p.name.toLowerCase() === name.toLowerCase()
            );

            if (exists) {
                duplicates.push(name);
            } else {
                const participant = {
                    name: name,
                    photo: null,
                    vehicleType: this.getRandomVehicleType()
                };
                this.allParticipants.push(participant);
                added.push(name);
            }
        });

        // Save and update UI
        if (added.length > 0) {
            this.saveParticipants();
            this.renderParticipants();
            bulkInput.value = ''; // Clear the input

            // Show results
            let message = `Added ${added.length} participant(s): ${added.join(', ')}`;
            if (duplicates.length > 0) {
                message += `\n\nSkipped ${duplicates.length} duplicate(s): ${duplicates.join(', ')}`;
            }
            alert(message);
        } else {
            alert(`All names already exist: ${duplicates.join(', ')}`);
        }
    }

    getRandomVehicleType() {
        const types = ['car', 'motorbike', 'bicycle'];
        return types[Math.floor(Math.random() * types.length)];
    }

    renderParticipants() {
        const container = document.getElementById('participantsList');
        container.innerHTML = '';

        if (this.allParticipants.length === 0) {
            container.innerHTML = '<p style="color: #999;">No participants yet. Add one above!</p>';
            return;
        }

        this.allParticipants.forEach((participant, index) => {
            const card = document.createElement('div');
            card.className = 'participant-card';

            const photo = document.createElement('img');
            if (participant.photo) {
                photo.src = participant.photo;
            } else {
                // Default avatar placeholder
                photo.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iNDAiIGN5PSI0MCIgcj0iNDAiIGZpbGw9IiM2NjdlZWEiLz4KPHN2ZyB4PSIyMCIgeT0iMjAiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8cGF0aCBkPSJNMTIgMTJDMTQuNzYyNSA5LjIzNzUgMTguMjM3NSA5LjIzNzUgMjEgMTJDMTguMjM3NSAxNC43NjI1IDE0Ljc2MjUgMTQuNzYyNSAxMiAxMloiIGZpbGw9IndoaXRlIi8+CjxwYXRoIGQ9Ik0xMiAxMkM5LjIzNzUgMTQuNzYyNSA5LjIzNzUgMTguMjM3NSAxMiAyMUMxNC43NjI1IDE4LjIzNzUgMTguMjM3NSAxOC4yMzc1IDIxIDIxQzE4LjIzNzUgMTQuNzYyNSAxNC43NjI1IDE0Ljc2MjUgMTIgMTJaIiBmaWxsPSJ3aGl0ZSIvPgo8L3N2Zz4KPC9zdmc+';
            }
            photo.alt = participant.name;

            const name = document.createElement('div');
            name.className = 'participant-name';
            name.textContent = participant.name;

            const vehicleType = document.createElement('div');
            vehicleType.style.fontSize = '0.85em';
            vehicleType.style.color = '#666';
            vehicleType.style.marginBottom = '10px';
            vehicleType.textContent = `Vehicle: ${participant.vehicleType || 'Random'}`;

            const removeBtn = document.createElement('button');
            removeBtn.className = 'remove-btn';
            removeBtn.textContent = 'Remove';
            removeBtn.addEventListener('click', () => this.removeParticipant(index));

            card.appendChild(photo);
            card.appendChild(name);
            card.appendChild(vehicleType);
            card.appendChild(removeBtn);

            container.appendChild(card);
        });
    }

    removeParticipant(index) {
        if (confirm(`Remove ${this.allParticipants[index].name} from the participant list?`)) {
            this.allParticipants.splice(index, 1);
            this.saveParticipants();
            this.renderParticipants();
        }
    }

    loadFirebaseConfig() {
        const saved = localStorage.getItem('firebaseConfig');
        if (saved) {
            try {
                const config = JSON.parse(saved);
                if (config.enabled) {
                    document.getElementById('enableFirebase').checked = true;
                    document.getElementById('firebaseConfig').style.display = 'block';
                    
                    if (config.apiKey) {
                        document.getElementById('firebaseApiKey').value = config.apiKey;
                        document.getElementById('firebaseAuthDomain').value = config.authDomain || '';
                        document.getElementById('firebaseProjectId').value = config.projectId || '';
                        document.getElementById('firebaseStorageBucket').value = config.storageBucket || '';
                        document.getElementById('firebaseMessagingSenderId').value = config.messagingSenderId || '';
                        document.getElementById('firebaseAppId').value = config.appId || '';
                    }
                }
            } catch (e) {
                console.error('Error loading Firebase config:', e);
            }
        }
    }

    saveFirebaseConfig() {
        const enabled = document.getElementById('enableFirebase').checked;
        
        if (!enabled) {
            localStorage.removeItem('firebaseConfig');
            alert('Firebase disabled');
            return;
        }

        const apiKey = document.getElementById('firebaseApiKey').value.trim();
        const authDomain = document.getElementById('firebaseAuthDomain').value.trim();
        const projectId = document.getElementById('firebaseProjectId').value.trim();
        const storageBucket = document.getElementById('firebaseStorageBucket').value.trim();
        const messagingSenderId = document.getElementById('firebaseMessagingSenderId').value.trim();
        const appId = document.getElementById('firebaseAppId').value.trim();

        if (!apiKey || !authDomain || !projectId) {
            alert('Please fill in at least API Key, Auth Domain, and Project ID');
            return;
        }

        const config = {
            enabled: true,
            apiKey,
            authDomain,
            projectId,
            storageBucket,
            messagingSenderId,
            appId
        };

        localStorage.setItem('firebaseConfig', JSON.stringify(config));
        
        // Initialize Firebase immediately if enabled
        if (enabled) {
            this.initFirebase(config);
        } else {
            // Disable Firebase
            if (window.db) {
                window.db = null;
            }
        }
        
        alert('Firebase configuration saved! The app will reload to apply changes.');
        setTimeout(() => {
            window.location.reload();
        }, 1000);
    }

    async initFirebase(config) {
        try {
            // Check if Firebase is available
            if (typeof firebase === 'undefined') {
                console.error('Firebase SDK not loaded');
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
            window.db = firebase.firestore();
            console.log('Firebase initialized successfully');

            // Set up real-time listener for participants
            window.db.collection('participants').doc('master').onSnapshot((doc) => {
                if (doc.exists && doc.data().participants) {
                    const firebaseParticipants = doc.data().participants;
                    if (JSON.stringify(firebaseParticipants) !== JSON.stringify(this.allParticipants)) {
                        this.allParticipants = firebaseParticipants;
                        localStorage.setItem('allParticipants', JSON.stringify(this.allParticipants));
                        this.renderParticipants();
                        console.log('Participants synced from Firebase');
                    }
                }
            });

            // Reload participants from Firebase
            await this.loadParticipants();

        } catch (error) {
            console.error('Firebase initialization error:', error);
            alert('Firebase initialization failed. Check your configuration.');
        }
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.settingsManager = new SettingsManager();
});


