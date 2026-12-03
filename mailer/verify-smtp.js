const path = require('node:path');
const dotenv = require('dotenv');

const projectRoot = path.resolve(__dirname, '..');
dotenv.config({ path: path.join(projectRoot, '.env.local'), override: false });
dotenv.config({ path: path.join(projectRoot, '.env'), override: false });

const { createSmtpTransport } = require('./smtp');

async function main() {
    const smtp = createSmtpTransport();
    try {
        await smtp.transport.verify();
        console.log('Nodemailer SMTP connection and authentication succeeded.');
    } finally {
        smtp.transport.close();
    }
}

main().catch((error) => {
    console.error('Nodemailer SMTP verification failed.', error.code || error.name);
    process.exitCode = 1;
});
