import { detectInput } from './detectInput'

export function autofill(input: HTMLInputElement, code: string) {
  if (detectInput() !== input) return
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
  setter.call(input, code)
  input.dispatchEvent(new InputEvent('input', {
    bubbles: true, composed: true, inputType: 'insertReplacementText', data: code,
  }))
}
