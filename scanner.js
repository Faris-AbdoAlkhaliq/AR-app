/**
 * AuraScan AR - AI Camera Scanner Engine
 * Interfaces with the device webcam, runs TensorFlow.js COCO-SSD, and draws the high-tech sci-fi scanner HUD.
 */

import audio from "./audio.js";

class ARScanner {
  constructor() {
    this.video = null;
    this.canvas = null;
    this.ctx = null;
    this.model = null;
    this.stream = null;
    this.isActive = false;
    this.animationFrameId = null;
    this.onObjectDetected = null;
    
    // Tracking scanner states
    this.isModelLoading = false;
    this.currentPredictions = [];
    this.scannedHistory = new Map(); // Keep track of continuous recognition to lock-on
    this.lockedObject = null;
    this.lastBeepTime = 0;
    this.scannerPulse = 0;
  }

  async loadModel() {
    if (this.model) return this.model;
    if (this.isModelLoading) return null;
    
    this.isModelLoading = true;
    console.log("Loading TensorFlow COCO-SSD model...");
    try {
      // tf & cocoSsd are loaded from global scripts in index.html
      if (window.cocoSsd) {
        this.model = await window.cocoSsd.load({
          base: "lite_mobilenet_v2" // Faster performance on mobile/browsers
        });
        console.log("AI Model loaded successfully.");
      } else {
        throw new Error("COCO-SSD library not loaded from CDN.");
      }
    } catch (err) {
      console.error("Failed to load TensorFlow model:", err);
      throw err;
    } finally {
      this.isModelLoading = false;
    }
    return this.model;
  }

  async start(videoElement, canvasElement, callback) {
    if (this.isActive) return;
    
    this.video = videoElement;
    this.canvas = canvasElement;
    this.ctx = this.canvas.getContext("2d");
    this.onObjectDetected = callback;
    this.isActive = true;
    this.lockedObject = null;
    this.scannedHistory.clear();
    
    // Start audio scanning hum
    audio.startHum();

    try {
      // Load model first
      await this.loadModel();

      // Configure media stream
      const constraints = {
        video: {
          facingMode: "environment", // Use rear camera if available
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      };

      this.stream = await navigator.mediaDevices.getUserMedia(constraints);
      this.video.srcObject = this.stream;
      
      // Wait for video metadata to load so we know its natural dimensions
      await new Promise((resolve) => {
        this.video.onloadedmetadata = () => {
          this.video.play();
          resolve();
        };
      });

      // Resize canvas to match the video bounding client rectangle
      this.resizeCanvas();
      window.addEventListener("resize", this.handleResize);

      // Start inference and rendering loop
      this.runLoop();
    } catch (err) {
      console.error("Camera access or model startup error:", err);
      this.stop();
      throw err;
    }
  }

  stop() {
    this.isActive = false;
    audio.stopHum();
    
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }

    if (this.video) {
      this.video.srcObject = null;
    }

    window.removeEventListener("resize", this.handleResize);
    
    if (this.ctx && this.canvas) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    this.currentPredictions = [];
    this.scannedHistory.clear();
    this.lockedObject = null;
  }

  handleResize = () => {
    this.resizeCanvas();
  };

  resizeCanvas() {
    if (!this.canvas || !this.video) return;
    const rect = this.video.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;
  }

  async runLoop() {
    if (!this.isActive) return;

    try {
      if (this.model && this.video.readyState === 4) {
        // Run AI object detection on the active video frame
        const predictions = await this.model.detect(this.video);
        
        // Filter predictions to only support higher confidence (> 0.55)
        this.currentPredictions = predictions.filter(p => p.score > 0.55);
        
        this.processPredictions();
      }
    } catch (err) {
      console.error("Detection error:", err);
    }

    // Render sci-fi HUD on top
    this.renderHUD();

    if (this.isActive) {
      this.animationFrameId = requestAnimationFrame(() => this.runLoop());
    }
  }

  processPredictions() {
    const now = Date.now();
    const detectedLabels = new Set();

    for (const pred of this.currentPredictions) {
      const label = pred.class;
      detectedLabels.add(label);

      // Track continuous detection for "Lock-On" criteria
      if (!this.scannedHistory.has(label)) {
        this.scannedHistory.set(label, { firstSeen: now, lastSeen: now });
        audio.playScanBeep();
      } else {
        const item = this.scannedHistory.get(label);
        item.lastSeen = now;
        
        // If an object is detected continuously for 1.2 seconds, lock-on!
        if (now - item.firstSeen > 1200 && this.lockedObject !== label) {
          this.lockedObject = label;
          audio.playLockOn();
          if (this.onObjectDetected) {
            this.onObjectDetected(label, pred.score);
          }
        }
      }
    }

    // Remove expired detections from history (not seen for > 1.5 seconds)
    for (const [label, data] of this.scannedHistory.entries()) {
      if (now - data.lastSeen > 1500) {
        this.scannedHistory.delete(label);
        if (this.lockedObject === label) {
          this.lockedObject = null;
        }
      }
    }

    // Play casual radar scanner beep every 3 seconds if active but nothing locked
    if (this.isActive && !this.lockedObject && now - this.lastBeepTime > 3000) {
      audio.playScanBeep();
      this.lastBeepTime = now;
    }
  }

  renderHUD() {
    if (!this.ctx || !this.canvas) return;
    
    const width = this.canvas.width;
    const height = this.canvas.height;
    
    this.ctx.clearRect(0, 0, width, height);
    this.scannerPulse = (this.scannerPulse + 0.05) % (Math.PI * 2);
    
    // 1. Draw glowing horizontal scan-line running down the screen
    const scanLineY = (Math.sin(this.scannerPulse * 0.5) + 1) * 0.5 * height;
    const gradient = this.ctx.createLinearGradient(0, scanLineY - 10, 0, scanLineY + 10);
    gradient.addColorStop(0, "rgba(0, 242, 254, 0)");
    gradient.addColorStop(0.5, "rgba(0, 242, 254, 0.4)");
    gradient.addColorStop(1, "rgba(0, 242, 254, 0)");
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, scanLineY - 15, width, 30);

    // 2. Draw static subtle circular HUD grid lines in center
    this.ctx.strokeStyle = "rgba(0, 242, 254, 0.08)";
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.arc(width / 2, height / 2, Math.min(width, height) * 0.25, 0, Math.PI * 2);
    this.ctx.stroke();

    // 3. Draw crosshair targeting reticle in center
    this.ctx.strokeStyle = "rgba(0, 242, 254, 0.25)";
    this.ctx.lineWidth = 2;
    const chSize = 15;
    this.ctx.beginPath();
    // Horizontal
    this.ctx.moveTo(width / 2 - chSize * 2, height / 2);
    this.ctx.lineTo(width / 2 - chSize, height / 2);
    this.ctx.moveTo(width / 2 + chSize, height / 2);
    this.ctx.lineTo(width / 2 + chSize * 2, height / 2);
    // Vertical
    this.ctx.moveTo(width / 2, height / 2 - chSize * 2);
    this.ctx.lineTo(width / 2, height / 2 - chSize);
    this.ctx.moveTo(width / 2, height / 2 + chSize);
    this.ctx.lineTo(width / 2, height / 2 + chSize * 2);
    this.ctx.stroke();

    // 4. Render Bounding Boxes for Detected Objects
    for (const pred of this.currentPredictions) {
      // Map predictions bounding coordinates (based on natural video size) to canvas dimensions
      const videoWidth = this.video.videoWidth || 640;
      const videoHeight = this.video.videoHeight || 480;
      
      const scaleX = width / videoWidth;
      const scaleY = height / videoHeight;
      
      const [x, y, boxW, boxH] = pred.bbox;
      const rx = x * scaleX;
      const ry = y * scaleY;
      const rw = boxW * scaleX;
      const rh = boxH * scaleY;
      
      const isLocked = this.lockedObject === pred.class;
      const themeColor = isLocked ? "rgb(157, 78, 221)" : "rgb(0, 242, 254)"; // Purple locked, Cyan tracking
      const fillTheme = isLocked ? "rgba(157, 78, 221, 0.08)" : "rgba(0, 242, 254, 0.04)";

      // Draw bounding box box area fill
      this.ctx.fillStyle = fillTheme;
      this.ctx.fillRect(rx, ry, rw, rh);

      // Draw dashed/semi-transparent bounding box container
      this.ctx.strokeStyle = isLocked ? "rgba(157, 78, 221, 0.3)" : "rgba(0, 242, 254, 0.3)";
      this.ctx.lineWidth = 1.5;
      this.ctx.setLineDash([4, 4]);
      this.ctx.strokeRect(rx, ry, rw, rh);
      this.ctx.setLineDash([]); // Reset line dash

      // Draw sci-fi heavy corners
      this.ctx.strokeStyle = themeColor;
      this.ctx.lineWidth = 3;
      const cLength = Math.min(20, rw * 0.2, rh * 0.2); // Corner length
      
      // Top Left Corner
      this.ctx.beginPath();
      this.ctx.moveTo(rx, ry + cLength);
      this.ctx.lineTo(rx, ry);
      this.ctx.lineTo(rx + cLength, ry);
      this.ctx.stroke();

      // Top Right Corner
      this.ctx.beginPath();
      this.ctx.moveTo(rx + rw - cLength, ry);
      this.ctx.lineTo(rx + rw, ry);
      this.ctx.lineTo(rx + rw, ry + cLength);
      this.ctx.stroke();

      // Bottom Left Corner
      this.ctx.beginPath();
      this.ctx.moveTo(rx, ry + rh - cLength);
      this.ctx.lineTo(rx, ry + rh);
      this.ctx.lineTo(rx + cLength, ry + rh);
      this.ctx.stroke();

      // Bottom Right Corner
      this.ctx.beginPath();
      this.ctx.moveTo(rx + rw - cLength, ry + rh);
      this.ctx.lineTo(rx + rw, ry + rh);
      this.ctx.lineTo(rx + rw, ry + rh - cLength);
      this.ctx.stroke();

      // Draw Label Badge background
      const badgeText = `${pred.class.toUpperCase()} [${Math.round(pred.score * 100)}%]`;
      this.ctx.font = "bold 11px 'Orbitron', monospace";
      const textWidth = this.ctx.measureText(badgeText).width;
      const badgeH = 20;
      
      this.ctx.fillStyle = themeColor;
      this.ctx.fillRect(rx, ry - badgeH, textWidth + 14, badgeH);

      // Draw Label text
      this.ctx.fillStyle = "#070a13";
      this.ctx.fillText(badgeText, rx + 7, ry - 6);

      // Draw Lock Indicator if locked
      if (isLocked) {
        this.ctx.strokeStyle = "rgb(157, 78, 221)";
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        // Pulsing locked target lines
        const pulseOffset = Math.sin(Date.now() * 0.01) * 4;
        this.ctx.strokeRect(rx - pulseOffset, ry - pulseOffset, rw + pulseOffset * 2, rh + pulseOffset * 2);
      }
    }
  }
}

export const scanner = new ARScanner();
export default scanner;
