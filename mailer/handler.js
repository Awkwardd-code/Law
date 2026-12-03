const crypto = require('node:crypto');
const { createSmtpTransport } = require('./smtp');

const MAX_BODY_BYTES = 64 * 1024;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sendJson(response, statusCode, payload) {
    response.statusCode = statusCode;
    response.setHeader('content-type', 'application/json; charset=utf-8');
    response.end(JSON.stringify(payload));
}

function isVercel(env) {
    return Boolean(env.VERCEL || env.VERCEL_ENV);
}

function isLoopback(address = '') {
    return address === '127.0.0.1'
        || address === '::1'
        || address === '::ffff:127.0.0.1';
}

function hasValidAuthorization(request, env) {
    const secret = env.NODEMAILER_SHARED_SECRET || env.SECRET_KEY;
    if (!secret) {
        return !isVercel(env) && isLoopback(request.socket && request.socket.remoteAddress);
    }

    const supplied = request.headers.authorization || '';
    const expected = `Bearer ${secret}`;
    const suppliedBuffer = Buffer.from(supplied);
    const expectedBuffer = Buffer.from(expected);
    return suppliedBuffer.length === expectedBuffer.length
        && crypto.timingSafeEqual(suppliedBuffer, expectedBuffer);
}

async function readJsonBody(request) {
    if (request.body !== undefined) {
        if (typeof request.body === 'string') {
            if (Buffer.byteLength(request.body) > MAX_BODY_BYTES) {
                throw new RangeError('Request body is too large.');
            }
            return JSON.parse(request.body);
        }
        if (Buffer.byteLength(JSON.stringify(request.body)) > MAX_BODY_BYTES) {
            throw new RangeError('Request body is too large.');
        }
        return request.body;
    }

    const chunks = [];
    let size = 0;
    for await (const chunk of request) {
        size += chunk.length;
        if (size > MAX_BODY_BYTES) {
            throw new RangeError('Request body is too large.');
        }
        chunks.push(chunk);
    }
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

function validMessage(message) {
    if (!message || typeof message !== 'object' || Array.isArray(message)) {
        return false;
    }
    if (
        typeof message.subject !== 'string'
        || !message.subject.trim()
        || message.subject.length > 200
        || /[\r\n]/.test(message.subject)
    ) {
        return false;
    }
    if (
        !Array.isArray(message.to)
        || message.to.length < 1
        || message.to.length > 10
        || message.to.some((address) => (
            typeof address !== 'string'
            || address.length > 254
            || !EMAIL_PATTERN.test(address)
        ))
    ) {
        return false;
    }
    const textValid = typeof message.text === 'string' && message.text.length > 0;
    const htmlValid = typeof message.html === 'string' && message.html.length > 0;
    return (textValid || htmlValid)
        && (!message.from || typeof message.from === 'string');
}

function logFailure(logger, error) {
    logger.error('Nodemailer delivery failed.', {
        name: error && error.name,
        code: error && error.code,
        responseCode: error && error.responseCode,
    });
}

function createHandler({
    env = process.env,
    createTransport = createSmtpTransport,
    logger = console,
} = {}) {
    return async function handleMailerRequest(request, response) {
        if (request.method !== 'POST') {
            response.setHeader('allow', 'POST');
            sendJson(response, 405, { sent: false, error: 'method_not_allowed' });
            return;
        }
        if (!hasValidAuthorization(request, env)) {
            sendJson(response, 401, { sent: false, error: 'unauthorized' });
            return;
        }

        let message;
        try {
            message = await readJsonBody(request);
        } catch (error) {
            const tooLarge = error instanceof RangeError;
            sendJson(response, tooLarge ? 413 : 400, {
                sent: false,
                error: tooLarge ? 'request_too_large' : 'invalid_json',
            });
            return;
        }
        if (!validMessage(message)) {
            sendJson(response, 400, { sent: false, error: 'invalid_message' });
            return;
        }

        let smtp;
        try {
            smtp = createTransport(env);
        } catch (error) {
            logFailure(logger, error);
            sendJson(response, 503, { sent: false, error: 'smtp_not_configured' });
            return;
        }
        if (message.from && message.from.toLowerCase() !== smtp.from.toLowerCase()) {
            sendJson(response, 400, { sent: false, error: 'invalid_sender' });
            return;
        }

        try {
            const result = await smtp.transport.sendMail({
                from: smtp.from,
                to: message.to,
                subject: message.subject,
                text: message.text,
                html: message.html,
            });
            if (
                !result
                || !Array.isArray(result.accepted)
                || result.accepted.length < message.to.length
                || (Array.isArray(result.rejected) && result.rejected.length > 0)
            ) {
                logFailure(logger, { name: 'SmtpRecipientRejected', code: 'SMTP_RECIPIENT_REJECTED' });
                sendJson(response, 502, { sent: false, error: 'smtp_recipient_rejected' });
                return;
            }
            sendJson(response, 200, { sent: true });
        } catch (error) {
            logFailure(logger, error);
            sendJson(response, 502, { sent: false, error: 'smtp_delivery_failed' });
        }
    };
}

module.exports = createHandler();
module.exports.createHandler = createHandler;
