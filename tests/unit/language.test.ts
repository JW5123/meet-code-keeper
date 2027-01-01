import { expect, test } from 'vitest'
import { resolveLanguage } from '../../src/i18n'

test.each([
  ['zh-TW', 'zh-Hant'], ['zh-CN', 'zh-Hant'], ['en-US', 'en'], ['en_GB', 'en'],
  ['ja', 'ja'], ['ja-JP', 'ja'], ['fr-FR', 'en'], ['ko-KR', 'en'], ['', 'en'],
])('自動偵測 %s', (locale, expected) => {
  expect(resolveLanguage('auto', locale)).toBe(expected)
})

test('手動設定優先於瀏覽器語言', () => {
  expect(resolveLanguage('ja', 'en-US')).toBe('ja')
  expect(resolveLanguage('en', 'zh-TW')).toBe('en')
  expect(resolveLanguage('zh-Hant', 'ja-JP')).toBe('zh-Hant')
})
