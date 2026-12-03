const assert = require('node:assert/strict');
const test = require('node:test');

const { createHandler } = require('./handler');

function createResponse() {
    return {
        headers: {},
        statusCode: 0,
        body: '',
        setHeader(name, value) {
            this.headers[name] = value;
        },
        end(body) {
            this.body = body;
        },
    };
}

function createRequest({ method = 'POST', authorization = '', body = {}, remoteAddress = '127.0.0.1' } = {}) {
    return {
        method,
        headers: { authorization },
        socket: { remoteAddress },
        body,
    };
}

test('rejects unauthorized requests before creating an SMTP transport', async () => {
    let transportCreated = false;
    const handler = createHandler({
        env: { VERCEL: '1', NODEMAILER_SHARED_SECRET: 'test-secret' },
        createTransport() {
            transportCreated = true;
        },
        logger: { error() {} },
    });
    const response = createResponse();

    await handler(createRequest({ authorization: 'Bearer wrong-secret' }), response);

    assert.equal(response.statusCode, 401);
    assert.equal(JSON.parse(response.body).error, 'unauthorized');
    assert.equal(transportCreated, false);
});

test('sends validated email through the configured Nodemailer transport', async () => {
    let sentMessage;
    const handler = createHandler({
        env: { VERCEL: '1', NODEMAILER_SHARED_SECRET: 'test-secret' },
        createTransport() {
            return {
                from: 'sender@example.test',
                transport: {
                    async sendMail(message) {
                        sentMessage = message;
                        return { accepted: ['member@example.test'], rejected: [] };
                    },
                },
            };
        },
        logger: { error() {} },
    });
    const response = createResponse();

    await handler(createRequest({
        authorization: 'Bearer test-secret',
        body: {
            to: ['member@example.test'],
            subject: 'Verification code',
            text: 'Code: A1B2C3D4',
        },
    }), response);

    assert.equal(response.statusCode, 200);
    assert.deepEqual(JSON.parse(response.body), { sent: true });
    assert.deepEqual(sentMessage, {
        from: 'sender@example.test',
        to: ['member@example.test'],
        subject: 'Verification code',
        text: 'Code: A1B2C3D4',
        html: undefined,
    });
});

test('uses the existing Django secret key when no dedicated mailer secret is set', async () => {
    const handler = createHandler({
        env: { VERCEL: '1', SECRET_KEY: 'strong-django-secret' },
        createTransport() {
            return {
                from: 'sender@example.test',
                transport: {
                    async sendMail() {
                        return { accepted: ['member@example.test'], rejected: [] };
                    },
                },
            };
        },
        logger: { error() {} },
    });
    const response = createResponse();

    await handler(createRequest({
        authorization: 'Bearer strong-django-secret',
        body: {
            to: ['member@example.test'],
            subject: 'Verification code',
            text: 'Code: A1B2C3D4',
        },
    }), response);

    assert.equal(response.statusCode, 200);
    assert.deepEqual(JSON.parse(response.body), { sent: true });
});
