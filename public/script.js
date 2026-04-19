// --- 1. Authentication Functions ---
async function register() {
    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
        const res = await fetch("/api/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password })
        });
        const data = await res.json();
        alert(data.message);
    } catch (err) { alert("Registration failed!"); }
}

async function login() {
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    try {
        const res = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (data.token) {
            localStorage.setItem("token", data.token);
            window.location.href = "dashboard.html";
        } else { alert(data.message); }
    } catch (err) { alert("Login failed!"); }
}

// --- 2. Dashboard Logic ---


window.addEventListener('DOMContentLoaded', (event) => {
    if (window.location.pathname.includes("dashboard")) {
        console.log("Dashboard loaded, fetching contacts...");
        loadContacts();
    }
});

const myCurrentUserId = "navinid123"; 

async function addContact() {
    const nameInput = document.getElementById("name"); 
    const emailInput = document.getElementById("email");
    const phoneInput = document.getElementById("phone");

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const phone = phoneInput.value.trim();

    if (!name || !email || phone.length !== 10) {
        alert("Please enter all details (Name, Email, and 10-digit Phone)!");
        return;
    }

    try {
        const res = await fetch("/api/contact/add", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            
            body: JSON.stringify({ userId: myCurrentUserId, name, email, phone }) 
        });

        if (res.ok) {
            alert("Contact Saved Successfully! ✅");
            nameInput.value = "";
            emailInput.value = "";
            phoneInput.value = "";
            loadContacts(); // 
        } else {
            const data = await res.json();
            alert("Error: " + data.error);
        }
    } catch (err) {
        console.error("Fetch Error:", err);
    }
}

async function loadContacts() {
    const listDiv = document.getElementById("contact-list");
    if (!listDiv) return;

    try {
        
        const res = await fetch(`/api/contact/all/${myCurrentUserId}`);
        const contacts = await res.json();

        listDiv.innerHTML = ""; 

        if (!contacts || contacts.length === 0) {
            listDiv.innerHTML = "<p style='color:gray; padding:10px;'>No contacts saved yet.</p>";
            return;
        }

        contacts.forEach((contact, index) => {
            const item = document.createElement("div");
            item.className = "contact-item"; 
            item.innerHTML = `
                <div class="contact-info" style="flex-grow: 1;">
                    <strong>${index + 1}. ${contact.name}</strong><br>
                    <small>📧 ${contact.email} | 📞 ${contact.phone}</small>
                </div>
                <button onclick="deleteContact('${contact._id}')" class="delete-btn" 
                        style="background:red; color:white; border:none; padding:5px 10px; cursor:pointer; border-radius:5px;">
                    Delete
                </button>
            `;
            listDiv.appendChild(item);
        });
    } catch (err) {
        console.error("Error loading contacts:", err);
    }
}
// --- 3. SOS Trigger ---
let sirenAudio = null; // Siren global variable

async function triggerSOS() {
    // --- SIREN LOGIC START ---
    if (!sirenAudio) {
        sirenAudio = new Audio('siren.mp3'); 
        sirenAudio.loop = true;
    }
    sirenAudio.play();

    // Dashboard  'Stop Siren' button 
    const statusDiv = document.getElementById("sos-status");
    if (statusDiv) {
        statusDiv.innerHTML = `
            <div style="background:#fff0f0; border:1px solid red; padding:15px; border-radius:10px; margin-top:10px;">
                <p style="color:red; font-weight:bold; margin-bottom:10px;">🚨 SOS ACTIVE! Siren is sounding and alerts sent.</p>
                <button onclick="stopSiren()" style="background:orange; color:white; padding:8px 15px; border:none; border-radius:5px; cursor:pointer; font-weight:bold;">
                    Stop Siren 🔇
                </button>
            </div>
        `;
    }
    // --- SIREN LOGIC END ---

    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            
            // Corrected Google Maps Link
            const googleMapsUrl = `https://www.google.com/maps?q=${lat},${lon}`;
            
            console.log("SOS Triggered at:", googleMapsUrl);
            alert("🚨 SOS ALERT SENT!\nLocation: " + googleMapsUrl);

            try {
                const res = await fetch("/api/sos/send", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ 
                        userId: myCurrentUserId,
                        location: googleMapsUrl,
                        lat: lat,
                        lon: lon
                    })
                });
                const data = await res.json();
                console.log(data.message);
            } catch (err) {
                console.error("SOS Alert failed:", err);
            }

        }, (error) => {
            alert("Please enable GPS/Location access!");
        });
    } else {
        alert("Geolocation not supported by your browser.");
    }
}

// SIREN stop  FUNCTION
function stopSiren() {
    if (sirenAudio) {
        sirenAudio.pause();
        sirenAudio.currentTime = 0; 
        document.getElementById("sos-status").innerHTML = "<p style='color:green;'>Siren Stopped. Alerts were sent successfully.</p>";
    }
}
async function deleteContact(id) {
    
    if (!confirm("Are you sure you want to delete this contact?")) return;

    try {
        const res = await fetch(`/api/contact/delete/${id}`, {
            method: 'DELETE'
        });

        if (res.ok) {
            alert("Contact Deleted! 🗑️");
            loadContacts(); // List refresh
        } else {
            const data = await res.json();
            alert("Error: " + data.error);
        }
    } catch (err) {
        console.error("Error deleting contact:", err);
    }
}
// Global variable map 
let map;

// 1. Map Initialize  Function (for Amravati )
function initMap() {
    // Amravati Coordinates: [20.9320, 77.7523]
    // 13 is zoom level
    map = L.map('map').setView([20.9320, 77.7523], 13); 

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    //from  Database  Danger Zones (Red Circles) load 
    loadHeatmapPoints(map);
}

// 2. Heatmap Points (Red Circles) load function
async function loadHeatmapPoints(map) {
    try {
        // from backend take location
        const res = await fetch("/api/sos/locations");
        const locations = await res.json();

        // for every location make red circles
        locations.forEach(loc => {
            if (loc.lat && loc.lon) {
                L.circle([loc.lat, loc.lon], {
                    color: 'red',
                    fillColor: '#f03',
                    fillOpacity: 0.5,
                    radius: 500 // 500 meters cha ghera
                }).addTo(map).bindPopup(`SOS Alert at: ${new Date(loc.createdAt).toLocaleString()}`);
            }
        });
    } catch (err) {
        console.error("Heatmap Load Error:", err);
        // if in database , there is no data for now then it will show amaravti for testing "Sample Circle" 
        L.circle([20.9320, 77.7523], {
            color: 'red', 
            fillColor: '#f03',
            fillOpacity: 0.4,
            radius: 800 
        }).addTo(map).bindPopup("Sample Danger Zone (Amravati)");
    }
}
window.onload = () => {
    
    setTimeout(() => {
        initMap();
    }, 500); 
};