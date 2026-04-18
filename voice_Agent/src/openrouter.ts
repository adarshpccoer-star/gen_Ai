import dotenv from "dotenv"
dotenv.config()


const key ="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"
export async function askLLM(prompt: string) {
    const systemPrompt = `You are an AI Coding Agent. 
    When the user asks to create an app, you must return the code using this EXACT format for every file:

    FILE: filename.extension
    CONTENT:
    [code here]
    END_FILE

    Do not write explanations, just the file blocks.`;

    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`, // Ensure this is set!
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            model: "google/gemma-4-26b-a4b-it:free",
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: prompt }
            ]
        })
    });

    const data = await res.json();

    // Debugging: If this is undefined, it will throw the error you saw earlier
    if (!data.choices || data.choices.length === 0) {
        console.error("API Error:", data);
        throw new Error("No response from AI");
    }

    return data.choices[0].message.content;
}