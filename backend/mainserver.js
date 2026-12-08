
const express = require("express");
const AWS = require("aws-sdk");
const cors = require("cors");

const app = express();

// CORS Configuration - MUST be before routes
const corsOptions = {
    origin: [
        "http://localhost:3000",
        "https://aws-polly-text-to-speech-frontend.vercel.app"
    ],
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"]
};

app.use(cors(corsOptions));

// Handle preflight requests
app.options("/speak", cors(corsOptions));

app.use(express.json());

// AWS Configuration
AWS.config.update({
    region: process.env.AWS_REGION || "ap-south-1"
});

const polly = new AWS.Polly();

// Health Check
app.get("/", (req, res) => {
    res.send("AWS Polly API is running!");
});

// Text-to-Speech
app.post("/speak", async (req, res) => {
    try {
        const { text, voice } = req.body;

        if (!text || !voice) {
            return res.status(400).json({
                error: "Text and voice are required"
            });
        }

        const params = {
            Text: text,
            OutputFormat: "mp3",
            VoiceId: voice
        };

        const data = await polly.synthesizeSpeech(params).promise();

        res.set({
            "Content-Type": "audio/mpeg"
        });

        res.send(data.AudioStream);

    } catch (error) {
        console.error("AWS Polly Error:", error);

        res.status(500).json({
            error: "Speech generation failed"
        });
    }
});

// Render Port
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`AWS Polly server running on port ${PORT}`);
});
