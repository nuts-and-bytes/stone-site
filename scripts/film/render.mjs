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
    previewTimes: [1.6, 4.7, 7.9, 10.55],
    posterTime: 4.7,
    beats: [
      // Beat 1: Top search bar (Y≈+370) & matched candidate 林屿 (X≈-520, Y≈+250)
      { t: 0.0, targetX: -180, targetY: 325, focusX: -160, focusY: 360, distance: 700, elev: 54.0, azim: -17.0, roll: -3.0 },
      { t: 2.3, targetX: -240, targetY: 300, focusX: -260, focusY: 345, distance: 685, elev: 53.6, azim: -17.2, roll: -3.0 },
      // Beat 2: Resume original text & terracotta evidence highlight lines (center pane, Y≈+90..+145)
      { t: 3.4, targetX: -145, targetY: 120, focusX: -165, focusY: 130, distance: 660, elev: 52.8, azim: -16.6, roll: -3.0 },
      { t: 5.5, targetX: -135, targetY: 95, focusX: -155, focusY: 105, distance: 655, elev: 53.0, azim: -16.8, roll: -3.0 },
      // Beat 3: Right AI workbench streaming summary text & chips (X≈+280, Y≈+120..+190)
      { t: 6.5, targetX: 280, targetY: 155, focusX: 270, focusY: 165, distance: 665, elev: 53.8, azim: -17.4, roll: -3.0 },
      { t: 8.8, targetX: 290, targetY: 115, focusX: 285, focusY: 125, distance: 660, elev: 54.0, azim: -17.2, roll: -3.0 },
      // Beat 4: Action CTA button (X≈+495, Y≈-85) & confirmation pill + evidence log below, then seamless return
      { t: 9.6, targetX: 375, targetY: -82, focusX: 530, focusY: -72, distance: 650, elev: 54.8, azim: -16.5, roll: -3.0 },
      { t: 11.2, targetX: 375, targetY: -82, focusX: 530, focusY: -72, distance: 665, elev: 54.8, azim: -16.8, roll: -3.0 },
      { t: 12.0, targetX: -180, targetY: 325, focusX: -160, focusY: 360, distance: 700, elev: 54.0, azim: -17.0, roll: -3.0 },
    ],
  },
  health: {
    html: path.join(__dirname, 'scenes/health.html'),
    outPrefix: 'health-film',
    previewTimes: [2.35, 4.3, 7.55, 10.65],
    posterTime: 4.3,
    dofGain: 0.21,
    // Original Rex dark-glass macro grade: pitch obsidian desk, luminous crisp white type, subtle warm top-left spot
    grade: {
      deskBase: [0.0010, 0.0010, 0.0012],
      warmTint: [0.014, 0.0080, 0.0038],
      rimColor: [0.20, 0.16, 0.125],
      uiGain: 1.12,
      exposure: 1.72,
      bloomThresh: 0.22,
      bloomGain: 0.82,
      vignette: 0.56,
      grain: 0.038,
    },
    beats: [
      // Beat 1: Rumor claim "「跑步伤膝盖」" & tactile press on "[2] 假的，反常识"
      { t: 0.0, targetX: -125, targetY: 115, focusX: -120, focusY: 125, distance: 675, elev: 54.0, azim: -16.4, roll: -3.0 },
      { t: 2.35, targetX: -95, targetY: 28, focusX: -35, focusY: 26, distance: 650, elev: 53.6, azim: -16.2, roll: -3.0 },
      // Beat 2: Verdict stamp "✓ 判为冤案 · 反常识" & reversal headline dead-center sharp
      { t: 3.3, targetX: -155, targetY: -62, focusX: -175, focusY: -48, distance: 648, elev: 53.6, azim: -16.0, roll: -3.0 },
      { t: 5.1, targetX: -145, targetY: -68, focusX: -165, focusY: -54, distance: 652, elev: 53.8, azim: -16.2, roll: -3.0 },
      // Beat 3: Meta-analysis bars — focus straight across "休闲跑者", orange bar & "3.5%"
      { t: 6.0, targetX: 365, targetY: 205, focusX: 415, focusY: 236, distance: 662, elev: 54.2, azim: -16.4, roll: -3.0 },
      { t: 8.2, targetX: 375, targetY: 192, focusX: 420, focusY: 222, distance: 658, elev: 54.4, azim: -16.2, roll: -3.0 },
      // Beat 4: Original knee cartilage anatomy plate + streaming clinical takeaway ("循序渐进地跑，膝盖更可能越跑越结实。")
      { t: 9.0, targetX: 355, targetY: -182, focusX: 315, focusY: -186, distance: 654, elev: 54.6, azim: -16.0, roll: -3.0 },
      { t: 11.15, targetX: 365, targetY: -188, focusX: 325, focusY: -192, distance: 664, elev: 54.8, azim: -16.2, roll: -3.0 },
      { t: 12.0, targetX: -125, targetY: 115, focusX: -120, focusY: 125, distance: 675, elev: 54.0, azim: -16.4, roll: -3.0 },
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
    dofGain: scene.dofGain ?? 0.27,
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

    console.log('[film] Encoding AV1 10-bit master (libsvtav1, crf=40, film-grain)...')
    await runCommand(FFMPEG_BIN, [
      '-y',
      '-framerate', String(FPS),
      '-i', inputPattern,
      '-c:v', 'libsvtav1',
      '-pix_fmt', 'yuv420p10le',
      '-crf', '40',
      '-preset', '6',
      '-svtav1-params', 'film-grain=8:tune=0',
      '-movflags', '+faststart',
      av1Out,
    ])

    console.log('[film] Encoding H.264 1920×1200 fallback...')
    await runCommand(FFMPEG_BIN, [
      '-y',
      '-framerate', String(FPS),
      '-i', inputPattern,
      '-vf', 'scale=1920:1200:flags=lanczos',
      '-c:v', 'libx264',
      '-pix_fmt', 'yuv420p',
      '-crf', '26',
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
      '-vf', 'scale=1920:1200:flags=lanczos',
      '-c:v', 'libwebp',
      '-quality', '88',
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
