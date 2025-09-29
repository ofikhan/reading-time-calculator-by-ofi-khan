// Background script for Reading Time Calculator
// Handles context menu creation and interactions

// Create context menu when extension is installed or started
chrome.runtime.onInstalled.addListener(() => {
    // Create main context menu item
    chrome.contextMenus.create({
        id: "readingTimeCalculator",
        title: "Open Reading Time Calculator",
        contexts: ["page", "selection"],
        documentUrlPatterns: ["http://*/*", "https://*/*"]
    });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
    if (info.menuItemId === "readingTimeCalculator") {
        try {
            // Get the selected text (if any)
            const selectedText = info.selectionText || "";
            
            // Store the context information for the popup to use
            await chrome.storage.local.set({
                contextAction: selectedText ? "analyzeSelectedText" : "analyzeCurrentPage",
                selectedText: selectedText,
                timestamp: Date.now()
            });
            
            // Open the extension popup
            chrome.action.openPopup();
            
        } catch (error) {
            console.error("Context menu error:", error);
        }
    }
});

// Handle messages from popup or content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "getContextAction") {
        // Return the stored context action to the popup
        chrome.storage.local.get(["contextAction", "selectedText", "timestamp"]).then(result => {
            // Clear the stored action after 5 seconds to prevent stale data
            if (result.timestamp && Date.now() - result.timestamp > 5000) {
                chrome.storage.local.remove(["contextAction", "selectedText", "timestamp"]);
                sendResponse({ action: null });
            } else {
                sendResponse(result);
                // Clear after use
                chrome.storage.local.remove(["contextAction", "selectedText", "timestamp"]);
            }
        });
        return true; // Keep message channel open for async response
    }
});