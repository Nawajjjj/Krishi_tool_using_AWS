import { PollyClient, SynthesizeSpeechCommand } from "@aws-sdk/client-polly";

// Initialize the Polly Client using AWS Academy credentials
const pollyClient = new PollyClient({
  region: import.meta.env.VITE_AWS_REGION,
  credentials: {
    accessKeyId: import.meta.env.VITE_AWS_ACCESS_KEY_ID,
    secretAccessKey: import.meta.env.VITE_AWS_SECRET_ACCESS_KEY,
    sessionToken: import.meta.env.VITE_AWS_SESSION_TOKEN
  }
});

/**
 * Converts text to speech using Amazon Polly and plays it in the browser
 * @param {string} text - The text to synthesize
 * @param {string} languageCode - 'en-IN' for Indian English, 'hi-IN' for Hindi
 * @param {string} voiceId - 'Aditi' or 'Raveena' (Indian voices)
 */
export const playAudioWithPolly = async (text, languageCode = "en-IN", voiceId = "Aditi") => {
  try {
    const command = new SynthesizeSpeechCommand({
      Engine: "standard", 
      LanguageCode: languageCode,
      Text: text,
      OutputFormat: "mp3",
      VoiceId: voiceId,
    });

    const response = await pollyClient.send(command);
    
    // AWS SDK v3 streams handling in browser
    const byteArray = await response.AudioStream.transformToByteArray();
    const blob = new Blob([byteArray], { type: "audio/mp3" });
    const url = URL.createObjectURL(blob);
    
    const audio = new Audio(url);
    audio.play();
    
    return true;
  } catch (error) {
    console.error("❌ Amazon Polly Error:", error);
    return false;
  }
};
