// 3D Interactive University Comparison
class Interactive3DComparison {
    constructor() {
        this.universities = [];
        this.selectedUniversities = [];
        this.init();
    }

    init() {
        this.create3DInterface();
        this.loadUniversityData();
    }

    create3DInterface() {
        const comparisonHTML = `
            <div class="comparison-3d-container">
                <div class="comparison-header">
                    <h2>🌍 3D University Comparison</h2>
                    <p>Compare universities in an immersive 3D environment</p>
                </div>
                
                <div class="university-selector">
                    <div class="search-universities">
                        <input type="text" placeholder="Search universities..." id="universitySearch">
                        <button class="add-university-btn">+ Add to Compare</button>
                    </div>
                </div>

                <div class="comparison-3d-view" id="comparison3D">
                    <div class="university-cards-3d" id="universityCards3D"></div>
                    <div class="comparison-metrics">
                        <div class="metric-radar" id="radarChart"></div>
                        <div class="metric-bars" id="metricBars"></div>
                    </div>
                </div>

                <div class="comparison-controls">
                    <button class="view-btn" data-view="ranking">📊 Rankings</button>
                    <button class="view-btn" data-view="cost">💰 Costs</button>
                    <button class="view-btn" data-view="location">📍 Location</button>
                    <button class="view-btn" data-view="programs">🎓 Programs</button>
                </div>
            </div>
        `;

        // Add to page
        document.body.insertAdjacentHTML('beforeend', comparisonHTML);
    }

    loadUniversityData() {
        // Sample university data with 3D metrics
        this.universities = [
            {
                name: "Harvard University",
                country: "USA",
                ranking: 1,
                tuition: 50000,
                programs: 95,
                satisfaction: 4.8,
                employment: 96,
                research: 98,
                diversity: 85,
                campus: 92,
                color: "#8B0000"
            },
            {
                name: "University of Oxford",
                country: "UK", 
                ranking: 2,
                tuition: 45000,
                programs: 88,
                satisfaction: 4.7,
                employment: 94,
                research: 96,
                diversity: 80,
                campus: 95,
                color: "#003366"
            },
            {
                name: "University of Melbourne",
                country: "Australia",
                ranking: 15,
                tuition: 35000,
                programs: 82,
                satisfaction: 4.5,
                employment: 89,
                research: 85,
                diversity: 90,
                campus: 88,
                color: "#003f7f"
            }
        ];
    }

    addUniversityToComparison(university) {
        if (this.selectedUniversities.length < 4) {
            this.selectedUniversities.push(university);
            this.render3DComparison();
        }
    }

    render3DComparison() {
        const container = document.getElementById('universityCards3D');
        container.innerHTML = '';

        this.selectedUniversities.forEach((uni, index) => {
            const card = this.create3DCard(uni, index);
            container.appendChild(card);
        });

        this.createRadarChart();
        this.createMetricBars();
    }

    create3DCard(university, index) {
        const card = document.createElement('div');
        card.className = 'university-card-3d';
        card.style.transform = `translateX(${index * 250}px) rotateY(${index * 15}deg)`;
        card.style.background = `linear-gradient(135deg, ${university.color}, ${university.color}88)`;
        
        card.innerHTML = `
            <div class="card-front">
                <div class="university-flag">🏛️</div>
                <h3>${university.name}</h3>
                <p>${university.country}</p>
                <div class="quick-stats">
                    <div class="stat">
                        <span class="stat-value">#${university.ranking}</span>
                        <span class="stat-label">Ranking</span>
                    </div>
                    <div class="stat">
                        <span class="stat-value">${university.satisfaction}⭐</span>
                        <span class="stat-label">Rating</span>
                    </div>
                </div>
            </div>
            <div class="card-back">
                <div class="detailed-metrics">
                    <div class="metric">Research: ${university.research}%</div>
                    <div class="metric">Employment: ${university.employment}%</div>
                    <div class="metric">Diversity: ${university.diversity}%</div>
                    <div class="metric">Campus: ${university.campus}%</div>
                </div>
            </div>
        `;

        // Add hover effects
        card.addEventListener('mouseenter', () => {
            card.style.transform += ' scale(1.05) translateZ(20px)';
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = `translateX(${index * 250}px) rotateY(${index * 15}deg)`;
        });

        return card;
    }

    createRadarChart() {
        // Simplified radar chart representation
        const radarContainer = document.getElementById('radarChart');
        radarContainer.innerHTML = `
            <div class="radar-chart">
                <canvas id="radarCanvas" width="300" height="300"></canvas>
                <div class="radar-legend">
                    <div class="legend-item">🔬 Research</div>
                    <div class="legend-item">💼 Employment</div>
                    <div class="legend-item">🌍 Diversity</div>
                    <div class="legend-item">🏛️ Campus</div>
                </div>
            </div>
        `;
    }

    createMetricBars() {
        const barsContainer = document.getElementById('metricBars');
        const metrics = ['research', 'employment', 'diversity', 'campus'];
        
        let barsHTML = '<div class="metric-bars-container">';
        
        metrics.forEach(metric => {
            barsHTML += `<div class="metric-bar-group">`;
            barsHTML += `<label>${metric.charAt(0).toUpperCase() + metric.slice(1)}</label>`;
            
            this.selectedUniversities.forEach(uni => {
                barsHTML += `
                    <div class="metric-bar" style="background: ${uni.color}">
                        <div class="bar-fill" style="width: ${uni[metric]}%; background: ${uni.color}"></div>
                        <span class="bar-value">${uni[metric]}%</span>
                    </div>
                `;
            });
            
            barsHTML += `</div>`;
        });
        
        barsHTML += '</div>';
        barsContainer.innerHTML = barsHTML;
    }
}

// Initialize 3D Comparison
const interactive3D = new Interactive3DComparison();

