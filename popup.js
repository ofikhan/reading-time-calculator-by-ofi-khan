// Check for context menu action when popup opens
document.addEventListener('DOMContentLoaded', async () => {
    try {
        // Check if popup was opened from context menu
        const response = await new Promise(resolve => {
            chrome.runtime.sendMessage({ action: "getContextAction" }, resolve);
        });
        
        if (response && response.contextAction) {
            if (response.contextAction === "analyzeSelectedText" && response.selectedText) {
                // Switch to text input tab and analyze selected text
                switchToTab("text-input");
                document.getElementById('textArea').value = response.selectedText;
                
                // Trigger analysis automatically
                setTimeout(() => {
                    document.getElementById('analyzeText').click();
                }, 100);
                
            } else if (response.contextAction === "analyzeCurrentPage") {
                // Stay on current page tab and analyze automatically
                switchToTab("current-page");
                
                // Trigger analysis automatically
                setTimeout(() => {
                    document.getElementById('analyzeCurrentPage').click();
                }, 100);
            }
        }
    } catch (error) {
        console.error("Context action error:", error);
    }
});

// Helper function to switch tabs
function switchToTab(tabId) {
    // Remove active class from all tabs and content
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    
    // Add active class to target tab
    const targetTab = document.querySelector(`[data-tab="${tabId}"]`);
    if (targetTab) {
        targetTab.classList.add('active');
        document.getElementById(tabId).classList.add('active');
    }
}

// Tab functionality
document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
        const tabId = tab.getAttribute('data-tab');
        switchToTab(tabId);
    });
});

// Text analysis functions
function analyzeText(text) {
    if (!text || text.trim().length === 0) {
        return {
            characters: 0,
            words: 0,
            sentences: 0,
            paragraphs: 0,
            readingTime: 0
        };
    }

    const characters = text.length;
    const words = text.trim().split(/\s+/).filter(word => word.length > 0).length;
    
    // Updated sentence counting for Bangla and English
    // Bangla: দাঁড়ি/পূর্ণচ্ছেদ (।) and প্রশ্নবোধক চিহ্ন (?)
    // English: period (.), exclamation (!), question (?)
    const sentences = text.split(/[.!?।]+/).filter(sentence => sentence.trim().length > 0).length;
    
    // Enhanced paragraph counting for Bangla and web content
    // Method 1: Split by double line breaks (traditional)
    let paragraphs1 = text.split(/\n\s*\n/).filter(paragraph => paragraph.trim().length > 0).length;
    
    // Method 2: Split by single line breaks and filter meaningful paragraphs
    let paragraphs2 = text.split(/\n/).filter(paragraph => {
        const trimmed = paragraph.trim();
        // Must have substantial content (more than just a few words)
        return trimmed.length > 30 && trimmed.split(/\s+/).length >= 5;
    }).length;
    
    // Method 3: Estimate based on sentence density (for continuous text)
    let paragraphs3 = Math.max(1, Math.ceil(sentences / 4)); // Assume ~4 sentences per paragraph
    
    // Use the method that gives the most reasonable result
    let paragraphs;
    if (paragraphs1 > 1) {
        // If double line breaks exist, use that
        paragraphs = paragraphs1;
    } else if (paragraphs2 > 1) {
        // If single line breaks with substantial content exist, use that
        paragraphs = paragraphs2;
    } else {
        // Fall back to sentence-based estimation
        paragraphs = paragraphs3;
    }
    
    // Average reading speed: 200-300 words per minute, we'll use 250
    const readingTime = Math.ceil(words / 250);
    
    return {
        characters,
        words,
        sentences,
        paragraphs,
        readingTime: readingTime || 1 // At least 1 minute
    };
}

function analyzeKeywords(text) {
    if (!text || text.length < 50) {
        return [];
    }

    // Comprehensive stop words list (pronouns, determiners, verbs, prepositions, conjunctions)
    const stopWords = new Set([
        // English function words
        'i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves', 'you', 'your', 'yours',
        'yourself', 'yourselves', 'he', 'him', 'his', 'himself', 'she', 'her', 'hers', 
        'herself', 'it', 'its', 'itself', 'they', 'them', 'their', 'theirs', 'themselves',
        'what', 'which', 'who', 'whom', 'this', 'that', 'these', 'those', 'am', 'is', 
        'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'having', 
        'do', 'does', 'did', 'doing', 'a', 'an', 'the', 'and', 'but', 'if', 'or', 
        'because', 'as', 'until', 'while', 'of', 'at', 'by', 'for', 'with', 'about',
        'against', 'between', 'into', 'through', 'during', 'before', 'after', 'above',
        'below', 'up', 'down', 'in', 'out', 'on', 'off', 'over', 'under', 'again',
        'further', 'then', 'once', 'here', 'there', 'when', 'where', 'why', 'how',
        'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such',
        'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 's',
        't', 'can', 'will', 'just', 'don', 'should', 'now', 'could', 'would', 'get',
        'go', 'come', 'take', 'make', 'see', 'know', 'think', 'say', 'tell', 'ask',
        'work', 'seem', 'feel', 'try', 'leave', 'call', 'keep', 'let', 'begin', 'help',
        'talk', 'turn', 'start', 'show', 'hear', 'play', 'run', 'move', 'like', 'live',
        'believe', 'hold', 'bring', 'happen', 'must', 'put', 'end', 'give', 'look',
        'use', 'find', 'want', 'tell', 'ask', 'work', 'seem', 'feel', 'leave',
        'call', 'provide', 'allow', 'include', 'continue', 'set', 'help', 'change',

        // Bangla function words (pronouns, verbs, prepositions, etc.)
        'আমি', 'আমার', 'আমাকে', 'আমাদের', 'তুমি', 'তোমার', 'তোমাকে', 'তোমরা', 'তোমাদের',
        'তিনি', 'তার', 'তাকে', 'তারা', 'তাদের', 'এই', 'এটি', 'এটা', 'এর', 'এখানে',
        'সেই', 'সেটি', 'সেটা', 'সেখানে', 'যেই', 'যেটি', 'যেটা', 'যেখানে', 'কোথায়',
        'কি', 'কী', 'কেন', 'কিভাবে', 'কখন', 'কে', 'কার', 'কাকে', 'কাছে', 'কোন', 'কোনো',
        'এবং', 'ও', 'অথবা', 'বা', 'কিন্তু', 'তবে', 'যদি', 'তাহলে', 'না', 'নয়', 'নেই',
        'আছে', 'ছিল', 'হয়', 'হয়ে', 'হয়েছে', 'হয়েছিল', 'হবে', 'হওয়া', 'থাকা', 'থেকে',
        'দিয়ে', 'নিয়ে', 'জন্য', 'সাথে', 'সঙ্গে', 'উপর', 'নিচে', 'ভিতর', 'বাইরে',
        'পর', 'আগে', 'সময়', 'মত', 'মতো', 'চেয়ে', 'থেকে', 'পর্যন্ত', 'দিকে', 'কাছ',
        'করা', 'করে', 'করতে', 'করেছে', 'করবে', 'দেয়া', 'দেয়', 'দিয়েছে', 'দেবে',
        'নেয়া', 'নেয়', 'নিয়েছে', 'নেবে', 'যাওয়া', 'যায়', 'গেছে', 'যাবে', 'আসা',
        'আসে', 'এসেছে', 'আসবে', 'বলা', 'বলে', 'বলেছে', 'বলবে', 'দেখা', 'দেখে',
        'দেখেছে', 'দেখবে', 'শোনা', 'শুনে', 'শুনেছে', 'শুনবে', 'পাওয়া', 'পায়', 'পেয়েছে',
        'পাবে', 'হওয়া', 'খাওয়া', 'খায়', 'খেয়েছে', 'খাবে', 'পড়া', 'পড়ে', 'পড়েছে',
        'পড়বে', 'লেখা', 'লিখে', 'লিখেছে', 'লিখবে', 'চাওয়া', 'চায়', 'চেয়েছে', 'চাইবে',
        'জানা', 'জানে', 'জেনেছে', 'জানবে', 'বোঝা', 'বুঝে', 'বুঝেছে', 'বুঝবে',
        'ভাবা', 'ভাবে', 'ভেবেছে', 'ভাববে', 'থাকা', 'থাকে', 'থেকেছে', 'থাকবে',
        'রাখা', 'রাখে', 'রেখেছে', 'রাখবে', 'একটি', 'একটা', 'কিছু', 'সব', 'সকল', 'অনেক',
        'খুব', 'বেশ', 'খুবই', 'অনেকটা', 'প্রায়', 'মোটামুটি', 'বিশেষ', 'আর', 'আরো',
        'আরও', 'অনেকে', 'কেউ', 'সবাই', 'কারো', 'সবার', 'নিজে', 'নিজের'
    ]);

    // Additional common words to filter (articles, numbers, etc.)
    const additionalStopWords = new Set([
        'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
        'first', 'second', 'third', 'also', 'really', 'way', 'even', 'much', 'well',
        'back', 'good', 'new', 'old', 'big', 'small', 'right', 'left', 'long', 'short',
        'high', 'low', 'early', 'late', 'next', 'last', 'different', 'same', 'great',
        'little', 'own', 'other', 'each', 'every', 'another', 'such', 'both', 'few',
        'many', 'several', 'all', 'any', 'some', 'no', 'most', 'more', 'less', 'much',
        'এক', 'দুই', 'তিন', 'চার', 'পাঁচ', 'ছয়', 'সাত', 'আট', 'নয়', 'দশ', 'প্রথম',
        'দ্বিতীয়', 'তৃতীয়', 'ভাল', 'ভালো', 'মন্দ', 'ছোট', 'বড়', 'নতুন', 'পুরানো',
        'উচ্চ', 'নিচু', 'লম্বা', 'খাটো', 'ডান', 'বাম', 'সকাল', 'দুপুর', 'বিকাল', 'সন্ধ্যা',
        'রাত', 'আগামী', 'গত', 'বিভিন্ন', 'একই', 'অন্য', 'আলাদা', 'বিশেষ', 'সাধারণ'
    ]);

    // Combine all stop words
    const allStopWords = new Set([...stopWords, ...additionalStopWords]);

    // Extract and process words
    const words = text.toLowerCase()
        .replace(/[।.!?;:,\-"'()\[\]{}]/g, ' ') // Remove punctuation
        .split(/\s+/)
        .filter(word => {
            return word.length >= 3 && // At least 3 characters
                   !allStopWords.has(word) && // Not a stop word
                   !/^\d+$/.test(word) && // Not just numbers
                   !/^[a-z]{1,2}$/.test(word); // Not single/double letters
        });

    // Count word frequencies
    const wordCount = {};
    words.forEach(word => {
        wordCount[word] = (wordCount[word] || 0) + 1;
    });

    // Sort by frequency and return top words
    const sortedWords = Object.entries(wordCount)
        .filter(([word, count]) => count >= 2) // Must appear at least twice
        .sort((a, b) => b[1] - a[1]) // Sort by frequency (descending)
        .slice(0, 10) // Top 10 words
        .map(([word, count]) => ({ word, count, percentage: ((count / words.length) * 100).toFixed(1) }));

    return sortedWords;
}

function generateSummary(text) {
    if (!text || text.length < 100) {
        return "Text too short for summary.";
    }

    // Advanced extractive summary algorithm
    const sentences = text.split(/[.!?।]+/).filter(s => s.trim().length > 20);
    
    if (sentences.length <= 2) {
        return sentences.join('. ').trim() + '.';
    }

    if (sentences.length <= 5) {
        // For short texts, return all sentences
        return sentences.map(s => s.trim()).join('. ').trim() + '.';
    }

    // Calculate sentence scores based on multiple factors
    const sentenceScores = sentences.map((sentence, index) => {
        let score = 0;
        const words = sentence.toLowerCase().split(/\s+/);
        const sentenceLength = words.length;
        
        // 1. Position scoring - first few sentences are often important
        if (index === 0) score += 3; // First sentence bonus
        if (index === 1) score += 2; // Second sentence bonus
        if (index === sentences.length - 1) score += 1; // Last sentence small bonus
        
        // 2. Length scoring - avoid too short or too long sentences
        if (sentenceLength >= 8 && sentenceLength <= 25) {
            score += 2; // Optimal length
        } else if (sentenceLength >= 6 && sentenceLength <= 30) {
            score += 1; // Good length
        }
        
        // 3. Keyword frequency scoring
        const wordFreq = {};
        const allWords = text.toLowerCase().split(/\s+/);
        
        // Build word frequency map (excluding common words)
        const stopWords = new Set([
            // English stop words
            'the', 'is', 'at', 'which', 'on', 'a', 'an', 'and', 'or', 'but', 'in', 'with', 
            'to', 'for', 'of', 'as', 'by', 'that', 'this', 'it', 'from', 'they', 'we', 
            'she', 'he', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what',
            'so', 'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'when', 'can',
            'like', 'time', 'no', 'just', 'him', 'know', 'take', 'people', 'into', 'year',
            'your', 'good', 'some', 'could', 'them', 'see', 'other', 'than', 'then', 'now',
            'look', 'only', 'come', 'its', 'over', 'think', 'also', 'back', 'after', 'use',
            'two', 'how', 'our', 'work', 'first', 'well', 'way', 'even', 'new', 'want',
            'because', 'any', 'these', 'give', 'day', 'most', 'us',
            // Bangla stop words  
            'এই', 'একটি', 'করে', 'করা', 'এবং', 'বা', 'না', 'নয়', 'হয়', 'হয়ে', 'হওয়া',
            'আছে', 'ছিল', 'থেকে', 'দিয়ে', 'নিয়ে', 'জন্য', 'সঙ্গে', 'উপর', 'নিচে',
            'আমি', 'তুমি', 'তিনি', 'আমরা', 'তোমরা', 'তারা', 'এটি', 'সেটি', 'যেটি',
            'কিন্তু', 'তবে', 'অথচ', 'যদি', 'তাহলে', 'যখন', 'তখন', 'যেখানে', 'সেখানে',
            'কেন', 'কিভাবে', 'কোথায়', 'কি', 'কী', 'কে', 'কাকে', 'কার', 'কাছে'
        ]);

        allWords.forEach(word => {
            if (word.length > 2 && !stopWords.has(word)) {
                wordFreq[word] = (wordFreq[word] || 0) + 1;
            }
        });

        // Score based on important words in sentence
        words.forEach(word => {
            if (wordFreq[word] && wordFreq[word] >= 2) {
                score += wordFreq[word] * 0.5; // Boost for frequent important words
            }
        });

        // 4. Numerical data bonus (dates, percentages, numbers often important)
        if (/\d/.test(sentence)) {
            score += 1;
        }

        // 5. Question sentences might be important for context
        if (sentence.includes('?') || sentence.includes('কি') || sentence.includes('কী')) {
            score += 0.5;
        }

        // 6. Sentences with quotation marks might be important
        if (sentence.includes('"') || sentence.includes("'") || sentence.includes('"') || sentence.includes('"')) {
            score += 1;
        }

        return {
            sentence: sentence.trim(),
            score: score,
            index: index
        };
    });

    // Sort by score (highest first)
    sentenceScores.sort((a, b) => b.score - a.score);

    // Select top sentences for summary
    let summaryLength = Math.min(4, Math.ceil(sentences.length * 0.3)); // 30% of sentences, max 4
    let selectedSentences = sentenceScores.slice(0, summaryLength);

    // Re-sort by original order to maintain flow
    selectedSentences.sort((a, b) => a.index - b.index);

    // Create final summary
    const summaryText = selectedSentences.map(item => item.sentence).join('. ');
    
    // Ensure proper ending
    return summaryText.trim() + (summaryText.trim().endsWith('.') || summaryText.trim().endsWith('।') ? '' : '.');
}

function displayResults(analysis, text = '', targetResultsId = 'results') {
    const resultsDiv = document.getElementById(targetResultsId);
    
    const summary = text.length > 100 ? generateSummary(text) : null;
    const keywords = text.length > 50 ? analyzeKeywords(text) : [];
    
    resultsDiv.innerHTML = `
        <div class="results">
            <div class="reading-time">
                <div class="reading-time-value">${analysis.readingTime === 1 ? '1 minute' : `${analysis.readingTime} minutes`}</div>
                <div class="reading-time-label">Estimated Reading Time</div>
            </div>
            
            <div class="stat-grid">
                <div class="stat-card">
                    ${analysis.characters === 1 ? 
                    `<div class="stat-value">1</div>
                    <div class="stat-label">Character</div>` : 
                    `<div class="stat-value">${analysis.characters.toLocaleString()}</div>
                    <div class="stat-label">Characters</div>`}
                </div>
                <div class="stat-card">
                    ${analysis.words === 1 ? 
                    `<div class="stat-value">1</div>
                    <div class="stat-label">Word</div>` : 
                    `<div class="stat-value">${analysis.words.toLocaleString()}</div>
                    <div class="stat-label">Words</div>`}
                </div>
                <div class="stat-card">
                    ${analysis.sentences === 1 ? 
                    `<div class="stat-value">1</div>
                    <div class="stat-label">Sentence</div>` : 
                    `<div class="stat-value">${analysis.sentences.toLocaleString()}</div>
                    <div class="stat-label">Sentences</div>`}
                </div>
                <div class="stat-card">
                    ${analysis.paragraphs === 1 ? 
                    `<div class="stat-value">1</div>
                    <div class="stat-label">Paragraph</div>` : 
                    `<div class="stat-value">${analysis.paragraphs.toLocaleString()}</div>
                    <div class="stat-label">Paragraphs</div>`}
                </div>
            </div>
            
            <div class="additional-stats">
                <div class="stat-row">
                    <span class="stat-label-small">Average Words/Sentence:</span>
                    <span class="stat-value-small">${Math.round(analysis.words / analysis.sentences)}</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label-small">Average Sentences/Paragraph:</span>
                    <span class="stat-value-small">${Math.round(analysis.sentences / analysis.paragraphs)}</span>
                </div>
            </div>
            
            ${keywords.length > 0 ? `
                <div class="keywords-section">
                    <h3>Most Used Words</h3>
                    <div class="keywords-container">
                        ${keywords.map(item => `
                            <div class="keyword-item">
                                <span class="keyword-word">${item.word}</span>
                                <span class="keyword-count">${item.count}x</span>
                                <span class="keyword-percentage">${item.percentage}%</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            ` : ''}
            
            ${summary ? `
                <div class="summary">
                    <h3>Quick Summary</h3>
                    <div class="summary-text">${summary}</div>
                </div>
            ` : ''}
        </div>
    `;
}

function showError(message, targetResultsId = 'results') {
    const resultsDiv = document.getElementById(targetResultsId);
    resultsDiv.innerHTML = `<div class="error">${message}</div>`;
}

function showLoading(targetResultsId = 'results') {
    const resultsDiv = document.getElementById(targetResultsId);
    resultsDiv.innerHTML = `<div class="loading">Analyzing content...</div>`;
}

// Event listeners
document.getElementById('analyzeCurrentPage').addEventListener('click', async () => {
    const resultId = 'results-current-page';
    
    // Clear only this tab's results when starting new analysis
    document.getElementById(resultId).innerHTML = '';
    showLoading(resultId);
    
    try {
        // Get current tab
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        
        // Inject content script and get text
        const results = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            function: extractMainContent
        });
        
        const text = results[0].result;
        
        if (!text) {
            showError('No readable content found on this page.', resultId);
            return;
        }
        
        const analysis = analyzeText(text);
        displayResults(analysis, text, resultId);
        
    } catch (error) {
        showError('Error analyzing page: ' + error.message, resultId);
    }
});

document.getElementById('analyzeText').addEventListener('click', () => {
    const resultId = 'results-text-input';
    const text = document.getElementById('textArea').value;
    
    // Clear only this tab's results when starting new analysis
    document.getElementById(resultId).innerHTML = '';
    
    if (!text.trim()) {
        showError('Please enter some text to analyze.', resultId);
        return;
    }
    
    const analysis = analyzeText(text);
    displayResults(analysis, text, resultId);
});

document.getElementById('analyzeUrl').addEventListener('click', async () => {
    const resultId = 'results-url-input';
    const url = document.getElementById('urlInput').value;
    
    // Clear only this tab's results when starting new analysis
    document.getElementById(resultId).innerHTML = '';
    
    if (!url) {
        showError('Please enter a URL to analyze.', resultId);
        return;
    }
    
    // Basic URL validation
    try {
        new URL(url);
    } catch (e) {
        showError('Please enter a valid URL (e.g., https://example.com).', resultId);
        return;
    }
    
    showLoading(resultId);
    
    try {
        // Fetch the URL content directly without opening a tab
        const response = await fetch(url, {
            mode: 'cors',
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const html = await response.text();
        
        // Parse HTML and extract text content
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        
        // Extract main content using the same logic as content script
        const text = extractTextFromDocument(doc);
        
        if (!text || text.length < 10) {
            showError('No readable content found at the provided URL.', resultId);
            return;
        }
        
        const analysis = analyzeText(text);
        displayResults(analysis, text, resultId);
        
    } catch (error) {
        if (error.message.includes('CORS')) {
            showError('Unable to access this URL due to security restrictions. Try copying the content manually into the Text Input tab.', resultId);
        } else if (error.message.includes('Failed to fetch')) {
            showError('Unable to fetch the URL. Please check if the URL is correct and accessible.', resultId);
        } else {
            showError('Error analyzing URL: ' + error.message, resultId);
        }
    }
});

// Function to be injected into pages
function extractMainContent() {
    // Remove script and style elements
    const elementsToRemove = document.querySelectorAll('script, style, nav, header, footer, aside, .sidebar, .navigation, .menu, .advertisement, .ad');
    
    // Try to find main content areas
    let mainContent = '';
    
    // Look for main content selectors
    const contentSelectors = [
        'main',
        'article',
        '[role="main"]',
        '.main-content',
        '.content',
        '.post-content',
        '.entry-content',
        '.article-content',
        '.page-content'
    ];
    
    for (const selector of contentSelectors) {
        const element = document.querySelector(selector);
        if (element) {
            mainContent = element.innerText || element.textContent || '';
            if (mainContent.length > 100) {
                break;
            }
        }
    }
    
    // If no main content found, get body text but exclude common non-content areas
    if (!mainContent || mainContent.length < 100) {
        const body = document.body.cloneNode(true);
        
        // Remove unwanted elements
        const unwanted = body.querySelectorAll('script, style, nav, header, footer, aside, .sidebar, .navigation, .menu, .advertisement, .ad, .social, .share, .comments');
        unwanted.forEach(el => el.remove());
        
        mainContent = body.innerText || body.textContent || '';
    }
    
    // Clean up the text
    return mainContent
        .replace(/\s+/g, ' ')  // Replace multiple whitespace with single space
        .replace(/\n\s*\n/g, '\n')  // Replace multiple newlines with single newline
        .trim();
}

// Function to extract text from HTML document (similar to content script)
function extractTextFromDocument(doc) {
    // Remove script and style elements
    const elementsToRemove = doc.querySelectorAll('script, style, nav, header, footer, aside, .sidebar, .navigation, .menu, .advertisement, .ad');
    elementsToRemove.forEach(el => el.remove());
    
    // Try to find main content areas
    let mainContent = '';
    
    // Look for main content selectors
    const contentSelectors = [
        'main',
        'article',
        '[role="main"]',
        '.main-content',
        '.content',
        '.post-content',
        '.entry-content',
        '.article-content',
        '.page-content',
        '.single-content',
        '.blog-content'
    ];
    
    for (const selector of contentSelectors) {
        const element = doc.querySelector(selector);
        if (element) {
            mainContent = element.innerText || element.textContent || '';
            if (mainContent.length > 100) {
                break;
            }
        }
    }
    
    // If no main content found, try paragraph-based extraction
    if (!mainContent || mainContent.length < 100) {
        const paragraphs = doc.querySelectorAll('p');
        const textArray = [];
        
        paragraphs.forEach(p => {
            const text = p.innerText || p.textContent || '';
            if (text.length > 50) {
                textArray.push(text);
            }
        });
        
        if (textArray.length > 0) {
            mainContent = textArray.join('\n\n');
        }
    }
    
    // If still no content, get body text but exclude common non-content areas
    if (!mainContent || mainContent.length < 100) {
        const body = doc.body.cloneNode(true);
        
        // Remove unwanted elements
        const unwanted = body.querySelectorAll('script, style, nav, header, footer, aside, .sidebar, .navigation, .menu, .advertisement, .ad, .social, .share, .comments, form, input, button');
        unwanted.forEach(el => el.remove());
        
        mainContent = body.innerText || body.textContent || '';
    }
    
    // Clean up the text
    return mainContent
        .replace(/\s+/g, ' ')  // Replace multiple whitespace with single space
        .replace(/\n\s*\n/g, '\n')  // Replace multiple newlines with single newline
        .trim();
}
