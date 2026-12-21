const socketExpiry = new WeakMap();

/**
 * Default average lifetime of a socket, in milliseconds.
 */
const defaultSocketLifetime = 5 * 60 * 1000;

/**
 * Tell whether a socket has outlived its lifetime, so it can be closed and
 * the load balancer gets a chance to spread connections again.
 *
 * Each socket gets a random lifetime between 50% and 150% of `lifetime`,
 * counted from the end of its first request, so that sockets opened together
 * are not all renewed at once.
 *
 * @param socket - socket to check
 * @param lifetime - average lifetime in milliseconds, 0 to never expire
 * @returns true if the socket must be closed
 */
function isSocketExpired(socket, lifetime) {
    if (!lifetime) {
        return false;
    }
    if (!socketExpiry.has(socket)) {
        socketExpiry.set(socket, Date.now() + lifetime * (0.5 + Math.random()));
    }
    return Date.now() >= socketExpiry.get(socket);
}

exports.defaultSocketLifetime = defaultSocketLifetime;
exports.isSocketExpired = isSocketExpired;
