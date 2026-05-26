import { db, collection, addDoc } from "./firebase.js";
import { state, DOM } from "./utils.js";
import { loadGlobalReelsFeed } from "./reels.js";

export function initUploadListeners() {
    document.getElementById("galleryBtn")?.addEventListener("click", () => DOM.fileInput.click());
    
    DOM.fileInput.addEventListener("change", function() {
        let file = this.files[0]; 
        if(!file) return; 
        state.activeLocalVideoFile = file;
        state.lastRenderedBlob = null;
        DOM.bgmAudioPlayer.pause(); 
        DOM.activeVid.src = URL.createObjectURL(file); 
        DOM.activeVid.muted = false; 
        DOM.activeVid.play();
    });

    document.getElementById("exportBtn")?.addEventListener("click", exportCinematicVideo);
}

export async function exportCinematicVideo() {
    let fileToUpload = state.lastRenderedBlob || state.activeLocalVideoFile;
    if(!fileToUpload) return alert("ಮೊದಲು ಗ್ಯಾಲರಿಯಿಂದ ವಿಡಿಯೋ ಸೆಲೆಕ್ಟ್ ಮಾಡಿ ಅಥವಾ ಲೈವ್ ಕ್ಯಾಮ್ ಬಳಸಿ ರೆಕಾರ್ಡ್ ಮಾಡಿ!");
    let expBtn = document.getElementById("exportBtn"); 
    let originalText = expBtn.innerText;
    expBtn.innerText = "⏳ Uploading...";
    expBtn.disabled = true;

    try {
        const formData = new FormData();
        formData.append("file", fileToUpload);
        formData.append("upload_preset", "jncyejw0"); 

        let cloudinaryResponse = await fetch("https://api.cloudinary.com/v1_1/dtcrafztp/video/upload", {
            method: "POST",
            body: formData,
            credentials: "omit" 
        });

        let cloudinaryData = await cloudinaryResponse.json();
        if (cloudinaryData.error) throw new Error(cloudinaryData.error.message);

        let downloadUrl = cloudinaryData.secure_url; 
        if(!downloadUrl) throw new Error("Cloudinary ಅಪ್ಲೋಡ್ ಲಿಂಕ್ ಸಿಗುತ್ತಿಲ್ಲ!");

        await addDoc(collection(db, "reels"), {
            url: downloadUrl, 
            uploader: state.currentUser ? state.currentUser.email.split('@')[0] : "user",
            subtitle: DOM.captionBox.innerText, 
            audioTrackUrl: state.selectedAudioUrl, 
            audioTrackName: state.selectedAudioName,
            lutPreset: state.currentLUT, 
            motionClass: state.currentMotion, 
            framePresetId: state.currentFrame, 
            speed: state.currentSpeed, 
            overlaysMap: state.overlaySettings,
            bright: state.gradingSettings.brightness, 
            cont: state.gradingSettings.contrast, 
            sat: state.gradingSettings.saturate, 
            hue: state.gradingSettings.hueRotate, 
            blur: state.gradingSettings.blur, 
            sepia: state.gradingSettings.sepia, 
            invert: state.gradingSettings.invert,
            likes: [], 
            comments: [], 
            timestamp: Date.now()
        });

        alert("💥 ರೀಲ್ ಯಶಸ್ವಿಯಾಗಿ ಅಪ್ಲೋಡ್ ಮತ್ತು ಪಬ್ಲಿಶ್ ಆಗಿದೆ!"); 
        loadGlobalReelsFeed();
    } catch (err) { 
        alert("ಅಪ್ಲೋಡ್ ದೋಷ: " + err.message); 
    } finally { 
        expBtn.innerText = originalText; 
        expBtn.disabled = false;
    }
}
