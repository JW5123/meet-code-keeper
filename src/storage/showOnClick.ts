export function watchShowOnClick(update: (enabled: boolean) => void, onError: () => void) {
  let pending = true
  function changed(changes: Record<string, chrome.storage.StorageChange>) {
    if (!changes.showOnClick) return
    pending = false
    update(changes.showOnClick.newValue !== false)
  }

  chrome.storage.local.onChanged.addListener(changed)
  chrome.storage.local.get('showOnClick').then(
    ({ showOnClick }) => { if (pending) update(showOnClick !== false) },
    () => { if (pending) onError() },
  )
  return () => {
    pending = false
    chrome.storage.local.onChanged.removeListener(changed)
  }
}
