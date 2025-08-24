# Product Requirements Document (PRD) – xback

## 1. Problem Statement
Replying on X often requires time to craft responses that match personal context (research, style, humor). Current AI reply tools feel generic. xback aims to provide *personalized* and *context-aware* reply suggestions that align with the user’s own work (important) and tone. It feels to articulate faster and more authentically.

## 2. Objectives
- Speed up replying on X without losing authenticity.  
- Enable context-driven replies for two main categories: **insights** and **shitposts**.  
- Keep MVP scope small (browser extension + ChatGPT API).  

## 3. Target User
- Initial: **Myself** (personal productivity).  
- Long-term: Knowledge workers, creators, or researchers who want context-aware engagement.  

## 4. User Stories
- As a user, I want to **see 3 suggested replies** when I click reply on a tweet.  
- As a user, I want to **edit or regenerate** suggestions.  
- As a user, I want to **define my context** (work, style, domains) on the main extension page.  
- As a user, I want to **toggle between insight mode and shitpost mode**.  

## 5. Requirements
- **Browser extension** (Chromium-based).  
- **UI**: Popup or inline suggestion box in reply window.  
- **Backend**: ChatGPT API call with injected context.  
- **Local storage** for saved context.  

## 6. MVP Scope
- Context input + storage.  
- 3 reply suggestions (insight, shitpost, news/fact).  
- Copy-to-reply button.  

## 7. Out of Scope (for MVP)
- Multi-thread generation.  
- External integrations (e.g., RAG on private notes).  
- Monetization.  
