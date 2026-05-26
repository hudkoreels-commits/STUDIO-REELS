import { db, collection, getDocs, query, orderBy, doc, updateDoc, arrayUnion } from "./firebase.js";
import { state, DOM } from "./utils.js";
import { applyMasterCinematicEngine } from "./effects.js";
import { triggerLocalGallerySave, triggerDirectFileShare } from "./editor.js";

export function initReelsEngine() {
    const videoPlaybackObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const videoEl = entry.target;
            if (entry.isIntersecting) {
                videoEl.play().catch(() => {
                    videoEl.muted = true; 
                    videoEl.play();
                });
                if (state.selectedAudioUrl && videoEl.id === 'v') {
                    DOM.bgmAudioPlayer.play().catch(()=>{});
                }
            } else {
                videoEl.pause();
                if (videoEl.id === 'v') DOM.bgmAudioPlayer.pause();
            }
        });
    }, { threshold: 0.6 });

    document.querySelectorAll('video').forEach(vid => videoPlaybackObserver.observe(vid));

    DOM.activeVid.addEventListener('timeupdate', () => {
        if(!DOM.activeVid.duration) return; 
        DOM.progressBar.style.width = ((DOM.activeVid.currentTime / DOM.activeVid.duration) * 100) + "%";
    });

    let lastTapTime = 0; 
    let touchstartY = 0; 
    let touchendY = 0;

    DOM.reelsContainer.addEventListener('touchstart', e => { 
        touchstartY = e.changedTouches[0].screenY; 
    });

    DOM.reelsContainer.addEventListener('touchend', e => {
        touchendY = e.changedTouches[0].screenY; 
        let currentTime = new Date().getTime(); 
        let tapLength = currentTime - lastTapTime;
        
        if (Math.abs(touchendY - touchstartY) > 40) {
            if (state.globalReelsFeed.length === 0) return;
            if (touchendY < touchstartY) { 
                state.currentFeedIndex = (state.currentFeedIndex + 1) % state.globalReelsFeed.length; 
                renderReelFromFeed(state.globalReelsFeed[state.currentFeedIndex]); 
            } else { 
                state.currentFeedIndex = (state.currentFeedIndex - 1 + state.globalReelsFeed.length) % state.globalReelsFeed.length; 
                renderReelFromFeed(state.globalReelsFeed[state.currentFeedIndex]); 
            }
            lastTapTime = 0; 
            return;
        }
        if (tapLength < 300 && tapLength > 0) { 
            triggerSocialAction('like'); 
            e.preventDefault(); 
        } else { 
            setTimeout(() => { 
                if (currentTime - lastTapTime >= 300 && Math.abs(touchendY - touchstartY) < 10) togglePlayPause(); 
            }, 300); 
        }
        lastTapTime = currentTime;
    });

    document.getElementById("saveEngagementBtn")?.addEventListener("click", triggerLocalGallerySave);
    document.getElementById("likeEngagementBtn")?.addEventListener("click", () => triggerSocialAction('like'));
    document.getElementById("commentEngagementBtn")?.addEventListener("click", () => triggerSocialAction('comment'));
    document.getElementById("shareEngagementBtn")?.addEventListener("click", triggerDirectFileShare);
}

export async function loadGlobalReelsFeed() {
    try {
        const q = query(collection(db, "reels"), orderBy("timestamp", "desc"));
        const querySnapshot = await getDocs(q); 
        state.globalReelsFeed = []; 
        querySnapshot.forEach((doc) => { 
            let data = doc.data(); 
            data.id = doc.id; 
            state.globalReelsFeed.push(data); 
        });
        if(state.globalReelsFeed.length > 0) renderReelFromFeed(state.globalReelsFeed[state.currentFeedIndex]);
    } catch (err) { console.error(err); }
}

export function renderReelFromFeed(reelData) {
    if(!reelData) return; 
    DOM.activeVid.src = reelData.url;
    state.activeLocalVideoFile = null; 
    state.lastRenderedBlob = null; 

    DOM.uploaderTag.innerText = reelData.uploader ? `@${reelData.uploader}` : "@anonymous";
    DOM.captionBox.innerText = reelData.subtitle || "...";
    DOM.audioTag.innerHTML = `<i class="material-icons" style="font-size:14px">music_note</i> ` + (reelData.audioTrackName || "Original Sound");

    if(reelData.audioTrackUrl) { 
        state.selectedAudioUrl = reelData.audioTrackUrl;
        state.selectedAudioName = reelData.audioTrackName || "Original Sound";
        DOM.bgmAudioPlayer.src = reelData.audioTrackUrl; 
        DOM.bgmAudioPlayer.currentTime = 0; 
        DOM.bgmAudioPlayer.muted = false;
        DOM.bgmAudioPlayer.play().catch(() => { 
            DOM.bgmAudioPlayer.muted = true; 
            DOM.bgmAudioPlayer.play(); 
        }); 
        DOM.activeVid.muted = true; 
    } else { 
        state.selectedAudioUrl = "";
        DOM.bgmAudioPlayer.pause(); 
        DOM.activeVid.muted = false; 
    }
    
    DOM.activeVid.className = reelData.motionClass || "fx-none";
    DOM.activeVid.playbackRate = reelData.speed || 1.0;
    state.currentFrame = reelData.framePresetId || 'none';
    state.currentLUT = reelData.lutPreset || 'f-none';

    state.gradingSettings.brightness = reelData.bright || 100;
    state.gradingSettings.contrast = reelData.cont || 100;
    state.gradingSettings.saturate = reelData.sat || 100;
    state.gradingSettings.hueRotate = reelData.hue || 0;
    state.gradingSettings.blur = reelData.blur || 0;
    state.gradingSettings.sepia = reelData.sepia || 0;
    state.gradingSettings.invert = reelData.invert || 0;
    state.overlaySettings = reelData.overlaysMap || { vignette: false, grain: false, letterbox: false, neon: false, leak: false, grid: false, cyber: false };

    applyMasterCinematicEngine();
}

export function togglePlayPause() {
    let indicator = DOM.playIndicator;
    if(DOM.activeVid.paused) { 
        DOM.activeVid.play(); 
        DOM.bgmAudioPlayer.play().catch(()=>{}); 
        indicator.innerText = "▶️"; 
    } else { 
        DOM.activeVid.pause(); 
        DOM.bgmAudioPlayer.pause(); 
        indicator.innerText = "⏸️"; 
    }
    indicator.style.opacity = "1"; 
    setTimeout(() => { indicator.style.opacity = "0"; }, 600);
}

export async function triggerSocialAction(action) {
    if(state.globalReelsFeed.length === 0) return;
    let currentReel = state.globalReelsFeed[state.currentFeedIndex]; 
    const reelRef = doc(db, "reels", currentReel.id);
    if (action === 'like') {
        await updateDoc(reelRef, { likes: arrayUnion(state.currentUser ? state.currentUser.email : "guest") });
        DOM.countLike.innerText = parseInt(DOM.countLike.innerText) + 1;
    } else if (action === 'comment') {
        let commentText = prompt("ನಿಮ್ಮ ಕಾಮೆಂಟ್:"); 
        if(!commentText) return;
        await updateDoc(reelRef, { comments: arrayUnion({ user: state.currentUser ? state.currentUser.email : "Guest", text: commentText }) });
        DOM.countComment.innerText = parseInt(DOM.countComment.innerText) + 1;
    }
}
