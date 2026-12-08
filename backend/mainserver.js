
const express = require("express");
const AWS = require("aws-sdk");
const cors = require("cors");

const app = express();

// Middleware
app.use(express.json());

app.use(cors({
    origin: [
        "http://localhost:3000",
        "aws-polly-text-to-speech-frontend.vercel.app"
    ],
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"]
}));

// AWS Configuration
AWS.config.update({
    region: process.env.AWS_REGION || "ap-south-1"
});

const polly = new AWS.Polly();

// Health Check
app.get("/", (req, res) => {
    res.status(200).send("AWS Polly API is running!");
});

// Text-to-Speech API
app.post("/speak", async (req, res) => {
    try {
        const { text, voice } = req.body;

        // Validation
        if (!text || !voice) {
            return res.status(400).json({
                success: false,
                message: "Text and voice are required"
            });
        }

        const params = {
            Text: text,
            OutputFormat: "mp3",
            VoiceId: voice
        };

        // Generate Speech
        const data = await polly.synthesizeSpeech(params).promise();

        // Send Audio Response
        res.set({
            "Content-Type": "audio/mpeg",
            "Content-Disposition": "inline; filename=speech.mp3"
        });

        res.send(data.AudioStream);

    } catch (error) {
        console.error("AWS Polly Error:", error);

        res.status(500).json({
            success: false,
            message: "Speech generation failed",
            error: error.message
        });
    }
});

// Render Port Configuration
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`AWS Polly server running on port ${PORT}`);
});
