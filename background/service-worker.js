chrome.action.onClicked.addListener(async tab => {
  if (!tab.id || !isInjectableUrl(tab.url)) {
    return
  }

  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ['content-loader.js']
  })
})

function isInjectableUrl(url = '') {
  return /^https?:|^file:/.test(url)
}
