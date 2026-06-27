// app.js - Logic, Simulation & AoT Animation Engine for Scouts HQ Wall Defense Dashboard

// State Variables
let currentTab = 'page1';
let activeHotspot = 'siltara';
let selectedMod = null;
let isTruckOptimized = false;
let dustAnimationTimer = null;
let historicalChart = null;

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    initHistoricalChart();
    selectHotspot('siltara');
    initDustSimulation();
    updateCalculations();
    initSteamEffects();
});

// Theme Toggle (Dark / Light Mode)
function toggleTheme() {
    const body = document.body;
    body.classList.toggle('light-theme');
    
    const isLight = body.classList.contains('light-theme');
    const toggleBtn = document.getElementById('btn-theme-toggle');
    
    if (isLight) {
        toggleBtn.innerHTML = `<i data-lucide="moon"></i><span id="theme-toggle-text">Dark Mode</span>`;
        
        // Update Chart labels/grid colors for light theme (AoT Parchment)
        if (historicalChart) {
            historicalChart.options.scales.x.ticks.color = '#1c1917';
            historicalChart.options.scales.x.grid.color = 'rgba(133, 91, 50, 0.15)';
            historicalChart.options.scales.y.ticks.color = '#1c1917';
            historicalChart.options.scales.y.grid.color = 'rgba(133, 91, 50, 0.15)';
            historicalChart.options.scales.y.title.color = '#991b1b';
            historicalChart.options.scales.y1.ticks.color = '#1c1917';
            historicalChart.options.scales.y1.title.color = '#1d4ed8';
            historicalChart.options.plugins.legend.labels.color = '#78716c';
            historicalChart.update();
        }
    } else {
        toggleBtn.innerHTML = `<i data-lucide="sun"></i><span id="theme-toggle-text">Light Mode</span>`;
        
        // Update Chart labels/grid colors for dark theme (AoT Obsidian Stone)
        if (historicalChart) {
            historicalChart.options.scales.x.ticks.color = '#ebdcc9';
            historicalChart.options.scales.x.grid.color = 'rgba(180, 83, 9, 0.15)';
            historicalChart.options.scales.y.ticks.color = '#ebdcc9';
            historicalChart.options.scales.y.grid.color = 'rgba(180, 83, 9, 0.15)';
            historicalChart.options.scales.y.title.color = '#dc2626';
            historicalChart.options.scales.y1.ticks.color = '#ebdcc9';
            historicalChart.options.scales.y1.title.color = '#2563eb';
            historicalChart.options.plugins.legend.labels.color = '#ebdcc9';
            historicalChart.update();
        }
    }
    
    // Re-render Lucide Icons for button
    lucide.createIcons();
}

// Tab Switching
function switchTab(tabId) {
    currentTab = tabId;
    
    // Manage active buttons
    document.getElementById('btn-tab-page1').classList.toggle('active', tabId === 'page1');
    document.getElementById('btn-tab-page2').classList.toggle('active', tabId === 'page2');
    
    // Manage content views
    document.getElementById('page1').classList.toggle('active', tabId === 'page1');
    document.getElementById('page2').classList.toggle('active', tabId === 'page2');
    
    // Update Header Text
    const pageTitle = document.getElementById('page-title');
    const pageSubtitle = document.getElementById('page-subtitle');
    
    if (tabId === 'page1') {
        pageTitle.innerText = 'Wall Maria Defense Telemetry';
        pageSubtitle.innerText = 'Strategic data from Shiganshina, Trost, Karanes, and Stohess sectors';
        // Recalculate historical chart size on display
        setTimeout(() => historicalChart.update(), 100);
    } else {
        pageTitle.innerText = 'Scout Armor Defensive Sealing Tech';
        pageSubtitle.innerText = 'Iron Garrison supply dumper optimization blueprints and thermal steam containment';
    }
}

// Map Toggles (CG State vs Corridor Zoom)
function showMapType(mapType) {
    document.getElementById('btn-cg-map').classList.toggle('active', mapType === 'cg');
    document.getElementById('btn-corridor-map').classList.toggle('active', mapType === 'corridor');
    
    document.getElementById('cg-map-container').classList.toggle('active', mapType === 'cg');
    document.getElementById('corridor-map-container').classList.toggle('active', mapType === 'corridor');
}

function focusCorridor() {
    showMapType('corridor');
    selectHotspot('siltara'); // Focus Stohess complex by default on zoom
}

// Hotspot Selection (Page 1 Map Nodes - Attack on Titan Lore)
const hotspotData = {
    siltara: {
        name: "Stohess Mining Complex",
        severity: "CRITICAL BREACH",
        pm10: "340 µg/m³",
        pop: "1.2 Lakhs",
        speed: "14 km/h",
        health: "48.2%",
        desc: "Stohess Mining Complex houses massive metal casting and coal processing furnaces. Heavy transport dumpers kick up massive dust plumes. Fine dust spillage creates a dense ash fog, compromising the lungs of local refugees and Wall Garrison guards alike.",
        childrenAsthma: 38,
        workersCOPD: 52
    },
    urla: {
        name: "Orvud Production Hub",
        severity: "CRITICAL BREACH",
        pm10: "310 µg/m³",
        pop: "1.8 Lakhs",
        speed: "16 km/h",
        health: "44.5%",
        desc: "Orvud is densely packed with steel forging units and weapons foundries. Supply wagons kick up massive road dust and toxic particulates along Strategic Route 53, heavily affecting incoming scout squadrons.",
        childrenAsthma: 32,
        workersCOPD: 48
    },
    bhilai: {
        name: "Shiganshina Furnace Area",
        severity: "HIGH THREAT",
        pm10: "280 µg/m³",
        pop: "3.5 Lakhs",
        speed: "18 km/h",
        health: "38.6%",
        desc: "The massive blast furnaces require heavy dumper convoys. Carriage of fly ash and raw mineral ore files leaks cargo slurry from standard loose tailgates, leaving toxic trace lines on the main gate paths.",
        childrenAsthma: 25,
        workersCOPD: 42
    },
    tatibandh: {
        name: "Karanes Gate Bypass",
        severity: "CRITICAL BREACH",
        pm10: "320 µg/m³",
        pop: "2.1 Lakhs",
        speed: "10 km/h",
        health: "41.2%",
        desc: "As the key bottleneck connecting Wall Maria's outer highway routes, Karanes Gate gets severely congested. Slow Garrison dumpers spill heavy ash debris, pulverizing the road and creating a massive toxic dust haze.",
        childrenAsthma: 29,
        workersCOPD: 35
    }
};

function selectHotspot(hotspotKey) {
    activeHotspot = hotspotKey;
    
    // Hide Empty State, Show Data Panel
    document.getElementById('hotspot-empty-state').classList.add('hidden');
    document.getElementById('hotspot-data-content').classList.remove('hidden');
    
    // Update Fields
    const data = hotspotData[hotspotKey];
    document.getElementById('hotspot-name').innerText = data.name;
    document.getElementById('hotspot-pm10').innerText = data.pm10;
    document.getElementById('hotspot-pop').innerText = data.pop;
    document.getElementById('hotspot-speed').innerText = data.speed;
    document.getElementById('hotspot-health').innerText = data.health;
    document.getElementById('hotspot-desc').innerText = data.desc;
    
    // Severity Badge
    const sevBadge = document.getElementById('hotspot-severity');
    sevBadge.innerText = data.severity;
    sevBadge.className = 'badge ' + (data.severity.includes('CRITICAL') ? 'badge-red' : 'badge-green');
    
    // Animate Demographic Bars
    const barChildren = document.getElementById('hotspot-bar-children');
    const valChildren = document.getElementById('hotspot-val-children');
    barChildren.style.width = data.childrenAsthma + '%';
    valChildren.innerText = data.childrenAsthma + '%';
    
    const barWorkers = document.getElementById('hotspot-bar-workers');
    const valWorkers = document.getElementById('hotspot-val-workers');
    barWorkers.style.width = data.workersCOPD + '%';
    valWorkers.innerText = data.workersCOPD + '%';
}

// Chart.js Historical Configuration
function initHistoricalChart() {
    const ctx = document.getElementById('historicalChart').getContext('2d');
    
    const data = {
        labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [
            {
                label: 'Toxin PM10 Level (µg/m³)',
                data: [90, 80, 110, 210, 320, 350, 290, 310, 280, 260, 240, 170],
                backgroundColor: 'rgba(220, 38, 38, 0.45)',
                borderColor: 'rgba(220, 38, 38, 0.95)',
                borderWidth: 2,
                borderRadius: 5,
                yAxisID: 'y'
            },
            {
                label: 'Supply Line Delay (Mins/10km Trip)',
                data: [15, 12, 18, 28, 48, 52, 42, 45, 38, 35, 32, 25],
                type: 'line',
                fill: false,
                borderColor: '#2563eb',
                backgroundColor: '#2563eb',
                tension: 0.3,
                borderWidth: 3,
                pointRadius: 4,
                yAxisID: 'y1'
            }
        ]
    };

    historicalChart = new Chart(ctx, {
        type: 'bar',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        color: '#ebdcc9',
                        font: { family: 'Cinzel', size: 11 }
                    }
                }
            },
            scales: {
                x: {
                    grid: { color: 'rgba(180, 83, 9, 0.15)' },
                    ticks: { color: '#ebdcc9', font: { family: 'Cinzel' } }
                },
                y: {
                    position: 'left',
                    grid: { color: 'rgba(180, 83, 9, 0.15)' },
                    ticks: { color: '#ebdcc9' },
                    title: { display: true, text: 'Toxin PM10 (µg/m³)', color: '#dc2626' }
                },
                y1: {
                    position: 'right',
                    grid: { drawOnChartArea: false },
                    ticks: { color: '#ebdcc9' },
                    title: { display: true, text: 'Supply Delay (Minutes)', color: '#2563eb' }
                }
            }
        }
    });
}

// Technical Solution Modifications (Scout Armor Customizations)
const modData = {
    cover: {
        index: 1,
        name: "Retractable Aramid Wind-Shield",
        badge: "98% Toxin Block",
        material: "Double-reinforced Canvas + Aramid Mesh",
        weight: "1.5 mm / 980 g/m²",
        mechanism: "Garrison Hydraulic Roller",
        cost: "₹45,000 per unit",
        desc: "A heavy canvas sheet reinforced with wind-resistant aramid synthetic mesh. When extended over the cargo bed, lateral expansion tubes inflate to create a hermetic seal against dumper rails, preventing wind shear from lifting loose coal or slag ash cargo."
    },
    grid: {
        index: 2,
        name: "Electrostatic Vapor Aggregator",
        badge: "85% Steam Coalesce",
        material: "Titanium Coated Stainless Mesh Grid",
        weight: "1.0 mm / 50W Field Draw",
        mechanism: "Scout Regiment Step-Up Dynamo",
        cost: "₹35,000 per unit",
        desc: "Mounted in the upper structural cargo frame. It projects a high-voltage, micro-amperage electrostatic field (12kV charged by dynamo). Ascending dust particles receive a charge, clumping together and dropping back inside the dumper instead of blowing off."
    },
    seal: {
        index: 3,
        name: "EPDM Wall-Gate Compression Seal",
        badge: "100% Slurry containment",
        material: "Steel-core Co-extruded EPDM + Teflon Layer",
        weight: "50mm Bulb Compression Profile",
        mechanism: "Scout Double-Lock Latches",
        cost: "₹12,000 per unit",
        desc: "Standard Garrison dumpers leak slurry from steel tailgates. This introduces an EPDM gasket that compresses completely when the tailgate double-latches are locked. The Teflon layer prevents iron ore slurry from binding or tearing the rubber."
    },
    spoiler: {
        index: 4,
        name: "Aero Wake Deflector Wing",
        badge: "8.5% Supply Run Fuel Saved",
        material: "Carbon-Fiber Reinforced Polypropylene",
        weight: "Composite Structural Deflector",
        mechanism: "Passive Air Redirection",
        cost: "₹25,000 per unit",
        desc: "A curved aerodynamic wing integrated on the tailgate. It intercepts high-speed airflow over the truck and redirects it down into the tailgate vacuum zone, breaking the trailing low-pressure vortex to prevent dust kick-up and reduce fuel usage by 8.5%."
    },
    sensors: {
        index: 5,
        name: "Cloud Lidar Telemetry Core",
        badge: "Scout Command Core Connection",
        material: "Weatherproof NEMA Case + NB-IoT",
        weight: "Optical Laser Rangefinder + Particle Counter",
        mechanism: "Scouts Cloud Server Telemetry Link",
        cost: "₹18,000 per unit",
        desc: "Cloud rangefinders and exhaust PM counters transmit real-time cover extension status and spillage risks directly to Scouts HQ command decks. Automatically sends GPS-linked warning signals if a dumper is operated unsealed."
    }
};

function selectMod(modKey) {
    selectedMod = modKey;
    
    // Manage UI display
    document.getElementById('tech-empty-state').classList.add('hidden');
    document.getElementById('tech-data-content').classList.remove('hidden');
    
    // Highlight SVG Parts
    document.querySelectorAll('.truck-mod-part').forEach(el => el.style.display = 'none');
    document.getElementById(`mod-${modKey}`).style.display = 'block';
    
    // Highlight Active Hotspot node in SVG
    document.querySelectorAll('.truck-hotspot').forEach(el => {
        el.querySelector('.hotspot-ring').setAttribute('stroke', 'var(--color-secondary)');
    });
    
    const activeHs = document.getElementById(`hs-${modKey}`);
    activeHs.querySelector('.hotspot-ring').setAttribute('stroke', '#ffffff');
    
    // Update Text Data
    const data = modData[modKey];
    document.getElementById('tech-index-num').innerText = data.index;
    document.getElementById('tech-name').innerText = data.name;
    document.getElementById('tech-material').innerText = data.material;
    document.getElementById('tech-weight').innerText = data.weight;
    document.getElementById('tech-mechanism').innerText = data.mechanism;
    document.getElementById('tech-cost').innerText = data.cost;
    document.getElementById('tech-desc').innerText = data.desc;
    
    // Impact Badge
    const badgeEl = document.getElementById('tech-impact-badge');
    badgeEl.innerText = data.badge;
}

// Toggle Truck Sealing & Shake animation (Titan Footstep Stomp)
function toggleTruckOptimization() {
    isTruckOptimized = !isTruckOptimized;
    
    const stateText = document.getElementById('vehicle-state-text');
    const toggleBtn = document.getElementById('btn-toggle-sealing');
    const cargoEl = document.getElementById('truck-cargo');
    const wheels = document.querySelectorAll('.truck-wheel');
    
    // Trigger AoT Titan stomp screen shake effect
    const container = document.querySelector('.app-container');
    if (container) {
        container.classList.add('titan-stomp-active');
        setTimeout(() => {
            container.classList.remove('titan-stomp-active');
        }, 550);
    }
    
    if (isTruckOptimized) {
        stateText.innerText = "WINGS OF FREEDOM ENGAGED (WALL SECURED)";
        stateText.className = "status-val text-green";
        toggleBtn.innerText = "Retract Scout Armor Tech";
        toggleBtn.classList.add('deactivate');
        
        // Show Cover, Spoiler, Grid, Seals, Sensors visually
        document.querySelectorAll('.truck-mod-part').forEach(el => el.style.display = 'block');
        
        // Change cargo visual to 'fully sealed' under cover (make cargo darker/hidden)
        cargoEl.setAttribute('fill', '#0f0d13');
        
        // Spin wheels faster (aerodynamic simulation)
        wheels.forEach(w => w.classList.add('animate-wheel'));
    } else {
        stateText.innerText = "WALL MARIA BREACHED (VULNERABLE)";
        stateText.className = "status-val text-red";
        toggleBtn.innerText = "Deploy Scout Sealing Armor";
        toggleBtn.classList.remove('deactivate');
        
        // Hide Sealing components visually
        document.querySelectorAll('.truck-mod-part').forEach(el => el.style.display = 'none');
        
        // Cargo exposed
        cargoEl.setAttribute('fill', '#9a8b7c');
        
        // Stop spinning wheels
        wheels.forEach(w => w.classList.remove('animate-wheel'));
    }
    
    // Refresh calculations based on current slider values
    updateCalculations();
}

// Dust Particle Simulation (Vaporized Titan Steam & Ash plume)
function initDustSimulation() {
    const particleGroup = document.getElementById('dust-particle-group');
    const maxParticles = 40;
    const particles = [];
    
    function createParticle() {
        const isFromTailgate = Math.random() > 0.4;
        
        return {
            x: isFromTailgate ? 95 : 100 + Math.random() * 370,
            y: isFromTailgate ? 95 + Math.random() * 145 : 88,
            vx: -2 - Math.random() * 4,
            vy: (Math.random() - 0.5) * 1.5,
            size: 3 + Math.random() * 6,
            alpha: 0.6 + Math.random() * 0.4,
            element: document.createElementNS('http://www.w3.org/2000/svg', 'circle')
        };
    }
    
    setInterval(() => {
        particleGroup.innerHTML = '';
        const spawnProbability = isTruckOptimized ? 0.05 : 0.7;
        
        if (particles.length < maxParticles && Math.random() < spawnProbability) {
            const p = createParticle();
            // Standard: Orange/Red titan steam. Optimized: Light Scout Blue wind streams.
            p.element.setAttribute('fill', isTruckOptimized ? '#93c5fd' : '#f43f5e');
            particleGroup.appendChild(p.element);
            particles.push(p);
        }
        
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            
            if (!isTruckOptimized) {
                p.vy += 0.01; // Smoke falls/hovers
            } else {
                p.vy -= 0.015; // Air currents push up
            }
            
            p.alpha -= isTruckOptimized ? 0.045 : 0.015;
            
            if (p.x < 10 || p.alpha <= 0 || p.y > 300) {
                particles.splice(i, 1);
            } else {
                p.element.setAttribute('cx', p.x);
                p.element.setAttribute('cy', p.y);
                p.element.setAttribute('r', p.size);
                p.element.setAttribute('opacity', p.alpha);
                particleGroup.appendChild(p.element);
            }
        }
    }, 30);
}

// Background Rising Steam cloud generator
function initSteamEffects() {
    const targetCards = document.querySelectorAll('.stat-card, .detail-card, .blueprint-card');
    
    targetCards.forEach(el => {
        if (window.getComputedStyle(el).position === 'static') {
            el.style.position = 'relative';
        }
        
        setInterval(() => {
            // Steam clouds appear more heavily when Wall Maria is breached
            const shouldSpawn = !isTruckOptimized || Math.random() > 0.65;
            if (!shouldSpawn) return;
            
            const steam = document.createElement('div');
            steam.className = 'steam-cloud';
            steam.style.bottom = '-15px';
            steam.style.left = Math.random() * (el.clientWidth - 60) + 'px';
            steam.style.width = (30 + Math.random() * 40) + 'px';
            steam.style.height = steam.style.width;
            
            el.appendChild(steam);
            
            setTimeout(() => {
                steam.remove();
            }, 8000);
        }, 4000 + Math.random() * 4000);
    });
}

// Simulator & Wall Defense Calculations
function updateCalculations() {
    const adoption = parseFloat(document.getElementById('slider-adoption').value);
    const fleet = parseFloat(document.getElementById('slider-fleet').value);
    const trips = parseFloat(document.getElementById('slider-trips').value);
    
    document.getElementById('val-slider-adoption').innerText = adoption + '%';
    document.getElementById('val-slider-fleet').innerText = fleet.toLocaleString();
    document.getElementById('val-slider-trips').innerText = trips.toFixed(1);
    
    const standardSpillPerTrip = 18.5; 
    const optimizedSpillPerTrip = 0.15; 
    
    const standardDailyTotalSpillKg = fleet * trips * standardSpillPerTrip;
    
    const activeOptimizedFleet = fleet * (adoption / 100);
    const activeStandardFleet = fleet - activeOptimizedFleet;
    
    const dailySpillOptimizedFleet = activeOptimizedFleet * trips * optimizedSpillPerTrip;
    const dailySpillStandardFleet = activeStandardFleet * trips * standardSpillPerTrip;
    
    const currentDailyTotalSpillKg = dailySpillOptimizedFleet + dailySpillStandardFleet;
    const dailyDustPreventedKg = standardDailyTotalSpillKg - currentDailyTotalSpillKg;
    const dailyDustPreventedTons = dailyDustPreventedKg / 1000;
    
    const baselinePM10DropPercent = (adoption / 100) * 29.4;
    const dailyHealthSavingsINR = dailyDustPreventedKg * 170;
    const annualHealthSavingsCrores = (dailyHealthSavingsINR * 365) / 10000000;
    
    const monthlySavingPerTruck = 429 * 30;
    const retrofitCost = 135000;
    const paybackMonths = retrofitCost / monthlySavingPerTruck;
    
    document.getElementById('calc-dust-prevented').innerHTML = `${dailyDustPreventedTons.toFixed(1)} <span class="unit">Tons</span>`;
    document.getElementById('calc-pm-drop').innerText = `-${baselinePM10DropPercent.toFixed(1)}%`;
    document.getElementById('calc-health-savings').innerHTML = `₹${annualHealthSavingsCrores.toFixed(1)} <span class="unit">Cr/Yr</span>`;
    document.getElementById('calc-payback').innerHTML = `${paybackMonths.toFixed(1)} <span class="unit">Months</span>`;
    
    // Top headers updates
    const currentSpillageTons = (currentDailyTotalSpillKg / 1000).toFixed(1);
    const simulatedAQIVal = Math.round(324 - (adoption / 100) * (324 - 82));
    const simulatedDelayVal = Math.round(45 - (adoption / 100) * (45 - 5));
    
    document.getElementById('top-spill-after').innerHTML = `${currentSpillageTons} <span class="unit">Tons/Day</span>`;
    document.getElementById('top-spill-footer').innerHTML = `<i class="lucide-arrow-down-left"></i> ${((1 - currentDailyTotalSpillKg / standardDailyTotalSpillKg) * 100).toFixed(1)}% Spillage Blocked`;
    
    const topAqiAfter = document.getElementById('top-aqi-after');
    topAqiAfter.innerText = `${simulatedAQIVal} ${simulatedAQIVal <= 100 ? 'Secure' : simulatedAQIVal <= 200 ? 'Caution' : simulatedAQIVal <= 300 ? 'Unsafe' : 'Critical Breach'}`;
    if (simulatedAQIVal <= 100) {
        topAqiAfter.className = "text-green";
        document.getElementById('top-aqi-footer').innerHTML = `<i class="lucide-smile"></i> Titan Steam Suppressed`;
    } else {
        topAqiAfter.className = simulatedAQIVal > 200 ? "text-red" : "text-orange";
        document.getElementById('top-aqi-footer').innerHTML = `<i class="lucide-alert-triangle"></i> Heavy Dust Breaching Walls`;
    }
    
    document.getElementById('top-delay-after').innerHTML = `${simulatedDelayVal} <span class="unit">Mins/Trip</span>`;
    document.getElementById('top-delay-footer').innerHTML = simulatedDelayVal < 10 ? `<i class="lucide-zap"></i> Supply Route Secured` : `<i class="lucide-eye-off"></i> Visibility Haze Delay`;

    // Map road outline color transition
    const highwayLine = document.getElementById('nh-highway-active');
    if (highwayLine) {
        const rVal = Math.round(220 - (adoption / 100) * (220 - 37));
        const gVal = Math.round(38 + (adoption / 100) * (99 - 38));
        const bVal = Math.round(38 + (adoption / 100) * (235 - 38));
        highwayLine.style.stroke = `rgb(${rVal}, ${gVal}, ${bVal})`;
        highwayLine.style.strokeWidth = (4 - (adoption/100)*2) + 'px';
    }
}
