const http = require('node:http');
const path = require('node:path');
const dotenv = require('dotenv');

const projectRoot = path.resolve(__dirname, '..');
dotenv.config({ path: path.join(projectRoot, '.env.local'), override: false });
dotenv.config({ path: path.join(projectRoot, '.env'), override: false });

const handler = require('./handler');
const host = '127.0.0.1';
const port = Number(process.env.NODEMAILER_PORT || 8011);
const server = http.createServer((request, response) => {
    if (request.url === '/health' && request.method === 'GET') {
        response.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
        response.end(JSON.stringify({ ok: true }));
        return;
    }
    if (request.url !== '/api/nodemailer') {
        response.writeHead(404, { 'content-type': 'application/json; charset=utf-8' });
        response.end(JSON.stringify({ error: 'not_found' }));
        return;
    }
    handler(request, response);
});

server.listen(port, host, () => {
    console.log(`Nodemailer service listening on ${host}:${port}`);
});

server.on('error', (error) => {
    console.error('Nodemailer service failed to start.', error.code || error.name);
    process.exitCode = 1;
});
