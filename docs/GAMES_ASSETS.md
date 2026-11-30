# GenX Play World — Asset & Licensing Registry

All assets used by GenX Play World are **self-hosted** inside this repository (`apps/web/public/games/` or generated procedurally in TypeScript). **Zero external hotlinking** occurs at runtime. Every third-party 3D asset is dedicated to the Public Domain under **CC0 1.0 Universal** (commercial use, modification, and redistribution permitted without restriction).

## Third-Party 3D Models (Self-Hosted under `apps/web/public/games/models/`, 2.7 MB total)

Upstream license verification: all Quaternius packs listed below were verified as **CC0-1.0** on their official source pages and via `trebeljahr/quaternius-showcase/LICENSES.md` (audited against `quaternius.com`).

| Local File | Size | Original Asset / Pack | Author | License | Source URL |
|---|---:|---|---|---|---|
| `runner-cyber.glb` | 850 KB | `Character.glb` — Cyberpunk Game Kit | Quaternius | CC0-1.0 | https://quaternius.com/packs/cyberpunkgamekit.html |
| `monster-cyber.glb` | 421 KB | `Enemy_Large.glb` — Cyberpunk Game Kit | Quaternius | CC0-1.0 | https://quaternius.com/packs/cyberpunkgamekit.html |
| `coin.glb` | 15 KB | `Coin.glb` — Platformer Game Kit | Quaternius | CC0-1.0 | https://quaternius.com/packs/ultimateplatformer.html |
| `bldg-sign.glb` | 225 KB | `2Story_Sign_Mat.glb` — Ultimate Buildings Pack | Quaternius | CC0-1.0 | https://quaternius.com/packs/ultimatetexturedbuildings.html |
| `bldg-balcony.glb` | 329 KB | `3Story_Balcony_Mat.glb` — Ultimate Buildings Pack | Quaternius | CC0-1.0 | https://quaternius.com/packs/ultimatetexturedbuildings.html |
| `bldg-center.glb` | 403 KB | `4Story_Center_Mat.glb` — Ultimate Buildings Pack | Quaternius | CC0-1.0 | https://quaternius.com/packs/ultimatetexturedbuildings.html |
| `bldg-tower.glb` | 387 KB | `6Story_Stack_Mat.glb` — Ultimate Buildings Pack | Quaternius | CC0-1.0 | https://quaternius.com/packs/ultimatetexturedbuildings.html |
| `prop-streetlight.glb` | 19 KB | `Light_Street_1.glb` — Cyberpunk Game Kit | Quaternius | CC0-1.0 | https://quaternius.com/packs/cyberpunkgamekit.html |
| `prop-traffic.glb` | 27 KB | `TrafficLight.glb` — Modular Streets Pack | Quaternius | CC0-1.0 | https://quaternius.com/packs/modularstreets.html |
| `prop-sign1.glb` | 7 KB | `Sign_1.glb` — Cyberpunk Game Kit | Quaternius | CC0-1.0 | https://quaternius.com/packs/cyberpunkgamekit.html |
| `prop-sign2.glb` | 7 KB | `Sign_2.glb` — Cyberpunk Game Kit | Quaternius | CC0-1.0 | https://quaternius.com/packs/cyberpunkgamekit.html |
| `prop-hazard.glb` | 8 KB | `Sign_Corner_Hazard.glb` — Cyberpunk Game Kit | Quaternius | CC0-1.0 | https://quaternius.com/packs/cyberpunkgamekit.html |
| `prop-cloud.glb` | 9 KB | `Cloud_1.glb` — Platformer Game Kit | Quaternius | CC0-1.0 | https://quaternius.com/packs/ultimateplatformer.html |

## Original Assets (Created for GenX Play World)

| Asset Category | Implementation | License |
|---|---|---|
| Sculpted 3D Commuter, Freight & Bullet Trains + Diamond-Plate Ramps + Low/High Barriers + Overhead Catenary Gantries + Subway Tunnel Arches + Skybridge Pylons | Procedural multi-part Three.js geometry & high-res PBR CanvasTextures (`runner-meshes.ts`, `runner-textures.ts`, `runner-environment.ts`) | Original (GenX Project) |
| Jetpack Thruster Rig, Hoverboard Deck, Coin Magnet Ring, Power-Up Pickups & GPU Particle System | Procedural Three.js multi-part meshes & additive vertex-colored sprites (`runner-particles.ts`) | Original (GenX Project) |
| Adaptive Soundtracks (Online Arcade, Couple Romantic, Couple After-Dark) & Layered Foley SFX | Procedural Web Audio API synthesizer & filtered noise Foley mixer (`apps/web/lib/play-audio.ts`) | Original (GenX Project) |
| Online Games Hub Key-Art Cover Posters (`public/games/covers/*.jpg`: `neon-rail-rush.jpg`, `apex-tower-3d.jpg`, `void-strikers.jpg`, `prism-breaker.jpg`) & UI Icons (`lucide-react`, ISC) | Original 16:9 covers (3D engine capture + generated original key art, self-hosted, zero hotlinking) + Lucide icons | Original / ISC |
| Additional Launch Games (`Apex Tower 3D`, `Void Strikers`, `Prism Breaker`) | Original Three.js PBR slabs/rings & high-DPI Canvas 2D starfighter/boss/crystal renderers | Original (GenX Project) |
