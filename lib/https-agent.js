const { HttpsAgent } = require('agentkeepalive');
const agentConfiguration = require('./config/agentConfiguration').default;
const { defaultSocketLifetime, isSocketExpired } = require('./socket-lifetime');

/**
 * @class AgentHttps
 * Abstracts the native HttpsAgent class from agentkeepalive to enforce common
 * networking configuration across components.
 */
class AgentHttps extends HttpsAgent {
    /**
     * Constructor for the AgentHttps class
     *
     * @param opts - Custom HTTPs Agent options
     * @param config - user-defined default configuration to apply
     */
    constructor(
        opts,
        config = {
            maxSockets: true,
        },
    ) {
        // Enforce TCP session reuse configuration, unless explicitely specified.
        let defaultConfigurations = {};
        if (config.maxSockets) {
            defaultConfigurations = agentConfiguration;
        }
        super({
            // With LIFO, behind a load balancer, sockets to the slowest server
            // are freed last and reused first, so traffic piles up on it.
            scheduling: 'fifo',
            socketLifetime: defaultSocketLifetime,
            ...defaultConfigurations,
            ...opts,
        });
    }

    /**
     * Called by Node when a request is done and the socket could go back to
     * the free pool: returning false destroys the socket.
     *
     * @param socket - socket to keep or destroy
     * @returns true if the socket can be reused
     */
    keepSocketAlive(socket) {
        return !isSocketExpired(socket, this.options.socketLifetime) && super.keepSocketAlive(socket);
    }
}

exports.default = AgentHttps;
