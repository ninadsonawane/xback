# xback - Personalized X/Twitter Reply Suggestions

A Chrome extension that provides personalized and context-aware reply suggestions for X/Twitter using OpenAI's GPT-4o-mini model.

## Features

- **Context-based reply suggestions** - Generates replies based on your personal context (work, style, domains of interest)
- **Multiple reply modes**:
  - **Insight** - Thoughtful, analytical takes
  - **Shitpost** - Light, sarcastic, or funny comments
  - **News** - Fact-based responses or headlines
- **One-click insertion** - Copy suggestions directly into the X/Twitter reply composer
- **Persona management** - Configure multiple personas with different contexts and styles
- **Secure** - All data stored locally, API calls made directly to OpenAI

## Installation

1. Clone this repository
2. Install dependencies: `npm install`
3. Build the extension: `npm run build`
4. Load the extension in Chrome:
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` folder

## Configuration

1. Click the xback extension icon in your browser
2. Click "Configure Settings"
3. Enter your OpenAI API key (get one from [OpenAI Platform](https://platform.openai.com/api-keys))
4. Configure your persona(s) with:
   - Name and style
   - Work/background context
   - Domains of interest

## Usage

1. Go to X/Twitter
2. Click reply on any tweet
3. The extension will show 3 AI-generated reply suggestions
4. Choose between Insight, Shitpost, or News modes
5. Click "Use" to insert a suggestion into the reply composer

## Development

- **Build**: `npm run build`
- **Lint**: `npm run lint`
- **Format**: `npm run format`

## Tech Stack

- **Frontend**: React + TypeScript
- **Build**: Vite
- **Extension**: Chrome Extension Manifest v3
- **AI**: OpenAI GPT-4o-mini API

## Security

- API keys stored locally in browser storage
- No user data sent to external servers (except OpenAI API calls)
- All context and persona data stored locally
- No tracking or analytics

## License

MIT License 