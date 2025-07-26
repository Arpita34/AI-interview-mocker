import { GoogleGenerativeAI,
    HarmCategory,
  HarmBlockThreshold
 } from "@google/generative-ai";
 //import dotenv from "dotenv";

 //dotenv.config();

// async function main() {

 
  const generationConfig = {
    temperature: 0.7,
    topK: 40,
    topP: 1,
    maxOutputTokens: 2048,
  };

  

 

  const safetySettings = [
{

category: HarmCategory.HARM_CATEGORY_HARASSMENT,
threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,

},
{
category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
},
{
category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
},
{
category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,

}
]
   
 // export async function getInterviewQuestions(prompt) {

export async function getInterviewQuestions(promptText) {
  const OPENROUTER_API_KEY = process.env.NEXT_PUBLIC_OPENROUTER_API_KEY;
  const SITE_URL = "https://localhost:3000"; // Replace with your real URL
  const SITE_NAME = "AI Interview Mocker";

  const payload = {
    model: "google/gemini-2.0-flash-exp:free",
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `${promptText}
Please give me ${process.env.NEXT_PUBLIC_INTERVIEW_QUESTION_COUNT || 5} interview questions with answers in JSON format. Each item should have "question" and "answer" fields.`,
          },
        ],
      },
    ],
  };

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        "HTTP-Referer": SITE_URL,
        "X-Title": SITE_NAME,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

     if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Error: ${response.status} - ${errorText}`);
    }
    const data = await response.json();
    return data.choices?.[0]?.message?.content || "No response received.";
  } catch (error) {
    console.error("Error fetching interview questions:", error);
    return "Something went wrong while generating questions.";
  }
}

export async function getFeedbackFromAnswer(feedbackPrompt) {
  const OPENROUTER_API_KEY = process.env.NEXT_PUBLIC_OPENROUTER_API_KEY;
  const SITE_URL = "https://localhost:3000"; // Replace with real domain
  const SITE_NAME = "AI Interview Mocker";

  const payload = {
    model: "google/gemini-2.0-flash-exp:free",
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `${feedbackPrompt}

Please respond ONLY in this valid JSON format:

\`\`\`json
{
  "rating": 8,
  "feedback": "Your answer is mostly correct, but you should add more real-life examples and elaborate technical terms."
}
\`\`\`
`,
          },
        ],
      },
    ],
  };

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        "HTTP-Referer": SITE_URL,
        "X-Title": SITE_NAME,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || "No response received.";
  } catch (error) {
    console.error("Error generating feedback:", error);
    return "Something went wrong while generating feedback.";
  }
}


