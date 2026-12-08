
async function generate() {
    const text = document.getElementById("text").value.trim();
    const voice = document.getElementById("voice").value;
    const audio = document.getElementById("audio");

    if (!text) {
        alert("Please enter some text!");
        return;
    }

    try {
        const response = await fetch(
            "https://aws-polly-text-to-speech.onrender.com/speak",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ text, voice })
            }
        );

        if (!response.ok) {
            throw new Error("Speech generation failed: " + response.status);
        }

        const blob = await response.blob();
        const audioURL = URL.createObjectURL(blob);

        audio.src = audioURL;
        audio.load();
        await audio.play();

    } catch (error) {
        console.error("Error:", error);
        alert("Unable to generate speech. Please try again.");
    }
}
