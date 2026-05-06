import { useState, useEffect, useRef } from "react";
import { logToCloudWatch } from "../aws-cloudwatch";
import { translateText } from "../aws-translate";
import { playAudioWithPolly } from "../aws-polly";

const SYSTEM_PROMPT = `You are Krishi Sakhi, a smart agricultural assistant for a farming equipment rental platform. 
Keep your answers brief, professional, and directly related to farming equipment, crop seasons, and rental prices in India. 
Use markdown or basic text formatting. Do not use overly enthusiastic emojis.`;

function Chatbot() {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatWindowRef = useRef(null);
  
  // Format markdown-like text to HTML
  const formatText = (text) => {
    let formattedText = text;
    formattedText = formattedText.replace(/^### (.*$)/gim, '<h3 style="margin: 10px 0 5px 0;">$1</h3>');
    formattedText = formattedText.replace(/^## (.*$)/gim, '<h2 style="margin: 10px 0 5px 0;">$1</h2>');
    formattedText = formattedText.replace(/^# (.*$)/gim, '<h1 style="margin: 10px 0 5px 0;">$1</h1>');
    formattedText = formattedText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    formattedText = formattedText.replace(/\*(.*?)\*/g, '<em>$1</em>');
    formattedText = formattedText.replace(/\n/g, '<br>');
    return formattedText;
  };

  useEffect(() => {
    // Welcome Message
    const welcomeMsg = `Hello! I am Krishi Sakhi, your smart assistant powered by Gemini AI.<br>
    How can I help you with farming equipment, rentals, or crops today?`;
    
    setTimeout(() => {
      setMessages([{ id: Date.now(), text: welcomeMsg, sender: 'bot', isHtml: true, isWelcome: true }]);
    }, 500);
  }, []);

  useEffect(() => {
    if (chatWindowRef.current) {
      chatWindowRef.current.scrollTop = chatWindowRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const sendMessage = async () => {
    if (!inputValue.trim()) return;

    const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "AIzaSyBl8JlShMEF_lFNxeRboZi5-omW-z_tnCU";

    const userText = inputValue.trim();
    setInputValue("");
    
    setMessages(prev => [...prev, { id: Date.now(), text: userText, sender: 'user', isHtml: false }]);
    setIsTyping(true);

    try {
      // Filter out welcome message and any errors to avoid breaking Gemini API history rules
      const historyLog = messages
        .filter(msg => !msg.isWelcome && msg.sender !== 'error')
        .map(msg => ({
          role: msg.sender === "user" ? "user" : "model",
          parts: [{ text: msg.text.replace(/<br>/g, '\n') }]
        }));

      const requestBody = {
        systemInstruction: {
          role: "user",
          parts: [{ text: SYSTEM_PROMPT }]
        },
        contents: [
          ...historyLog,
          { role: "user", parts: [{ text: userText }] }
        ]
      };

      // Switching back to gemini-2.0-flash
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody)
      });

      const data = await response.json();
      setIsTyping(false);

      if (data.error) {
        setMessages(prev => [...prev, { id: Date.now(), text: `Error: ${data.error.message}`, sender: 'error', isHtml: false }]);
        return;
      }

      if (data.candidates && data.candidates[0].content.parts[0].text) {
        const botReply = data.candidates[0].content.parts[0].text;
        setMessages(prev => [...prev, { id: Date.now(), text: formatText(botReply), sender: 'bot', isHtml: true }]);
      }
    } catch (error) {
      console.error("Gemini API Error:", error);
      // Log the API crash instantly to AWS CloudWatch for DevOps to investigate!
      logToCloudWatch(`Chatbot Gemini AI Crash: ${error.message} \nStack: ${error.stack}`, "ERROR");
      
      setIsTyping(false);
      setMessages(prev => [...prev, { id: Date.now(), text: "Sorry, I couldn't process your request. Please try again later.", sender: 'error', isHtml: false }]);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  };

  const handleTranslate = async (msgId, text) => {
    // Only translate if it's a bot message and not already translating
    setMessages(prev => prev.map(m => m.id === msgId ? { ...m, isTranslating: true } : m));
    
    // Strip HTML before sending to AWS Translate (basic clean up)
    const rawText = text.replace(/<[^>]*>?/gm, '');
    const translatedText = await translateText(rawText, "hi"); // Translates to Hindi
    
    setMessages(prev => prev.map(m => 
      m.id === msgId ? { ...m, text: m.text + `<br><hr><span style="color:#d97706; font-size:0.9em;"><strong>अनुवाद (Translated):</strong><br> ${translatedText}</span>`, isTranslating: false } : m
    ));
  };

  const handleListen = async (msgId, text) => {
    setMessages(prev => prev.map(m => m.id === msgId ? { ...m, isPlaying: true } : m));
    const rawText = text.replace(/<[^>]*>?/gm, '').substring(0, 1500); // Polly standard has limits per request
    await playAudioWithPolly(rawText, "en-IN", "Aditi");
    setMessages(prev => prev.map(m => m.id === msgId ? { ...m, isPlaying: false } : m));
  };

  return (
    <section id="chatbot" style={{ padding: "2rem", maxWidth: "800px", margin: "0 auto" }}>
      <h2 className="section-title">Krishi Sakhi AI Assistant 🤖</h2>
      <div className="chat-container" style={{ borderRadius: "12px", overflow: "hidden", boxShadow: "0px 8px 24px rgba(0,0,0,0.1)", background: "#fff", display: "flex", flexDirection: "column", height: "600px" }}>
          
          <div className="chat-window" ref={chatWindowRef} style={{ flexGrow: "1", padding: "20px", overflowY: "auto", background: "#fafafa" }}>
            {messages.map(msg => (
              <div key={msg.id} className={`chat-bubble bubble-${msg.sender === 'error' ? 'bot' : msg.sender}`} style={{ position: "relative" }}>
                {msg.isHtml ? <span dangerouslySetInnerHTML={{ __html: msg.text }} /> : msg.text}
                
                {/* Translate & Listen Buttons for Bot messages */}
                {msg.sender === 'bot' && !msg.isWelcome && (
                  <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                    <button 
                      onClick={() => handleTranslate(msg.id, msg.text)}
                      disabled={msg.isTranslating}
                      style={{ 
                        padding: "4px 8px", fontSize: "12px", 
                        background: "#fef3c7", border: "1px solid #fde68a", borderRadius: "12px", 
                        color: "#b45309", cursor: "pointer" 
                      }}>
                      {msg.isTranslating ? "Translating..." : "🌐 Translate to Hindi"}
                    </button>
                    <button 
                      onClick={() => handleListen(msg.id, msg.text)}
                      disabled={msg.isPlaying}
                      title="Listen with Amazon Polly"
                      style={{ 
                        padding: "4px 8px", fontSize: "12px", 
                        background: "#e0e7ff", border: "1px solid #c7d2fe", borderRadius: "12px", 
                        color: "#3730a3", cursor: "pointer" 
                      }}>
                      {msg.isPlaying ? "Playing..." : "🔊 Listen"}
                    </button>
                  </div>
                )}
              </div>
            ))}
            {isTyping && (
              <div className="typing-indicator" style={{display: 'flex'}}>
                  <span></span><span></span><span></span>
              </div>
            )}
          </div>

          <div className="chat-input-area">
              <input 
                type="text" 
                className="form-control" 
                placeholder="Ask about tractors, crop seasons, best rents..." 
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
              />
              <button className="btn btn-primary" onClick={sendMessage}>Send</button>
          </div>
      </div>
    </section>
  );
}

export default Chatbot;