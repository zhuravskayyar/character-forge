# Character Forge

Chees — 3D voxel character studio. This repository imports the complete public V9 studio and 15 versioned character exports, then applies the verified Masha V10 poison-visibility patch. The committed `docs/` snapshot is self-contained; future releases should edit it directly rather than fetching Vercel again.

## Publishing

In Settings → Pages, select GitHub Actions as Source. The workflow imports once, validates JavaScript and every export checksum, commits the snapshot to main, and publishes docs/.

Expected site: https://zhuravskayyar.github.io/character-forge/

MCP remains on the existing Vercel server: https://character-forge-rho-amber.vercel.app/api/mcp . Static Pages cannot host a server endpoint.

Original export runtime artifacts are preserved at their existing V9 version; the V10 change is applied to the studio. Regenerate the Masha runtime export before integrating V10 into the game engine.
