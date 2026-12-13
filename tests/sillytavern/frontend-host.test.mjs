import assert from 'node:assert/strict'
import test from 'node:test'
import { JSDOM } from 'jsdom'

// Keep the first RED an assertion about the missing host, not a loader error.
const adapterUrl = new URL('../../src/sillytavern/frontend-host.ts', import.meta.url)
const adapter = await import(adapterUrl.href).catch(error => {
  if (error.code === 'ERR_MODULE_NOT_FOUND' && error.url === adapterUrl.href) return {}
  throw error
})

function fixture(t, html = '') {
  const dom = new JSDOM(`<!doctype html><html><body>
    <div id="extensions_settings">${html}</div><div id="extensions_settings2"></div>
    <div id="chat"><div class="mes" mesid="0"><div class="mes_text">Original roleplay</div></div></div>
    <div id="send_form"><div id="extensionsMenu"></div><textarea id="send_textarea">Unsent draft</textarea><div id="rightSendForm"><button id="send_but">Send</button></div></div>
  </body></html>`, { url: 'http://localhost/', pretendToBeVisual: true })
  const globals = ['window', 'document', 'HTMLElement', 'Element', 'Node', 'File', 'Blob', 'FileReader', 'MutationObserver', 'CustomEvent', 'getComputedStyle']
  const saved = new Map(globals.map(name => [name, Object.getOwnPropertyDescriptor(globalThis, name)]))
  for (const name of globals) Object.defineProperty(globalThis, name, { configurable: true, writable: true, value: name === 'getComputedStyle' ? dom.window.getComputedStyle.bind(dom.window) : dom.window[name] })
  let active = { chatId: 'chat-a', characterId: 'character-a' }
  let native = { chat: [{ mes: 'Original roleplay', extra: { pocketId: 'pocket-message-a' } }] }
  const sends = []
  const backend = new Set()
  const events = new Map()
  const options = {
    getContext: () => native,
    getActiveChat: () => active,
    sendToBackend: payload => sends.push(payload),
    onBackendMessage: handler => { backend.add(handler); return () => backend.delete(handler) },
    onHostEvent: (name, handler) => { if (!events.has(name)) events.set(name, new Set()); events.get(name).add(handler); return () => events.get(name).delete(handler) },
    permissions: { getGranted: async () => ['ui_panels'], request: async () => ['ui_panels'] },
  }
  let host
  t.after(() => {
    host?.destroy()
    dom.window.close()
    for (const [name, descriptor] of saved) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor)
      else delete globalThis[name]
    }
  })
  return {
    dom, options, sends, backend, events,
    setActive: value => { active = value },
    setNative: value => { native = value },
    host() {
      assert.equal(typeof adapter.createFrontendHost, 'function', 'SillyTavern frontend host is not implemented')
      return host ||= adapter.createFrontendHost(options)
    },
  }
}

test('mounts Pocket in a collapsed native settings drawer without covering chat', t => {
  const f = fixture(t)
  const host = f.host()
  const chat = document.querySelector('#chat')
  const before = chat.outerHTML
  const drawer = host.ui.registerDrawerTab({ id: 'lumiphone', title: 'Pocket', description: 'Open Pocket' })
  const nativeDrawer = drawer.root.closest('details')
  assert.ok(nativeDrawer, 'Pocket must use a native expandable settings drawer')
  assert.equal(nativeDrawer.parentElement.id, 'extensions_settings')
  assert.equal(nativeDrawer.open, false)
  let activated = 0
  drawer.onActivate(() => activated++)
  drawer.root.append(document.createElement('main'))
  drawer.activate()
  assert.equal(nativeDrawer.open, true)
  assert.equal(activated, 1)
  drawer.setBadge('2')
  assert.match(nativeDrawer.querySelector('summary').textContent, /Pocket.*2/)

  const launcher = host.ui.createFloatWidget({ width: 58, height: 58, initialPosition: { x: 20, y: 80 }, chromeless: true, resizable: false })
  assert.equal(launcher.isVisible(), true, 'Only the compact launcher should initially be visible')
  const phone = host.ui.createFloatWidget({ width: 360, height: 700, chromeless: true })
  assert.equal(phone.isVisible(), false, 'A handset must not obscure chat before it is opened')
  phone.setVisible(true)
  assert.equal(phone.isVisible(), true)
  phone.setVisible(false)
  assert.equal(phone.isVisible(), false)
  assert.equal(chat.outerHTML, before)
  assert.equal(document.querySelector('#send_textarea').value, 'Unsent draft')
})

test('adds a disposable Pocket input action without sending the native draft', t => {
  const f = fixture(t)
  const host = f.host()
  const action = host.ui.registerInputBarAction({ id: 'open-lumiphone', label: 'Open Pocket', subtitle: 'SillyTavern phone', iconSvg: '<svg viewBox="0 0 24 24"><path d="M1 1h2"/></svg>' })
  const button = document.querySelector('#extensionsMenu button')
  assert.ok(button)
  assert.equal(button.type, 'button')
  assert.equal(button.getAttribute('aria-label'), 'Open Pocket')
  assert.ok(button.querySelector('svg path'))
  let clicks = 0
  const stop = action.onClick(() => clicks++)
  button.click()
  assert.equal(clicks, 1)
  action.setEnabled(false)
  button.click()
  assert.equal(clicks, 1)
  action.setEnabled(true)
  action.setLabel('Show Pocket')
  action.setSubtitle('Native phone')
  assert.equal(button.getAttribute('aria-label'), 'Show Pocket')
  assert.match(button.title, /Native phone/)
  stop()
  button.click()
  assert.equal(clicks, 1)
  assert.equal(f.sends.length, 0)
  assert.equal(document.querySelector('#send_textarea').value, 'Unsent draft')
  action.destroy()
  button.click()
  assert.equal(button.isConnected, false)
  assert.equal(clicks, 1)
})

test('opens the native extensions panel for the fallback settings drawer', async t => {
  const f = fixture(t)
  document.querySelector('#extensions_settings').remove()
  const nativePanel = document.createElement('div')
  nativePanel.className = 'drawer'
  const nativeToggle = document.createElement('button')
  nativeToggle.className = 'drawer-toggle'
  const content = document.createElement('div')
  content.className = 'drawer-content closedDrawer'
  content.append(document.querySelector('#extensions_settings2'))
  nativePanel.append(nativeToggle, content)
  document.body.append(nativePanel)
  let nativeOpens = 0
  nativeToggle.addEventListener('click', () => nativeOpens++)
  const host = f.host()
  const drawer = host.ui.registerDrawerTab({ id: 'lumiphone', title: 'Pocket', iconSvg: '<svg onload="bad()" viewBox="0 0 24 24"><script>bad()</script><rect width="10" height="20"/></svg>' })
  const details = drawer.root.closest('details')
  assert.equal(details.parentElement.id, 'extensions_settings2')
  assert.ok(details.querySelector('summary svg rect'))
  assert.equal(details.querySelector('script,[onload]'), null)
  let activates = 0
  const stop = drawer.onActivate(() => activates++)
  drawer.activate()
  await new Promise(resolve => f.dom.window.setTimeout(resolve, 0))
  assert.equal(nativeOpens, 1)
  assert.equal(activates, 1, 'Native toggle notifications must not duplicate activation callbacks')
  details.open = false
  await new Promise(resolve => f.dom.window.setTimeout(resolve, 0))
  assert.equal(drawer.root.hidden, true)
  details.querySelector('summary').click()
  await new Promise(resolve => f.dom.window.setTimeout(resolve, 0))
  assert.equal(activates, 2)
  stop()
  drawer.destroy()
  assert.equal(details.isConnected, false)
  document.querySelector('#extensionsMenu').remove()
  const action = host.ui.registerInputBarAction({ label: 'Open Pocket' })
  assert.equal(action.root.parentElement.id, 'rightSendForm')
})

test('keeps widget geometry and fullscreen transitions local to its surface', t => {
  const f = fixture(t)
  Object.defineProperties(f.dom.window, { innerWidth: { value: 1000, configurable: true }, innerHeight: { value: 800, configurable: true } })
  const host = f.host()
  assert.deepEqual(host.ui.geometry.layoutViewportSize(), { width: 1000, height: 800 })
  assert.equal(host.ui.geometry.toLayoutPx(23), 23)
  const widget = host.ui.createFloatWidget({ width: 360, height: 700, initialPosition: { x: 10, y: 20 }, chromeless: true })
  const surface = widget.root.closest('.pocket-st-float')
  assert.equal(surface.style.position, 'fixed')
  const positions = [], sizes = [], fullscreen = [], visibility = []
  widget.onPositionChange(value => positions.push(value))
  widget.onSizeChange(value => sizes.push(value))
  widget.onFullscreenChange(value => fullscreen.push(value))
  const stop = widget.onVisibilityChange(value => visibility.push(value))
  assert.deepEqual(widget.getPosition(), { x: 10, y: 20 })
  widget.moveTo(9999, 80)
  assert.deepEqual(widget.getPosition(), { x: 640, y: 80 })
  widget.setSize(200, 300)
  assert.deepEqual(widget.getSize(), { width: 200, height: 300 })
  assert.equal(surface.style.width, '200px')
  widget.setFullscreen(true)
  assert.equal(widget.isFullscreen(), true)
  assert.equal(widget.isVisible(), false, 'Fullscreen must not implicitly open a hidden handset')
  assert.deepEqual(widget.getSize(), { width: 1000, height: 800 })
  assert.deepEqual(widget.getPosition(), { x: 0, y: 0 })
  widget.setFullscreen(false)
  assert.deepEqual(widget.getSize(), { width: 200, height: 300 })
  assert.deepEqual(widget.getPosition(), { x: 640, y: 80 })
  assert.deepEqual(fullscreen, [true, false])
  assert.ok(positions.length >= 1 && sizes.length >= 1)
  widget.setTouchScrollMode('native')
  assert.equal(widget.root.dataset.touchScrollMode, 'native')
  widget.show()
  widget.setVisible(true)
  widget.hide()
  assert.deepEqual(visibility, [true, false])
  stop()
  widget.show()
  assert.deepEqual(visibility, [true, false])
  widget.destroy()
  assert.equal(surface.isConnected, false)
  assert.equal(widget.isVisible(), false)
})

function pointer(f, target, type, x, y) {
  const event = new f.dom.window.MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 })
  Object.defineProperties(event, { pointerId: { value: 1 }, isPrimary: { value: true } })
  target.dispatchEvent(event)
  return event
}

test('drags only launchers or explicit handles and preserves text selection', t => {
  const f = fixture(t)
  const host = f.host()
  const launcher = host.ui.createFloatWidget({ width: 58, height: 58, initialPosition: { x: 20, y: 80 }, chromeless: true, resizable: false, snapToEdge: false })
  const button = document.createElement('button')
  button.className = 'lumiphone-launcher'
  launcher.root.append(button)
  let clicks = 0, ends = 0
  button.addEventListener('click', () => clicks++)
  launcher.onDragEnd(() => ends++)
  assert.equal(pointer(f, button, 'pointerdown', 25, 85).defaultPrevented, false)
  assert.equal(pointer(f, f.dom.window, 'pointermove', 27, 86).defaultPrevented, false)
  assert.equal(pointer(f, f.dom.window, 'pointermove', 45, 115).defaultPrevented, true)
  pointer(f, f.dom.window, 'pointerup', 45, 115)
  assert.deepEqual(launcher.getPosition(), { x: 40, y: 110 })
  assert.equal(ends, 1)
  button.click()
  assert.equal(clicks, 0, 'A drag must not also open the phone')
  assert.equal(launcher.root.closest('.pocket-st-float').querySelector('.pocket-st-resize-handle'), null)

  const phone = host.ui.createFloatWidget({ width: 200, height: 100, initialPosition: { x: 20, y: 20 }, visible: true, chromeless: true })
  phone.root.innerHTML = '<p>Select this text</p><input value="Keep me"><div data-pocket-drag-handle>Move phone</div>'
  const text = phone.root.querySelector('p')
  assert.equal(pointer(f, text, 'pointerdown', 30, 30).defaultPrevented, false)
  assert.equal(pointer(f, f.dom.window, 'pointermove', 80, 90).defaultPrevented, false)
  pointer(f, f.dom.window, 'pointerup', 80, 90)
  assert.deepEqual(phone.getPosition(), { x: 20, y: 20 })
  pointer(f, phone.root.querySelector('[data-pocket-drag-handle]'), 'pointerdown', 20, 20)
  pointer(f, f.dom.window, 'pointermove', 50, 60)
  pointer(f, f.dom.window, 'pointerup', 50, 60)
  assert.deepEqual(phone.getPosition(), { x: 50, y: 60 })
  const grip = phone.root.closest('.pocket-st-float').querySelector('.pocket-st-resize-handle')
  assert.ok(grip)
  pointer(f, grip, 'pointerdown', 200, 100)
  pointer(f, f.dom.window, 'pointermove', 240, 120)
  pointer(f, f.dom.window, 'pointerup', 240, 120)
  assert.deepEqual(phone.getSize(), { width: 240, height: 120 })
  assert.equal(phone.root.querySelector('input').value, 'Keep me')
  phone.destroy()
  pointer(f, f.dom.window, 'pointermove', 500, 500)
  assert.deepEqual(phone.getPosition(), { x: 50, y: 60 })
})

test('opens Pocket modals on a warm cream surface instead of browser white', t => {
  const f = fixture(t)
  f.host().ui.showModal({ title: 'Set up Pocket', width: 620, maxHeight: 760 })
  const dialog = document.querySelector('dialog.pocket-st-modal')
  assert.ok(dialog?.open)
  assert.equal(f.dom.window.getComputedStyle(dialog).backgroundColor, 'rgb(244, 237, 223)')
  assert.equal(f.dom.window.getComputedStyle(dialog).colorScheme, 'light')
  assert.equal(document.querySelector('#send_textarea').value, 'Unsent draft')
})

test('supports the original Pocket modal dismissal contract without leaked dialogs', t => {
  const f = fixture(t), host = f.host()
  const modal = host.ui.showModal({ title: 'Set up Pocket' })
  assert.equal(typeof modal.onDismiss, 'function')
  assert.equal(typeof modal.dismiss, 'function')
  let dismissed = 0
  modal.onDismiss(() => dismissed++)
  modal.dismiss(); modal.dismiss()
  assert.equal(dismissed, 1)
  assert.equal(document.querySelector('.pocket-st-modal'), null)
  const reopened = host.ui.showModal({ title: 'Set up Pocket' })
  reopened.onDismiss(() => dismissed++)
  document.querySelector('.pocket-st-modal header button').click()
  assert.equal(dismissed, 2)
  assert.equal(document.querySelector('.pocket-st-modal'), null)
})

