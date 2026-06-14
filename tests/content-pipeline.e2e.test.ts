import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from '../src/server.ts'

test('POST /content generates pipeline output with linkedin and twitter', async () => {
    const app = createServer()
    const response = await app.inject({
        method: 'POST',
        url: '/content',
        payload: {
            topic: 'Como usar LangGraph em projetos TypeScript',
            platforms: ['linkedin', 'twitter'],
        },
    })

    assert.equal(response.statusCode, 200)

    const body = JSON.parse(response.body)
    assert.equal(body.topic.length >= 3, true)
    assert.ok(body.posts.linkedin)
    assert.ok(body.posts.twitter)
    assert.equal(body.posts.instagram, undefined)
    assert.ok(body.review.score >= 0)
    assert.equal(body.trace, undefined)
    assert.equal(body.reports, undefined)
})

test('POST /content respects platform filter', async () => {
    const app = createServer()
    const response = await app.inject({
        method: 'POST',
        url: '/content',
        payload: {
            topic: 'IA aplicada em produtos digitais',
            platforms: ['instagram'],
        },
    })

    assert.equal(response.statusCode, 200)

    const body = JSON.parse(response.body)
    assert.ok(body.posts.instagram)
    assert.equal(body.posts.linkedin, undefined)
    assert.equal(body.posts.twitter, undefined)
})

test('POST /content accepts language option', async () => {
    const app = createServer()
    const response = await app.inject({
        method: 'POST',
        url: '/content',
        payload: {
            topic: 'LangGraph for beginners',
            platforms: ['twitter'],
            language: 'english',
        },
    })

    assert.equal(response.statusCode, 200)

    const body = JSON.parse(response.body)
    assert.equal(body.language, 'english')
})

test('POST /content compact false returns trace and reports', async () => {
    const app = createServer()
    const response = await app.inject({
        method: 'POST',
        url: '/content',
        payload: {
            topic: 'LangGraph basics',
            platforms: ['twitter'],
            compact: false,
        },
    })

    assert.equal(response.statusCode, 200)

    const body = JSON.parse(response.body)
    assert.ok(body.trace)
    assert.ok(body.reports)
})

test('POST /content rejects missing platforms', async () => {
    const app = createServer()
    const response = await app.inject({
        method: 'POST',
        url: '/content',
        payload: { topic: 'Test topic' },
    })

    assert.equal(response.statusCode, 400)
})

test('POST /content rejects invalid language', async () => {
    const app = createServer()
    const response = await app.inject({
        method: 'POST',
        url: '/content',
        payload: {
            topic: 'Test topic',
            platforms: ['twitter'],
            language: 'french',
        },
    })

    assert.equal(response.statusCode, 400)
})

test('POST /content rejects short topic', async () => {
    const app = createServer()
    const response = await app.inject({
        method: 'POST',
        url: '/content',
        payload: { topic: 'ab', platforms: ['twitter'] },
    })

    assert.equal(response.statusCode, 400)
})
