import { TranslateClient, TranslateTextCommand } from "@aws-sdk/client-translate";

// Initialize the Translate Client using AWS Academy credentials
const translateClient = new TranslateClient({
  region: import.meta.env.VITE_AWS_REGION,
  credentials: {
    accessKeyId: import.meta.env.VITE_AWS_ACCESS_KEY_ID,
    secretAccessKey: import.meta.env.VITE_AWS_SECRET_ACCESS_KEY,
    sessionToken: import.meta.env.VITE_AWS_SESSION_TOKEN
  }
});

/**
 * Translates text using Amazon Translate
 * @param {string} text - The text to translate
 * @param {string} targetLanguageCode - The language code to translate into (e.g., 'hi' for Hindi, 'mr' for Marathi)
 * @returns {Promise<string>} - The translated text
 */
export const translateText = async (text, targetLanguageCode = "hi") => {
  try {
    const command = new TranslateTextCommand({
      Text: text,
      SourceLanguageCode: "auto", // Automatically detect English/other languages
      TargetLanguageCode: targetLanguageCode,
    });

    const response = await translateClient.send(command);
    return response.TranslatedText;
  } catch (error) {
    console.error("❌ Amazon Translate Error:", error);
    return "Translation failed. Please try again.";
  }
};
