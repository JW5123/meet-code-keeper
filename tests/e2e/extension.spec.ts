import { chromium, expect, test, type BrowserContext, type Page } from '@playwright/test'
import { resolve } from 'node:path'

const dist = resolve('dist')
const origin = 'https://meet.google.com/'
const fixture = `<!doctype html><meta charset="utf-8">
<input aria-label="輸入會議代碼或連結" placeholder="輸入會議代碼或連結" oninput="document.querySelector('button').disabled=!this.value">
<button disabled onclick="this.textContent='sent'">加入</button><p>外部</p>`
const code = 'abc-defg-hij'
const name = 'A 專案晨會'
let context: BrowserContext
let popup: Page
let meet: Page
let profile: string
let requests: string[]

async function launch() {
  context = await chromium.launchPersistentContext(profile, {
    channel: 'chromium', args: ['--disable-extensions-except=' + dist, '--load-extension=' + dist],
  })
  requests = []
  await context.route(/^https?:/, route => {
    requests.push(route.request().url())
    return route.fulfill({ contentType: 'text/html', body: fixture })
  })
  popup = await context.newPage()
  await popup.goto('chrome://extensions-internals')
  const extensions = JSON.parse(await popup.locator('body').innerText())
  const id = extensions.find((e: { name: string }) => e.name === 'Meet Code Keeper').id
  await popup.goto('chrome-extension://' + id + '/popup.html')
  meet = await context.newPage()
  await meet.goto(origin + 'home?hl=zh-TW')
  await popup.bringToFront()
}

test.beforeEach(async ({}, info) => {
  profile = info.outputPath('profile')
  await launch()
  if (!info.title.startsWith('i18n')) {
    await popup.evaluate(() => chrome.storage.local.set({ language: 'zh-Hant' }))
  }
})
test.afterEach(async () => { await context?.close() })
const button = (name: string) => popup.getByRole('button', { name, exact: true }).first()
const field = () => meet.locator('input').first()
const menu = () => meet.locator('section[aria-label="Meet Code Keeper"]')
const query = () => popup.getByLabel('搜尋會議')
const saved = () => popup.evaluate(async () => (await chrome.storage.local.get('meetings')).meetings as import('../../src/domain/meeting').Meetings)

test('i18n 自動偵測、手動切換、跨入口同步及偏好保留', async () => {
  const ui = await popup.evaluate(() => chrome.i18n.getUILanguage())
  const auto = /^ja/i.test(ui) ? 'ja' : /^en/i.test(ui) ? 'en' : 'zh-Hant'
  const html = popup.locator('html')
  await expect(html).toHaveAttribute('lang', auto)
  await field().evaluate(el => {
    el.setAttribute('placeholder', '会議コードまたはリンクを入力')
    el.setAttribute('aria-label', '会議コードまたはリンクを入力')
  })
  await field().click()
  await expect(menu()).toHaveAttribute('lang', auto)
  await button(auto === 'en' ? 'Settings' : '設定').click()
  const choice = (value: string) => popup.locator('input[value="' + value + '"]')
  await expect(choice('auto')).toBeChecked()
  await popup.getByText('日本語').click()
  await expect(choice('ja')).toBeChecked()
  await expect(menu()).toContainText('会議を追加してください')
  await popup.reload()
  await expect(popup.getByText('保存済みの会議はありません')).toBeVisible()
  await button('設定').click()
  await popup.getByText('English').click()
  await expect(menu()).toContainText('Open Meet Code Keeper')
  await button('Back').click()
  await button('Add meeting').click()
  await button('Save').click()
  await expect(popup.getByText('Enter a valid Meet code or URL.')).toBeVisible()
  await button('Cancel').click()
  await button('Settings').click()
  await popup.getByText('繁體中文').click()
  await expect(menu()).toContainText('請從工具列')
  await popup.getByText('自動偵測（跟隨瀏覽器）').click()
  await expect(choice('auto')).toBeChecked()
  await expect(html).toHaveAttribute('lang', auto)
  await expect(menu()).toHaveAttribute('lang', auto)
  expect(await saved()).toBeUndefined()
})

async function form(title: string, value: string) {
  await popup.getByLabel('會議名稱').fill(title)
  await popup.getByLabel('Meet 代碼或網址').fill(value)
  await button('儲存').click()
}
async function add(title = name, value = code) {
  await button('新增會議').click()
  await form(title, value)
  await expect(query()).toHaveValue('')
  await expect(popup.locator('li').first()).toContainText(title)
}

test('點擊顯示開關預設開啟、即時同步並保留輸入搜尋', async () => {
  const toggle = popup.getByRole('switch', { name: '點擊 Meet 輸入框時顯示會議代碼' })
  await add()
  const original = await saved()
  await expect(popup.getByRole('switch')).toHaveCount(0)
  await button('設定').click()
  await expect(toggle).toBeChecked()
  await field().click()
  await expect(menu()).toContainText(name)
  await toggle.click()
  await expect(toggle).not.toBeChecked()
  await expect(menu()).toBeHidden()
  await popup.getByText('English').click()
  await expect(popup.getByRole('switch')).toHaveAccessibleName('Show meeting codes when I click the Meet input field')
  await expect(popup.getByRole('switch')).not.toBeChecked()
  await popup.getByText('日本語').click()
  await expect(popup.getByRole('switch')).toHaveAccessibleName('Meet の入力欄をクリックしたときに会議コードを表示')
  await expect(popup.getByRole('switch')).not.toBeChecked()
  await popup.getByText('繁體中文').click()
  await expect(toggle).toBeEnabled()
  await field().click()
  await expect(menu()).toBeHidden()
  await popup.reload()
  await button('設定').click()
  await meet.reload()
  await expect(toggle).toBeEnabled()
  await expect(toggle).not.toBeChecked()
  await expect(menu()).toHaveCount(1)
  await field().focus()
  await field().click()
  await expect(menu()).toBeHidden()
  await field().fill('專案')
  await expect(menu()).toContainText(name)
  await field().fill('')
  await expect(menu()).toBeHidden()
  await toggle.click()
  await expect(toggle).toBeChecked()
  await field().click()
  await expect(menu()).toContainText(name)
  expect(await saved()).toEqual(original)
})

test('設定儲存失敗時維持原開關狀態', async () => {
  await button('設定').click()
  const toggle = popup.getByRole('switch')
  await expect(toggle).toBeChecked()
  await popup.evaluate(() => { chrome.storage.local.set = async () => { throw Error() } })
  await toggle.click()
  await expect(popup.getByRole('alert')).toHaveText('設定儲存失敗，請重試')
  await expect(toggle).toBeChecked()
  await field().click()
  await expect(menu()).toBeVisible()
})

test('AT-01/02 空清單、網址正規化、重啟保留', async () => {
  await expect(popup.getByText('尚無會議')).toBeVisible()
  await field().click()
  await expect(menu()).toHaveText('請從工具列開啟 Meet Code Keeper 新增會議')
  await field().fill('手動')
  await expect(field()).toHaveValue('手動')
  await add(name, 'https://meet.google.com/ABC-defg-hij?authuser=1#x')
  await context.close()
  await launch()
  await expect(popup.locator('li')).toContainText(code)
  const [item] = await saved()
  expect(item).toEqual({ id: expect.any(String), name, code, createdAt: item.updatedAt, updatedAt: item.createdAt })
})

test('AT-03 驗證錯誤保留輸入、聚焦與查重', async () => {
  await add()
  await button('新增會議').click()
  for (const title of [' ', '字'.repeat(61)]) {
    await form(title, code)
    await expect(popup.getByLabel('會議名稱')).toBeFocused()
    await expect(popup.getByText('請輸入 1～60 字的會議名稱')).toBeVisible()
  }
  for (const raw of ['123', 'https://meet.google.com.fake/abcdefghij', 'ABCDEFGHIJ']) {
    await form('B', raw)
    await expect(popup.getByLabel('Meet 代碼或網址')).toBeFocused()
    await expect(popup.getByLabel('Meet 代碼或網址')).toHaveValue(raw)
    await expect(popup.getByText(raw === 'ABCDEFGHIJ' ? '此代碼已儲存為「A 專案晨會」' : '請輸入有效的 Meet 代碼或網址')).toBeVisible()
  }
  expect(await saved()).toHaveLength(1)
})

test('AT-04/05/06 雙入口搜尋、組字、填入與原生操作', async () => {
  await add()
  await add('另一場', 'klmnopqrst')
  await meet.bringToFront()
  await field().click()
  for (const input of [query(), field()]) {
    const rows = input.page() === popup ? popup.locator('li') : menu().locator('button')
    await input.dispatchEvent('compositionstart')
    await input.fill('專案')
    await expect(rows).toHaveCount(2)
    await input.dispatchEvent('compositionend')
    await expect(rows).toHaveCount(1)
    for (const part of [' 專案 ', 'ABC', 'cDe']) {
      await input.fill(part)
      await expect(rows).toHaveCount(1)
      await expect(rows).toContainText(name)
    }
    await input.fill('')
    await expect(rows).toHaveCount(2)
  }
  await menu().getByText(name).click()
  await expect(field()).toHaveValue(code)
  await expect(menu()).toBeHidden()
  await expect(meet.getByText('加入')).toBeEnabled()
  await field().fill('未找到')
  await expect(menu()).toHaveText('找不到符合的會議')
  await field().press('Escape')
  await expect(menu()).toBeHidden()
  await field().click()
  await expect(menu()).toBeVisible()
  await meet.getByText('外部').click()
  await expect(menu()).toBeHidden()
  await field().focus()
  await expect(field()).toHaveValue('未找到')
  await expect(menu()).toBeVisible()
  await field().fill(code)
  await meet.getByText('加入').click()
  await expect(meet.getByText('sent')).toBeVisible()
})

test('AT-07/08 編輯查重、取消與刪除同步', async () => {
  await add()
  await add('B', 'klmnopqrst')
  const before = await saved()
  await field().click()
  await query().fill('專案')
  await button('編輯').click()
  await button('取消').click()
  await expect(query()).toHaveValue('專案')
  await button('編輯').click()
  await form('新名稱', 'klmnopqrst')
  await expect(popup.getByText('此代碼已儲存為「B」')).toBeVisible()
  await form('新名稱', code)
  await expect(popup.getByText('已更新')).toBeVisible()
  await expect(popup.getByText('找不到符合的會議')).toBeVisible()
  await expect(menu()).toContainText('新名稱')
  const after = await saved()
  expect(after[1]).toEqual({ ...before[1], name: '新名稱', updatedAt: expect.any(String) })
  expect(after[1].updatedAt).not.toEqual(before[1].updatedAt)
  await query().fill('')
  await button('刪除').click()
  await expect(button('取消')).toBeFocused()
  await popup.keyboard.press('Escape')
  await expect(popup.locator('dialog')).toHaveCount(0)
  expect(await saved()).toEqual(after)
  for (const n of [1, 0]) {
    await button('刪除').click()
    await button('確認刪除').click()
    await expect(popup.locator('li')).toHaveCount(n)
  }
  await expect(popup.getByText('尚無會議')).toBeVisible()
  await expect(menu()).toContainText('請從工具列')
})

test('AT-09 複製參數與拒絕回饋', async () => {
  await add()
  await query().fill('專案')
  await popup.evaluate(() => {
    navigator.clipboard.writeText = async text => { document.body.dataset.copied = text }
  })
  await button('複製').click()
  await expect(popup.getByText('已複製')).toBeVisible()
  await expect(popup.locator('body')).toHaveAttribute('data-copied', code)
  await popup.evaluate(() => { navigator.clipboard.writeText = async () => { throw Error() } })
  await button('複製').click()
  await expect(popup.getByText('複製失敗，請手動複製')).toBeVisible()
  await expect(popup.locator('code')).toHaveText(code)
  await expect(query()).toHaveValue('專案')
})

test('AT-10 儲存失敗、異常資料與重試', async () => {
  await add()
  const original = await saved()
  await popup.evaluate(() => { chrome.storage.local.set = async () => { throw Error() } })
  await button('編輯').click()
  await form('修改', code)
  await expect(popup.getByText('儲存失敗，請重試')).toBeVisible()
  await button('取消').click()
  await button('刪除').click()
  await button('確認刪除').click()
  await expect(popup.getByText('刪除失敗，請重試')).toBeVisible()
  expect(await saved()).toEqual(original)
  await popup.reload()
  await field().click()
  await popup.evaluate(() => chrome.storage.local.set({ meetings: 'invalid' }))
  await expect(button('重試')).toBeVisible()
  await expect(menu()).toContainText('讀取失敗')
  await expect(button('新增會議')).toBeDisabled()
  expect(await saved()).toBe('invalid')
  await popup.evaluate(meetings => chrome.storage.local.set({ meetings }), original)
  await expect(menu()).toContainText(name)
  await expect(popup.locator('li')).toContainText(name)
})

test('AT-10 動態欄位、重複候選、定位與聊天室', async () => {
  await add()
  await meet.bringToFront()
  await field().click()
  await expect(menu()).toBeVisible()
  await field().evaluate(el => el.after(el.cloneNode(true)))
  await expect(menu()).toHaveCount(0)
  await meet.locator('input').last().evaluate(el => el.remove())
  await field().evaluate(el => { el.outerHTML = '<input aria-label="Enter a code or link" style="position:fixed;bottom:10px">' })
  await field().click()
  await expect(menu()).toHaveCount(1)
  await expect(menu()).toBeVisible()
  const box = (await menu().boundingBox())!
  expect(box.y + box.height).toBeLessThan((await field().boundingBox())!.y)
  await meet.goto(origin + code)
  await field().fill('聊天')
  await expect(menu()).toHaveCount(0)
  await expect(field()).toHaveValue('聊天')
})

test('AT-11 非 Meet 網站、權限與請求', async () => {
  const manifest = await popup.evaluate(() => chrome.runtime.getManifest())
  expect(manifest.permissions).toEqual(['storage'])
  expect(manifest.host_permissions).toBeUndefined()
  expect(manifest.content_scripts).toMatchObject([{ matches: [origin + '*'], all_frames: false, run_at: 'document_idle' }])
  await meet.goto('https://example.org/')
  await field().click()
  await add()
  await expect(menu()).toHaveCount(0)
  expect(requests).toEqual([origin + 'home?hl=zh-TW', 'https://example.org/'])
})

