import { auth } from "./firebase-config.js";
import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";

// 1. Recaptcha setup karein
window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
  'size': 'normal',
  'callback': (response) => {
    // reCAPTCHA solved
  }
});

// 2. OTP Bhejne ka function
const sendOTP = () => {
    const phoneNumber = document.getElementById("phone-number").value;
    const appVerifier = window.recaptchaVerifier;

    signInWithPhoneNumber(auth, phoneNumber, appVerifier)
        .then((confirmationResult) => {
            window.confirmationResult = confirmationResult;
            alert("OTP bhej diya gaya hai!");
        }).catch((error) => {
            console.error("Error:", error);
            alert("OTP nahi gaya: " + error.message);
        });
};

// 3. OTP Verify karne ka function
const verifyOTP = () => {
    const code = document.getElementById("otp-code").value;
    window.confirmationResult.confirm(code).then((result) => {
        const user = result.user;
        alert("Login Successful! User ID: " + user.uid);
    }).catch((error) => {
        alert("Wrong OTP! Dobara try karein.");
    });
};

// Buttons ko functions se connect karein
document.getElementById("send-otp-btn").onclick = sendOTP;
document.getElementById("verify-otp-btn").onclick = verifyOTP;