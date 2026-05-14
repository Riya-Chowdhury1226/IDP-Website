/**
 * Globe Hero Component - EduBridge 2025
 * 3D Rotating Wireframe Globe using Three.js
 * Pure JavaScript implementation (no React)
 */

class GlobeHero {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        if (!this.container) {
            console.error(`Globe Hero: Container with id "${containerId}" not found`);
            return;
        }

        // Configuration - Light theme defaults
        this.config = {
            rotationSpeed: options.rotationSpeed || 0.002,
            globeRadius: options.globeRadius || 1.4,
            wireframeColor: options.wireframeColor || 0x1E293B,
            wireframeOpacity: options.wireframeOpacity || 0.08,
            cameraZ: options.cameraZ || 3.2,
            segments: options.segments || 64,
            ...options
        };

        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.globe = null;
        this.animationId = null;

        this.init();
    }

    init() {
        // Create scene
        this.scene = new THREE.Scene();

        // Create camera
        this.camera = new THREE.PerspectiveCamera(
            75,
            this.container.clientWidth / this.container.clientHeight,
            0.1,
            1000
        );
        this.camera.position.z = this.config.cameraZ;

        // Create renderer
        this.renderer = new THREE.WebGLRenderer({ 
            alpha: true, 
            antialias: true 
        });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.container.appendChild(this.renderer.domElement);

        // Create globe
        this.createGlobe();

        // Add lights
        this.addLights();

        // Handle resize
        window.addEventListener('resize', () => this.onResize());

        // Start animation
        this.animate();
    }

    createGlobe() {
        const geometry = new THREE.SphereGeometry(
            this.config.globeRadius,
            this.config.segments,
            this.config.segments
        );

        const material = new THREE.MeshBasicMaterial({
            color: this.config.wireframeColor,
            transparent: true,
            opacity: this.config.wireframeOpacity,
            wireframe: true
        });

        this.globe = new THREE.Mesh(geometry, material);
        this.scene.add(this.globe);

        // Add inner glow sphere
        const glowGeometry = new THREE.SphereGeometry(
            this.config.globeRadius * 0.98,
            32,
            32
        );
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: this.config.wireframeColor,
            transparent: true,
            opacity: 0.03,
            side: THREE.BackSide
        });
        const glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
        this.scene.add(glowMesh);
    }

    addLights() {
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);

        const pointLight = new THREE.PointLight(0xffffff, 1);
        pointLight.position.set(10, 10, 10);
        this.scene.add(pointLight);
    }

    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());

        if (this.globe) {
            this.globe.rotation.y += this.config.rotationSpeed;
            this.globe.rotation.x += this.config.rotationSpeed * 0.3;
            this.globe.rotation.z += this.config.rotationSpeed * 0.1;
        }

        this.renderer.render(this.scene, this.camera);
    }

    onResize() {
        if (!this.container) return;

        const width = this.container.clientWidth;
        const height = this.container.clientHeight;

        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }

    // Update globe color dynamically
    setColor(color) {
        if (this.globe && this.globe.material) {
            this.globe.material.color.setHex(color);
        }
    }

    // Cleanup
    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        if (this.renderer) {
            this.renderer.dispose();
            this.container.removeChild(this.renderer.domElement);
        }
        window.removeEventListener('resize', this.onResize);
    }
}

// Country-specific color configurations - Light theme
const GLOBE_THEMES = {
    usa: {
        wireframeColor: 0x1E40AF,
        accentColor: '#1E40AF'
    },
    uk: {
        wireframeColor: 0x7C3AED,
        accentColor: '#7C3AED'
    },
    canada: {
        wireframeColor: 0xDC2626,
        accentColor: '#DC2626'
    },
    australia: {
        wireframeColor: 0x059669,
        accentColor: '#059669'
    },
    default: {
        wireframeColor: 0x1E293B,
        accentColor: '#1E293B'
    }
};

// Initialize globe hero animations
function initGlobeHeroAnimations() {
    // Animate elements on scroll into view
    const animatedElements = document.querySelectorAll('.globe-hero-animate');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, index * 100);
            }
        });
    }, { threshold: 0.1 });

    animatedElements.forEach(el => observer.observe(el));

    // Animate counter stats
    const stats = document.querySelectorAll('.globe-stat-number');
    stats.forEach(stat => {
        const target = parseInt(stat.getAttribute('data-target')) || 0;
        const suffix = stat.getAttribute('data-suffix') || '';
        animateCounter(stat, target, suffix);
    });
}

// Counter animation helper
function animateCounter(element, target, suffix = '', duration = 2000) {
    let start = 0;
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(easeOut * target);
        
        element.textContent = current.toLocaleString() + suffix;
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    initGlobeHeroAnimations();
});
