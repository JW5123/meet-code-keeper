import { expect, test } from 'vitest'
import { normalizeCode, validate } from '../../src/domain/validation'
import { search } from '../../src/domain/search'
import { parse } from '../../src/storage/meetings'

const first = {
  id: crypto.randomUUID(), name: 'A 專案晨會', code: 'abc-defg-hij',
  createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-03-01T00:00:00.000Z',
}
const second = { ...first, id: crypto.randomUUID(), name: 'XYZ', code: 'klm-nopq-rst',
  createdAt: '2026-02-01T00:00:00.000Z' }

test.each([' ABCDEFGHIJ ', 'abc-DEFG-hij', 'https://meet.google.com/abc-defg-hij?authuser=1',
  'HTTPS://MEET.GOOGLE.COM:443/ABCDEFGHIJ/#fragment'])('正規化 %s', value => {
  expect(normalizeCode(value)).toBe(first.code)
})

test.each(['', 'abc-defghij', 'abcdefgh1j', 'abcdefghijk', 'http://meet.google.com/abcdefghij',
  'https://meet.google.com.test/abcdefghij', 'https://user:pass@meet.google.com/abcdefghij',
  'https://meet.google.com:444/abcdefghij', 'https://meet.google.com/abcdefghij/x',
  'https://meet.google.com/x/../abcdefghij', 'https://meet.google.com/lookup/nickname',
  'https://meet.google.com/abc-defg-hij//'])('拒絕 %s', value => {
  expect(normalizeCode(value)).toBeUndefined()
})

test('以 Unicode 字元計算去除空白後的名稱', () => {
  const check = (n: number) => validate(' ' + '😀'.repeat(n) + ' ', first.code, [])
  expect(check(0).errors?.name).toBeTruthy()
  expect(check(60).value?.name).toBe('😀'.repeat(60))
  expect(check(61).errors?.name).toBeTruthy()
})

test('標準代碼查重、排除自身、允許重名', () => {
  expect(validate('B', 'ABCDEFGHIJ', [first]).errors).toMatchObject({ code: 'duplicate', duplicateName: first.name })
  expect(validate('B', first.code, [first], first.id).value).toBeDefined()
  expect(validate(first.name, second.code, [first]).value).toBeDefined()
})

test('搜尋忽略前後空白、大小寫與代碼連字號，依建立時間排序', () => {
  const items = [first, second]
  for (const query of [' 專案 ', ' a ', 'CDE', 'c-DE']) expect(search(items, query)).toEqual([first])
  expect(search(items, ' ')).toEqual([second, first])
  expect(search(items, '缺席')).toEqual([])
  expect(items[0]).toBe(first)
})

test('缺少儲存鍵視為空清單，格式錯誤及重複資料拒絕讀取', () => {
  expect(parse(undefined)).toEqual([])
  expect(parse([first, second])).toHaveLength(2)
  for (const value of [null, {}, [{}], [first, first], [{ ...first, code: 'ABCDEFGHIJ' }],
    [{ ...first, name: ' ' }], [{ ...first, createdAt: 'yesterday' }]]) {
    expect(() => parse(value)).toThrow()
  }
})
