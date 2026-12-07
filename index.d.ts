import HttpAgent, { HttpsAgent } from 'agentkeepalive';

import { HttpsOptions, HttpOptions } from 'agentkeepalive';

declare namespace http {
    export interface clientConfigurationDefault {
        /**
         * Maximum Socket Number: true if TCP session reuse must be enabled
         */
        maxSockets?: boolean;
    }

    export interface AgentOptions extends HttpOptions {
        /**
         * Average lifetime of a socket in milliseconds, 5 minutes by default.
         * Each socket gets a random lifetime between 50% and 150% of it, after
         * which it is closed once its request is done. 0 disables it.
         */
        socketLifetime?: number;
    }

    export class Agent extends HttpAgent {
        constructor(opts?: AgentOptions, config?: clientConfigurationDefault);
    }
}

declare namespace https {
    export interface clientConfigurationDefault {
        /**
         * Maximum Socket Number: true if TCP session reuse must be enabled
         */
        maxSockets?: boolean;
    }

    export interface AgentOptions extends HttpsOptions {
        /**
         * Average lifetime of a socket in milliseconds, 5 minutes by default.
         * Each socket gets a random lifetime between 50% and 150% of it, after
         * which it is closed once its request is done. 0 disables it.
         */
        socketLifetime?: number;
    }

    export class Agent extends HttpsAgent {
        constructor(opts?: AgentOptions, config?: clientConfigurationDefault);
    }
}
