# Phase 07 — calls, live and watch parties

Prerequisite: Phase 05 realtime gateway; TURN and LiveKit local configuration.

1. [x] Add time-limited TURN credentials and call signaling contracts (`services/call-service` port 3006: `TurnCredentialService` HMAC-SHA1 ephemeral coturn credentials, SDP offer/answer/ICE signaling).
2. [x] Implement 1:1 P2P call lifecycle and floating PiP client state (`CallPipProvider` + `/calls` WebRTC page with persistent bottom-right floating PiP dock).
3. [x] Add LiveKit group calls, screen sharing, live chat and call history (`LiveKitTokenService`, `services/live-service` port 3007, live chat, egress replay URL, cursor call history).
4. [x] Build synchronized YouTube/owned-media watch party state with server authority (`services/watch-service` port 3008, drift-corrected `effectivePositionMs`, optimistic concurrency `version`, `/watch` UI).

Exit: ICE config always includes TURN (`turn.test.ts`); signaling, LiveKit, and optimistic watch party synchronization tests pass (`UNVERIFIED-ENV` for live Postgres/coturn/LiveKit runtime).
