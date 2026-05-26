import { state, DOM, LUT_PRESETS, MASTER_FRAMES_DATABASE } from "./utils.js";

export function applyMasterCinematicEngine() {
    let baseLutString = LUT_PRESETS[state.currentLUT] || '';
    let gradingString = `brightness(${state.gradingSettings.brightness}%) contrast(${state.gradingSettings.contrast}%) saturate(${state.gradingSettings.saturate}%) hue-rotate(${state.gradingSettings.hueRotate}deg) sepia(${state.gradingSettings.sepia}%) blur(${state.gradingSettings.blur}px) invert(${state.gradingSettings.invert}%)`.trim();
    
    if(DOM.activeVid) { 
        DOM.activeVid.className = state.currentMotion; 
        DOM.activeVid.style.filter = `${baseLutString} ${gradingString}`.trim(); 
    }
    
    let frameData = MASTER_FRAMES_DATABASE[state.currentFrame] || MASTER_FRAMES_DATABASE['none'];
    let frameOverlay = document.getElementById("frameMasterOverlay");
    let wrapperMain = document.getElementById("videoWrapperMain");
    
    if(frameOverlay && wrapperMain) {
        frameOverlay.style.border = frameData.border || 'none';
        frameOverlay.style.boxShadow = frameData.shadow || 'none';
        wrapperMain.style.padding = frameData.padding || '0px';
    }

    document.getElementById("vignette").style.display = state.overlaySettings.vignette ? "block" : "none";
    document.getElementById("grain").style.display = state.overlaySettings.grain ? "block" : "none";
    document.getElementById("letterbox").style.display = state.overlaySettings.letterbox ? "block" : "none";
    document.getElementById("neonOverlay").style.display = state.overlaySettings.neon ? "block" : "none";
    document.getElementById("leakOverlay").style.display = state.overlaySettings.leak ? "block" : "none";
    document.getElementById("gridOverlay").style.display = state.overlaySettings.grid ? "block" : "none";
    document.getElementById("cyberOverlay").style.display = state.overlaySettings.cyber ? "block" : "none";
}
