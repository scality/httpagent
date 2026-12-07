# HttpAgent

HttpAgent is a library on top of the native `http` and `https` NodeJS Agents
to enforce consistent, still configurable networking configuration for Scality
micro services.

What HttpAgent is:

- A wrapper enforcing, by default, both `keepAlive` and `maxSockets` options.
- A centralized way of handling Http(s) Agents, while supporting consistent
  environment variables across components.
- A library that can be extended with more standard configurations.

What HttpAgent is not:

- An all-in-one library for networking-related code.

## Defaults

The agents apply these defaults, which callers can override through the agent
options:

- `scheduling: 'fifo'`: requests rotate over the pooled sockets. With Node's
  default LIFO, behind a load balancer, sockets to the slowest server are freed
  last and reused first, so traffic piles up on that server.
- `socketLifetime: 300000`: sockets are renewed after a random lifetime
  between 50% and 150% of this value (2.5 to 7.5 minutes), so that a server
  restarted or added behind the load balancer gets connections again. With
  FIFO, pooled sockets are all in use and do not expire on idle. Set it to `0`
  to keep sockets until they idle out.

    The lifetime is checked when a request is done and its socket would go back
    to the free pool. While requests are queued because `maxSockets` is reached,
    Node hands a freed socket directly to the next request, so renewal waits
    until the queue drains.

The `maxSockets` profile (`keepAlive`, and `maxSockets` / `maxFreeSockets` set
to 50 or `MAX_SOCKETS`) is applied unless `{ maxSockets: false }` is passed as
second argument; the defaults above apply either way.

## Tests

```bash
yarn test
```

## Formatting

Prettier formatting of the whole repository is checked in CI. Run it before
pushing:

```bash
yarn run prettier --write .
```
