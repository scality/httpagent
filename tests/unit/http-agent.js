const assert = require('node:assert');
const http = require('node:http');
const { describe, it, beforeEach, afterEach } = require('node:test');
const { http: HttpAgent } = require('../..');

describe('http.Agent sockets', () => {
    let server;
    let port;
    let pending;
    let holdResponses;
    let usedSockets;

    function handler(req, res) {
        usedSockets.push(req.socket.remotePort);
        pending.push(res);
        if (!holdResponses || pending.length === holdResponses) {
            pending.forEach(r => r.writeHead(200).end());
            pending = [];
        }
    }

    function request(agent) {
        return new Promise((resolve, reject) => {
            http.get({ port, agent }, res => {
                res.resume();
                // let the agent put the socket back in the pool
                res.on('end', () => setImmediate(resolve));
            }).on('error', reject);
        });
    }

    async function openTwoSockets(agent) {
        holdResponses = 2;
        await Promise.all([request(agent), request(agent)]);
        holdResponses = 0;
        usedSockets = [];
    }

    async function sequentialRequests(agent, count) {
        for (let i = 0; i < count; i++) {
            await request(agent);
        }
    }

    beforeEach((t, done) => {
        pending = [];
        holdResponses = 0;
        usedSockets = [];
        server = http
            .createServer(handler)
            .listen(0, '127.0.0.1', () => {
                port = server.address().port;
                done();
            })
            .on('error', done);
    });

    afterEach((t, done) => {
        server.closeAllConnections();
        server.close(done);
    });

    it('should rotate requests over the pooled sockets', async () => {
        const agent = new HttpAgent.Agent();
        await openTwoSockets(agent);
        await sequentialRequests(agent, 4);
        assert.strictEqual(new Set(usedSockets).size, 2);
        agent.destroy();
    });

    it('should rotate requests without the maxSockets profile', async () => {
        const agent = new HttpAgent.Agent({}, { maxSockets: false });
        await openTwoSockets(agent);
        await sequentialRequests(agent, 4);
        assert.strictEqual(new Set(usedSockets).size, 2);
        agent.destroy();
    });

    it('should let the caller choose the scheduling', async () => {
        const agent = new HttpAgent.Agent({ scheduling: 'lifo' });
        await openTwoSockets(agent);
        await sequentialRequests(agent, 4);
        assert.strictEqual(new Set(usedSockets).size, 1);
        agent.destroy();
    });
});
