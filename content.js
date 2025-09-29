// Content script for Reading Time Calculator
// This script runs on all web pages and provides functionality to extract main content

// Function to extract main content from the current page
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
        '.page-content',
        '.single-content',
        '.blog-content'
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
    
    // If no main content found, try paragraph-based extraction
    if (!mainContent || mainContent.length < 100) {
        const paragraphs = document.querySelectorAll('p');
        const textArray = [];
        
        paragraphs.forEach(p => {
            const text = p.innerText || p.textContent || '';
            if (text.length > 50 && !isLikelyNonContent(p)) {
                textArray.push(text);
            }
        });
        
        if (textArray.length > 0) {
            mainContent = textArray.join('\n\n');
        }
    }
    
    // If still no content, get body text but exclude common non-content areas
    if (!mainContent || mainContent.length < 100) {
        const body = document.body.cloneNode(true);
        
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

// Helper function to check if an element is likely non-content
function isLikelyNonContent(element) {
    const classList = element.classList;
    const nonContentClasses = [
        'sidebar', 'navigation', 'menu', 'footer', 'header', 
        'advertisement', 'ad', 'social', 'share', 'comments',
        'related', 'tags', 'categories', 'meta', 'breadcrumb'
    ];
    
    for (const className of nonContentClasses) {
        if (classList.contains(className)) {
            return true;
        }
    }
    
    // Check parent elements too
    let parent = element.parentElement;
    while (parent && parent !== document.body) {
        for (const className of nonContentClasses) {
            if (parent.classList.contains(className)) {
                return true;
            }
        }
        parent = parent.parentElement;
    }
    
    return false;
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'extractContent') {
        const content = extractMainContent();
        sendResponse({ content: content });
    }
});