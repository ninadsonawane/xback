# Security Policy – xback

## Data Handling
- Context data is stored **locally in the browser** (no server storage).  
- API keys are injected securely via extension config (not hardcoded).  
- No personal user data is shared externally.  

## API Security
- All calls to ChatGPT API are proxied through a secure client layer.  
- API keys should be **scoped and rotated** if shared.  

## User Privacy
- The extension does not read tweets or DMs beyond what is required for reply suggestions.  
- No tracking, logging, or analytics in MVP.  

## Risks
- Potential leakage of context if API calls are intercepted.  
- Misuse of shitpost mode for harassment (mitigated by personal-use scope).  

## Future Hardening
- End-to-end encryption for saved context.  
- Option to run on local LLM (Ollama, etc.) for privacy.  
