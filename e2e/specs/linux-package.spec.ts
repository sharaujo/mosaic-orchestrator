import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'

import { expect } from '@wdio/globals'

import { invokeTauri, readPtyScrollback } from '../support/ptyAgent'

describe('Linux package smoke', () => {
  const projectPath = mkdtempSync(join(tmpdir(), 'mosaico-linux-ui-'))
  const proofPath = join(projectPath, 'done')

  after(() => rmSync(projectPath, { recursive: true, force: true }))

  it('onboards, creates a project, and runs a command in a Shell PTY', async () => {
    await browser.switchToWindow(await browser.getWindowHandle())
    const nameInput = await $('input[aria-label="Name"]')
    await nameInput.waitForDisplayed({ timeout: 20_000 })
    await nameInput.setValue('Linux Smoke')
    for (let step = 0; step < 3; step++) {
      await $('button[class*="buttonPrimary"]').click()
    }

    const newProject = await $('button[aria-label="New project"]')
    await newProject.waitForDisplayed({ timeout: 20_000 })
    await newProject.click()
    await $('input[placeholder="Ex: New site, Client X..."]').setValue(basename(projectPath))
    await $('input[placeholder="Choose the project folder"]').setValue(projectPath)
    await $('button=Create project and open terminal').click()

    const agentPicker = await $('button[data-mosaico-field="agent"]')
    await agentPicker.waitForDisplayed({ timeout: 20_000 })
    await agentPicker.click()
    await $('button[data-mosaico-option="shell"]').click()
    await $('button*=Open Shell').click()
    await $('button[class*="projectCard"]').click()

    const terminalInput = await $('.xterm-helper-textarea')
    await terminalInput.waitForExist({ timeout: 25_000 })
    await browser.waitUntil(
      async () =>
        browser.execute(
          () => !/Preparing terminal|Queued|Spawning|Attaching/.test(document.body.innerText),
        ),
      { timeout: 30_000, interval: 300, timeoutMsg: 'Shell PTY did not finish starting' },
    )
    await $('.xterm').click()
    const rawProjects = await invokeTauri<string>('load_projects')
    const stored = JSON.parse(rawProjects ?? '{}') as {
      projects?: Array<{
        terminals?: Array<{ tabs?: Array<{ id: string; ptyId?: string | null }> }>
      }>
    }
    const tab = stored.projects?.[0]?.terminals?.[0]?.tabs?.[0]
    const ptyId = tab?.ptyId ?? tab?.id
    await browser.keys('printf ok > done')
    await browser.keys('Enter')
    try {
      await browser.waitUntil(() => existsSync(proofPath), {
        timeout: 15_000,
        interval: 250,
        timeoutMsg: 'Shell command did not create its proof file',
      })
    } catch (error) {
      if (ptyId) console.log('Linux PTY scrollback:', (await readPtyScrollback(ptyId)).slice(-1000))
      throw error
    }
    expect(readFileSync(proofPath, 'utf8')).toBe('ok')
    await browser.waitUntil(
      async () => {
        const saved = await invokeTauri<string>('load_projects')
        const projects = JSON.parse(saved ?? '{}') as {
          projects?: Array<{ terminals?: unknown[] }>
        }
        return projects.projects?.[0]?.terminals?.length === 1
      },
      { timeout: 10_000, interval: 250, timeoutMsg: 'Terminal was not persisted before restart' },
    )
  })

  it('restores the project and terminal after restarting the test app', async () => {
    await browser.reloadSession()
    await browser.switchToWindow(await browser.getWindowHandle())
    await browser.waitUntil(
      async () =>
        browser.execute(() => Boolean(document.querySelector('#root')?.childElementCount)),
      { timeout: 25_000, interval: 300, timeoutMsg: 'App root did not render after restart' },
    )
    await browser.waitUntil(
      async () =>
        browser.execute((name) => document.body.innerText.includes(name), basename(projectPath)),
      { timeout: 25_000, interval: 300, timeoutMsg: 'Project did not appear after restart' },
    )
    const rawProjects = await invokeTauri<string>('load_projects')
    const projectCard = await $('button[class*="projectCard"]')
    if (await projectCard.isExisting()) {
      expect(await projectCard.getText()).toContain(basename(projectPath))
      await projectCard.click()
    }
    try {
      await $('.xterm').waitForExist({ timeout: 25_000 })
    } catch (error) {
      console.log(
        'Linux restart UI:',
        await browser.execute(() => document.body.innerText.slice(0, 1000)),
      )
      console.log('Linux restart stored:', rawProjects?.slice(0, 1000) ?? 'null')
      throw error
    }
    await browser.waitUntil(
      async () =>
        browser.execute(
          () => !/Preparing terminal|Queued|Spawning|Attaching/.test(document.body.innerText),
        ),
      { timeout: 30_000, interval: 300, timeoutMsg: 'Restored Shell PTY did not finish starting' },
    )

    const stored = JSON.parse(rawProjects ?? '{}') as {
      projects?: Array<{ name: string; terminals?: unknown[] }>
    }
    expect(stored.projects?.[0]?.name).toBe(basename(projectPath))
    expect(stored.projects?.[0]?.terminals?.length).toBe(1)
  })

  it('loads a local page in a native browser pane', async () => {
    let requests = 0
    const server = createServer((request, response) => {
      if (request.url === '/smoke') requests++
      response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
      response.end('<!doctype html><title>Linux browser smoke</title><p>ready</p>')
    })
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    const port = (server.address() as AddressInfo).port
    try {
      const skip = await $('button=Skip')
      if (await skip.isExisting()) await skip.click()
      await $('button[aria-label="Menu"]').click()
      await $('button=Add browser').click()
      await $('#add-browser-url').setValue(`http://127.0.0.1:${port}/smoke`)
      await $('button=Add to grid').click()
      await browser.waitUntil(() => requests > 0, {
        timeout: 20_000,
        interval: 250,
        timeoutMsg: 'Native browser pane did not request its local page',
      })
    } finally {
      server.closeAllConnections()
      await new Promise<void>((resolve) => server.close(() => resolve()))
    }
  })

  it('detects installed agent CLIs without crashing', async () => {
    const agents = await invokeTauri<unknown>('list_installed_agents', { folder: projectPath })
    expect(Array.isArray(agents)).toBe(true)
  })

  if (process.env.MOSAICO_E2E_CLIPBOARD === '1') {
    it('round-trips text through the native Linux clipboard', async () => {
      const marker = `mosaico-linux-clipboard-${Date.now()}`
      await invokeTauri('write_clipboard_text', { text: marker })
      expect(await invokeTauri<string>('read_clipboard_text')).toBe(marker)
    })
  }
})
