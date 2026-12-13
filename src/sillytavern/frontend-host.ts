type Cleanup = () => void

type FrontendHostOptions = {
  getContext: () => any
  getActiveChat: () => { chatId: string | null; characterId: string | null }
  sendToBackend: (payload: any) => void
  onBackendMessage: (handler: (payload: any) => void) => Cleanup
  onHostEvent: (name: string, handler: (payload: any) => void) => Cleanup
  permissions: any
  renderIndependentApiSettings?: (callbacks?: { onSaved?: () => void; onError?: (error: Error) => void }) => HTMLElement
}

/** Native SillyTavern surfaces for the existing Pocket frontend. */
export function createFrontendHost(options: FrontendHostOptions): any {
  const doc = document
  const win = doc.defaultView!
  const resources = new Set<Cleanup>()
  let destroyed = false

  function scope(remove: Cleanup = () => {}) {
    const cleanups = new Set<Cleanup>()
    let alive = true
    const destroy = () => {
      if (!alive) return
      alive = false
      resources.delete(destroy)
      for (const cleanup of [...cleanups]) {
        try { cleanup() } catch { /* Continue disposing the other owned resources. */ }
      }
      remove()
    }
    if (destroyed) throw new Error('The SillyTavern Pocket host has been destroyed.')
    resources.add(destroy)
    const add = (cleanup: Cleanup): Cleanup => {
      if (!alive) { cleanup(); return () => {} }
      const stop = () => { if (cleanups.delete(stop)) cleanup() }
      cleanups.add(stop)
      return stop
    }
    const listen = (target: EventTarget, name: string, handler: EventListener, capture = false) => {
      target.addEventListener(name, handler, capture)
      return add(() => target.removeEventListener(name, handler, capture))
    }
    return { add, listen, destroy, get alive() { return alive } }
  }

  function channel<T>(owner: ReturnType<typeof scope>) {
    const handlers = new Set<(value: T) => void>()
    return {
      on(handler: (value: T) => void): Cleanup {
        if (!owner.alive) return () => {}
        handlers.add(handler)
        return owner.add(() => { handlers.delete(handler) })
      },
      emit(value: T) {
        if (owner.alive) for (const handler of [...handlers]) if (handlers.has(handler)) handler(value)
      },
    }
  }

  const style = doc.createElement('style')
  style.dataset.pocketStHost = 'true'
  style.textContent = `
    .pocket-st-drawer>summary{display:flex;align-items:center;gap:.5em;cursor:pointer}
    .pocket-st-drawer-content{min-width:0}
    .pocket-st-badge{margin-inline-start:auto}
    .pocket-st-float{position:fixed;z-index:3100;box-sizing:border-box;max-width:100vw;max-height:100dvh}
    .pocket-st-float-content{width:100%;height:100%;min-width:0;min-height:0}
    .pocket-st-float[hidden],.pocket-st-float-content[hidden],.pocket-st-drawer-content[hidden]{display:none!important}
    dialog.pocket-st-modal{--lumiverse-primary:#6e5135;--lumiverse-text:#30291f;--lumiverse-text-muted:#665b4a;--lumiverse-border:#ccbea6;--lumiverse-bg-elevated:#efe5d2;--lumiverse-fill:#e6d8bf;--lumiverse-fill-subtle:#f4eddf;--lumiverse-text-on-primary:#fff7e9;color-scheme:light;background:#f4eddf;color:#30291f;border:1px solid #c9b99a;border-radius:16px;padding:20px;box-shadow:0 20px 70px #221c1466;font:400 14px/1.6 system-ui,sans-serif}
    dialog.pocket-st-modal::backdrop{background:#221c1494}
    .pocket-st-modal>header{display:flex;align-items:center;justify-content:space-between;gap:16px;position:sticky;top:0;z-index:1;padding:4px 0 14px;background:#f4eddf;border-bottom:1px solid #ccbea6;margin-bottom:18px}
    .pocket-st-modal>header>strong{font-size:18px;color:#30291f}
    .pocket-st-modal .lp-setup .lp-copy{font-size:14px;line-height:1.65;color:#665b4a}
    .pocket-st-modal .lp-setup .lp-setup-mode-copy>span{font-size:13px;line-height:1.6;color:#665b4a}
    .pocket-st-modal :is(.lp-input,.text_pole,.lp-select,.lp-textarea){background:#f4eddf;color:#30291f;border:1px solid #b5a58a;min-height:42px;padding:10px;border-radius:9px;font:inherit;box-shadow:none}
    .pocket-st-modal :is(.lp-select,select) option{background:#f4eddf;color:#30291f}
    .pocket-st-modal input::placeholder,.pocket-st-modal textarea::placeholder{color:#716451;opacity:1}
    .pocket-st-modal input[type=checkbox]{accent-color:#6e5135}
    .pocket-st-modal .menu_button{background:#e6d8bf;color:#30291f;border:1px solid #b5a58a;border-radius:9px;min-height:40px;padding:9px 14px;font:600 13px/1.4 system-ui,sans-serif;text-shadow:none;box-shadow:none}
    .pocket-st-modal :is(button,input,select,textarea):focus-visible{outline:2px solid #6e5135;outline-offset:3px}
    .pocket-st-modal .pocket-st-field{display:grid;gap:6px;margin:12px 0;font-weight:600;color:#30291f}
    .pocket-st-modal .pocket-st-field:has(input[type=checkbox]){display:flex;align-items:flex-start;gap:10px;font-weight:400}
    .pocket-st-modal .pocket-st-field:has(input[type=checkbox]) input{order:-1;flex:none;margin-top:5px}
    .pocket-st-modal .pocket-st-independent-api{display:grid;gap:8px;padding:16px;border:1px solid #ccbea6;border-radius:12px;background:#efe5d2}
    .pocket-st-modal .pocket-st-independent-api h3{font-size:15px;margin:0;color:#30291f}
    .pocket-st-modal .pocket-st-independent-api .lp-row-between{display:flex;gap:8px;flex-wrap:wrap}
  `
  doc.head.append(style)
  scope(() => style.remove())

  function registerDrawerTab(config: any) {
    const mount = doc.querySelector('#extensions_settings') || doc.querySelector('#extensions_settings2')
    if (!mount) throw new Error('SillyTavern extension settings are not available.')
    const drawer = doc.createElement('details')
    drawer.className = 'extension_container inline-drawer pocket-st-drawer'
    drawer.dataset.pocketDrawerId = String(config.id || 'pocket')
    const summary = doc.createElement('summary')
    summary.className = 'inline-drawer-header'
    const title = doc.createElement('strong')
    title.textContent = String(config.title || 'Pocket')
    const badge = doc.createElement('span')
    badge.className = 'pocket-st-badge'
    badge.hidden = true
    if (config.iconSvg) summary.append(svgIcon(String(config.iconSvg)))
    summary.append(title, badge)
    const root = doc.createElement('div')
    root.className = 'lumiphone-drawer pocket-st-drawer-content'
    root.hidden = true
    drawer.append(summary, root)
    mount.append(drawer)
    const owner = scope(() => drawer.remove())
    const activation = channel<void>(owner)
    let open = false
    const sync = () => {
      root.hidden = !drawer.open
      if (open === drawer.open) return
      open = drawer.open
      if (open) activation.emit(undefined)
    }
    owner.listen(drawer, 'toggle', sync)
    return {
      root,
      setBadge(value: string | number | null) {
        if (!owner.alive) return
        badge.textContent = value == null ? '' : String(value)
        badge.hidden = value == null || value === ''
      },
      activate() {
        if (!owner.alive) return
        const nativeContent = drawer.closest('.drawer-content')
        if (nativeContent && (nativeContent.classList.contains('closedDrawer') || win.getComputedStyle(nativeContent).display === 'none')) {
          nativeContent.parentElement?.querySelector<HTMLElement>(':scope > .drawer-toggle')?.click()
        }
        drawer.open = true
        sync()
        drawer.scrollIntoView?.({ block: 'nearest' })
      },
      onActivate: activation.on,
      destroy: owner.destroy,
    }
  }

  function viewport() {
    return { width: Math.max(1, win.innerWidth), height: Math.max(1, win.innerHeight) }
  }

  function positive(value: unknown, fallback: number) {
    return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : fallback
  }

  let serial = 0
  function createFloatWidget(config: any = {}) {
    const surface = doc.createElement('div')
    surface.className = 'pocket-st-float'
    surface.style.position = 'fixed'
    surface.dataset.chromeless = String(Boolean(config.chromeless))
    surface.title = String(config.tooltip || '')
    const root = doc.createElement('div')
    root.className = 'pocket-st-float-content'
    surface.append(root)
    doc.body.append(surface)
    const owner = scope(() => surface.remove())
    const positionChanges = channel<{ x: number; y: number }>(owner)
    const sizeChanges = channel<{ width: number; height: number }>(owner)
    const fullscreenChanges = channel<boolean>(owner)
    const visibilityChanges = channel<boolean>(owner)
    const dragEnds = channel<{ x: number; y: number }>(owner)
    let width = positive(config.width, 360)
    let height = positive(config.height, 700)
    let x = Number.isFinite(config.initialPosition?.x) ? config.initialPosition.x : 16
    let y = Number.isFinite(config.initialPosition?.y) ? config.initialPosition.y : 16
    let fullscreen = Boolean(config.fullscreen)
    let visible = Boolean(config.visible ?? (!fullscreen && width <= 80 && height <= 80))
    let position = { x: 0, y: 0 }
    let size = { width: 0, height: 0 }
    const render = () => {
      if (!owner.alive) return
      const view = viewport()
      const visual = fullscreen ? win.visualViewport : null
      const nextSize = {
        width: fullscreen ? visual?.width || view.width : Math.min(width, view.width),
        height: fullscreen ? visual?.height || view.height : Math.min(height, view.height),
      }
      if (!fullscreen) {
        x = Math.max(0, Math.min(x, view.width - nextSize.width))
        y = Math.max(0, Math.min(y, view.height - nextSize.height))
      }
      const nextPosition = fullscreen ? { x: visual?.offsetLeft || 0, y: visual?.offsetTop || 0 } : { x, y }
      const resized = nextSize.width !== size.width || nextSize.height !== size.height
      const moved = nextPosition.x !== position.x || nextPosition.y !== position.y
      size = nextSize
      position = nextPosition
      surface.style.width = `${size.width}px`
      surface.style.height = `${size.height}px`
      surface.style.left = `${position.x}px`
      surface.style.top = `${position.y}px`
      surface.dataset.fullscreen = String(fullscreen)
      if (resized) sizeChanges.emit({ ...size })
      if (moved) positionChanges.emit({ ...position })
    }
    const setVisible = (value: boolean) => {
      if (!owner.alive || visible === Boolean(value)) return
      visible = Boolean(value)
      surface.hidden = root.hidden = !visible
      visibilityChanges.emit(visible)
    }
    const setTouchScrollMode = (mode: 'guarded' | 'native') => {
      if (!owner.alive) return
      root.dataset.touchScrollMode = mode === 'native' ? 'native' : 'guarded'
      root.style.overscrollBehavior = mode === 'native' ? '' : 'contain'
    }
    surface.hidden = root.hidden = !visible
    setTouchScrollMode(config.touchScrollMode || 'guarded')
    render()
    owner.listen(win, 'resize', render)
    if (win.visualViewport) {
      owner.listen(win.visualViewport, 'resize', render)
      owner.listen(win.visualViewport, 'scroll', render)
    }
    let drag: {pointer: number; mode: 'move' | 'resize'; startX: number; startY: number; x: number; y: number; width: number; height: number; moved: boolean} | null = null
    let suppressClick = false
    const grip = config.resizable === false ? null : doc.createElement('div')
    if (grip) { grip.className = 'pocket-st-resize-handle'; grip.setAttribute('aria-label','Resize Pocket'); Object.assign(grip.style,{position:'absolute',right:'0',bottom:'0',width:'18px',height:'18px',cursor:'nwse-resize',touchAction:'none'}); surface.append(grip) }
    owner.listen(surface,'pointerdown',event => {
      const pointer = event as PointerEvent, target = event.target as Element
      if (fullscreen || pointer.button !== 0 || pointer.isPrimary === false || !(target instanceof win.Element)) return
      const resize = Boolean(grip && (target === grip || grip.contains(target)))
      if (!resize && !target.closest('.lumiphone-launcher,[data-pocket-drag-handle]')) return
      drag = {pointer:pointer.pointerId,mode:resize ? 'resize' : 'move',startX:pointer.clientX,startY:pointer.clientY,x,y,width,height,moved:false}
    })
    owner.listen(win,'pointermove',event => {
      const pointer = event as PointerEvent
      if (!drag || pointer.pointerId !== drag.pointer) return
      const dx = pointer.clientX - drag.startX, dy = pointer.clientY - drag.startY
      if (!drag.moved && Math.hypot(dx,dy) < 5) return
      drag.moved = true; event.preventDefault(); surface.style.userSelect = 'none'
      if (drag.mode === 'move') { x = drag.x + dx; y = drag.y + dy }
      else { width = Math.max(120,drag.width + dx); height = Math.max(80,drag.height + dy) }
      render()
    })
    owner.listen(win,'pointerup',event => {
      const pointer = event as PointerEvent
      if (!drag || pointer.pointerId !== drag.pointer) return
      const completed = drag; drag = null; surface.style.userSelect = ''
      if (completed.moved) {
        suppressClick = true
        if (completed.mode === 'move' && config.snapToEdge === true) { x = x + size.width / 2 < viewport().width / 2 ? 0 : viewport().width - size.width; render() }
        dragEnds.emit({...position})
      }
    })
    owner.listen(win,'pointercancel',() => { drag = null; surface.style.userSelect = '' })
    owner.listen(surface,'click',event => { if (suppressClick) { suppressClick = false; event.preventDefault(); event.stopImmediatePropagation() } },true)
    return {
      root,
      widgetId: `pocket-st-float-${++serial}`,
      moveTo(nextX: number, nextY: number) {
        if (!owner.alive || !Number.isFinite(nextX) || !Number.isFinite(nextY)) return
        x = nextX; y = nextY; render()
      },
      getPosition: () => ({ ...position }),
      setSize(nextWidth: number, nextHeight: number) {
        if (!owner.alive) return
        width = positive(nextWidth, width); height = positive(nextHeight, height); render()
      },
      getSize: () => ({ ...size }),
      setVisible,
      show: () => setVisible(true),
      hide: () => setVisible(false),
      isVisible: () => owner.alive && visible,
      setFullscreen(value: boolean) {
        if (!owner.alive || fullscreen === Boolean(value)) return
        fullscreen = Boolean(value); render(); fullscreenChanges.emit(fullscreen)
      },
      isFullscreen: () => fullscreen,
      setTouchScrollMode,
      onPositionChange: positionChanges.on,
      onSizeChange: sizeChanges.on,
      onResize: sizeChanges.on,
      onFullscreenChange: fullscreenChanges.on,
      onVisibilityChange: visibilityChanges.on,
      onDragEnd: dragEnds.on,
      destroy: owner.destroy,
    }
  }

  function svgIcon(markup: string): HTMLElement {
    const icon = doc.createElement('span')
    icon.className = 'pocket-st-action-icon'
    icon.setAttribute('aria-hidden', 'true')
    const template = doc.createElement('template')
    template.innerHTML = markup
    const svg = template.content.querySelector('svg')
    if (svg) {
      const allowed = new Set(['svg', 'g', 'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'title', 'desc'])
      for (const node of [svg, ...svg.querySelectorAll('*')]) {
        if (!allowed.has(node.localName)) { node.remove(); continue }
        for (const attr of [...node.attributes]) {
          if (/^on/i.test(attr.name) || /href|src|style/i.test(attr.name) || /url\s*\(/i.test(attr.value)) node.removeAttribute(attr.name)
        }
      }
      icon.append(svg)
    }
    return icon
  }

  function registerInputBarAction(config: any) {
    const mount = doc.querySelector('#extensionsMenu') || doc.querySelector('#send_but')?.parentElement || doc.querySelector('#send_form')
    if (!mount) throw new Error('The SillyTavern input bar is not available.')
    const button = doc.createElement('button')
    button.type = 'button'
    button.className = 'menu_button pocket-st-input-action'
    if (mount.id === 'extensionsMenu') button.classList.add('list-group-item', 'flex-container')
    button.dataset.pocketActionId = String(config.id || 'open-pocket')
    const text = doc.createElement('span')
    button.append(svgIcon(String(config.iconSvg || '')), text)
    mount.append(button)
    const owner = scope(() => button.remove())
    const clicks = channel<MouseEvent>(owner)
    let label = String(config.label || 'Open Pocket')
    let subtitle = String(config.subtitle || '')
    const sync = () => {
      text.textContent = label
      button.setAttribute('aria-label', label)
      button.title = subtitle ? `${label} — ${subtitle}` : label
    }
    sync()
    button.disabled = config.enabled === false
    owner.listen(button, 'click', event => {
      event.preventDefault()
      event.stopPropagation()
      if (!button.disabled) clicks.emit(event as MouseEvent)
    })
    return {
      root: button,
      onClick: clicks.on,
      setLabel(value: string) { if (owner.alive) { label = String(value); sync() } },
      setSubtitle(value: string) { if (owner.alive) { subtitle = String(value); sync() } },
      setEnabled(value: boolean) { if (owner.alive) button.disabled = !value },
      destroy: owner.destroy,
    }
  }

  function requestDockPanel(config: any = {}) {
    const view = viewport(), width = positive(config.size,360)
    const widget = createFloatWidget({width,height:view.height,initialPosition:{x:config.edge === 'left' ? 0 : view.width-width,y:0},visible:!config.startCollapsed,chromeless:true,resizable:false,snapToEdge:false})
    Object.assign(widget.root.style,{display:'flex',alignItems:'center',justifyContent:'center',overflow:'visible'})
    return {...widget,expand:widget.show,collapse:widget.hide,isExpanded:widget.isVisible,setSize:(size: number) => { widget.setSize(size,viewport().height); widget.moveTo(config.edge === 'left' ? 0 : viewport().width-size,0) }}
  }
  function showModal(config: any = {}) {
    const dialog = doc.createElement('dialog'); dialog.className = 'lp-modal pocket-st-modal'
    dialog.style.maxWidth = 'calc(100vw - 32px)'; dialog.style.maxHeight = 'calc(100dvh - 32px)'; dialog.style.width = positive(config.width,460)+'px'; dialog.style.overflow = 'auto'
    const header = doc.createElement('header'), title = doc.createElement('strong'), close = doc.createElement('button'), root = doc.createElement('div')
    title.textContent = config.title || 'Pocket'; close.type = 'button'; close.textContent = 'Close'; close.className = 'menu_button'; header.append(title,close); dialog.append(header,root); doc.body.append(dialog)
    const owner = scope(() => { dialog.close?.(); dialog.remove() }), closed = channel<void>(owner)
    const dismiss = () => { closed.emit(undefined); owner.destroy() }
    owner.listen(close,'click',dismiss); owner.listen(dialog,'cancel',event => { event.preventDefault(); dismiss() })
    if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.open = true
    return {root,dismiss,onDismiss:closed.on,close:dismiss,destroy:owner.destroy,onClose:closed.on}
  }
  function findMessageElement(id: string): HTMLElement | null {
    const ctx = options.getContext(), index = (ctx.chat || []).findIndex((message: any,at: number) => (message.extra?.pocketSTId || ctx.pocketNativeMessageId?.(message,at)) === id)
    return index < 0 ? null : doc.querySelector(`.mes[mesid="${index}"] .mes_text`)
  }
  function inject(target: Element, html: string, position: InsertPosition = 'beforeend'): Element {
    const template = doc.createElement('template'); template.innerHTML = html
    const element = template.content.firstElementChild || doc.createElement('div'); target.insertAdjacentElement(position,element)
    scope(() => element.remove()); return element
  }
  function mountSelect(target: HTMLElement, config: any = {}) {
    const select = doc.createElement('select'); select.className = config.className || 'lp-select'; select.disabled = Boolean(config.disabled); select.setAttribute('aria-label',config.ariaLabel || config.placeholder || 'Choose')
    const owner = scope(() => select.remove())
    const setOptions = (items: any[]) => { select.replaceChildren(); if (config.placeholder) select.add(new win.Option(config.placeholder,'')); for (const item of items) select.add(new win.Option(item.label || item.name || item.value,String(item.value ?? item.id ?? ''))) }
    setOptions(config.options || []); select.value = config.value || ''; target.append(select)
    owner.listen(select,'change',() => config.onChange?.(select.value))
    return {root:select,setValue:(value: string) => { select.value = value },setOptions,destroy:owner.destroy}
  }
  function mountModelCombobox(target: HTMLElement, config: any = {}) {
    const input = doc.createElement('input'); input.type = 'text'; input.className = 'lp-input'; input.value = config.value || ''; input.placeholder = config.placeholder || 'Model name'; input.disabled = Boolean(config.disabled)
    target.append(input); const owner = scope(() => input.remove()); owner.listen(input,'change',() => config.onChange?.(input.value))
    return {root:input,setValue:(value: string) => { input.value=value },destroy:owner.destroy}
  }
  function registerTagInterceptor(config: any, callback: (payload: any) => void) {
    const owner = scope(), tagName = String(config.tagName || '')
    if (!/^[a-z][a-z0-9-]*$/i.test(tagName)) throw new Error('Invalid Pocket presentation tag.')
    const expression = new RegExp('<'+tagName+'\\b([^>]*?)(?:\\/\\s*>|>([\\s\\S]*?)<\\/'+tagName+'\\s*>)','gi')
    const process = (event: any) => {
      const message = event.message; if (!message?.id || typeof message.content !== 'string') return
      expression.lastIndex = 0; let match: RegExpExecArray | null
      while ((match=expression.exec(message.content))) {
        const attrs: Record<string,string> = {}; for (const attribute of match[1].matchAll(/([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) attrs[attribute[1]]=attribute[2] ?? attribute[3]
        callback({attrs,content:match[2] || '',fullMatch:match[0],messageId:message.id,chatId:event.chatId,isStreaming:false})
      }
      if (config.removeFromMessage) findMessageElement(message.id)?.querySelectorAll(tagName).forEach(node => node.remove())
    }
    for (const name of ['MESSAGE_RECEIVED','MESSAGE_EDITED','MESSAGE_SWIPED']) owner.add(options.onHostEvent(name,process))
    return owner.destroy
  }
  function renderWidget(config: any) {
    const target = findMessageElement(config.messageId); if (!target) throw new Error('Pocket widget source message is not rendered.')
    const element = inject(target,config.html || '<div></div>'); element.setAttribute('data-pocket-widget',config.widgetId || 'widget'); return () => element.remove()
  }
  return {
    ui: { registerDrawerTab, createFloatWidget, registerInputBarAction, requestDockPanel, showModal, geometry: { layoutViewportSize: viewport, toLayoutPx: (pixels: number) => pixels } },
    dom: {addStyle(css: string) { const style = doc.createElement('style'); style.textContent=css; doc.head.append(style); return scope(() => style.remove()).destroy },findMessageElement,inject,uninject:(element: Element) => element.remove()},
    components:{mountSelect,mountModelCombobox},messages:{registerTagInterceptor,renderWidget},
    getActiveChat:options.getActiveChat,sendToBackend:options.sendToBackend,onBackendMessage:options.onBackendMessage,events:{on:options.onHostEvent},permissions:options.permissions,
    uuid:{v4:() => { const bytes=new Uint8Array(16); win.crypto.getRandomValues(bytes); bytes[6]=(bytes[6]&15)|64; bytes[8]=(bytes[8]&63)|128; const hex=Array.from(bytes,byte=>byte.toString(16).padStart(2,'0')).join(''); return `${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20)}` }},
    uploads:{pickFile:async (config: any = {}) => new Promise<any[]>(resolve => { const input=doc.createElement('input'); input.type='file'; input.accept=(config.accept || []).join(','); input.multiple=Boolean(config.multiple); input.onchange=() => { const files=Array.from(input.files || []); if (config.maxSizeBytes && files.some(file=>file.size>config.maxSizeBytes)) {resolve([]);return} Promise.all(files.map(file=>new Promise<any>((done,fail)=>{ const reader=new win.FileReader(); reader.onload=()=>done({name:file.name,type:file.type,size:file.size,dataUrl:reader.result});reader.onerror=fail;reader.readAsDataURL(file) }))).then(resolve) }; input.addEventListener('cancel',()=>resolve([]),{once:true});input.click() })},
    sillytavern:{renderIndependentApiSettings:options.renderIndependentApiSettings},ready() {},
    destroy() {
      if (destroyed) return
      destroyed = true
      for (const cleanup of [...resources]) {
        try { cleanup() } catch { /* One failed cleanup must not leak the rest of the host. */ }
      }
    },
  }
}
