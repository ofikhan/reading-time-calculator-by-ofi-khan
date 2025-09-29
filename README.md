# Reading Time Calculator By Ofi Khan

A Chrome extension that calculates reading time, character count, word count, sentence count, and paragraph count from web pages or text input. It also provides a quick summary of the content.

## Features

- ✅ **Current Page Analysis**: Analyze the content of the currently active web page
- ✅ **Text Input Analysis**: Paste any text and get instant statistics
- ✅ **URL Analysis**: Enter any URL to analyze its content
- ✅ **Context Menu Support**:
  - Right-click any page → *Open Reading Time Calculator* → instantly analyzes the page
  - Select any text → *Open Reading Time Calculator* → analyzes only the selected text in the *Text Input* tab
- ✅ **Comprehensive Statistics**: 
  - Character count
  - Word count  
  - Sentence count
  - Paragraph count
  - Average words per sentence
  - Average sentences per paragraph
  - Estimated reading time (based on 250 words/minute)
- ✅ **Most Used Words**: Displays a frequency table of the most common words from the analyzed text
- ✅ **Quick Summary**: Automatically generated summary of the content
- ✅ **Beautiful UI**: Modern gradient design with smooth animations

## Installation

### Install from Chrome Web Store
*Coming soon - extension will be published to Chrome Web Store*

## Usage

### Analyzing Current Page
1. Navigate to any webpage you want to analyze
2. Click the extension icon in your browser toolbar
3. Click "Analyze Current Page" button
4. View the results including reading time, statistics, and summary

### Analyzing Custom Text
1. Click the extension icon
2. Switch to "Text Input" tab
3. Paste your text in the text area
4. Click "Analyze Text" button
5. View the comprehensive analysis

### Analyzing Any URL
1. Click the extension icon
2. Switch to "URL" tab
3. Enter the URL you want to analyze
4. Click "Analyze URL" button
5. The extension will fetch and analyze the content

### Using Context Menu
1. Right-click anywhere on a webpage
   - Select **Open Reading Time Calculator** → extension opens with full page analysis
2. Select some text, right-click
   - Select **Open Reading Time Calculator** → extension opens in *Text Input* tab with analysis of selected text

## Technical Details

### Files Structure
```
reading-time-calculator/
├── manifest.json     # Extension configuration and permissions
├── popup.html        # Main popup interface with tabbed layout
├── popup.css         # Modern styling for popup interface
├── popup.js          # Main functionality and logic
├── content.js        # Content extraction from web pages
├── background.js     # Background script for context menu
├── icons/            # Extension icons (16x16, 32x32 and 128x128)
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── LICENSE            # MIT License
└── README.md          # This file
```

### How It Works

1. **Content Extraction**: The extension uses intelligent content extraction to find the main content of web pages, filtering out navigation, ads, and other non-content elements.

2. **Text Analysis**: 
   - Characters: Total character count including spaces
   - Words: Split by whitespace and filtered for non-empty words
   - Sentences: Split by sentence-ending punctuation (. ! ?)
   - Paragraphs: Split by line breaks (\n)
   - Reading Time: Based on average reading speed of 250 words per minute

3. **Most Used Words**: Extracts the most frequent words from the analyzed content and displays them with counts and percentage frequencies.

4. **Summary Generation**: Creates extractive summaries by selecting key sentences from the beginning, middle, and end of the content.

### Browser Permissions

The extension requires the following permissions:

- `activeTab`: To access content of the currently active tab  
- `scripting`: To inject content extraction scripts  
- `contextMenus`: To enable right-click context menu options for quick analysis  
- `storage`: Required for context menu functionality. Used to temporarily store the action (analyze page or selected text) and selected content, so the popup can automatically analyze it when opened.  
  - Data stored: `contextAction`, `selectedText`, and a timestamp  
  - Storage is **local only** (never synced or uploaded)  
  - Data is **temporary** and automatically cleared within a few seconds  


## Troubleshooting

### Common Issues

1. **"No readable content found"**
   - Some pages may have complex layouts or be heavily JavaScript-dependent
   - Try refreshing the page and analyzing again
   - Consider using the "Text Input" method instead

2. **Analysis takes too long**
   - Large pages may take a few seconds to analyze
   - Complex sites with lots of JavaScript may require more time
   - Consider using the URL method for better reliability

### Supported Websites

The extension works best with:
- Blog posts and articles
- News websites  
- Documentation sites
- Static content pages

May have limited functionality on:
- Single-page applications (SPAs)
- Heavily JavaScript-dependent sites
- Sites that load content dynamically

## Version History

### Version 1.0
- Initial release
- Current page analysis
- Text input analysis  
- URL analysis
- Reading time calculation
- Word, character, sentence, and paragraph counting  
- Most Used Words feature to display word frequency statistics 
- Quick summary generation
- Context Menu Support for analyzing current page or selected text directly from right-click menu
- Modern UI design

## Developer

Created by [Ofi Khan](https://www.ofikhan.com)

## License
This project is open-source and available under the [MIT License](LICENSE).
