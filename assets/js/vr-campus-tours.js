// Virtual Reality Campus Tours
class VRCampusTours {
    constructor() {
        this.currentTour = null;
        this.vrSupported = this.checkVRSupport();
        this.tours = [];
        this.init();
    }

    init() {
        this.loadTourData();
        this.createVRInterface();
        this.setup360Viewer();
    }

    checkVRSupport() {
        return 'xr' in navigator || 'getVRDisplays' in navigator;
    }

    loadTourData() {
        this.tours = [
            {
                id: 'harvard',
                name: 'Harvard University',
                country: 'USA',
                highlights: ['Harvard Yard', 'Widener Library', 'Harvard Medical School'],
                scenes: [
                    {
                        name: 'Harvard Yard',
                        image: 'https://example.com/harvard-yard-360.jpg',
                        description: 'Historic heart of Harvard University',
                        hotspots: [
                            { x: 0.3, y: 0.5, info: 'Memorial Hall - Historic dining hall' },
                            { x: 0.7, y: 0.4, info: 'John Harvard Statue - For good luck!' }
                        ]
                    },
                    {
                        name: 'Widener Library',
                        image: 'https://example.com/widener-360.jpg',
                        description: 'One of the world\'s largest academic libraries',
                        hotspots: [
                            { x: 0.5, y: 0.3, info: 'Reading Room - Study in grandeur' }
                        ]
                    }
                ]
            },
            {
                id: 'oxford',
                name: 'University of Oxford',
                country: 'UK',
                highlights: ['Radcliffe Camera', 'Christ Church', 'Bodleian Library'],
                scenes: [
                    {
                        name: 'Radcliffe Camera',
                        image: 'https://example.com/radcliffe-360.jpg',
                        description: 'Iconic circular library building',
                        hotspots: []
                    }
                ]
            }
        ];
    }

    createVRInterface() {
        const vrHTML = `
            <div class="vr-tours-container">
                <div class="vr-header">
                    <h2>🥽 Virtual Reality Campus Tours</h2>
                    <p>Experience universities like never before - in immersive VR!</p>
                    ${this.vrSupported ? 
                        '<div class="vr-supported"><span class="vr-badge">VR Ready!</span></div>' : 
                        '<div class="vr-not-supported"><span class="vr-badge">360° View Available</span></div>'
                    }
                </div>

                <div class="tour-selector">
                    <h3>Choose Your Virtual Tour</h3>
                    <div class="tour-grid" id="tourGrid">
                        ${this.tours.map(tour => `
                            <div class="tour-card" data-tour-id="${tour.id}">
                                <div class="tour-preview">
                                    <div class="tour-badge">${tour.country}</div>
                                    <div class="vr-icon">🏛️</div>
                                </div>
                                <div class="tour-info">
                                    <h4>${tour.name}</h4>
                                    <div class="tour-highlights">
                                        ${tour.highlights.map(highlight => `<span class="highlight-tag">${highlight}</span>`).join('')}
                                    </div>
                                    <button class="start-tour-btn" onclick="vrTours.startTour('${tour.id}')">
                                        🥽 Start VR Tour
                                    </button>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="vr-viewer-container" id="vrViewerContainer" style="display: none;">
                    <div class="vr-controls">
                        <button class="vr-btn" id="vrModeBtn">Enter VR</button>
                        <button class="vr-btn" id="fullscreenBtn">Fullscreen</button>
                        <button class="vr-btn" id="exitTourBtn">Exit Tour</button>
                    </div>
                    
                    <div class="scene-navigator">
                        <div class="current-scene-info">
                            <h3 id="currentSceneName"></h3>
                            <p id="currentSceneDesc"></p>
                        </div>
                        <div class="scene-list" id="sceneList"></div>
                    </div>

                    <div class="vr-viewer" id="vrViewer">
                        <div class="loading-sphere">
                            <div class="sphere-loader"></div>
                            <p>Loading immersive experience...</p>
                        </div>
                    </div>

                    <div class="hotspot-info" id="hotspotInfo" style="display: none;"></div>
                </div>

                <div class="vr-features">
                    <div class="feature-grid">
                        <div class="feature-item">
                            <div class="feature-icon">🎯</div>
                            <h4>Interactive Hotspots</h4>
                            <p>Click on points of interest for detailed information</p>
                        </div>
                        <div class="feature-item">
                            <div class="feature-icon">🚶</div>
                            <h4>Virtual Walkthrough</h4>
                            <p>Navigate through campus like you're really there</p>
                        </div>
                        <div class="feature-item">
                            <div class="feature-icon">📱</div>
                            <h4>Mobile VR Support</h4>
                            <p>Works with VR headsets and mobile devices</p>
                        </div>
                        <div class="feature-item">
                            <div class="feature-icon">🎓</div>
                            <h4>Campus Life Preview</h4>
                            <p>See dormitories, libraries, and social spaces</p>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', vrHTML);
    }

    startTour(tourId) {
        const tour = this.tours.find(t => t.id === tourId);
        if (!tour) return;

        this.currentTour = tour;
        this.showVRViewer();
        this.loadScene(0);
    }

    showVRViewer() {
        document.getElementById('vrViewerContainer').style.display = 'block';
        document.querySelector('.tour-selector').style.display = 'none';
        
        // Setup scene navigation
        this.setupSceneNavigation();
        
        // Setup VR controls
        this.setupVRControls();
    }

    setupSceneNavigation() {
        const sceneList = document.getElementById('sceneList');
        sceneList.innerHTML = this.currentTour.scenes.map((scene, index) => `
            <button class="scene-btn ${index === 0 ? 'active' : ''}" 
                    onclick="vrTours.loadScene(${index})">
                ${scene.name}
            </button>
        `).join('');
    }

    loadScene(sceneIndex) {
        const scene = this.currentTour.scenes[sceneIndex];
        if (!scene) return;

        // Update scene info
        document.getElementById('currentSceneName').textContent = scene.name;
        document.getElementById('currentSceneDesc').textContent = scene.description;

        // Update active scene button
        document.querySelectorAll('.scene-btn').forEach((btn, index) => {
            btn.classList.toggle('active', index === sceneIndex);
        });

        // Load 360° image/video
        this.load360Content(scene);
        
        // Setup hotspots
        this.setupHotspots(scene.hotspots);
    }

    load360Content(scene) {
        const viewer = document.getElementById('vrViewer');
        
        // Show loading
        viewer.innerHTML = `
            <div class="loading-sphere">
                <div class="sphere-loader"></div>
                <p>Loading ${scene.name}...</p>
            </div>
        `;

        // Simulate loading 360° content
        setTimeout(() => {
            viewer.innerHTML = `
                <div class="panorama-viewer">
                    <div class="panorama-controls">
                        <button class="pan-btn" data-direction="left">←</button>
                        <button class="pan-btn" data-direction="right">→</button>
                        <button class="pan-btn" data-direction="up">↑</button>
                        <button class="pan-btn" data-direction="down">↓</button>
                        <button class="zoom-btn" data-zoom="in">+</button>
                        <button class="zoom-btn" data-zoom="out">-</button>
                    </div>
                    <div class="panorama-image" style="
                        background-image: url('data:image/svg+xml,<svg xmlns=\\"http://www.w3.org/2000/svg\\" viewBox=\\"0 0 800 400\\"><rect width=\\"800\\" height=\\"400\\" fill=\\"%23f0f8ff\\"/><text x=\\"400\\" y=\\"200\\" text-anchor=\\"middle\\" font-family=\\"Arial\\" font-size=\\"24\\" fill=\\"%23333\\">${scene.name} - 360° View</text><circle cx=\\"200\\" cy=\\"150\\" r=\\"50\\" fill=\\"%23228b22\\"/><rect x=\\"500\\" y=\\"100\\" width=\\"200\\" height=\\"150\\" fill=\\"%238b4513\\"/></svg>');
                        background-size: cover;
                        background-position: center;
                        width: 100%;
                        height: 400px;
                        border-radius: 15px;
                        position: relative;
                        cursor: grab;
                    ">
                        <div class="panorama-overlay">
                            <div class="view-indicator">🎯 Look around with mouse or touch</div>
                        </div>
                    </div>
                </div>
            `;

            this.setupPanoramaControls();
        }, 2000);
    }

    setupPanoramaControls() {
        const panorama = document.querySelector('.panorama-image');
        let isDragging = false;
        let startX, startY;

        panorama.addEventListener('mousedown', (e) => {
            isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
            panorama.style.cursor = 'grabbing';
        });

        panorama.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            
            const deltaX = e.clientX - startX;
            const deltaY = e.clientY - startY;
            
            // Simulate panorama movement
            panorama.style.transform = `translate(${deltaX * 0.5}px, ${deltaY * 0.5}px)`;
        });

        panorama.addEventListener('mouseup', () => {
            isDragging = false;
            panorama.style.cursor = 'grab';
        });

        // Touch support for mobile
        panorama.addEventListener('touchstart', (e) => {
            isDragging = true;
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        });

        panorama.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            e.preventDefault();
            
            const deltaX = e.touches[0].clientX - startX;
            const deltaY = e.touches[0].clientY - startY;
            
            panorama.style.transform = `translate(${deltaX * 0.5}px, ${deltaY * 0.5}px)`;
        });

        panorama.addEventListener('touchend', () => {
            isDragging = false;
        });
    }

    setupHotspots(hotspots) {
        const panorama = document.querySelector('.panorama-image');
        if (!panorama) return;

        // Remove existing hotspots
        panorama.querySelectorAll('.hotspot').forEach(spot => spot.remove());

        // Add new hotspots
        hotspots.forEach((hotspot, index) => {
            const spotElement = document.createElement('div');
            spotElement.className = 'hotspot';
            spotElement.style.cssText = `
                position: absolute;
                left: ${hotspot.x * 100}%;
                top: ${hotspot.y * 100}%;
                width: 30px;
                height: 30px;
                background: radial-gradient(circle, #6366f1, #4f46e5);
                border: 3px solid white;
                border-radius: 50%;
                cursor: pointer;
                transform: translate(-50%, -50%);
                animation: hotspotPulse 2s infinite;
                z-index: 10;
            `;
            
            spotElement.addEventListener('click', () => {
                this.showHotspotInfo(hotspot);
            });

            panorama.appendChild(spotElement);
        });
    }

    showHotspotInfo(hotspot) {
        const infoPanel = document.getElementById('hotspotInfo');
        infoPanel.innerHTML = `
            <div class="hotspot-content">
                <button class="close-hotspot" onclick="vrTours.hideHotspotInfo()">×</button>
                <h4>📍 Point of Interest</h4>
                <p>${hotspot.info}</p>
                <button class="learn-more-btn">Learn More</button>
            </div>
        `;
        infoPanel.style.display = 'block';
    }

    hideHotspotInfo() {
        document.getElementById('hotspotInfo').style.display = 'none';
    }

    setupVRControls() {
        // VR Mode button
        document.getElementById('vrModeBtn').onclick = () => {
            if (this.vrSupported) {
                this.enterVRMode();
            } else {
                this.showVRNotAvailable();
            }
        };

        // Fullscreen button
        document.getElementById('fullscreenBtn').onclick = () => {
            const viewer = document.getElementById('vrViewer');
            if (viewer.requestFullscreen) {
                viewer.requestFullscreen();
            }
        };

        // Exit tour button
        document.getElementById('exitTourBtn').onclick = () => {
            this.exitTour();
        };
    }

    enterVRMode() {
        // This would integrate with WebXR API for real VR
        alert('VR Mode would launch here with WebXR API integration!');
    }

    showVRNotAvailable() {
        alert('VR headset not detected. Enjoying the 360° view instead!');
    }

    exitTour() {
        document.getElementById('vrViewerContainer').style.display = 'none';
        document.querySelector('.tour-selector').style.display = 'block';
        this.currentTour = null;
    }

    setup360Viewer() {
        // Add CSS for hotspot animations
        const style = document.createElement('style');
        style.textContent = `
            @keyframes hotspotPulse {
                0%, 100% { transform: translate(-50%, -50%) scale(1); box-shadow: 0 0 0 0 rgba(99, 102, 241, 0.7); }
                50% { transform: translate(-50%, -50%) scale(1.1); box-shadow: 0 0 0 10px rgba(99, 102, 241, 0); }
            }
        `;
        document.head.appendChild(style);
    }
}

// Initialize VR Tours
const vrTours = new VRCampusTours();

