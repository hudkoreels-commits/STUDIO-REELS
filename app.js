import { initAuthListeners } from "./auth.js";
import { initReelsEngine } from "./reels.js";
import { initUploadListeners } from "./upload.js";
import { initStudioPanelEngine } from "./editor.js";

window.addEventListener("error", (e) => {
    alert("ERROR: " + e.message);
});

document.addEventListener("DOMContentLoaded", () => {

    alert("APP START");

    try {
        initAuthListeners();
        alert("AUTH OK");
    } catch(err) {
        alert("AUTH ERROR");
    }

    try {
        initReelsEngine();
        alert("REELS OK");
    } catch(err) {
        alert("REELS ERROR");
    }

    try {
        initUploadListeners();
        alert("UPLOAD OK");
    } catch(err) {
        alert("UPLOAD ERROR");
    }

    try {
        initStudioPanelEngine();
        alert("EDITOR OK");
    } catch(err) {
        alert("EDITOR ERROR");
    }

});