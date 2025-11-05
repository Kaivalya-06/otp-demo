"use client";

import { useState } from "react";
import { auth } from "../lib/firebase";
import {
    RecaptchaVerifier,
    signInWithPhoneNumber,
    ConfirmationResult,
} from "firebase/auth";

declare global {
    interface Window {
        recaptchaVerifier: RecaptchaVerifier;
        confirmationResult: ConfirmationResult;
    }
}

export default function FirebaseOTP() {
    const [phone, setPhone] = useState("");
    const [otp, setOtp] = useState("");
    const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
    const [msg, setMsg] = useState("");

    const setupCaptcha = () => {
        if (typeof window === "undefined") return;

        // 🧹 Clear any existing reCAPTCHA instance (avoid duplicates)
        if (window.recaptchaVerifier) {
            try {
                window.recaptchaVerifier.clear();
            } catch (e) {
                console.warn("⚠️ No previous reCAPTCHA to clear.");
            }
        }

        // ✅ Create invisible reCAPTCHA verifier
        window.recaptchaVerifier = new RecaptchaVerifier(
            auth,
            "recaptcha-container",
            {
                size: "invisible", // 👈 Makes reCAPTCHA invisible
                callback: (response: any) => {
                    console.log("✅ reCAPTCHA verified:", response);
                },
                "expired-callback": () => {
                    console.warn("⚠️ reCAPTCHA expired. Please try again.");
                },
            }
        );
    };

    const sendOtp = async () => {
        try {
            setMsg("⏳ Sending OTP...");
            setupCaptcha();

            const formattedPhone = phone.startsWith("+") ? phone : `+91${phone}`;

            const confirmationResult = await signInWithPhoneNumber(
                auth,
                formattedPhone,
                window.recaptchaVerifier
            );

            window.confirmationResult = confirmationResult;
            setConfirmation(confirmationResult);
            setMsg("✅ OTP sent successfully!");
        } catch (err: any) {
            console.error("Send OTP Error:", err);

            if (err.code === "auth/too-many-requests") {
                setMsg("⚠️ Too many requests. Please wait a few minutes before retrying.");
            } else if (err.code === "auth/invalid-phone-number") {
                setMsg("⚠️ Invalid phone number format. Please check and try again.");
            } else {
                setMsg("❌ Failed to send OTP: " + err.message);
            }
        }
    };

    const verifyOtp = async () => {
        try {
            if (!confirmation) {
                setMsg("⚠️ Please send OTP first.");
                return;
            }

            await confirmation.confirm(otp);
            setMsg("🎉 OTP verified successfully!");
        } catch (err: any) {
            console.error("Verify OTP Error:", err);
            setMsg("❌ Invalid OTP or verification failed.");
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
            <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-sm">
                <h2 className="text-2xl font-bold mb-4 text-center">
                    Firebase OTP Verification
                </h2>

                <input
                    type="tel"
                    placeholder="Enter phone number (e.g. 9876543210)"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="border border-gray-300 w-full p-2 rounded mb-3"
                />

                <button
                    onClick={sendOtp}
                    className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition mb-3"
                >
                    Send OTP
                </button>

                <input
                    type="text"
                    placeholder="Enter OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="border border-gray-300 w-full p-2 rounded mb-3"
                />

                <button
                    onClick={verifyOtp}
                    className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 transition"
                >
                    Verify OTP
                </button>

                <p className="text-center mt-4 text-gray-700">{msg}</p>

                {/* 👇 Required even if invisible */}
                <div id="recaptcha-container"></div>
            </div>
        </div>
    );
}
