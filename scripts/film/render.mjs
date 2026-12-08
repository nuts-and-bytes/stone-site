import { spawn } from 'node:child_process'
import http from 'node:http'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '../..')

const CHROME_BIN =
  process.env.CHROME_BIN ||
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const FFMPEG_BIN = process.env.FFMPEG_BIN || 'ffmpeg'

const DURATION = 12
const FPS = 24
const TOTAL_FRAMES = DURATION * FPS // 288
const SCREEN_W = 1280
const SCREEN_H = 800

function clamp01(v) {
  return Math.max(0, Math.min(1, v))
}
function smoothstep(a, b, x) {
  const u = clamp01((x - a) / (b - a))
  return u * u * (3 - 2 * u)
}
function lerp(a, b, t) {
  return a + (b - a) * t
}

/**
 * Scene configs: pure periodic shotAt(t) camera + focus beat tables.
 * Coordinates on glass screen: X in [-640, +640] (left->right), Y in [-400, +400] (bottom->top).
 */
const SCENES = {
  huntline: {
    html: path.join(__dirname, 'scenes/huntline.html'),
    outPrefix: 'huntline-film',
    previewTimes: [2.25, 4.65, 7.85, 10.55],
    posterTime: 4.65,
    focusBand: 0.048,
    dofGain: 0.105,
    maxBlurFrac: 0.020,
    // Crisp zero-haze obsidian glass studio grade matching HD health-film
    grade: {
      deskBase: [0.0010, 0.0010, 0.0012],
      warmTint: [0.0095, 0.0055, 0.0026],
      rimColor: [0.22, 0.18, 0.145],
      uiGain: 1.18,
      exposure: 1.62,
      bloomThresh: 0.46,
      bloomGain: 0.24,
      vignette: 0.36,
      grain: 0.014,
    },
    beats: [
      // Beat 1: Real HUNTLINE H emblem + sidebar + 人才录入 header + parsed PDF resume card
      { t: 0.0, targetX: -275, targetY: 162, focusX: -265, focusY: 165, distance: 760, elev: 64.2, azim: -12.4, roll: -2.0 },
      { t: 2.3, targetX: -255, targetY: 138, focusX: -240, focusY: 142, distance: 742, elev: 64.0, azim: -12.2, roll: -2.0 },
      // Beat 2: Real 4-4-1 人才标签 chips ("✓ 牛人", "+ CXO", "+ 技术博士", "✓ 算力AI" + cursor press)
      { t: 3.3, targetX: -205, targetY: -122, focusX: -215, focusY: -116, distance: 695, elev: 63.8, azim: -12.0, roll: -2.0 },
      { t: 5.3, targetX: -200, targetY: -130, focusX: -210, focusY: -124, distance: 698, elev: 64.0, azim: -12.2, roll: -2.0 },
      // Beat 3: Right column — "同时生成推荐报告" toggle ON + 报告抬头 (client/role) + streaming JD
      { t: 6.2, targetX: 355, targetY: 85, focusX: 360, focusY: 92, distance: 705, elev: 64.2, azim: -12.4, roll: -2.0 },
      { t: 8.3, targetX: 362, targetY: 18, focusX: 366, focusY: 24, distance: 698, elev: 64.4, azim: -12.2, roll: -2.0 },
      // Beat 4: AI evidence match preview + "✓ 推荐报告已生成" terracotta button + "#3821 · 岗位匹配度 94%"
      { t: 9.2, targetX: 355, targetY: -200, focusX: 362, focusY: -195, distance: 696, elev: 64.5, azim: -12.0, roll: -2.0 },
      { t: 11.2, targetX: 362, targetY: -205, focusX: 368, focusY: -200, distance: 704, elev: 64.6, azim: -12.2, roll: -2.0 },
      { t: 12.0, targetX: -275, targetY: 162, focusX: -265, focusY: 165, distance: 760, elev: 64.2, azim: -12.4, roll: -2.0 },
    ],
  },
  health: {
    html: path.join(__dirname, 'scenes/health.html'),
    outPrefix: 'health-film',
    previewTimes: [2.35, 4.3, 7.55, 10.65],
    posterTime: 4.3,
    focusBand: 0.048,
    dofGain: 0.105,
    maxBlurFrac: 0.020,
    // Crisp high-definition obsidian glass studio grade: ultra-sharp CJK type, minimal haze, subtle edge depth
    grade: {
      deskBase: [0.0010, 0.0010, 0.0012],
      warmTint: [0.0095, 0.0055, 0.0026],
      rimColor: [0.22, 0.18, 0.145],
      uiGain: 1.18,
      exposure: 1.62,
      bloomThresh: 0.46,
      bloomGain: 0.24,
      vignette: 0.36,
      grain: 0.014,
    },
    beats: [
      // Beat 1: Rumor claim "「跑步伤膝盖」" & tactile press on "[2] 假的，反常识"
      { t: 0.0, targetX: -125, targetY: 112, focusX: -120, focusY: 115, distance: 700, elev: 64.0, azim: -12.5, roll: -2.0 },
      { t: 2.35, targetX: -108, targetY: 36, focusX: -95, focusY: 36, distance: 680, elev: 63.6, azim: -12.2, roll: -2.0 },
      // Beat 2: Cheering mascot + Verdict stamp "✓ 判为冤案 · 反常识" & reversal headline — entire card razor-sharp
      { t: 3.3, targetX: -150, targetY: -88, focusX: -155, focusY: -84, distance: 682, elev: 63.8, azim: -12.0, roll: -2.0 },
      { t: 5.1, targetX: -146, targetY: -94, focusX: -150, focusY: -90, distance: 686, elev: 64.0, azim: -12.2, roll: -2.0 },
      // Beat 3: Meta-analysis bars — entire 3-row chart + percentages ("3.5%", "10.2%", "13.3%") razor-sharp
      { t: 6.0, targetX: 375, targetY: 178, focusX: 392, focusY: 198, distance: 695, elev: 64.2, azim: -12.4, roll: -2.0 },
      { t: 8.2, targetX: 382, targetY: 168, focusX: 396, focusY: 188, distance: 690, elev: 64.4, azim: -12.2, roll: -2.0 },
      // Beat 4: Original knee cartilage anatomy plate + streaming takeaway + JOSPT 2017 DOI — whole module crisp
      { t: 9.0, targetX: 372, targetY: -176, focusX: 370, focusY: -178, distance: 688, elev: 64.5, azim: -12.0, roll: -2.0 },
      { t: 11.15, targetX: 378, targetY: -182, focusX: 376, focusY: -184, distance: 696, elev: 64.6, azim: -12.2, roll: -2.0 },
      { t: 12.0, targetX: -125, targetY: 112, focusX: -120, focusY: 115, distance: 700, elev: 64.0, azim: -12.5, roll: -2.0 },
    ],
  },
  'rex-harness': {
    html: path.join(__dirname, 'scenes/rex-harness.html'),
    outPrefix: 'rex-harness-film',
    previewTimes: [2.25, 4.6, 7.45, 10.75],
    posterTime: 4.6,
    focusBand: 0.048,
    dofGain: 0.105,
    maxBlurFrac: 0.020,
    // Rex native terminal obsidian glass grade: crisp zero-haze monospace & amber-terracotta accent
    grade: {
      deskBase: [0.0010, 0.0010, 0.0012],
      warmTint: [0.0095, 0.0055, 0.0026],
      rimColor: [0.22, 0.18, 0.145],
      uiGain: 1.18,
      exposure: 1.62,
      bloomThresh: 0.46,
      bloomGain: 0.24,
      vignette: 0.36,
      grain: 0.014,
    },
    beats: [
      // Beat 1: Left pane — #00 Chief Bot running sa dispatch & fanning out 3 ~50MB worktrees
      { t: 0.0, targetX: -390, targetY: 85, focusX: -385, focusY: 88, distance: 680, elev: 64.0, azim: -12.4, roll: -2.0 },
      { t: 2.35, targetX: -385, targetY: 40, focusX: -380, focusY: 44, distance: 672, elev: 63.8, azim: -12.2, roll: -2.0 },
      // Beat 2: Top-right pane — Pure Go Hard Gate intercepts #02 unclosed HTML in 9.4ms (0 Token)
      { t: 3.3, targetX: 235, targetY: 165, focusX: 240, focusY: 192, distance: 845, elev: 64.2, azim: -11.8, roll: -2.0 },
      { t: 5.4, targetX: 242, targetY: 158, focusX: 246, focusY: 186, distance: 840, elev: 64.4, azim: -12.0, roll: -2.0 },
      // Beat 3: Top-right pane — #02 self-repairs -> 3/3 Hard Gate PASS in 11.1ms
      { t: 6.3, targetX: 238, targetY: 168, focusX: 242, focusY: 194, distance: 838, elev: 64.4, azim: -12.0, roll: -2.0 },
      { t: 8.2, targetX: 244, targetY: 160, focusX: 248, focusY: 186, distance: 842, elev: 64.6, azim: -11.8, roll: -2.0 },
      // Beat 4: Bottom-right pane — 3-Speed RSI Flywheel <1s hot-push & #00 Chief Bot ack
      { t: 9.0, targetX: 235, targetY: -182, focusX: 242, focusY: -168, distance: 842, elev: 64.6, azim: -11.8, roll: -2.0 },
      { t: 11.2, targetX: 242, targetY: -186, focusX: 248, focusY: -172, distance: 848, elev: 64.8, azim: -12.0, roll: -2.0 },
      { t: 12.0, targetX: -390, targetY: 85, focusX: -385, focusY: 88, distance: 680, elev: 64.0, azim: -12.4, roll: -2.0 },
    ],
  },
}

function shotAt(scene, tRaw) {
  const t = ((tRaw % DURATION) + DURATION) % DURATION
  const beats = scene.beats
  let b0 = beats[0]
  let b1 = beats[beats.length - 1]
  for (let i = 0; i < beats.length - 1; i++) {
    if (t >= beats[i].t && t <= beats[i + 1].t) {
      b0 = beats[i]
      b1 = beats[i + 1]
      break
    }
  }
  const u = b1.t > b0.t ? smoothstep(b0.t, b1.t, t) : 0
  const phase = (t / DURATION) * Math.PI * 2

  // Imperceptible 12s-periodic organic camera drift
  const driftDist = Math.sin(phase) * 9.0
  const driftElev = Math.sin(phase + 1.1) * 0.65
  const driftAzim = Math.cos(phase + 0.5) * 0.55

  // Seamless loop seam: last 0.8s & first 0.6s dip exposure to 15% and open DOF 6x
  let seamDip = 0
  if (t < 0.6) {
    seamDip = 1 - smoothstep(0.0, 0.6, t)
  } else if (t > DURATION - 0.8) {
    seamDip = smoothstep(DURATION - 0.8, DURATION, t)
  }

  return {
    fov: 34,
    targetX: lerp(b0.targetX, b1.targetX, u),
    targetY: lerp(b0.targetY, b1.targetY, u),
    focusX: lerp(b0.focusX, b1.focusX, u),
    focusY: lerp(b0.focusY, b1.focusY, u),
    distance: lerp(b0.distance, b1.distance, u) + driftDist,
    elev: lerp(b0.elev, b1.elev, u) + driftElev,
    azim: lerp(b0.azim, b1.azim, u) + driftAzim,
    roll: lerp(b0.roll, b1.roll, u),
    focusBand: scene.focusBand ?? 0.012,
    dofGain: scene.dofGain ?? 0.27,
    maxBlurFrac: scene.maxBlurFrac ?? 0.045,
    grade: scene.grade || null,
    exposureScale: lerp(1.0, 0.15, seamDip),
    bokehScale: lerp(1.0, 6.0, seamDip),
  }
}

// Lightweight local HTTP server serving film scripts & rendered raw UI frames
function startAssetServer(dirs) {
  return new Promise((resolve) => {
    const server = http.createServer(async (req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0])
      for (const [prefix, dir] of dirs) {
        if (urlPath.startsWith(prefix)) {
          const rel = urlPath.slice(prefix.length)
          const filePath = path.join(dir, rel)
          try {
            const data = await readFile(filePath)
            const ext = path.extname(filePath)
            const mime =
              ext === '.html'
                ? 'text/html; charset=utf-8'
                : ext === '.png'
                  ? 'image/png'
                  : ext === '.jpg' || ext === '.jpeg'
                    ? 'image/jpeg'
                    : ext === '.webp'
                      ? 'image/webp'
                      : ext === '.js'
                        ? 'application/javascript'
                        : 'application/octet-stream'
            res.writeHead(200, { 'Content-Type': mime, 'Cache-Control': 'no-store' })
            res.end(data)
            return
          } catch {
            // Try next
          }
        }
      }
      res.writeHead(404)
      res.end('Not found')
    })
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address()
      resolve({ server, origin: `http://127.0.0.1:${port}` })
    })
  })
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl
    this.nextId = 1
    this.pending = new Map()
    this.events = new Map()
  }
  async connect() {
    this.ws = new WebSocket(this.wsUrl)
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true })
      this.ws.addEventListener('error', reject, { once: true })
    })
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data)
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id)
        this.pending.delete(msg.id)
        if (msg.error) reject(new Error(msg.error.message))
        else resolve(msg.result)
      } else if (msg.method && this.events.has(msg.method)) {
        for (const fn of this.events.get(msg.method)) fn(msg.params)
      }
    })
  }
  send(method, params = {}, timeoutMs = 25000) {
    const id = this.nextId++
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id)
          reject(new Error(`CDP timeout (${timeoutMs}ms) on ${method}`))
        }
      }, timeoutMs)
      this.pending.set(id, {
        resolve: (v) => { clearTimeout(timer); resolve(v) },
        reject: (e) => { clearTimeout(timer); reject(e) },
      })
      this.ws.send(JSON.stringify({ id, method, params }))
    })
  }
  waitFor(eventName) {
    return new Promise((resolve) => {
      const list = this.events.get(eventName) || []
      const handler = (params) => {
        const cur = this.events.get(eventName) || []
        this.events.set(
          eventName,
          cur.filter((f) => f !== handler)
        )
        resolve(params)
      }
      list.push(handler)
      this.events.set(eventName, list)
    })
  }
  close() {
    this.ws?.close()
  }
}

async function launchChrome(userDataDir) {
  const proc = spawn(
    CHROME_BIN,
    [
      '--headless=new',
      '--remote-debugging-port=0',
      `--user-data-dir=${userDataDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--hide-scrollbars',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      'about:blank',
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] }
  )

  const wsUrl = await new Promise((resolve, reject) => {
    let stderr = ''
    const timer = setTimeout(() => reject(new Error('Chrome startup timeout:\n' + stderr)), 15000)
    proc.stderr.on('data', (chunk) => {
      stderr += chunk.toString()
      const m = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/)
      if (m) {
        clearTimeout(timer)
        resolve(m[1])
      }
    })
    proc.on('exit', (code) => {
      clearTimeout(timer)
      reject(new Error(`Chrome exited early (${code}):\n${stderr}`))
    })
  })

  return { proc, wsUrl }
}

async function createPage(browserWsUrl) {
  const parsed = new URL(browserWsUrl)
  const httpBase = `http://${parsed.host}`
  const res = await fetch(`${httpBase}/json/new?about:blank`, { method: 'PUT' })
  const info = await res.json()
  const cdp = new CDPClient(info.webSocketDebuggerUrl)
  await cdp.connect()
  await cdp.send('Page.enable')
  await cdp.send('Runtime.enable')
  return { cdp, targetId: info.id }
}

async function evalJson(cdp, expr) {
  const res = await cdp.send('Runtime.evaluate', {
    expression: expr,
    awaitPromise: true,
    returnByValue: true,
  })
  if (res.exceptionDetails) {
    throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text)
  }
  return res.result?.value
}

function runCommand(bin, args) {
  return new Promise((resolve, reject) => {
    const p = spawn(bin, args, { stdio: 'inherit' })
    p.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`${bin} exited with ${code}`))))
    p.on('error', reject)
  })
}

async function main() {
  const args = process.argv.slice(2)
  const sceneName = args.includes('--scene') ? args[args.indexOf('--scene') + 1] : 'huntline'
  const isPreview = args.includes('--preview')
  const scene = SCENES[sceneName]
  if (!scene) {
    throw new Error(`Unknown scene "${sceneName}". Available: ${Object.keys(SCENES).join(', ')}`)
  }

  const outW = isPreview ? 1440 : 2880
  const outH = isPreview ? 900 : 1800

  const workDir = path.join(__dirname, 'out', sceneName)
  const rawDir = path.join(workDir, isPreview ? 'preview-raw' : 'raw')
  const compDir = path.join(workDir, isPreview ? 'preview' : 'comp')
  const chromeProfile = path.join(workDir, '.chrome-profile')
  await mkdir(rawDir, { recursive: true })
  await mkdir(compDir, { recursive: true })
  await mkdir(chromeProfile, { recursive: true })

  const { server, origin } = await startAssetServer([
    ['/film/', __dirname],
    ['/raw/', rawDir],
  ])

  const { proc: chromeProc, wsUrl } = await launchChrome(chromeProfile)

  try {
    const { cdp: uiPage } = await createPage(wsUrl)
    const { cdp: glPage } = await createPage(wsUrl)

    // Configure UI twin page at 1280×800pt @ 3x DPR (3840×2400 crisp source texture)
    await uiPage.send('Emulation.setDeviceMetricsOverride', {
      width: SCREEN_W,
      height: SCREEN_H,
      deviceScaleFactor: 3,
      mobile: false,
    })
    await uiPage.send('Page.bringToFront')
    const uiLoaded = uiPage.waitFor('Page.loadEventFired')
    await uiPage.send('Page.navigate', { url: `${origin}/film/scenes/${sceneName}.html` })
    await uiLoaded
    await evalJson(uiPage, 'document.fonts.ready.then(() => true)')
    await evalJson(uiPage, 'Promise.all(Array.from(document.images).map(i => i.decode().catch(() => {}))).then(() => true)')

    // Configure WebGL2 compositor page
    await glPage.send('Emulation.setDeviceMetricsOverride', {
      width: outW,
      height: outH,
      deviceScaleFactor: 1,
      mobile: false,
    })
    const glLoaded = glPage.waitFor('Page.loadEventFired')
    await glPage.send('Page.navigate', { url: `${origin}/film/compositor.html` })
    await glLoaded

    const tasks = isPreview
      ? scene.previewTimes.map((t, i) => ({
          index: i + 1,
          t,
          rawFile: `preview_${i + 1}.png`,
          compFile: `frame_${i + 1}_t${t.toFixed(2).replace('.', 's')}.png`,
        }))
      : Array.from({ length: TOTAL_FRAMES }, (_, i) => ({
          index: i,
          t: i / FPS,
          rawFile: `ui_${String(i).padStart(4, '0')}.png`,
          compFile: `f_${String(i).padStart(4, '0')}.png`,
        }))

    const t0 = Date.now()
    console.log(
      `[film] Rendering ${tasks.length} ${isPreview ? 'preview' : 'production'} frames for "${sceneName}" at ${outW}×${outH}...`
    )

    for (let i = 0; i < tasks.length; i++) {
      const task = tasks[i]
      // 1. Bring UI twin tab to front (so Chrome never throttles rAF/paint), update renderAt(t), capture 3x DPR PNG
      await uiPage.send('Page.bringToFront')
      await evalJson(uiPage, `window.renderAt(${task.t.toFixed(6)}); true`)
      await evalJson(uiPage, 'new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))')
      const shotRes = await uiPage.send('Page.captureScreenshot', {
        format: 'png',
        fromSurface: true,
      })
      await writeFile(path.join(rawDir, task.rawFile), Buffer.from(shotRes.data, 'base64'))

      // 2. Bring WebGL2 compositor tab to front, run 3-pass RGBA16F shader & read back base64 in 4MB chunks
      await glPage.send('Page.bringToFront')
      const shot = shotAt(scene, task.t)
      const totalLen = await evalJson(
        glPage,
        `window.renderFrame(${JSON.stringify({
          imageUrl: `${origin}/raw/${task.rawFile}?i=${i}`,
          width: outW,
          height: outH,
          screenW: SCREEN_W,
          screenH: SCREEN_H,
          shot,
          seed: i + 1,
        })})`
      )

      const CHUNK = 4 * 1024 * 1024
      let b64 = ''
      for (let off = 0; off < totalLen; off += CHUNK) {
        b64 += await evalJson(glPage, `window.readChunk(${off}, ${CHUNK})`)
      }
      await writeFile(path.join(compDir, task.compFile), Buffer.from(b64, 'base64'))

      if (isPreview || (i + 1) % 24 === 0 || i === tasks.length - 1) {
        const elapsed = ((Date.now() - t0) / 1000).toFixed(1)
        console.log(
          `[film] ${i + 1}/${tasks.length} (t=${task.t.toFixed(2)}s) -> ${task.compFile} [${elapsed}s]`
        )
      }
    }

    uiPage.close()
    glPage.close()

    if (isPreview) {
      console.log(`[film] Preview frames saved in: ${compDir}`)
      return
    }

    // 3. Encode AV1 10-bit (master ~2MB), H.264 1920×1200 (compat), and WebP poster
    const mediaDir = path.join(ROOT, 'public/media')
    await mkdir(mediaDir, { recursive: true })
    const inputPattern = path.join(compDir, 'f_%04d.png')
    const av1Out = path.join(mediaDir, `${scene.outPrefix}.av1.mp4`)
    const h264Out = path.join(mediaDir, `${scene.outPrefix}.h264.mp4`)
    const posterOut = path.join(mediaDir, `${scene.outPrefix}-poster.webp`)

    console.log('[film] Encoding crisp web-fast AV1 10-bit master (1920×1200, crf=30, zero-denoise)...')
    await runCommand(FFMPEG_BIN, [
      '-y',
      '-framerate', String(FPS),
      '-i', inputPattern,
      '-vf', 'scale=1920:1200:flags=lanczos',
      '-c:v', 'libsvtav1',
      '-pix_fmt', 'yuv420p10le',
      '-crf', '30',
      '-preset', '6',
      '-svtav1-params', 'film-grain=0:tune=0:enable-overlays=1',
      '-movflags', '+faststart',
      av1Out,
    ])

    console.log('[film] Encoding crisp web-fast H.264 1440×900 fallback (crf=22)...')
    await runCommand(FFMPEG_BIN, [
      '-y',
      '-framerate', String(FPS),
      '-i', inputPattern,
      '-vf', 'scale=1440:900:flags=lanczos',
      '-c:v', 'libx264',
      '-pix_fmt', 'yuv420p',
      '-crf', '22',
      '-preset', 'slow',
      '-movflags', '+faststart',
      h264Out,
    ])

    const posterIdx = Math.round(scene.posterTime * FPS)
    const posterSrc = path.join(compDir, `f_${String(posterIdx).padStart(4, '0')}.png`)
    console.log(`[film] Exporting WebP poster from frame ${posterIdx}...`)
    await runCommand(FFMPEG_BIN, [
      '-y',
      '-i', posterSrc,
      '-vf', 'scale=1280:800:flags=lanczos',
      '-c:v', 'libwebp',
      '-quality', '84',
      posterOut,
    ])

    console.log(`[film] Done!\n  AV1:    ${av1Out}\n  H.264:  ${h264Out}\n  Poster: ${posterOut}`)
  } finally {
    chromeProc.kill('SIGKILL')
    server.close()
    await rm(chromeProfile, { recursive: true, force: true }).catch(() => {})
  }
}

main().catch((err) => {
  console.error('[film] Error:', err)
  process.exit(1)
})
