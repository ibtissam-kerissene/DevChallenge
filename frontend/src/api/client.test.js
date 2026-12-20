import assert from 'node:assert/strict'
import { beforeEach, describe, it } from 'node:test'
import { ApiError, api, setUnauthorizedHandler, tokenStore } from './client.js'

function response(status, body = '') {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => body,
  }
}

let unauthorizedCalls
let lastRequest

beforeEach(() => {
  const store = new Map()
  globalThis.localStorage = {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  }
  unauthorizedCalls = 0
  setUnauthorizedHandler(() => unauthorizedCalls++)
  lastRequest = null
  globalThis.fetch = async (url, options) => {
    lastRequest = { url, options }
    return response(200, '{"ok":true}')
  }
})

describe('api client — chaque erreur est une exception', () => {
  it('retourne les données JSON quand la réponse est correcte', async () => {
    assert.deepEqual(await api.get('/auth/me'), { ok: true })
    assert.equal(lastRequest.url, '/api/auth/me')
    assert.equal(lastRequest.options.method, 'GET')
  })

  it('ajoute le token et le type JSON à la requête', async () => {
    tokenStore.set('un-token')
    await api.post('/auth/register', { email: 'a@b.c' })
    assert.equal(lastRequest.options.headers.Authorization, 'Bearer un-token')
    assert.equal(lastRequest.options.headers['Content-Type'], 'application/json')
    assert.equal(lastRequest.options.body, '{"email":"a@b.c"}')
  })

  it('transforme un 404 en ApiError avec le statut et le message du serveur', async () => {
    globalThis.fetch = async () => response(404, '{"message":"Ressource introuvable"}')
    await assert.rejects(
      api.post('/auth/register', {}),
      (err) => {
        assert.ok(err instanceof ApiError)
        assert.equal(err.status, 404)
        assert.equal(err.message, 'Ressource introuvable')
        assert.deepEqual(err.body, { message: 'Ressource introuvable' })
        return true
      },
    )
  })

  it('donne un message explicite quand le serveur ne renvoie pas de corps', async () => {
    globalThis.fetch = async () => response(500)
    await assert.rejects(api.get('/competitions'), /Erreur 500 sur GET \/api\/competitions/)
  })

  it('utilise une réponse texte brut comme message', async () => {
    globalThis.fetch = async () => response(409, 'Email déjà utilisé')
    await assert.rejects(
      api.post('/auth/register', {}),
      (err) => err instanceof ApiError && err.status === 409 && err.message === 'Email déjà utilisé',
    )
  })

  it('transforme une panne réseau en ApiError avec la cause', async () => {
    const cause = new TypeError('fetch failed')
    globalThis.fetch = async () => {
      throw cause
    }
    await assert.rejects(
      api.get('/auth/me'),
      (err) => {
        assert.ok(err instanceof ApiError)
        assert.match(err.message, /Serveur injoignable/)
        assert.equal(err.cause, cause)
        return true
      },
    )
  })

  it('déclenche la déconnexion sur 401 uniquement quand un token est présent', async () => {
    globalThis.fetch = async () => response(401, '{"message":"Non authentifié"}')
    await assert.rejects(api.get('/auth/me'), (err) => err instanceof ApiError && err.status === 401)
    assert.equal(unauthorizedCalls, 0)

    tokenStore.set('un-token')
    await assert.rejects(api.get('/auth/me'), (err) => err instanceof ApiError)
    assert.equal(unauthorizedCalls, 1)
  })

  it('gère une erreur de lecture du corps comme une ApiError', async () => {
    globalThis.fetch = async () => ({
      ok: false,
      status: 502,
      text: async () => {
        throw new Error('stream cassée')
      },
    })
    await assert.rejects(
      api.get('/x'),
      (err) => err instanceof ApiError && err.status === 502 && /Impossible de lire/.test(err.message),
    )
  })
})
