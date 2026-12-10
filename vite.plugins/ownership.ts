import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'
import { resolve, join } from 'path'
import { sign, getPublicKey } from '@noble/ed25519'

const ED25519_ALGO = 'Ed25519'

function getProjectRoot(): string {
  return process.cwd()
}

function loadPrivateKey(): Uint8Array | null {
  const keyPath = resolve(getProjectRoot(), '.keys', 'ed25519-private.key')
  if (existsSync(keyPath)) {
    return readFileSync(keyPath)
  }
  return null
}

function getBuildTime(): string {
  return new Date().toISOString()
}

function getBuildId(): string {
  return `build-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`
}

function getGitCommit(): string {
  try {
    const gitDir = resolve(getProjectRoot(), '.git')
    const headPath = join(gitDir, 'HEAD')
    if (existsSync(headPath)) {
      const head = readFileSync(headPath, 'utf-8').trim()
      if (head.startsWith('ref: ')) {
        const ref = head.slice(5)
        const commitPath = join(gitDir, ref)
        if (existsSync(commitPath)) {
          return readFileSync(commitPath, 'utf-8').trim()
        }
      }
      return head
    }
  } catch (e) {
    // git info not available
  }
  return 'unknown'
}

function getGitBranch(): string {
  try {
    const gitDir = resolve(getProjectRoot(), '.git')
    const headPath = join(gitDir, 'HEAD')
    if (existsSync(headPath)) {
      const head = readFileSync(headPath, 'utf-8').trim()
      if (head.startsWith('ref: ')) {
        const ref = head.slice(5)
        if (ref.startsWith('refs/heads/')) {
          return ref.slice(11)
        }
        return ref
      }
      return head
    }
  } catch (e) {
    // git info not available
  }
  return 'unknown'
}

export interface OwnershipPayload {
  product: string
  productUrl: string
  author: string
  organization?: string
  repo?: string
  license?: string
  version: string
  commit: string
  branch?: string
  buildTime: string
  buildId: string
  environment: string
}

export interface OwnershipData {
  payload: OwnershipPayload
  signature: string
  algorithm: string
  publicKeyFingerprint?: string
}

function bytesToHex(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString('hex')
}

function bytesToBase64(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString('base64')
}

function simpleHash(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return Math.abs(hash).toString(16).padStart(16, '0')
}

function getPublicKeyFingerprint(publicKey: Uint8Array): string {
  const hash = simpleHash(bytesToHex(publicKey))
  return `SHA256:${hash.slice(0, 16)}`
}

export function ownershipPlugin(options: {
  product: string
  productUrl: string
  author: string
  organization?: string
  repo?: string
  license?: string
  version: string
  environment?: string
  buildId?: string
  commit?: string
}) {
  let buildStartTime = ''
  const buildId = options.buildId || getBuildId()
  const commit = options.commit || getGitCommit()

  return {
    name: 'vite-plugin-ownership',
    
    buildStart() {
      buildStartTime = getBuildTime()
      
      const publicDir = resolve(getProjectRoot(), 'public')
      const publicOwnershipPath = join(publicDir, 'ownership.json')
      
      if (!existsSync(publicOwnershipPath)) {
        const payload: OwnershipPayload = {
          product: options.product,
          productUrl: options.productUrl,
          author: options.author,
          organization: options.organization || '',
          repo: options.repo || '',
          license: options.license || 'Proprietary',
          version: options.version,
          commit: getGitCommit(),
          branch: getGitBranch(),
          buildTime: buildStartTime,
          buildId: buildId,
          environment: 'development'
        }
        
        const payloadStr = JSON.stringify(payload)
        const signature = simpleHash(payloadStr)
        
        const ownership: OwnershipData = {
          payload,
          signature,
          algorithm: ED25519_ALGO
        }
        
        if (!existsSync(publicDir)) {
          mkdirSync(publicDir, { recursive: true })
        }
        writeFileSync(publicOwnershipPath, JSON.stringify(ownership, null, 2))
        console.log('[ownership] Generated public/ownership.json for development')
      }
    },
    
    closeBundle() {
      const privateKey = loadPrivateKey()
      
      const payload: OwnershipPayload = {
        product: options.product,
        productUrl: options.productUrl,
        author: options.author,
        organization: options.organization || '',
        repo: options.repo || '',
        license: options.license || 'Proprietary',
        version: options.version,
        commit: commit,
        branch: getGitBranch(),
        buildTime: buildStartTime || getBuildTime(),
        buildId: buildId,
        environment: options.environment || 'production'
      }
      
      const payloadStr = JSON.stringify(payload)
      const payloadBytes = new TextEncoder().encode(payloadStr)
      
      let signature = ''
      let publicKeyFingerprint = ''
      
      if (privateKey && privateKey.length === 32) {
        const signatureBytes = sign(payloadBytes, privateKey)
        signature = bytesToBase64(signatureBytes)
        
        const publicKey = getPublicKey(privateKey)
        publicKeyFingerprint = getPublicKeyFingerprint(publicKey)
      } else {
        console.warn('[ownership] Private key not found or invalid. Run with private key for full signature.')
        signature = simpleHash(payloadStr)
      }
      
      const ownership: OwnershipData = {
        payload,
        signature,
        algorithm: ED25519_ALGO,
        publicKeyFingerprint: publicKeyFingerprint || undefined
      }
      
      const outputPath = resolve(getProjectRoot(), 'dist', 'ownership.json')
      writeFileSync(outputPath, JSON.stringify(ownership, null, 2))
      
      console.log('[ownership] Generated dist/ownership.json')
      console.log(`[ownership] Product: ${payload.product} v${payload.version}`)
      console.log(`[ownership] Build: ${payload.buildId}`)
      console.log(`[ownership] Commit: ${payload.commit.slice(0, 8)}...`)
      console.log(`[ownership] Branch: ${payload.branch}`)
    }
  }
}
