# Tech Stack – xback

## Frontend
- **Chromium Extension** – Manifest v3.  
- **UI** – Next.js components (ported for popup UI) + Tailwind.  

## Backend / API
- **ChatGPT API (gpt-4o-mini)** – main suggestion engine.  
- **Prompt engineering layer** – wraps user context + tweet text + category.  

## Storage
- **LocalStorage** – to store context.  

## Build & Tools
- **TypeScript** – core language.  
- **Vite / Next.js hybrid** – for dev & bundling.  
- **ESLint + Prettier** – code quality.  

## Future Additions
- Local LLM fallback (via Ollama).  
- Secure API key injection (dotenv or extension config).  
