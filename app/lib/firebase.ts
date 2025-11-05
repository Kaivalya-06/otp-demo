import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
    apiKey: "AIzaSyCAx-DQWZyfiUVxWzQG3NFdsxNMa8M9VPI",
    authDomain: "otp-firebase-demo-b13e0.firebaseapp.com",
    projectId: "otp-firebase-demo-b13e0",
    storageBucket: "otp-firebase-demo-b13e0.appspot.com", // ✅ fix here
    messagingSenderId: "786817073907",
    appId: "1:786817073907:web:a4b6e967de2d8897596d86",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
