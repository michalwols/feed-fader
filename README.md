# FeedFader

A Chrome extension that fades out posts you've already seen across multiple platforms, with keyword filtering support.

## Features

- **Multi-Platform Support**: Works on HackerNews, Reddit, YouTube, and X/Twitter
- **Visual Fade Effect**: Seen content appears at 30% opacity and grayscale
- **Keyword Filtering**: Completely hide posts containing specific keywords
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
