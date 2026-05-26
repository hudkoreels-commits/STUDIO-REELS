import { state, DOM, LUT_PRESETS, MOTION_PRESETS, MASTER_FRAMES_DATABASE, KANNADA_PLAYLISTS, initGlobalAudioContext } from "./utils.js";
import { applyMasterCinematicEngine } from "./effects.js";

export function initStudioPanelEngine() {
    document.getElementById("btn-nav-lut")?.addEventListener("click", () => triggerPanelOpen('lut', '📽️ Filters Presets'));
    document.getElementById("btn-nav-motion")?.addEventListener("click", () => triggerPanelOpen('motion', '🌀 FX Magic Engine'));
    document.getElementById("btn-nav-audio")?.addEventListener("click", () => triggerPanelOpen('audio', '🎵 Music Selection'));
    document.getElementById("btn-nav-color")?.addEventListener("click", () => triggerPanelOpen('color', '🎨 Color Correction'));
    document.getElementById("btn-nav-more")?.addEventListener("click", () => triggerPanelOpen('overlay', '🎭 Overlays & Subtitles'));
    DOM.closePanelCross?.addEventListener("click", closeStudioPanel);

    document.getElementById("closeCamBtn")?.addEventListener("click", closeLiveCamera);
    document.getElementById("recBtn")?.addEventListener("click", toggleLiveRecording);
    document.getElementById("flipCamBtn")?.addEventListener("click", flipLiveCamera);
    document.getElementById("liveCamBtn")?.addEventListener("click", openLiveCamera);
}

export function triggerPanelOpen(tabType, labelHeader) {
    document.querySelectorAll(".footer-nav-item").forEach(item => item.classList.remove("active-trigger"));
    const currentActiveFooterBtn = document.getElementById(`btn-nav-${tabType === 'frame' || tabType === 'overlay' || tabType === 'speed' || tabType === 'subtitle' ? 'more' : tabType}`);
    if(currentActiveFooterBtn) currentActiveFooterBtn.classList.add("active-trigger");

    DOM.panelTitleDisplay.innerText = labelHeader;
    DOM.panel.classList.add("open");
    renderTools(tabType);
}

export function closeStudioPanel() {
    DOM.panel.classList.remove("open");
    document.querySelectorAll(".footer-nav-item").forEach(item => item.classList.remove("active-trigger"));
}

function renderTools(type) {
    let content = DOM.panelContent; 
    content.innerHTML = ""; 
    content.className = "grid-content";
    
    if (type === "lut") {
        Object.keys(LUT_PRESETS).forEach(key => {
            let b = document.createElement("button"); 
            b.className = `item-btn ${state.currentLUT === key ? 'selected' : ''}`;
            b.innerText = key.replace('f-', '').toUpperCase();
            b.onclick = () => { state.currentLUT = key; applyMasterCinematicEngine(); renderTools('lut'); };
            content.appendChild(b);
        });
    } 
    else if (type === "motion") {
        MOTION_PRESETS.forEach(m => {
            let b = document.createElement("button"); 
            b.className = `item-btn ${state.currentMotion === m.id ? 'selected' : ''}`;
            b.innerText = m.name;
            b.onclick = () => { state.currentMotion = m.id; applyMasterCinematicEngine(); renderTools('motion'); };
            content.appendChild(b);
        });
    }
    else if (type === "overlay") {
        appendSubNavTabs(content);
        let overlaysList = [
            { id: 'vignette', name: 'VIGNETTE 🌑' }, { id: 'grain', name: 'CINEMA GRAIN 🌫️' }, { id: 'letterbox', name: 'CINEMA BARS 🎞️' },
            { id: 'neon', name: 'NEON BORDER 💎' }, { id: 'leak', name: 'LIGHT LEAK 🌅' }, { id: 'grid', name: 'CAMERA GRID 🌐' }, { id: 'cyber', name: 'CRT LINES 📺' }
        ];
        overlaysList.forEach(o => {
            let b = document.createElement("button"); 
            b.className = `item-btn ${state.overlaySettings[o.id] ? 'selected' : ''}`;
            b.innerText = o.name;
            b.onclick = () => { state.overlaySettings[o.id] = !state.overlaySettings[o.id]; applyMasterCinematicEngine(); renderTools('overlay'); };
            content.appendChild(b);
        });
    }
    else if (type === "frame") {
        appendSubNavTabs(content);
        Object.keys(MASTER_FRAMES_DATABASE).forEach(key => {
            let b = document.createElement("button"); 
            b.className = `item-btn ${state.currentFrame === key ? 'selected' : ''}`;
            b.innerText = MASTER_FRAMES_DATABASE[key].name;
            b.onclick = () => { state.currentFrame = key; applyMasterCinematicEngine(); renderTools('frame'); };
            content.appendChild(b);
        });
    }
    else if (type === "speed") {
        appendSubNavTabs(content);
        let speeds = [0.25, 0.5, 1.0, 1.5, 2.0, 3.0];
        speeds.forEach(s => {
            let b = document.createElement("button"); 
            b.className = `item-btn ${state.currentSpeed === s ? 'selected' : ''}`;
            b.innerText = s === 1.0 ? "NORMAL ⚡" : `${s}x ${s < 1 ? 'SLOW 🐢' : 'FAST 🚀'}`;
            b.onclick = () => { state.currentSpeed = s; DOM.activeVid.playbackRate = s; renderTools('speed'); };
            content.appendChild(b);
        });
    }
    else if (type === "subtitle") {
        content.className = "slider-container";
        appendSubNavTabs(content);
        let input = document.createElement("input"); 
        input.type = "text"; 
        input.className = "caption-input"; 
        input.placeholder = "ಡೈಲಾಗ್ ಸಬ್‌ಟೈಟಲ್ ಇಲ್ಲಿ ಬರೆಯಿರಿ...";
        input.value = DOM.captionBox.innerText === "ಮಾಸ್ಟರ್ ಎಡಿಟ್ ಶುರುಮಾಡಿ... 🎶" ? "" : DOM.captionBox.innerText;
        input.oninput = function() { DOM.captionBox.innerText = this.value || "..."; };
        content.appendChild(input);
    }
    else if (type === "color") {
        content.className = "slider-container";
        let controls = [
            { id: 'brightness', label: 'BRIGHTNESS', min: 30, max: 200, unit: '%' }, { id: 'contrast', label: 'CONTRAST', min: 30, max: 250, unit: '%' },
            { id: 'saturate', label: 'SATURATION', min: 0, max: 300, unit: '%' }, { id: 'hueRotate', label: 'COLOR HUE', min: 0, max: 360, unit: 'deg' },
            { id: 'sepia', label: 'SEPIA', min: 0, max: 100, unit: '%' }, { id: 'blur', label: 'BLUR', min: 0, max: 10, unit: 'px' }, { id: 'invert', label: 'INVERT', min: 0, max: 100, unit: '%' }
        ];
        controls.forEach(c => {
            let div = document.createElement("div"); 
            div.className = "slider-group";
            div.innerHTML = `<label><span>${c.label}</span><span id="v-${c.id}">${state.gradingSettings[c.id]}${c.unit}</span></label>
                             <input type="range" min="${c.min}" max="${c.max}" value="${state.gradingSettings[c.id]}">`;
            div.querySelector("input").oninput = function() { 
                state.gradingSettings[c.id] = this.value; 
                document.getElementById(`v-${c.id}`).innerText = this.value + c.unit; 
                applyMasterCinematicEngine(); 
            };
            content.appendChild(div);
        });
     }
    else if (type === "audio") {
        content.className = "audio-section-wrapper";
        let searchInput = document.createElement("input"); 
        searchInput.type = "text"; 
        searchInput.className = "audio-search-bar";
        searchInput.placeholder = "🔍 ಇಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ (KGF, Kantara...)"; 
        searchInput.value = state.audioSearchQuery;
        searchInput.oninput = function() {
            state.audioSearchQuery = this.value.trim(); 
            clearTimeout(state.searchTimeout);
            if(state.audioSearchQuery.length > 1) { 
                state.searchTimeout = setTimeout(() => { searchLiveWorldwideTracks(state.audioSearchQuery); }, 400); 
            }
        };
        content.appendChild(searchInput);

        let plRow = document.createElement("div"); 
        plRow.className = "playlist-scroll-row";
        KANNADA_PLAYLISTS.forEach(p => {
            let pCard = document.createElement("div"); 
            pCard.className = "playlist-card"; 
            pCard.innerHTML = `<img src="${p.img}"><p>${p.name}</p>`;
            pCard.onclick = () => { searchInput.value = p.name; state.audioSearchQuery = p.term; searchLiveWorldwideTracks(p.term); };
            plRow.appendChild(pCard);
        });
        content.appendChild(plRow);

        let listWrapper = document.createElement("div"); 
        listWrapper.id = "audioListWrapper"; 
        listWrapper.className = "songs-vertical-list";
        content.appendChild(listWrapper); 
        searchLiveWorldwideTracks("Kannada Hits");
    }
}

function appendSubNavTabs(container) {
    let divWrap = document.createElement("div"); 
    divWrap.style.gridColumn = "span 3"; 
    divWrap.style.display="flex"; 
    divWrap.style.gap="4px"; 
    divWrap.style.marginBottom="5px";
    divWrap.innerHTML = `
      <button class="item-btn" style="flex:1" id="sub-nav-overlay">Overlays</button>
      <button class="item-btn" style="flex:1" id="sub-nav-frame">Frames</button>
      <button class="item-btn" style="flex:1" id="sub-nav-speed">Speed</button>
      <button class="item-btn" style="flex:1" id="sub-nav-text">Text</button>
    `;
    container.appendChild(divWrap);
    
    document.getElementById("sub-nav-overlay")?.addEventListener("click", () => triggerPanelOpen('overlay', '🎭 Overlays Engine'));
    document.getElementById("sub-nav-frame")?.addEventListener("click", () => triggerPanelOpen('frame', '🖼️ Borders Frame'));
    document.getElementById("sub-nav-speed")?.addEventListener("click", () => triggerPanelOpen('speed', '⚡ Speed Logic'));
    document.getElementById("sub-nav-text")?.addEventListener("click", () => triggerPanelOpen('subtitle', '✍️ Add Dialogue Subtitle'));
}

async function searchLiveWorldwideTracks(queryText) {
    let listWrapper = document.getElementById("audioListWrapper"); 
    if(!listWrapper) return;
    try {
        let response = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(queryText)}&media=music&limit=30`);
        let data = await response.json(); 
        if(!data.results || data.results.length === 0) return;
        listWrapper.innerHTML = "";
        data.results.forEach(track => {
            let isSelected = state.selectedAudioUrl === track.previewUrl;
            let item = document.createElement("div"); 
            item.className = `song-list-item ${isSelected ? 'active-song' : ''}`;
            item.innerHTML = `
                <div class="song-left-info"><img class="song-poster" src="${track.artworkUrl60}">
                <div class="song-meta-text"><span class="song-display-title">${track.trackName}</span>
                <span class="song-artist-sub">${track.artistName}</span></div></div>
                <button class="song-play-btn-circle">${isSelected && !DOM.bgmAudioPlayer.paused ? '⏸' : '▶'}</button>`;
            item.onclick = function(e) { 
                e.stopPropagation(); 
                playSelectedAudioTrack(track.previewUrl, track.trackName); 
                searchLiveWorldwideTracks(queryText); 
            };
            listWrapper.appendChild(item);
        });
    } catch (err) { console.error(err); }
}

function playSelectedAudioTrack(url, name) {
    initGlobalAudioContext();
    if (state.selectedAudioUrl === url && !DOM.bgmAudioPlayer.paused) { 
        DOM.bgmAudioPlayer.pause(); 
    } else {
        state.selectedAudioUrl = url; 
        state.selectedAudioName = name; 
        DOM.bgmAudioPlayer.src = url; 
        DOM.bgmAudioPlayer.load();
        DOM.bgmAudioPlayer.play().then(() => { 
            if(DOM.activeVid) DOM.activeVid.muted = true; 
        }).catch(() => { 
            DOM.bgmAudioPlayer.muted = true; 
            DOM.bgmAudioPlayer.play(); 
        });
        DOM.audioTag.innerHTML = `<i class="material-icons" style="font-size:14px">music_note</i> ` + name;
    }
}

export function renderLiveCameraCanvas() {
    if (DOM.cameraVideo.paused || DOM.cameraVideo.ended) return;

    let baseLutString = LUT_PRESETS[state.currentLUT] || '';
    let gradingString = `brightness(${state.gradingSettings.brightness}%) contrast(${state.gradingSettings.contrast}%) saturate(${state.gradingSettings.saturate}%) hue-rotate(${state.gradingSettings.hueRotate}deg) sepia(${state.gradingSettings.sepia}%) blur(${state.gradingSettings.blur}px) invert(${state.gradingSettings.invert}%)`;
    DOM.canvasCtx.filter = `${baseLutString} ${gradingString}`.trim();

    DOM.canvasCtx.clearRect(0, 0, DOM.cameraCanvas.width, DOM.cameraCanvas.height);
    
    if (state.currentFacingMode === "user") {
        DOM.canvasCtx.save();
        DOM.canvasCtx.translate(DOM.cameraCanvas.width, 0);
        DOM.canvasCtx.scale(-1, 1);
        DOM.canvasCtx.drawImage(DOM.cameraVideo, 0, 0, DOM.cameraCanvas.width, DOM.cameraCanvas.height);
        DOM.canvasCtx.restore();
    } else {
        DOM.canvasCtx.drawImage(DOM.cameraVideo, 0, 0, DOM.cameraCanvas.width, DOM.cameraCanvas.height);
    }

    let subtitleText = DOM.captionBox.innerText;
    if (subtitleText && subtitleText !== "ಮಾಸ್ಟರ್ ಎಡಿಟ್ ಶುರುಮಾಡಿ... 🎶" && subtitleText !== "...") {
        DOM.canvasCtx.save();
        DOM.canvasCtx.filter = "none"; 
        DOM.canvasCtx.fillStyle = "rgba(0, 0, 0, 0.6)";
        DOM.canvasCtx.fillRect(30, DOM.cameraCanvas.height - 140, DOM.cameraCanvas.width - 60, 65); 
        DOM.canvasCtx.fillStyle = "#ffffff";
        DOM.canvasCtx.font = "bold 28px sans-serif";
        DOM.canvasCtx.textAlign = "center";
        DOM.canvasCtx.fillText(subtitleText, DOM.cameraCanvas.width / 2, DOM.cameraCanvas.height - 98);
        DOM.canvasCtx.restore();
    }

    state.canvasAnimationId = requestAnimationFrame(renderLiveCameraCanvas);
}

export async function openLiveCamera() {
    document.getElementById("cameraRecorderContainer").style.display = "flex";
    try {
        state.cameraStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: state.currentFacingMode, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } }, 
            audio: true 
        });
        DOM.cameraVideo.srcObject = state.cameraStream;
        DOM.cameraVideo.onloadedmetadata = () => {
            DOM.cameraVideo.play();
            DOM.cameraCanvas.width = DOM.cameraVideo.videoWidth || 1280;
            DOM.cameraCanvas.height = DOM.cameraVideo.videoHeight || 720;
            renderLiveCameraCanvas();
        };
    } catch (err) { alert("ಕ್ಯಾಮೆರಾ ಪರ್ಮಿಷನ್ ನೀಡಿ: " + err.message); }
}

export function closeLiveCamera() {
    if(state.canvasAnimationId) cancelAnimationFrame(state.canvasAnimationId);
    if(state.cameraStream) state.cameraStream.getTracks().forEach(track => track.stop());
    DOM.cameraVideo.pause();
    document.getElementById("cameraRecorderContainer").style.display = "none";
    DOM.bgmAudioPlayer.pause();
}

export function flipLiveCamera() {
    state.currentFacingMode = state.currentFacingMode === "user" ? "environment" : "user";
    if(state.canvasAnimationId) cancelAnimationFrame(state.canvasAnimationId);
    if(state.cameraStream) state.cameraStream.getTracks().forEach(track => track.stop());
    openLiveCamera();
}

export function toggleLiveRecording() {
    const recBtn = document.getElementById("recBtn");
    if (state.mediaRecorder && state.mediaRecorder.state === "recording") {
        state.mediaRecorder.stop();
        recBtn.classList.remove("recording");
        DOM.bgmAudioPlayer.pause();
    } else {
        state.recordedChunks = [];
        let canvasStream = DOM.cameraCanvas.captureStream(30); 
        let mixedStream = new MediaStream();
        canvasStream.getVideoTracks().forEach(track => mixedStream.addTrack(track));

        if (state.selectedAudioUrl) {
            initGlobalAudioContext();
            DOM.bgmAudioPlayer.currentTime = 0;
            DOM.bgmAudioPlayer.muted = false; 
            DOM.bgmAudioPlayer.play().catch(e => console.log(e));
            const audioTrackStream = DOM.bgmAudioPlayer.captureStream ? DOM.bgmAudioPlayer.captureStream() : DOM.bgmAudioPlayer.mozCaptureStream ? DOM.bgmAudioPlayer.mozCaptureStream() : null;
            if (audioTrackStream && audioTrackStream.getAudioTracks().length > 0) {
                mixedStream.addTrack(audioTrackStream.getAudioTracks()[0]);
            }
        } else {
            if (state.cameraStream && state.cameraStream.getAudioTracks().length > 0) {
                mixedStream.addTrack(state.cameraStream.getAudioTracks()[0]);
            }
        }

        let options = { mimeType: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2' };
        if (!MediaRecorder.isTypeSupported(options.mimeType)) {
            options = { mimeType: 'video/webm;codecs=h264,aac' };
        }
        if (!MediaRecorder.isTypeSupported(options.mimeType)) {
            options = { mimeType: 'video/webm' };
        }

        state.mediaRecorder = new MediaRecorder(mixedStream, options);
        state.mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) state.recordedChunks.push(e.data); };
        state.mediaRecorder.onstop = () => {
            let blob = new Blob(state.recordedChunks, { type: options.mimeType });
            state.activeLocalVideoFile = blob;
            state.lastRenderedBlob = blob;
            DOM.activeVid.src = URL.createObjectURL(blob);
            DOM.activeVid.muted = false; 
            DOM.activeVid.load(); 
            DOM.activeVid.play(); 
            closeLiveCamera();
            DOM.captionBox.innerText = "ಕ್ಯಾಮೆರಾದಲ್ಲಿ ರೆಕಾರ್ಡ್ ಮಾಡಲಾಗಿದೆ! 📸🎵";
        };
        state.mediaRecorder.start();
        recBtn.classList.add("recording");
        if(state.selectedAudioUrl) { DOM.bgmAudioPlayer.muted = false; DOM.bgmAudioPlayer.play().catch(()=>{}); }
    }
}

export async function triggerLocalGallerySave() {
    if (!DOM.activeVid.src) return alert("ಉಳಿಸಲು ಯಾವುದೇ ವಿಡಿಯೋ ಇಲ್ಲ!");
    
    alert("⏳ ಪ್ರೊಸೆಸಿಂಗ್ ಮತ್ತು ಆಡಿಯೋ ಸಿಂಕ್ ಆಗುತ್ತಿದೆ... ದಯವಿಟ್ಟು 5 ಸೆಕೆಂಡ್ ಕಾಯಿರಿ!");

    try {
        const exportCanvas = document.createElement("canvas");
        const exportCtx = exportCanvas.getContext("2d");
        exportCanvas.width = DOM.activeVid.videoWidth || 720;
        exportCanvas.height = DOM.activeVid.videoHeight || 1280;

        const canvasStream = exportCanvas.captureStream(30);
        const finalStream = new MediaStream();
        finalStream.addTrack(canvasStream.getVideoTracks()[0]);

        let hasAudioTrack = false;
        if (state.selectedAudioUrl) {
            initGlobalAudioContext();
            DOM.bgmAudioPlayer.muted = false; 
            DOM.bgmAudioPlayer.currentTime = 0;
            await DOM.bgmAudioPlayer.play().catch(e => console.log(e)); 
            
            const audioTrackStream = DOM.bgmAudioPlayer.captureStream ? DOM.bgmAudioPlayer.captureStream() : DOM.bgmAudioPlayer.mozCaptureStream ? DOM.bgmAudioPlayer.mozCaptureStream() : null;
            if (audioTrackStream && audioTrackStream.getAudioTracks().length > 0) {
                finalStream.addTrack(audioTrackStream.getAudioTracks()[0]);
                hasAudioTrack = true;
            }
        } else {
            const nativeAudioStream = DOM.activeVid.captureStream ? DOM.activeVid.captureStream() : DOM.activeVid.mozCaptureStream ? DOM.activeVid.mozCaptureStream() : null;
            if (nativeAudioStream && nativeAudioStream.getAudioTracks().length > 0) {
                finalStream.addTrack(nativeAudioStream.getAudioTracks()[0]);
                hasAudioTrack = true;
            }
        }

        let ext = '.mp4';
        let options = { mimeType: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2' };
        
        if (!MediaRecorder.isTypeSupported(options.mimeType)) {
            options = { mimeType: 'video/webm;codecs=h264,aac' }; 
        }
        if (!MediaRecorder.isTypeSupported(options.mimeType)) {
            options = { mimeType: 'video/webm;codecs=vp8,opus' }; ext = '.webm';
        }
        if (!MediaRecorder.isTypeSupported(options.mimeType)) {
            options = { mimeType: 'video/webm' }; ext = '.webm';
        }

        const recorder = new MediaRecorder(finalStream, options);
        const chunks = [];
        recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };
        
        recorder.onstop = () => {
            const finalBlob = new Blob(chunks, { type: options.mimeType });
            state.lastRenderedBlob = finalBlob; 
            
            const finalUrl = URL.createObjectURL(finalBlob);
            const a = document.createElement("a");
            a.href = finalUrl;
            a.download = `Hudko_Studio_${Date.now()}${ext}`;
            document.body.appendChild(a); 
            a.click(); 
            document.body.removeChild(a);
            
            DOM.activeVid.pause(); 
            DOM.bgmAudioPlayer.pause();
            DOM.activeVid.currentTime = 0; 
            DOM.activeVid.play();
            if (state.selectedAudioUrl) DOM.bgmAudioPlayer.play().catch(()=>{});
        };

        DOM.activeVid.currentTime = 0;
        DOM.activeVid.play();
        recorder.start();

        function drawFrame() {
            if (DOM.activeVid.paused || DOM.activeVid.ended || recorder.state !== "recording") {
                if(recorder.state === "recording") recorder.stop();
                return;
            }
            
            let baseLutString = LUT_PRESETS[state.currentLUT] || '';
            let gradingString = `brightness(${state.gradingSettings.brightness}%) contrast(${state.gradingSettings.contrast}%) saturate(${state.gradingSettings.saturate}%) hue-rotate(${state.gradingSettings.hueRotate}deg) sepia(${state.gradingSettings.sepia}%) blur(${state.gradingSettings.blur}px) invert(${state.gradingSettings.invert}%)`.trim();
            exportCtx.filter = `${baseLutString} ${gradingString}`.trim();
            exportCtx.drawImage(DOM.activeVid, 0, 0, exportCanvas.width, exportCanvas.height);
            exportCtx.filter = "none"; 

            if (state.overlaySettings.vignette) {
                let grd = exportCtx.createRadialGradient(exportCanvas.width/2, exportCanvas.height/2, exportCanvas.width*0.3, exportCanvas.width/2, exportCanvas.height/2, exportCanvas.width*0.9);
                grd.addColorStop(0, "transparent"); grd.addColorStop(1, "rgba(0,0,0,0.85)");
                exportCtx.fillStyle = grd; exportCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
            }
            if (state.overlaySettings.letterbox) {
                exportCtx.fillStyle = "black";
                exportCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height * 0.08);
                exportCtx.fillRect(0, exportCanvas.height * 0.92, exportCanvas.width, exportCanvas.height * 0.08);
            }
            if (state.overlaySettings.neon) {
                exportCtx.strokeStyle = "#00fff2"; exportCtx.lineWidth = 14; exportCtx.strokeRect(0, 0, exportCanvas.width, exportCanvas.height);
            }

            if (state.currentFrame === 'f-cinema-1') {
                exportCtx.strokeStyle = "black"; exportCtx.lineWidth = 50; exportCtx.strokeRect(0, 0, exportCanvas.width, exportCanvas.height);
            } else if (state.currentFrame === 'f-cinema-2') {
                exportCtx.strokeStyle = "white"; exportCtx.lineWidth = 30; exportCtx.strokeRect(0, 0, exportCanvas.width, exportCanvas.height);
            } else if (state.currentFrame === 'f-cinema-3') {
                exportCtx.strokeStyle = "#ffaa00"; exportCtx.lineWidth = 24; exportCtx.strokeRect(0, 0, exportCanvas.width, exportCanvas.height);
            }

            let subtitleText = DOM.captionBox.innerText;
            if (subtitleText && subtitleText !== "ಮಾಸ್ಟರ್ ಎಡಿಟ್ ಶುರುಮಾಡಿ... 🎶") {
                exportCtx.fillStyle = "rgba(0, 0, 0, 0.6)";
                exportCtx.fillRect(20, exportCanvas.height - 120, exportCanvas.width - 40, 60);
                exportCtx.fillStyle = "#ffffff";
                exportCtx.font = "bold 24px sans-serif";
                exportCtx.textAlign = "center";
                exportCtx.fillText(subtitleText, exportCanvas.width / 2, exportCanvas.height - 80);
            }

            requestAnimationFrame(drawFrame);
        }
        drawFrame();
        
        let vidDuration = DOM.activeVid.duration && isFinite(DOM.activeVid.duration) && DOM.activeVid.duration > 0 ? DOM.activeVid.duration : 10;
        setTimeout(() => {
            if(recorder.state === "recording") recorder.stop();
        }, vidDuration * 1000);

    } catch (err) {
        alert("ಸೇವ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗುತ್ತಿಲ್ಲ: " + err.message);
    }
}

export async function triggerDirectFileShare() {
    if (!DOM.activeVid.src) return alert("ಶೇರ್ ಮಾಡಲು ಯಾವುದೇ ವಿಡಿಯೋ ಇಲ್ಲ!");

    try {
        let blobToShare = state.lastRenderedBlob || state.activeLocalVideoFile;
        
        if (!blobToShare) {
            if (state.globalReelsFeed[state.currentFeedIndex]) {
               if (navigator.share) {
                   await navigator.share({
                      title: 'Hudko Studio',
                      text: DOM.captionBox.innerText,
                      url: state.globalReelsFeed[state.currentFeedIndex].url
                   });
                   return;
               } else {
                   navigator.clipboard.writeText(state.globalReelsFeed[state.currentFeedIndex].url);
                   alert("ಲಿಂಕ್ ಕಾಪಿ ಮಾಡಲಾಗಿದೆ!");
                   return;
               }
            }
            alert("ದಯವಿಟ್ಟು ಮೊದಲು 💾 Save ಬಟನ್ ಕ್ಲಿಕ್ ಮಾಡಿ ಗ್ಯಾಲರಿ ಫೈಲ್ ರೆಡಿ ಮಾಡಿ!");
            return;
        }

        let ext = blobToShare.type.includes('webm') ? '.webm' : '.mp4';
        const fileToShare = new File([blobToShare], `Hudko_Reel_${Date.now()}${ext}`, { type: blobToShare.type });
        
        if (navigator.canShare && navigator.canShare({ files: [fileToShare] })) {
            await navigator.share({
                files: [fileToShare],
                title: 'Hudko Reels Max',
                text: DOM.captionBox.innerText
            });
        } else {
            alert("ಡೈರೆಕ್ಟ್ ವಾಟ್ಸಾಪ್ಪ ಶೇರ್ ಸಪೋರ್ಟ್ ಆಗ್ತಿಲ್ಲ, ಮೊದಲು ವಿಡಿಯೋವನ್ನು 💾 Save ಮಾಡಿ ನಂತರ ಗ್ಯಾಲರಿಯಿಂದ ಕಳುಹಿಸಿ.");
        }
    } catch (err) {
        console.log("ಶೇರಿಂಗ್ ಫೇಲ್ ಆಗಿದೆ: ", err);
    }
}
