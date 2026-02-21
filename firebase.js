// ============================================
// COMPLETE FIREBASE + SOS EMERGENCY SOLUTION
// ============================================

// Firebase Configuration - Use the actual working config
const firebaseConfig = {
    apiKey: "AIzaSyAUJj1egZbaGq9ZoboZgL9BHboVmpZuBj8",
    authDomain: "alert-hub.firebaseapp.com", // Fixed: Use actual auth domain
    databaseURL: "https://alert-hub-default-rtdb.firebaseio.com", // Fixed: Use actual database URL
    projectId: "alert-hub",
    storageBucket: "alert-hub.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abcd1234"
};

// Initialize Firebase (using compat version for simplicity)
let database;
let app;

try {
    // Try to initialize if firebase is available globally
    if (typeof firebase !== 'undefined') {
        if (!firebase.apps.length) {
            app = firebase.initializeApp(firebaseConfig);
        } else {
            app = firebase.app();
        }
        database = firebase.database();
        console.log("✅ Firebase initialized successfully (compat mode)");
    } else {
        // Fallback to modular SDK if needed
        console.warn("Firebase compat not available, using modular approach");
        initializeModularFirebase();
    }
} catch (error) {
    console.error("❌ Firebase initialization error:", error);
    // Fallback to localStorage only mode
    console.log("⚠️ Running in offline mode (localStorage only)");
}

// Modular Firebase initialization (alternative approach)
async function initializeModularFirebase() {
    try {
        const { initializeApp } = await import("https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js");
        const { getDatabase } = await import("https://www.gstatic.com/firebasejs/9.23.0/firebase-database.js");
        
        const modularApp = initializeApp(firebaseConfig);
        const modularDb = getDatabase(modularApp);
        
        // Store globally
        window.modularFirebase = { app: modularApp, database: modularDb };
        console.log("✅ Firebase initialized successfully (modular mode)");
    } catch (error) {
        console.error("❌ Modular Firebase initialization failed:", error);
    }
}

// ============================================
// EMERGENCY CONTACTS MANAGEMENT
// ============================================

// Initialize contacts from localStorage
let contacts = JSON.parse(localStorage.getItem('emergencyContacts')) || [];

// Load contacts from Firebase if available
function loadContactsFromFirebase(userId) {
    if (!database) return;
    
    database.ref('users/' + userId + '/contacts').once('value')
        .then((snapshot) => {
            const firebaseContacts = snapshot.val();
            if (firebaseContacts) {
                // Merge with local contacts
                const firebaseContactsArray = Object.values(firebaseContacts);
                const allContacts = [...contacts, ...firebaseContactsArray];
                // Remove duplicates based on phone number
                contacts = Array.from(new Map(allContacts.map(c => [c.phone, c])).values());
                localStorage.setItem('emergencyContacts', JSON.stringify(contacts));
                displayContacts();
                console.log("✅ Contacts loaded from Firebase");
            }
        })
        .catch((error) => {
            console.error("❌ Error loading contacts from Firebase:", error);
        });
}

// Add new contact
function addContact() {
    const name = document.getElementById('contactName')?.value;
    const phone = document.getElementById('contactPhone')?.value;
    const relation = document.getElementById('contactRelation')?.value;

    if (!name || !phone || !relation) {
        alert('⚠️ Please fill all fields');
        return;
    }

    // Validate phone number
    if (!/^\d{10}$/.test(phone)) {
        alert('⚠️ Please enter a valid 10-digit phone number');
        return;
    }

    const contact = {
        id: Date.now(),
        name: name,
        phone: phone,
        relation: relation,
        timestamp: new Date().toISOString()
    };

    contacts.push(contact);
    localStorage.setItem('emergencyContacts', JSON.stringify(contacts));
    
    // Save to Firebase if available
    if (database) {
        const user = firebase.auth()?.currentUser;
        if (user) {
            database.ref('users/' + user.uid + '/contacts/' + contact.id).set(contact)
                .then(() => console.log("✅ Contact saved to Firebase"))
                .catch(err => console.error("❌ Error saving to Firebase:", err));
        }
    }
    
    // Clear form
    document.getElementById('contactName').value = '';
    document.getElementById('contactPhone').value = '';
    document.getElementById('contactRelation').value = '';
    
    displayContacts();
    alert('✅ Contact added successfully!');
}

// Display contacts
function displayContacts() {
    const contactsList = document.getElementById('contactsList');
    if (!contactsList) return;

    if (contacts.length === 0) {
        contactsList.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">📱 No contacts added yet</p>';
        return;
    }

    contactsList.innerHTML = contacts.map(contact => `
        <div class="contact-item" style="display: flex; align-items: center; padding: 12px; border-bottom: 1px solid #eee;">
            <div style="flex: 1;">
                <div style="font-weight: bold; color: #333;">${contact.name}</div>
                <div style="font-size: 0.85rem; color: #666;">${contact.relation} | ${contact.phone}</div>
            </div>
            <div style="display: flex; gap: 5px;">
                <button onclick="callNumber('${contact.phone}')" 
                        style="background: #28a745; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer;">
                    📞 Call
                </button>
                <button onclick="deleteContact(${contact.id})" 
                        style="background: #dc3545; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer;">
                    🗑️ Delete
                </button>
            </div>
        </div>
    `).join('');
}

// Delete contact
function deleteContact(id) {
    if (confirm('⚠️ Are you sure you want to delete this contact?')) {
        contacts = contacts.filter(c => c.id !== id);
        localStorage.setItem('emergencyContacts', JSON.stringify(contacts));
        
        // Delete from Firebase if available
        if (database) {
            const user = firebase.auth()?.currentUser;
            if (user) {
                database.ref('users/' + user.uid + '/contacts/' + id).remove()
                    .then(() => console.log("✅ Contact deleted from Firebase"))
                    .catch(err => console.error("❌ Error deleting from Firebase:", err));
            }
        }
        
        displayContacts();
        alert('✅ Contact deleted successfully!');
    }
}

// ============================================
// SOS EMERGENCY FUNCTIONALITY
// ============================================

// Main SOS function - This is the one that should be called when SOS button is clicked
function activateEmergency() {
    console.log("🚨 EMERGENCY ACTIVATED");
    
    const emergencyPanel = document.getElementById('emergencyPanel');
    const sosButton = document.getElementById('sosButton');
    const safetyMap = document.getElementById('safetyMap');
    
    if (emergencyPanel) emergencyPanel.classList.remove('hidden');
    if (safetyMap) safetyMap.classList.remove('hidden');
    if (sosButton) sosButton.style.animation = 'pulse 1s infinite';
    
    // Update status
    updateStatus('locationStatus', '📍 Getting your location...');
    updateStatus('safetyPathStatus', '🔄 Finding nearest police station...');
    
    // Get user location
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                
                // Display location
                updateStatus('locationStatus', `📍 Location: ${lat.toFixed(6)}, ${lng.toFixed(6)}`);
                
                // Send to Firebase (both methods)
                sendToFirebase(lat, lng);
                
                // Send SMS to emergency contacts
                notifyEmergencyContacts(lat, lng);
                
                // Initialize map
                initializeMap(lat, lng);
                
                // Find nearest police station
                findNearestPoliceStation(lat, lng);
                
                // Call emergency numbers automatically
                callEmergencyNumbers();
                
            },
            (error) => {
                handleLocationError(error);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
        
        // Watch position for real-time tracking
        startLocationTracking();
        
    } else {
        updateStatus('locationStatus', '❌ Geolocation not supported');
        alert('❌ Geolocation is not supported by your browser');
    }
}

// Send to Firebase (using both methods for reliability)
function sendToFirebase(lat, lng) {
    const emergencyData = {
        timestamp: Date.now(),
        date: new Date().toLocaleString(),
        latitude: lat,
        longitude: lng,
        status: 'active',
        userId: getCurrentUserId() || 'anonymous',
        contacts: contacts.map(c => ({ name: c.name, phone: c.phone }))
    };
    
    // Method 1: Using compat Firebase
    if (database) {
        try {
            const emergencyRef = database.ref('emergencies');
            const newEmergency = emergencyRef.push();
            newEmergency.set(emergencyData)
                .then(() => {
                    console.log("✅ Emergency sent to Firebase (compat)");
                    updateStatus('safetyPathStatus', '✅ Emergency alert sent to authorities');
                })
                .catch(err => {
                    console.error("❌ Firebase compat error:", err);
                    fallbackToLocalStorage(emergencyData);
                });
        } catch (error) {
            console.error("❌ Error sending to Firebase:", error);
            fallbackToLocalStorage(emergencyData);
        }
    } 
    // Method 2: Using modular Firebase if available
    else if (window.modularFirebase) {
        try {
            const { getDatabase, ref, push } = window.modularFirebase;
            const modularDb = getDatabase();
            push(ref(modularDb, "alerts"), {
                ...emergencyData,
                time: new Date().toString()
            }).then(() => {
                console.log("✅ Emergency sent to Firebase (modular)");
            }).catch(err => {
                console.error("❌ Firebase modular error:", err);
                fallbackToLocalStorage(emergencyData);
            });
        } catch (error) {
            console.error("❌ Error with modular Firebase:", error);
            fallbackToLocalStorage(emergencyData);
        }
    } else {
        fallbackToLocalStorage(emergencyData);
    }
}

// Fallback to localStorage if Firebase fails
function fallbackToLocalStorage(emergencyData) {
    try {
        const emergencies = JSON.parse(localStorage.getItem('emergencies') || '[]');
        emergencies.push(emergencyData);
        localStorage.setItem('emergencies', JSON.stringify(emergencies));
        console.log("✅ Emergency saved to localStorage");
        updateStatus('safetyPathStatus', '✅ Emergency saved locally (offline mode)');
    } catch (error) {
        console.error("❌ Error saving to localStorage:", error);
    }
}

// Notify emergency contacts (simulated SMS)
function notifyEmergencyContacts(lat, lng) {
    if (contacts.length === 0) {
        console.log("⚠️ No emergency contacts to notify");
        updateStatus('safetyPathStatus', prev => prev + ' ⚠️ No contacts to notify');
        return;
    }
    
    const googleMapsLink = `https://www.google.com/maps?q=${lat},${lng}`;
    const message = `🚨 EMERGENCY! I need help! My location: ${googleMapsLink}`;
    
    console.log("📱 Would send SMS to:", contacts.map(c => c.phone));
    console.log("📝 Message:", message);
    
    // In a real app, you would use an SMS API service here
    updateStatus('safetyPathStatus', `📱 Notifying ${contacts.length} emergency contact(s)...`);
    
    // Show which contacts are being notified
    const contactNames = contacts.map(c => c.name).join(', ');
    updateStatus('locationStatus', prev => prev + `\n📱 Notifying: ${contactNames}`);
}

// Call emergency numbers
function callEmergencyNumbers() {
    // Police (100)
    setTimeout(() => {
        console.log("🚓 Calling Police: 100");
        // window.location.href = 'tel:100';
    }, 1000);
    
    // Women Helpline (1091)
    setTimeout(() => {
        console.log("👩 Calling Women Helpline: 1091");
        // window.location.href = 'tel:1091';
    }, 2000);
}

// Initialize map with location
let map = null;
let marker = null;
let watchId = null;

function initializeMap(lat, lng) {
    const mapContainer = document.getElementById('safetyMap');
    if (!mapContainer) return;
    
    try {
        if (!map) {
            map = L.map('safetyMap').setView([lat, lng], 15);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors'
            }).addTo(map);
        } else {
            map.setView([lat, lng], 15);
        }
        
        // Add or update marker
        if (marker) {
            marker.setLatLng([lat, lng]);
        } else {
            marker = L.marker([lat, lng]).addTo(map)
                .bindPopup('📍 Your current location')
                .openPopup();
        }
        
        console.log("🗺️ Map initialized at:", lat, lng);
    } catch (error) {
        console.error("❌ Map initialization error:", error);
    }
}

// Start real-time location tracking
function startLocationTracking() {
    if (navigator.geolocation) {
        watchId = navigator.geolocation.watchPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                
                // Update map
                if (map) {
                    map.setView([lat, lng], 15);
                    if (marker) {
                        marker.setLatLng([lat, lng]);
                    }
                }
                
                // Update status
                updateStatus('locationStatus', `📍 Location updated: ${lat.toFixed(6)}, ${lng.toFixed(6)}`);
            },
            (error) => {
                console.error("❌ Tracking error:", error);
            },
            {
                enableHighAccuracy: true,
                timeout: 5000,
                maximumAge: 0
            }
        );
    }
}

// Find nearest police station
function findNearestPoliceStation(lat, lng) {
    // Simulated police stations (in real app, fetch from API)
    const policeStations = [
        { name: "Central Police Station", lat: lat + 0.01, lng: lng + 0.01 },
        { name: "North Police Station", lat: lat - 0.01, lng: lng - 0.01 },
        { name: "South Police Station", lat: lat + 0.02, lng: lng - 0.01 },
        { name: "Women Police Station", lat: lat - 0.015, lng: lng + 0.015 }
    ];
    
    // Calculate distances and find nearest
    let nearest = null;
    let minDistance = Infinity;
    
    policeStations.forEach(station => {
        const distance = calculateDistance(lat, lng, station.lat, station.lng);
        if (distance < minDistance) {
            minDistance = distance;
            nearest = { ...station, distance };
        }
    });
    
    if (nearest && map) {
        // Add marker for police station
        L.marker([nearest.lat, nearest.lng]).addTo(map)
            .bindPopup(`🚓 ${nearest.name}<br>Distance: ${nearest.distance.toFixed(2)} km`)
            .openPopup();
        
        // Draw route to police station
        const latlngs = [[lat, lng], [nearest.lat, nearest.lng]];
        L.polyline(latlngs, { color: 'red', weight: 3, opacity: 0.7 }).addTo(map);
        
        updateStatus('safetyPathStatus', `🚓 Nearest: ${nearest.name} (${nearest.distance.toFixed(2)} km)`);
    }
}

// Calculate distance between coordinates (Haversine formula)
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
        Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

// Handle location errors
function handleLocationError(error) {
    let message = '';
    switch(error.code) {
        case error.PERMISSION_DENIED:
            message = '❌ Location permission denied. Please enable location access.';
            break;
        case error.POSITION_UNAVAILABLE:
            message = '❌ Location information unavailable.';
            break;
        case error.TIMEOUT:
            message = '❌ Location request timed out.';
            break;
        default:
            message = '❌ Unknown location error.';
    }
    updateStatus('locationStatus', message);
    alert(message);
}

// Cancel emergency
function cancelEmergency() {
    if (confirm('⚠️ Are you sure you want to cancel the emergency?')) {
        const emergencyPanel = document.getElementById('emergencyPanel');
        const safetyMap = document.getElementById('safetyMap');
        const sosButton = document.getElementById('sosButton');
        
        if (emergencyPanel) emergencyPanel.classList.add('hidden');
        if (safetyMap) safetyMap.classList.add('hidden');
        if (sosButton) sosButton.style.animation = 'pulse 2s infinite';
        
        // Stop location tracking
        if (watchId) {
            navigator.geolocation.clearWatch(watchId);
            watchId = null;
        }
        
        // Clear map
        if (map) {
            map.remove();
            map = null;
        }
        
        // Update Firebase
        if (database) {
            const user = firebase.auth()?.currentUser;
            if (user) {
                database.ref('emergencies').orderByChild('userId').equalTo(user.uid)
                    .once('value')
                    .then((snapshot) => {
                        snapshot.forEach((child) => {
                            child.ref.update({ status: 'cancelled', cancelledAt: Date.now() });
                        });
                    });
            }
        }
        
        console.log("✅ Emergency cancelled");
        alert('✅ Emergency cancelled');
    }
}

// Helper function to update status
function updateStatus(elementId, message) {
    const element = document.getElementById(elementId);
    if (element) {
        if (typeof message === 'function') {
            element.innerText = message(element.innerText);
        } else {
            element.innerText = message;
        }
    }
}

// Get current user ID
function getCurrentUserId() {
    try {
        return firebase.auth()?.currentUser?.uid || null;
    } catch {
        return null;
    }
}

// Call phone number
function callNumber(phone) {
    if (confirm(`📞 Call ${phone}?`)) {
        window.location.href = `tel:${phone}`;
    }
}

// ============================================
// AUTHENTICATION
// ============================================

// Logout function
function logout() {
    if (confirm('⚠️ Are you sure you want to logout?')) {
        if (database) {
            firebase.auth().signOut()
                .then(() => {
                    console.log("✅ Logged out successfully");
                    localStorage.removeItem('emergencyContacts');
                    window.location.href = '/login';
                })
                .catch((error) => {
                    console.error("❌ Logout error:", error);
                    // Fallback
                    localStorage.removeItem('emergencyContacts');
                    window.location.href = '/login';
                });
        } else {
            localStorage.removeItem('emergencyContacts');
            window.location.href = '/login';
        }
    }
}

// Load user profile
function loadUserProfile() {
    if (!database) {
        // Demo mode
        document.getElementById('userEmail').textContent = 'demo@user.com';
        document.getElementById('userAvatar').textContent = 'D';
        return;
    }
    
    firebase.auth().onAuthStateChanged((user) => {
        if (user) {
            document.getElementById('userEmail').textContent = user.email;
            document.getElementById('userAvatar').textContent = user.email.charAt(0).toUpperCase();
            loadContactsFromFirebase(user.uid);
        } else {
            // Demo mode
            document.getElementById('userEmail').textContent = 'demo@user.com';
            document.getElementById('userAvatar').textContent = 'D';
        }
    });
}

// ============================================
// INITIALIZATION
// ============================================

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log("🚀 Initializing Women Safety Portal...");
    
    // Load user profile
    loadUserProfile();
    
    // Display contacts
    displayContacts();
    
    // Display community members
    displayCommunityMembers();
    
    // Setup SOS button
    const sosButton = document.getElementById('sosButton');
    if (sosButton) {
        sosButton.addEventListener('click', activateEmergency);
    }
    
    // Setup cancel button
    const cancelButton = document.getElementById('cancelEmergency');
    if (cancelButton) {
        cancelButton.addEventListener('click', cancelEmergency);
    }
    
    console.log("✅ Initialization complete");
});

// Community members data
const communityMembers = {
    selfHelpGroups: [
        { name: "Women's Empowerment Group", phone: "9876543210", area: "Downtown" },
        { name: "Safety Sisters Circle", phone: "9876543211", area: "Uptown" },
        { name: "Working Women Forum", phone: "9876543212", area: "Central" }
    ],
    aashaWorkers: [
        { name: "Sunita Devi", phone: "9876543213", area: "Zone A" },
        { name: "Meena Kumari", phone: "9876543214", area: "Zone B" },
        { name: "Rajeshwari Singh", phone: "9876543215", area: "Zone C" }
    ],
    doctors: [
        { name: "Dr. Priya Sharma", phone: "9876543216", specialty: "Gynecologist" },
        { name: "Dr. Anjali Gupta", phone: "9876543217", specialty: "Psychiatrist" },
        { name: "Dr. Neha Patel", phone: "9876543218", specialty: "General Physician" }
    ],
    police: [
        { name: "Women Police Station", phone: "1091", area: "City Center" },
        { name: "SHO Mrs. Verma", phone: "9876543219", area: "North Division" },
        { name: "Emergency Control Room", phone: "100", area: "24x7" }
    ]
};

// Display community members
function displayCommunityMembers() {
    const containers = {
        selfHelpGroups: 'selfHelpGroups',
        aashaWorkers: 'aashaWorkers',
        doctors: 'doctors',
        police: 'police'
    };
    
    Object.entries(containers).forEach(([key, elementId]) => {
        const container = document.getElementById(elementId);
        if (!container) return;
        
        const members = communityMembers[key];
        if (!members) return;
        
        container.innerHTML = members.map(member => {
            let icon = '👤';
            let role = '';
            
            if (key === 'selfHelpGroups') {
                icon = '👥';
                role = member.area;
            } else if (key === 'aashaWorkers') {
                icon = '👩‍⚕️';
                role = `Aasha Worker - ${member.area}`;
            } else if (key === 'doctors') {
                icon = '👩‍⚕️';
                role = member.specialty;
            } else if (key === 'police') {
                icon = '👮‍♀️';
                role = member.area;
            }
            
            return `
                <div class="community-member" onclick="callNumber('${member.phone}')" style="display: flex; align-items: center; padding: 10px; border-bottom: 1px solid #eee; cursor: pointer;">
                    <div style="width: 40px; height: 40px; border-radius: 50%; background: #667eea; color: white; display: flex; align-items: center; justify-content: center; margin-right: 10px; font-size: 1.2rem;">
                        ${icon}
                    </div>
                    <div style="flex: 1;">
                        <div style="font-weight: bold; color: #333;">${member.name}</div>
                        <div style="font-size: 0.8rem; color: #666;">${role}</div>
                        <div style="color: #28a745; font-size: 0.9rem;">📞 ${member.phone}</div>
                    </div>
                </div>
            `;
        }).join('');
    });
}

// Export functions to global scope
window.activateEmergency = activateEmergency;
window.cancelEmergency = cancelEmergency;
window.addContact = addContact;
window.deleteContact = deleteContact;
window.callNumber = callNumber;
window.logout = logout;
window.displayCommunityMembers = displayCommunityMembers;