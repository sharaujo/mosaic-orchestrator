/** Workflow-only draft lifecycle. gh is preinstalled on GitHub-hosted runners. */
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { appendFileSync, lstatSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { checkVersions } from './release.mjs'

function ensure(condition, message) {
  if (!condition) throw new Error(message)
}

/** Windows x64 NSIS/MSI; from 1.7.7 also the Linux amd64 DEB (AppImage is not shipped yet). */
export function expectedKinds(version) {
  const [major, minor, patch] = version.split('.').map(Number)
  const linux = major > 1 || (major === 1 && (minor > 7 || (minor === 7 && patch >= 7)))
  return linux ? ['.exe', '.msi', '.deb'] : ['.exe', '.msi']
}

export function validateAssets(assets, expected, version) {
  const kinds = expectedKinds(version)
  ensure(
    expected.length === kinds.length &&
      kinds.every((kind) => expected.filter((a) => a.name.endsWith(kind)).length === 1),
    `Expected exactly one asset of each type: ${kinds.join(', ')}.`,
  )
  ensure(new Set(expected.map((a) => a.name)).size === kinds.length, 'Duplicate asset names.')
  ensure(assets.length === expected.length, 'Unexpected or missing release assets.')
  for (const file of expected) {
    const suffix = file.name.endsWith('.exe')
      ? '_x64-setup.exe'
      : file.name.endsWith('.msi')
        ? '_x64_en-US.msi'
        : '_amd64.deb'
    ensure(
      file.name === `mosAIco_${version}${suffix}`,
      `Wrong asset name, version, or architecture: ${file.name}`,
    )
    const asset = assets.find((a) => a.name === file.name)
    ensure(
      asset?.state === 'uploaded' && asset.size > 0 && asset.size === file.size,
      `Incomplete or mismatched asset: ${file.name}`,
    )
    ensure(asset.digest === `sha256:${file.sha256}`, `Asset digest mismatch: ${file.name}`)
  }
}

export function assetPaths(directory) {
  const walk = (root) =>
    readdirSync(root).flatMap((name) => {
      const path = join(root, name)
      const stat = lstatSync(path)
      ensure(!stat.isSymbolicLink(), `Symlink in release asset directory: ${path}`)
      return stat.isDirectory() ? walk(path) : [path]
    })
  return walk(directory)
}

export function releaseState(releases, tag) {
  const matches = releases.filter((release) => release.tag_name === tag)
  ensure(matches.length <= 1, `Multiple releases found for ${tag}.`)
  return matches[0]
}

export function workflowRelease(
  mode,
  {
    cwd = process.cwd(),
    env = process.env,
    exec = (command, args) =>
      execFileSync(command, args, { cwd, encoding: 'utf8', stdio: 'pipe' }).trim(),
    log = console.log,
    sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms),
  } = {},
) {
  const tag = env.GITHUB_REF_NAME
  const repo = env.GITHUB_REPOSITORY
  ensure(repo?.toLowerCase() === 'sharaujo/mosaic-orchestrator', 'Unexpected release repository.')
  const version = checkVersions(cwd, tag)
  const gh = (...args) => exec('gh', args)
  const api = (path) => JSON.parse(gh('api', `repos/${repo}/${path}`))
  const git = (...args) => exec('git', args)
  const assertTag = () => {
    ensure(git('cat-file', '-t', `refs/tags/${tag}`) === 'tag', 'Release tag must be annotated.')
    ensure(
      git('rev-parse', `refs/tags/${tag}^{commit}`) === git('rev-parse', 'HEAD'),
      'Tag no longer matches the checked-out commit.',
    )
    ensure(
      api(`git/ref/tags/${tag}`).object.sha === git('rev-parse', `refs/tags/${tag}`),
      'Remote tag changed during the release.',
    )
  }
  const output = (name, value) => appendFileSync(env.GITHUB_OUTPUT, `${name}=${value}\n`)
  const notesPath = resolve(cwd, `docs/releases/${tag}.md`)
  const notes = () => {
    const body = readFileSync(notesPath, 'utf8')
    ensure(body.trim(), `Release notes are empty: ${notesPath}`)
    return body
  }
  if (mode === 'prepare') {
    assertTag()
    git('merge-base', '--is-ancestor', 'HEAD', 'origin/main')
    // Drafts must be found by listing releases rather than by the tag endpoint.
    const listRelease = () =>
      releaseState(
        JSON.parse(
          gh('api', '--paginate', '--slurp', `repos/${repo}/releases?per_page=100`),
        ).flat(),
        tag,
      )
    let release = listRelease()
    if (release && !release.draft) {
      log(`${tag} is already published; rerun leaves it unchanged.`)
      output('published', 'true')
      return
    }
    notes()
    if (!release) {
      gh(
        'release',
        'create',
        tag,
        '--repo',
        repo,
        '--draft',
        '--verify-tag',
        '--target',
        git('rev-parse', 'HEAD'),
        '--title',
        `mosAIco ${tag}`,
        '--notes-file',
        notesPath,
      )
      // The release list can lag behind a create; wait for the new draft, never create again.
      for (let attempt = 1; !release && attempt <= 6; attempt++) {
        if (attempt > 1) sleep(2000 * (attempt - 1))
        release = listRelease()
      }
    }
    ensure(release?.draft, 'Expected a draft release.')
    output('published', 'false')
    output('release-id', release.id)
    return
  }
  ensure(['upload', 'publish'].includes(mode), 'Use prepare, upload or publish.')
  const id = env.RELEASE_ID
  ensure(/^\d+$/.test(id ?? ''), 'Missing release ID.')
  if (mode === 'upload') {
    // Upload by explicit release ID (never by tag lookup), replacing same-name assets so a
    // rerun of one platform job converges on its current build. Publication stays separate.
    const release = api(`releases/${id}`)
    ensure(
      release.tag_name === tag && release.draft && !release.prerelease,
      'Uploads require the expected stable draft.',
    )
    const files = assetPaths(resolve(cwd, env.RELEASE_ASSET_DIR ?? ''))
    ensure(files.length, 'No release assets to upload.')
    const existing = JSON.parse(
      gh('api', '--paginate', '--slurp', `repos/${repo}/releases/${id}/assets?per_page=100`),
    ).flat()
    for (const file of files) {
      const name = basename(file)
      ensure(/^[A-Za-z0-9._-]+$/.test(name), `Unsafe asset name: ${name}`)
      for (const asset of existing.filter((item) => item.name === name))
        gh('api', '--method', 'DELETE', `repos/${repo}/releases/assets/${asset.id}`)
      gh(
        'api',
        '--method',
        'POST',
        '-H',
        'Content-Type: application/octet-stream',
        `https://uploads.github.com/repos/${repo}/releases/${id}/assets?name=${name}`,
        '--input',
        file,
      )
      log(`Uploaded ${name} to draft ${tag}.`)
    }
    return
  }
  const initial = api(`releases/${id}`)
  ensure(initial.tag_name === tag, 'Release ID belongs to a different tag.')
  if (!initial.draft) {
    log(`${tag} is already published; leaving it unchanged.`)
    return
  }
  const getDraft = () => {
    const release = api(`releases/${id}`)
    ensure(
      release.tag_name === tag && release.draft && !release.prerelease,
      'Release must still be the expected stable draft.',
    )
    return release
  }
  getDraft()
  const paths = env.RELEASE_ASSET_DIR
    ? assetPaths(resolve(cwd, env.RELEASE_ASSET_DIR))
    : JSON.parse(env.ARTIFACT_PATHS)
  const expected = paths.map((file) => {
    const data = readFileSync(file)
    return {
      name: basename(file),
      size: data.length,
      sha256: createHash('sha256').update(data).digest('hex'),
    }
  })
  const assets = JSON.parse(
    gh('api', '--paginate', '--slurp', `repos/${repo}/releases/${id}/assets?per_page=100`),
  ).flat()
  validateAssets(assets, expected, version)
  const download = mkdtempSync(join(tmpdir(), 'mosaico-release-verify-'))
  try {
    for (const file of expected) {
      gh('release', 'download', tag, '--repo', repo, '--pattern', file.name, '--dir', download)
      const digest = createHash('sha256')
        .update(readFileSync(join(download, file.name)))
        .digest('hex')
      ensure(digest === file.sha256, `Downloaded asset differs from this build: ${file.name}`)
    }
  } finally {
    rmSync(download, { recursive: true, force: true })
  }
  const body = notes()
  gh('release', 'edit', tag, '--repo', repo, '--notes-file', notesPath)
  ensure(getDraft().body === body, 'Release notes were not applied exactly.')
  assertTag()
  // This is the only publication operation; all preceding failures leave a draft.
  gh('release', 'edit', tag, '--repo', repo, '--draft=false', '--verify-tag')
  log(`Published ${tag} after asset and release-note verification.`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    workflowRelease(process.argv[2])
  } catch (error) {
    console.error(`Release failed: ${error.message}`)
    process.exitCode = 1
  }
}
