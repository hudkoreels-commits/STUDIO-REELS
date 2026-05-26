import { auth, signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, signOut } from "./firebase.js";
import { state, DOM } from "./utils.js";
import { loadGlobalReelsFeed } from "./reels.js";

export function initAuthListeners() {
    document.getElementById("loginBtn")?.addEventListener("click", loginWithEmail);
    document.getElementById("signupBtn")?.addEventListener("click", signUpWithEmail);
    document.getElementById("logoutEngagementBtn")?.addEventListener("click", logoutApp);

    onAuthStateChanged(auth, (user) => {
        if (user) { 
            state.currentUser = user; 
            DOM.authScreen.style.display = "none"; 
            DOM.appContent.style.display = "block"; 
            loadGlobalReelsFeed(); 
        } else { 
            state.currentUser = null; 
            DOM.authScreen.style.display = "flex"; 
            DOM.appContent.style.display = "none"; 
            document.getElementById("emailInput").value = "";
            document.getElementById("passInput").value = "";
        }
    });
}

export async function loginWithEmail() {
    let email = document.getElementById("emailInput").value.trim(); 
    let pass = document.getElementById("passInput").value.trim();
    if(!email || !pass) return alert("ದಯವಿಟ್ಟು ಇಮೇಲ್ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ!");
    try { await signInWithEmailAndPassword(auth, email, pass); } catch (err) { alert(err.message); }
}

export async function signUpWithEmail() {
    let email = document.getElementById("emailInput").value.trim(); 
    let pass = document.getElementById("passInput").value.trim();
    if(!email || !pass) return alert("ದಯವಿಟ್ಟು ಇಮೇಲ್ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ!");
    try { await createUserWithEmailAndPassword(auth, email, pass); alert("ಅಕೌಂಟ್ ರೆಡಿಯಾಗಿದೆ!"); } catch (err) { alert(err.message); }
}

export function logoutApp() {
    signOut(auth);
}
