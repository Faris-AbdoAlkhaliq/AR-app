/**
 * AuraScan AR - Core Application Coordinator
 * Manages global states, user interactions, localStorage caching, navigation, and module bindings.
 */

import { getProductForLabel } from "./products.js";
import audio from "./audio.js";
import scanner from "./scanner.js";
import simulator from "./simulator.js";

class AppController {
  constructor() {
    this.state = {
      activeTab: "scanner", // "scanner" | "simulator"
      audioEnabled: true,
      selectedProduct: null,
      history: this.loadFromStorage("aurascan_history", []),
      cart: this.loadFromStorage("aurascan_cart", [])
    };
  }

  init() {
    // Initialize Lucide icons
    if (window.lucide) {
      window.lucide.createIcons();
    }

    this.bindEvents();
    this.updateCartBadge();
    this.updateHistoryBadge();
    
    // Default to initializing Lucide icon counts
    this.showIdleState();
  }

  // --- LocalStorage helpers ---
  loadFromStorage(key, fallback) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : fallback;
    } catch (e) {
      console.warn("Storage read error:", e);
      return fallback;
    }
  }

  saveToStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn("Storage write error:", e);
    }
  }

  // --- Core State Updates ---
  bindEvents() {
    // Tab switching
    document.getElementById("tab-scanner").addEventListener("click", () => this.switchTab("scanner"));
    document.getElementById("tab-simulator").addEventListener("click", () => this.switchTab("simulator"));

    // Sound toggle
    document.getElementById("toggle-audio").addEventListener("click", () => this.toggleAudio());

    // Overlay controls
    document.getElementById("btn-history").addEventListener("click", () => this.openOverlay("overlay-history"));
    document.getElementById("btn-close-history").addEventListener("click", () => this.closeOverlay("overlay-history"));
    document.getElementById("overlay-history").addEventListener("click", (e) => {
      if (e.target.id === "overlay-history") this.closeOverlay("overlay-history");
    });

    document.getElementById("btn-cart").addEventListener("click", () => this.openOverlay("overlay-cart"));
    document.getElementById("btn-close-cart").addEventListener("click", () => this.closeOverlay("overlay-cart"));
    document.getElementById("overlay-cart").addEventListener("click", (e) => {
      if (e.target.id === "overlay-cart") this.closeOverlay("overlay-cart");
    });

    // Camera action bar reset
    document.getElementById("btn-reset-scan").addEventListener("click", () => {
      audio.playClick();
      this.showIdleState();
      if (this.state.activeTab === "scanner") {
        scanner.lockedObject = null;
      }
    });

    // 3D vs Photo views
    document.getElementById("btn-toggle-3d").addEventListener("click", () => this.switchMediaView("3d"));
    document.getElementById("btn-toggle-photo").addEventListener("click", () => this.switchMediaView("photo"));

    // Cart actions
    document.getElementById("btn-add-bag").addEventListener("click", () => this.addToBag());
    document.getElementById("btn-save-archive").addEventListener("click", () => this.saveToArchive());

    // Cart Form & Dispatch actions
    document.getElementById("checkout-form").addEventListener("submit", (e) => this.handleCheckoutSubmit(e));
    document.getElementById("btn-success-close").addEventListener("click", () => {
      audio.playClick();
      this.closeOverlay("overlay-cart");
      document.getElementById("checkout-success").classList.add("hidden");
    });

    // Authorize camera trigger button
    document.getElementById("btn-start-camera").addEventListener("click", () => this.initializeWebcamScanner());
  }

  // --- View switcher tab management ---
  switchTab(tab) {
    if (this.state.activeTab === tab) return;
    
    audio.playClick();
    this.state.activeTab = tab;

    // UI Buttons
    document.getElementById("tab-scanner").classList.toggle("active", tab === "scanner");
    document.getElementById("tab-simulator").classList.toggle("active", tab === "simulator");

    // UI Viewports
    document.getElementById("view-scanner").classList.toggle("active", tab === "scanner");
    document.getElementById("view-simulator").classList.toggle("active", tab === "simulator");

    if (tab === "simulator") {
      // Shutdown webcam if running
      scanner.stop();
      document.getElementById("scanner-action-bar").classList.add("hidden");
      
      // Mount simulator
      simulator.mount(document.getElementById("simulator-mount"), (label, score) => {
        this.handleScanResult(label, score);
      });
    } else {
      // Re-trigger webcam setup prompt if returning
      this.showIdleState();
    }
  }

  // --- Sound Toggle Operations ---
  toggleAudio() {
    this.state.audioEnabled = !this.state.audioEnabled;
    audio.toggle(this.state.audioEnabled);
    
    const icon = document.getElementById("audio-icon");
    const text = document.querySelector("#toggle-audio span");
    
    if (this.state.audioEnabled) {
      icon.setAttribute("data-lucide", "volume-2");
      text.innerText = "AUDIO: ON";
      audio.playClick();
    } else {
      icon.setAttribute("data-lucide", "volume-x");
      text.innerText = "AUDIO: OFF";
    }
    
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  // --- Webcam hardware scanner activation ---
  async initializeWebcamScanner() {
    audio.resume();
    audio.playClick();

    const loader = document.getElementById("scanner-loader");
    const prompt = document.getElementById("scanner-prompt");
    const video = document.getElementById("webcam");
    const canvas = document.getElementById("scanner-canvas");
    const actionBar = document.getElementById("scanner-action-bar");

    prompt.classList.add("hidden");
    loader.classList.remove("hidden");

    try {
      await scanner.start(video, canvas, (label, score) => {
        this.handleScanResult(label, score);
      });

      loader.classList.add("hidden");
      actionBar.classList.remove("hidden");
      this.showToast("SCANNER ONLINE: CAMERA CONNECTED");
    } catch (err) {
      console.error("Camera connection failed:", err);
      loader.classList.add("hidden");
      prompt.classList.remove("hidden");
      this.showToast("HARDWARE FAILURE: ACCESS DENIED");
    }
  }

  // --- AI Scan Result Handler ---
  handleScanResult(label, score) {
    // 1. Map labels to products database
    const product = getProductForLabel(label);
    this.state.selectedProduct = product;

    // 2. Render secured data onto HUD analysis deck
    document.getElementById("hud-scan-state").innerText = "TARGET LOCATED";
    document.getElementById("deck-confidence").innerText = `CONFIDENCE: ${Math.round(score * 100)}%`;
    
    // Product Text info
    document.getElementById("p-brand").innerText = product.brand.toUpperCase();
    document.getElementById("p-name").innerText = product.name;
    document.getElementById("p-desc").innerText = product.description;
    document.getElementById("p-price").innerText = `$${product.price.toFixed(2)}`;

    // Build features list
    const featuresUl = document.getElementById("p-features");
    featuresUl.innerHTML = product.features.map(f => `<li>${f}</li>`).join("");

    // Build rating stars
    const starsContainer = document.getElementById("p-stars");
    const filledStars = Math.floor(product.rating);
    starsContainer.innerHTML = Array(5).fill(0).map((_, i) => `
      <i data-lucide="star" class="${i < filledStars ? "star-filled" : ""}"></i>
    `).join("");

    document.getElementById("p-reviews").innerText = `(${product.reviewsCount.toLocaleString()} verified reviews)`;

    // Media sources (3D glTF model and 2D Unsplash)
    const modelViewer = document.getElementById("product-3d-frame");
    if (product.modelUrl) {
      modelViewer.src = product.modelUrl;
      modelViewer.style.display = "block";
      document.getElementById("btn-toggle-3d").classList.remove("hidden");
    } else {
      modelViewer.src = "";
      modelViewer.style.display = "none";
      // Auto-fallback to photo tab if modelUrl doesn't exist
      this.switchMediaView("photo");
      document.getElementById("btn-toggle-3d").classList.add("hidden");
    }

    document.getElementById("product-photo-img").src = product.image;

    // Set real external purchase link
    const purchaseBtn = document.getElementById("btn-purchase-direct");
    purchaseBtn.href = product.purchaseUrl;
    purchaseBtn.title = `Buy ${product.name} on standard site`;

    // Swap right dashboard screens
    document.getElementById("deck-idle").classList.remove("active");
    document.getElementById("deck-product").classList.add("active");

    if (window.lucide) {
      window.lucide.createIcons();
    }

    this.showToast(`AI RECOGNIZED: ${product.name.toUpperCase()}`);
  }

  showIdleState() {
    this.state.selectedProduct = null;
    document.getElementById("hud-scan-state").innerText = "AWAITING LOCK-ON";
    
    document.getElementById("deck-product").classList.remove("active");
    document.getElementById("deck-idle").classList.add("active");
  }

  // --- Toggle media views (3D vs Photo) ---
  switchMediaView(view) {
    audio.playClick();
    
    const layer3d = document.getElementById("media-viewer-3d");
    const layerPhoto = document.getElementById("media-viewer-photo");
    const btn3d = document.getElementById("btn-toggle-3d");
    const btnPhoto = document.getElementById("btn-toggle-photo");

    if (view === "3d") {
      layer3d.classList.add("active");
      layerPhoto.classList.remove("active");
      btn3d.classList.add("active");
      btnPhoto.classList.remove("active");
    } else {
      layer3d.classList.remove("active");
      layerPhoto.classList.add("active");
      btn3d.classList.remove("active");
      btnPhoto.classList.add("active");
    }
  }

  // --- Shopping Bag (Cart) Operations ---
  addToBag() {
    const product = this.state.selectedProduct;
    if (!product) return;

    audio.resume();
    audio.playLockOn(); // Rewarding chord

    this.state.cart.push(product);
    this.saveToStorage("aurascan_cart", this.state.cart);
    this.updateCartBadge();
    
    this.showToast(`ADDED TO SHOPPING BAG: ${product.name}`);
  }

  removeFromCart(idx) {
    audio.playClick();
    this.state.cart.splice(idx, 1);
    this.saveToStorage("aurascan_cart", this.state.cart);
    this.updateCartBadge();
    this.renderCartOverlay();
  }

  updateCartBadge() {
    const count = this.state.cart.length;
    const badge = document.getElementById("cart-count");
    badge.innerText = count;
    badge.style.display = count > 0 ? "inline-block" : "none";
  }

  renderCartOverlay() {
    const cartList = document.getElementById("cart-items-list");
    const cartContent = document.getElementById("cart-content-layout");
    const cartEmpty = document.getElementById("cart-empty");

    if (this.state.cart.length === 0) {
      cartContent.classList.add("hidden");
      cartEmpty.style.display = "flex";
      return;
    }

    cartContent.classList.remove("hidden");
    cartEmpty.style.display = "none";

    // Map cart items
    cartList.innerHTML = this.state.cart.map((item, idx) => `
      <div class="cart-item-row">
        <img src="${item.image}" alt="${item.name}" class="cart-item-img">
        <div class="cart-item-info">
          <span class="brand font-hud">${item.brand.toUpperCase()}</span>
          <h5>${item.name}</h5>
          <span class="price font-hud">$${item.price.toFixed(2)}</span>
        </div>
        <button class="btn-remove-cart" data-idx="${idx}">
          <i data-lucide="trash-2"></i>
        </button>
      </div>
    `).join("");

    // Recalculate billing summary
    let subtotal = 0;
    this.state.cart.forEach(item => subtotal += item.price);
    
    const tax = subtotal * 0.0825; // 8.25% mock sales tax
    const grandTotal = subtotal + tax;

    document.getElementById("cart-summary-count").innerText = this.state.cart.length;
    document.getElementById("cart-summary-tax").innerText = `$${tax.toFixed(2)}`;
    document.getElementById("cart-summary-total").innerText = `$${grandTotal.toFixed(2)}`;

    // Add remove handlers
    cartList.querySelectorAll(".btn-remove-cart").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const idx = parseInt(e.currentTarget.getAttribute("data-idx"));
        this.removeFromCart(idx);
      });
    });

    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  handleCheckoutSubmit(e) {
    e.preventDefault();
    audio.resume();
    audio.playLockOn();

    // Show simulated checkout dispatched panel
    document.getElementById("checkout-success").classList.remove("hidden");
    
    // Clear cart
    this.state.cart = [];
    this.saveToStorage("aurascan_cart", this.state.cart);
    this.updateCartBadge();
    
    // Reset form coordinates
    document.getElementById("checkout-form").reset();
  }

  // --- Saved Scan Archive Operations ---
  saveToArchive() {
    const product = this.state.selectedProduct;
    if (!product) return;

    audio.resume();
    audio.playClick();

    // Avoid duplicate saves
    if (this.state.history.some(h => h.id === product.id)) {
      this.showToast("ITEM ALREADY ENCRYPTED IN ARCHIVE");
      return;
    }

    this.state.history.unshift(product);
    this.saveToStorage("aurascan_history", this.state.history);
    this.updateHistoryBadge();
    
    this.showToast(`SAVED TO ARCHIVE: ${product.name}`);
  }

  deleteArchiveItem(idx) {
    audio.playClick();
    this.state.history.splice(idx, 1);
    this.saveToStorage("aurascan_history", this.state.history);
    this.updateHistoryBadge();
    this.renderHistoryOverlay();
  }

  updateHistoryBadge() {
    const count = this.state.history.length;
    const badge = document.getElementById("history-count");
    badge.innerText = count;
    badge.style.display = count > 0 ? "inline-block" : "none";
  }

  renderHistoryOverlay() {
    const historyList = document.getElementById("history-list");
    const historyEmpty = document.getElementById("history-empty");

    if (this.state.history.length === 0) {
      historyList.innerHTML = "";
      historyEmpty.style.display = "flex";
      return;
    }

    historyEmpty.style.display = "none";
    historyList.innerHTML = this.state.history.map((item, idx) => `
      <div class="history-card">
        <div class="h-img-wrapper">
          <img src="${item.image}" alt="${item.name}">
          <span class="h-badge font-hud">${item.brand.toUpperCase()}</span>
        </div>
        <div class="h-details">
          <h4>${item.name}</h4>
          <span class="price font-hud">$${item.price.toFixed(2)}</span>
          
          <div class="h-card-actions">
            <a href="${item.purchaseUrl}" target="_blank" class="h-btn-buy">
              <i data-lucide="external-link"></i> RETAILER
            </a>
            <button class="h-btn-delete" data-idx="${idx}">
              <i data-lucide="trash-2"></i> REMOVE
            </button>
          </div>
        </div>
      </div>
    `).join("");

    // Add delete handlers
    historyList.querySelectorAll(".h-btn-delete").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const idx = parseInt(e.currentTarget.getAttribute("data-idx"));
        this.deleteArchiveItem(idx);
      });
    });

    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  // --- Dynamic Overlay control triggers ---
  openOverlay(id) {
    audio.playClick();
    document.getElementById(id).classList.add("active");
    
    if (id === "overlay-cart") {
      this.renderCartOverlay();
    } else if (id === "overlay-history") {
      this.renderHistoryOverlay();
    }
  }

  closeOverlay(id) {
    audio.playClick();
    document.getElementById(id).classList.remove("active");
  }

  // --- Futuristic System Notification Toast ---
  showToast(message) {
    const toast = document.getElementById("toast-notification");
    const msgNode = document.getElementById("toast-msg");
    
    msgNode.innerText = message.toUpperCase();
    toast.classList.add("active");

    setTimeout(() => {
      toast.classList.remove("active");
    }, 2800);
  }
}

// Instantiate and initialize on document load
const app = new AppController();
window.addEventListener("DOMContentLoaded", () => app.init());
export default app;
