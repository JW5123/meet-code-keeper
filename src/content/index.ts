import type { Meetings } from '../domain/meeting'
import { read, watch } from '../storage/meetings'
import { observeInput } from './detectInput'
import { bindMenu } from './dropdown'
import { watchLanguage } from '../i18n'
import { watchShowOnClick } from '../storage/showOnClick'

let items: Meetings | undefined
let menu: ReturnType<typeof bindMenu> | undefined
let version = 0

async function refresh() {
  const current = ++version
  const result = await read().catch(() => undefined)
  if (current !== version) return
  items = result
  menu?.refresh()
}

function start() {
  const stopLanguage = watchLanguage(() => menu?.refresh())
  const stop = watch(refresh)
  let showOnClick: boolean | undefined
  function applySetting(enabled: boolean) {
    const initial = showOnClick === undefined
    showOnClick = enabled
    if (!enabled) menu?.close()
    else if (initial) menu?.openIfFocused()
  }
  const stopSetting = watchShowOnClick(applySetting, () => applySetting(false))
  const disconnect = observeInput(input => {
    menu = bindMenu(input, () => items, refresh, () => showOnClick === true)
    return () => {
      menu?.dispose()
      menu = undefined
    }
  })
  refresh()
  window.addEventListener('pagehide', () => {
    stop()
    stopLanguage()
    stopSetting()
    disconnect()
  }, { once: true })
}

start()
window.addEventListener('pageshow', event => {
  if (event.persisted) start()
})
