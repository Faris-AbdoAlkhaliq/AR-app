/**
 * AuraScan AR - Simulation Deck Engine
 * Renders an interactive spatial mock-room containing elements (chair, lamp, etc.) to trigger simulation scans.
 */

import audio from "./audio.js";

const SIM_SCENES = [
  {
    id: "scene-office",
    name: "Neo-Classic Work Studio",
    image: "https://images.unsplash.com/photo-1493934558415-9d19f0b2b4d2?auto=format&fit=crop&w=1000&q=80",
    hotspots: [
      {
        id: "sim-chair",
        label: "chair",
        name: "AeroFlow Ergonomic Chair",
        top: "65%",
        left: "48%",
        width: "160px",
        height: "220px"
      },
      {
        id: "sim-laptop",
        label: "laptop",
        name: "Zenith Pro 14 Studio Book",
        top: "42%",
        left: "42%",
        width: "90px",
        height: "70px"
      },
      {
        id: "sim-bottle",
        label: "bottle",
        name: "HydroLoop Smart Flask",
        top: "43%",
        left: "58%",
        width: "35px",
        height: "55px"
      },
      {
        id: "sim-plant",
        label: "potted plant",
        name: "Fiddle Leaf Fig Premium Plant",
        top: "32%",
        left: "22%",
        width: "120px",
        height: "240px"
      }
    ]
  },
  {
    id: "scene-living",
    name: "Nordic Living Area",
    image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1000&q=80",
    hotspots: [
      {
        id: "sim-wood-chair",
        label: "chair",
        name: "Nordic Minimalist Oak Chair",
        top: "55%",
        left: "28%",
        width: "130px",
        height: "190px"
      },
      {
        id: "sim-table",
        label: "dining table",
        name: "Solace Reclaimed Oak Table",
        top: "60%",
        left: "62%",
        width: "260px",
        height: "170px"
      },
      {
        id: "sim-book",
        label: "book",
        name: "Designing Tomorrow: Hardcover Edition",
        top: "50%",
        left: "70%",
        width: "70px",
        height: "35px"
      },
      {
        id: "sim-cup",
        label: "cup",
        name: "Verdant Ceramic Espresso Mug",
        top: "46%",
        left: "78%",
        width: "40px",
        height: "40px"
      }
    ]
  }
];

class SimulatorDeck {
  constructor() {
    this.container = null;
    this.onSelect = null;
    this.activeSceneIdx = 0;
    this.isScanning = false;
  }

  mount(containerElement, onSelectCallback) {
    this.container = containerElement;
    this.onSelect = onSelectCallback;
    this.render();
  }

  changeScene(sceneIdx) {
    this.activeSceneIdx = sceneIdx;
    this.render();
    audio.playClick();
  }

  render() {
    if (!this.container) return;

    const scene = SIM_SCENES[this.activeSceneIdx];

    this.container.innerHTML = `
      <div class="simulator-deck">
        <!-- Scene Switcher HUD -->
        <div class="sim-nav">
          ${SIM_SCENES.map((s, idx) => `
            <button class="sim-nav-btn ${idx === this.activeSceneIdx ? "active" : ""}" data-idx="${idx}">
              <span class="pulse-indicator"></span>
              ${s.name.toUpperCase()}
            </button>
          `).join("")}
        </div>

        <!-- Simulated Viewfinder Screen -->
        <div class="sim-screen-container">
          <div class="sim-screen" style="background-image: url('${scene.image}')">
            <!-- Neon HUD Overlay -->
            <div class="sim-hud-grid"></div>
            <div class="sim-scan-line"></div>
            
            <!-- Dynamic Hotspots -->
            ${scene.hotspots.map(h => `
              <div 
                class="sim-hotspot" 
                id="${h.id}" 
                style="top: ${h.top}; left: ${h.left};" 
                data-label="${h.label}"
                data-name="${h.name}"
              >
                <div class="hotspot-ring"></div>
                <div class="hotspot-core"></div>
                <div class="hotspot-tooltip">${h.name}</div>
              </div>
            `).join("")}

            <!-- Virtual Scanning Beam/Target Overlay -->
            <div class="sim-beam-overlay" id="sim-beam"></div>
            <div class="sim-virtual-box" id="sim-vbox">
              <span class="vbox-label" id="sim-vlabel">TRACKING TARGET</span>
              <span class="c-tl"></span><span class="c-tr"></span>
              <span class="c-bl"></span><span class="c-br"></span>
            </div>
          </div>
        </div>

        <div class="sim-footer">
          <div class="status-hud-small">
            <span class="neon-cyan-pulse"></span>
            <span class="hud-term">SIMULATION STABLE. CHOOSE AND MOCK SCAN ANY HIGHLIGHTED OBJECT FOR AN IMMEDIATE RETAIL BUY LINK.</span>
          </div>
        </div>
      </div>
    `;

    // Attach Scene Change Handlers
    this.container.querySelectorAll(".sim-nav-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.getAttribute("data-idx"));
        this.changeScene(idx);
      });
    });

    // Attach Hotspot Click/Scan Handlers
    this.container.querySelectorAll(".sim-hotspot").forEach(hotspot => {
      hotspot.addEventListener("click", (e) => {
        const hotspotEl = e.currentTarget;
        const label = hotspotEl.getAttribute("data-label");
        const name = hotspotEl.getAttribute("data-name");
        
        const rect = hotspotEl.getBoundingClientRect();
        const screenRect = this.container.querySelector(".sim-screen").getBoundingClientRect();
        
        const topPercent = hotspotEl.style.top;
        const leftPercent = hotspotEl.style.left;
        
        // Find corresponding hotspot specs to construct virtual bounding box
        const hotspotSpecs = scene.hotspots.find(h => h.id === hotspotEl.id);

        this.triggerSimulationScan(hotspotEl, hotspotSpecs, label);
      });
    });
  }

  triggerSimulationScan(hotspotEl, specs, label) {
    if (this.isScanning) return;
    this.isScanning = true;

    audio.resume();
    audio.playScanBeep();

    const beamEl = this.container.querySelector("#sim-beam");
    const vboxEl = this.container.querySelector("#sim-vbox");
    const vlabelEl = this.container.querySelector("#sim-vlabel");

    // Clear active styling on other hotspots
    this.container.querySelectorAll(".sim-hotspot").forEach(h => h.classList.remove("active"));
    hotspotEl.classList.add("active");

    // 1. Position and draw virtual bounding box
    vboxEl.style.top = specs.top;
    vboxEl.style.left = specs.left;
    vboxEl.style.width = specs.width;
    vboxEl.style.height = specs.height;
    vboxEl.style.display = "block";
    vboxEl.classList.add("pulse-box");
    vboxEl.classList.remove("locked-box");
    vlabelEl.innerText = `SCANNING: ${label.toUpperCase()} [74%]`;

    // 2. Play continuous scanning beeps
    const beepInterval = setInterval(() => {
      audio.playScanBeep();
    }, 250);

    // 3. After 1.2 seconds, convert to locked box, play lock audio sweep, update UI
    setTimeout(() => {
      clearInterval(beepInterval);
      audio.playLockOn();
      
      vboxEl.classList.remove("pulse-box");
      vboxEl.classList.add("locked-box");
      vlabelEl.innerText = `LOCKED: ${label.toUpperCase()} [99%]`;
      
      this.isScanning = false;

      // Propagate scanning success event up to main controller
      if (this.onSelect) {
        this.onSelect(label, 0.99);
      }
    }, 1200);
  }
}

export const simulator = new SimulatorDeck();
export default simulator;
