# Architectural guards

The initial guard set is documented for implementation: no local media writes; no module-level domain state; cursor-only list APIs; outbox-only side effects; short-lived access/rotating refresh; migrations only; TURN-required ICE; and precise security claims. CI enforcement lands with the corresponding service phases.
