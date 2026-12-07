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
