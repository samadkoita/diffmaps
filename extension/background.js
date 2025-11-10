// Background service worker for DiffMaps extension
// Handles opening the side panel when user clicks the extension icon

chrome.action.onClicked.addListener((tab) => {
  // Open the side panel
  chrome.sidePanel.open({ windowId: tab.windowId });
});
