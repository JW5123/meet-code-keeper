const codeLabel = /\b(?:enter (?:a |the )?(?:meeting )?code|meeting code|code or (?:a )?(?:link|nickname))\b|(?:輸入|會議)\s*(?:會議)?代碼|代碼或連結|会議コード|コード(?:または|か)リンク/i

function matches(input: HTMLInputElement) {
  if (!['text', 'url'].includes(input.type) || input.readOnly || input.matches(':disabled') ||
      input.closest('[inert], [aria-hidden="true"], [role="dialog"], dialog') ||
      !input.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false
  const rect = input.getBoundingClientRect()
  if (!rect.width || !rect.height) return false

  const ids = input.getAttribute('aria-labelledby')?.split(/\s+/) ?? []
  return [input.placeholder, input.ariaLabel, input.title,
    ...ids.map(id => document.getElementById(id)?.textContent),
    ...Array.from(input.labels ?? [], label => label.textContent)
  ].some(label => label && codeLabel.test(label))
}

export function detectInput() {
  if (!/^\/(?:(?:home|landing)\/?)?$/.test(location.pathname)) return
  const candidates = Array.from(document.querySelectorAll('input')).filter(matches)
  if (candidates.length === 1) return candidates[0]
}

export function observeInput(bind: (input: HTMLInputElement) => () => void) {
  let active: HTMLInputElement | undefined
  let unbind: (() => void) | undefined
  let frame = 0
  function scan() {
    frame = 0
    const next = detectInput()
    if (next === active) return
    unbind?.()
    active = next
    unbind = next && bind(next)
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(scan)
  }
  const observer = new MutationObserver(schedule)
  observer.observe(document.documentElement, {
    childList: true, subtree: true, characterData: true,
    attributeFilter: ['placeholder', 'aria-label', 'aria-labelledby', 'aria-hidden',
      'title', 'id', 'for', 'style', 'class', 'hidden', 'disabled', 'readonly', 'type', 'role', 'inert'],
  })
  window.addEventListener('resize', schedule)
  window.addEventListener('popstate', schedule)
  scan()
  return () => {
    observer.disconnect()
    cancelAnimationFrame(frame)
    window.removeEventListener('resize', schedule)
    window.removeEventListener('popstate', schedule)
    unbind?.()
  }
}
