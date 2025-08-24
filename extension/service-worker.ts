// --- SW boot logs (so you can see it's alive) ---
console.log('[SW] loaded', chrome.runtime.id);
chrome.runtime.onInstalled.addListener(() => console.log('[SW] onInstalled'));
chrome.runtime.onStartup?.addListener(() => console.log('[SW] onStartup'));

// Types for extension data
interface Persona {
  id: string;
  name: string;
  context: string;
  style: string;
  domains: string[];
}

interface ReplyMode {
  type: 'insight' | 'shitpost' | 'news';
  description: string;
}

interface ReplySuggestion {
  text: string;
  mode: ReplyMode['type'];
}

// Default personas
const defaultPersonas: Persona[] = [
  {
    id: 'default',
    name: 'Default',
    context: 'Knowledge worker and researcher',
    style: 'Professional but approachable',
    domains: ['technology', 'research', 'productivity']
  }
];

// Reply modes
const replyModes: ReplyMode[] = [
  { type: 'insight', description: 'Thoughtful, analytical takes' },
  { type: 'shitpost', description: 'Light, sarcastic, or funny comments' },
  { type: 'news', description: 'Fact-based responses or headlines' }
];

// Initialize extension data
chrome.runtime.onInstalled.addListener(async () => {
  const { personas } = await chrome.storage.local.get('personas');
  if (!personas) {
    await chrome.storage.local.set({ personas: defaultPersonas });
  }
  
  const { apiKey } = await chrome.storage.local.get('apiKey');
  if (!apiKey) {
    await chrome.storage.local.set({ apiKey: '' });
  }
});

// Handle messages from content script and popup 
chrome.runtime.onMessage.addListener((req, _sender, sendResponse) => {
  try {
    if (!req || typeof req.type !== "string") return; // ignore noise

    switch (req.type) {
      case "PING":
        console.log("[SW] PING received");
        sendResponse({ ok: true, ts: Date.now() });
        return true;

      case "GENERATE_REPLIES":
        console.log("[SW] GENERATE_REPLIES", {
          tweetLen: (req.tweetText || "").length,
          mode: req.mode,
        });
        generateReplies(req.tweetText, req.mode)
          .then((r) => sendResponse(r))
          .catch((e) => {
            console.error("[SW] generateReplies error:", e);
            sendResponse({ error: String(e?.message || e) });
          });
        return true;

      case "GET_PERSONAS":
        chrome.storage.local.get("personas").then(({ personas }) => {
          sendResponse({ personas: personas || defaultPersonas });
        });
        return true;

      case "SAVE_PERSONA":
        chrome.storage.local.get("personas").then(({ personas }) => {
          const updatedPersonas = personas || defaultPersonas;
          const existingIndex = updatedPersonas.findIndex(
            (p: Persona) => p.id === req.persona.id
          );

          if (existingIndex >= 0) {
            updatedPersonas[existingIndex] = req.persona;
          } else {
            updatedPersonas.push(req.persona);
          }

          chrome.storage.local.set({ personas: updatedPersonas });
          sendResponse({ success: true });
        });
        return true;

      case "SAVE_API_KEY":
        chrome.storage.local.set({ apiKey: req.apiKey });
        sendResponse({ success: true });
        return true;
    }
  } catch (e) {
    console.error("[SW] onMessage handler error:", e);
    sendResponse({ error: String(e) });
    return true;
  }
});

async function generateReplies(tweetText: string, mode: ReplyMode['type']): Promise<ReplySuggestion[]> {
  const { apiKey, personas } = await chrome.storage.local.get(['apiKey', 'personas']);
  
  if (!apiKey) {
    throw new Error('OpenAI API key not configured');
  }
  
  const currentPersona = personas?.find((p: Persona) => p.id === 'default') || defaultPersonas[0];
  
  const prompt = buildPrompt(tweetText, currentPersona, mode);
  
  // try {
  //   // const response = await fetch('https://api.openai.com/v1/chat/completions', {
  //   //   method: 'POST',
  //   //   headers: {
  //   //     'Content-Type': 'application/json',
  //   //     'Authorization': `Bearer ${apiKey}`
  //   //   },
  //   //   body: JSON.stringify({
  //   //     model: 'gpt-4o-mini',
  //   //     messages: [
  //   //       {
  //   //         role: 'system',
  //   //         content: 'You are a helpful assistant that generates Twitter/X reply suggestions. Keep replies under 240 characters and match the specified tone and context.'
  //   //       },
  //   //       {
  //   //         role: 'user',
  //   //         content: prompt
  //   //       }
  //   //     ],
  //   //     max_tokens: 300,
  //   //     temperature: 0.7
  //   //   })
  //   // });

  //   const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
  //     method: 'POST',
  //     headers: {
  //       'Authorization': `Bearer ${apiKey}`,   // your OpenRouter API key
  //       'Content-Type': 'application/json'
  //     },
  //     body: JSON.stringify({
  //       model: 'openai/gpt-5-nano',
  //       messages: [
  //               {
  //                 role: 'system',
  //                 content: 'You are a helpful assistant that generates Twitter/X reply suggestions. Keep replies under 240 characters and match the specified tone and context.'
  //               },
  //               {
  //                 role: 'user',
  //                 content: prompt
  //               }
  //             ],
  //             max_tokens: 300,
  //             temperature: 0.7
  //     })
  //   });
  //   console.log(response);
    
  //   if (!response.ok) {
  //     throw new Error(`API request failed: ${response.status}`);
  //   }
    
  //   const data = await response.json();
  //   const content = data.choices[0]?.message?.content;
    
  //   if (!content) {
  //     throw new Error('No response from API');
  //   }
    
  //   // Parse the response to extract 3 suggestions
  //   const suggestions = parseSuggestions(content, mode);
  //   return suggestions;
    
  // } catch (error) {
  //   console.error('Error generating replies:', error);
  //   throw new Error('Failed to generate reply suggestions');
  // }

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey.trim()}`,   // OpenRouter key
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'openai/gpt-4.1-nano',
        reasoning:{effort:'low'},
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant that generates Twitter/X reply suggestions. 3 items, numbered 1–3, each <240 chars. Match the specified tone and context.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_output_tokens: 180,
        temperature: mode === 'shitpost' ? 0.9 : mode === 'insight' ? 0.6 : 0.4,
      })
    });
  
    if (!response.ok) {
      const detail = await response.text();  // <– log raw body
      throw new Error(`API request failed: ${response.status} – ${detail}`);
    }
  
    const data = await response.json();
    console.log('OpenRouter raw data:', data);   // <– log the full object
  
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error('No content field in response');
    }
  
    return parseSuggestions(content, mode);
  
  } catch (error) {
    console.error('Error generating replies:', error);
    throw error;   // don’t overwrite with generic
  }
  
}

function buildPrompt(tweetText: string, persona: Persona, mode: ReplyMode['type']): string {
  const modeDescriptions = {
    insight: 'Generate 3 thoughtful, analytical replies that provide insights or perspectives',
    shitpost: 'Generate 3 light, sarcastic, or funny replies that match the user\'s humor style',
    news: 'Generate 3 fact-based replies or relevant headlines'
  };
  
  return `
Tweet to reply to: "${tweetText}"

User Context:
- Work/Background: ${persona.context}
- Style: ${persona.style}
- Domains of interest: ${persona.domains.join(', ')}

Mode: ${modeDescriptions[mode]}

Requirements:
- Generate exactly 3 reply suggestions
- Each reply must be under 240 characters
- Format as numbered list (1. 2. 3.)
- Match the user's context and style
- Be authentic and engaging

Reply suggestions:
`;
}

function parseSuggestions(content: string, mode: ReplyMode['type']): ReplySuggestion[] {
  // Extract numbered suggestions from the response
  const lines = content.split('\n').filter(line => line.trim());
  const suggestions: ReplySuggestion[] = [];
  
  for (const line of lines) {
    const match = line.match(/^\d+\.\s*(.+)$/);
    if (match && suggestions.length < 3) {
      suggestions.push({
        text: match[1].trim(),
        mode
      });
    }
  }
  
  // If we didn't get 3 suggestions, create fallbacks
  while (suggestions.length < 3) {
    suggestions.push({
      text: `Reply suggestion ${suggestions.length + 1}`,
      mode
    });
  }
  
  return suggestions.slice(0, 3);
} 