const Groq = require('groq-sdk');

const client = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

/**
 * Groq model configuration
 * fast: Low latency for chat
 * smart: High quality for generation tasks
 */
const MODEL_CONFIG = {
  fast: 'llama-3.1-8b-instant',      // for chat (low latency)
  smart: 'llama-3.3-70b-versatile',  // for flashcards/quiz/resume
  default: 'llama-3.3-70b-versatile'
};

/**
 * Call Groq API for text generation
 * @param {string} prompt - The user prompt
 * @param {string} systemPrompt - Optional system prompt for context
 * @param {string} model - Model to use (defaults to MODEL_CONFIG.smart)
 * @returns {Promise<string>} - The generated text response
 */
async function callGroq(prompt, systemPrompt = '', model = MODEL_CONFIG.smart) {
  const messages = [];
  if (systemPrompt) {
    messages.push({ role: 'system', content: systemPrompt });
  }
  messages.push({ role: 'user', content: prompt });

  const startTime = Date.now();

  try {
    const response = await client.chat.completions.create({
      model,
      messages,
      max_tokens: 4096,
      temperature: 0.4
    });

    const latency = Date.now() - startTime;
    console.log(`Groq API latency (${model}): ${latency}ms`);

    return response.choices[0].message.content;
  } catch (error) {
    console.error('Groq API error:', error.message);
    throw new Error(`Groq API call failed: ${error.message}`);
  }
}

/**
 * Call Groq API and parse response as JSON
 * @param {string} prompt - The user prompt
 * @param {string} systemPrompt - Optional system prompt for context
 * @returns {Promise<Object>} - The parsed JSON object
 */
async function callGroqJSON(prompt, systemPrompt = '') {
  const jsonSystemPrompt = systemPrompt
    ? `${systemPrompt}\n\nRespond ONLY with valid JSON. No markdown.`
    : 'Respond ONLY with valid JSON. No markdown.';

  const content = await callGroq(prompt, jsonSystemPrompt);

  try {
    return JSON.parse(content);
  } catch (error) {
    console.error('JSON parse error:', error.message);
    console.error('Raw content:', content.substring(0, 200));
    throw new Error(`Failed to parse Groq response as JSON: ${error.message}`);
  }
}

module.exports = {
  MODEL_CONFIG,
  callGroq,
  callGroqJSON
};
