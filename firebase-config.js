{ getAuth } from "firebase/auth";
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBrIfvSTnxqkFKI-Cqagp6W5wbAByVvhK4",
  authDomain: "tradehub-5ab31.firebaseapp.com",
  projectId: "tradehub-5ab31",
  storageBucket: "tradehub-5ab31.firebasestorage.app",
  messagingSenderId: "338352071910",
  appId: "1:338352071910:web:da16d81781bc049e338727",
  measurementId: "G-CZGEMSM4RH"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const auth = getAuth(app);