# API gateway conventions

The gateway composes public APIs; it owns no domain data. Validate external input here, propagate a correlation ID, apply rate limits, and use typed service clients. Do not call databases or publish domain events from gateway routes.
