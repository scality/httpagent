const { HttpsAgent } = require('agentkeepalive');
const agentConfiguration = require('./config/agentConfiguration').default;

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
            ...defaultConfigurations,
            ...opts,
        });
    }
}

exports.default = AgentHttps;
