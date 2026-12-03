const nodemailer = require('nodemailer');

function createSmtpTransport(env = process.env) {
    const host = env.EMAIL_HOST;
    const port = Number(env.EMAIL_PORT || 587);
    const username = env.EMAIL_HOST_USER;
    const password = env.EMAIL_HOST_PASSWORD;
    const from = env.DEFAULT_FROM_EMAIL || username;
    const useTls = !['false', '0', 'no'].includes(String(env.EMAIL_USE_TLS || 'true').toLowerCase());

    if (!host || !Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error('SMTP host and a valid port are required.');
    }
    if (!username || !password || !from) {
        throw new Error('SMTP username, password, and sender are required.');
    }

    return {
        from,
        transport: nodemailer.createTransport({
            host,
            port,
            secure: port === 465,
            requireTLS: useTls && port !== 465,
            auth: { user: username, pass: password },
            connectionTimeout: 10000,
            greetingTimeout: 10000,
            socketTimeout: 20000,
        }),
    };
}

module.exports = { createSmtpTransport };
