# FeedFader

A Chrome extension that fades out posts you've already seen across multiple platforms, with keyword filtering and AI-powered semantic filtering support.

## Features

- **Multi-Platform Support**: Works on HackerNews, Reddit, YouTube, and X/Twitter
- **Visual Fade Effect**: Seen content appears at 30% opacity and grayscale
- **Keyword Filtering**: Completely hide posts containing specific keywords
- **Semantic Filtering (AI-Powered)**: Filter content using natural language descriptions
- **Smart Hiding**: Click "hide" on posts to filter them without loading replacements
- **Automatic Cleanup**: Entries older than 7 days are automatically removed
- **Persistent Storage**: Remembers what you've seen across sessions

## Installation

1. Clone this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked"
5. Select the `feed-fader` directory

## Usage

### Keyword Filtering

1. Right-click the FeedFader extension icon
2. Select "Options"
3. Add keywords you want to filter out
4. Posts containing those keywords will be completely hidden

### Semantic Filtering (AI-Powered)

Use natural language to describe content you want to filter - the AI understands meaning, not just exact words:

1. Open the FeedFader options page
2. Enable "Semantic Filtering" toggle
3. Add filter descriptions like:
   - "Political arguments and debates"
   - "Cryptocurrency promotions and trading advice"
   - "Rage-bait and outrage content"
   - "Clickbait headlines"
4. Adjust the sensitivity threshold (lower = more aggressive filtering)

**How it works:**
- Uses a small cross-encoder model (~22MB) that runs locally in your browser
- Model is loaded on-demand when semantic filtering is enabled
- No data is sent to external servers - all processing happens locally
- Based on [Xenova/ms-marco-MiniLM-L-6-v2](https://huggingface.co/Xenova/ms-marco-MiniLM-L-6-v2)

### Hiding Posts

Click "hide" or similar actions on any supported platform to remove posts from your feed without loading new ones.

## Supported Platforms

- **HackerNews** (news.ycombinator.com)
- **X/Twitter** (x.com, twitter.com)
- **Reddit** (reddit.com)
- **YouTube** (youtube.com)

## How It Works

- Seen posts fade to 30% opacity and become grayscale
- Hover over faded posts to restore full visibility
- Hidden posts are stored locally and persist across page reloads
- Data is automatically cleaned up after 7 days

## License

MIT
