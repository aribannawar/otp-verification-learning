require("dotenv").config();

const express = require("express");
const nodemailer = require("nodemailer");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const crypto = require("crypto");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const path = require("path");

app.get("/verify", (req, res) => {
    res.sendFile(path.join(__dirname, "verify.html"));
});
// Validate configuration
const required = [
    "SMTP_HOST",
    "SMTP_USER",
    "SMTP_PASS",
    "FROM_EMAIL",
    "OTP_PEPPER"
];

for (const key of required) {
    if (!process.env[key]) {
        throw new Error(`Missing environment variable: ${key}`);
    }
}

app.use(helmet());
app.use(express.json({ limit: "10kb" }));

// Limit requests by IP
const requestLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false
});

app.use("/api/otp", requestLimiter);

// SMTP transporter
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

// Temporary development storage
const otpStore = new Map();
const resendCooldown = new Map();

const OTP_EXPIRY = 5 * 60 * 1000;
const RESEND_DELAY = 60 * 1000;
const MAX_ATTEMPTS = 5;

function hashOTP(email, otp) {
    return crypto
        .createHmac("sha256", process.env.OTP_PEPPER)
        .update(`${email}:${otp}`)
        .digest();
}

function validEmail(email) {
    return typeof email === "string" &&
        email.length <= 254 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Request OTP
app.post("/api/otp/request", async (req, res) => {
    const email = typeof req.body.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    if (!validEmail(email)) {
        return res.status(400).json({
            success: false,
            message: "Enter a valid email address."
        });
    }

    const now = Date.now();
    const lastRequest = resendCooldown.get(email) || 0;

    if (now - lastRequest < RESEND_DELAY) {
        return res.status(429).json({
            success: false,
            message: "Please wait before requesting another code."
        });
    }

    // Generate a cryptographically secure six-digit OTP
    const otp = crypto.randomInt(100000, 1000000).toString();

    // Store only its HMAC, not the plaintext code
    otpStore.set(email, {
        hash: hashOTP(email, otp),
        expiresAt: now + OTP_EXPIRY,
        attempts: 0
    });

    resendCooldown.set(email, now);

    try {
        await transporter.sendMail({
            from: process.env.FROM_EMAIL,
            to: email,
            subject: "Two step verification request",
            text: `Your verification code is ${otp}. It expires in 5 minutes. Do not share this code with anyone.`,
            html: `
                <div style="font-family:Arial,sans-serif">
                    <h2>Two step verification</h2>
                    <p>Your verification code is:</p>
                    <h1 style="letter-spacing:8px">${otp}</h1>
                    <p>This code expires in 5 minutes.</p>
                    <p>If you did not request this code, ignore this email.</p>
                </div>
            `
        });

        console.log("[OTP] Verification email sent.");

        return res.json({
            success: true,
            message: "Verification code sent to your email."
        });

    } catch (error) {
        otpStore.delete(email);
        resendCooldown.delete(email);

        console.error("[EMAIL] Delivery failed:", error.message);

        return res.status(503).json({
            success: false,
            message: "Email delivery failed. Please try again later."
        });
    }
});

// Verify OTP
app.post("/api/otp/verify", (req, res) => {
    const email = typeof req.body.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    const code = typeof req.body.code === "string"
        ? req.body.code
        : "";

    if (!validEmail(email) || !/^\d{6}$/.test(code)) {
        return res.status(400).json({
            success: false,
            message: "Invalid verification request."
        });
    }

    const record = otpStore.get(email);

    if (!record) {
        return res.status(400).json({
            success: false,
            message: "No active verification code."
        });
    }

    if (Date.now() > record.expiresAt) {
        otpStore.delete(email);

        return res.status(400).json({
            success: false,
            message: "Verification code expired."
        });
    }

    if (record.attempts >= MAX_ATTEMPTS) {
        otpStore.delete(email);

        return res.status(429).json({
            success: false,
            message: "Too many incorrect attempts."
        });
    }

    record.attempts++;

    const submittedHash = hashOTP(email, code);

    const matched = crypto.timingSafeEqual(
        record.hash,
        submittedHash
    );

    if (!matched) {
        if (record.attempts >= MAX_ATTEMPTS) {
            otpStore.delete(email);
        }

        return res.status(400).json({
            success: false,
            message: "Code not matched."
        });
    }

    // One-time use
    otpStore.delete(email);

    console.log("[OTP] Email verification completed.");

    return res.json({
        success: true,
        verified: true,
        message: "Verification completed successfully."
    });
});

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        status: "running",
        service: "Email Verification API"
    });
});

app.listen(PORT, "127.0.0.1", () => {
    console.log("--------------------------------");
    console.log(" Email Verification Server");
    console.log("--------------------------------");
    console.log(`Server: http://127.0.0.1:${PORT}`);
    console.log("Status: Running");
});
