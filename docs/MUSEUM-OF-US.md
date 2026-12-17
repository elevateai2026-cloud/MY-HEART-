# The Museum of Us — owner exhibition preview

This is the architectural opening of a private companion to the Rose chapter, separate from Birthday 2027. No personal photographs, example photographs, films, or auth credentials are included. The museum remains an owner-only preview. Administrators enter from **Chapters → Valentine’s Day 2027 → The Museum of Us**, beside **A Portrait Written in Love**. The museum’s back link returns to the Rose Garden. Birthday 2027 remains a separate coming-soon chapter.

## Architecture and controls

- A dusk approach and opening bronze doors lead to the ten-room museum. The center of the atrium is an original two-ribbon bronze installation, **Two Orbits**. Every gallery has its own materials, layout and reserved frames.
- The metre-based registry in `client/src/pages/museum/museum-layout.js` is the common source for rooms, walls, doorway openings, exhibit IDs, navigation obstacles and maps. Three.js / React Three Fiber render the real rooms. The floor plan, rotatable dollhouse and minimap project the same coordinates.
- Use WASD or arrows to walk, drag to look, click or tap a visible patch of floor to walk there, or choose a room on the map for a route. Touch devices also have a thumbstick. Doors and objects have collision bounds. The map and catalogue remain usable without WebGL.
- In **Tours** a visitor can follow stop-by-stop paths. Reduced-motion visitors skip the entrance camera move. Balanced mode uses lower render resolution and trims out-of-room detail. Render frames are requested only when the scene is moving; gallery geometry is instanced and nearby rooms are streamed into the render set.
- All architectural assets were authored procedurally for this project. No external 3D models, stock photos, or imported commercial soundtrack are used; the optional ambience is synthesized in the browser.

## Adding the first photos

The photo layer is separate from the architecture. When configured, an administrator can select an empty frame in the 3D room, or find it in **Collection → In this room**. Choose **Add a private photo**, select one JPEG, PNG or WebP up to 10 MiB, add a caption if desired, and save. The saved original stays private and is opened through the authenticated viewer; the gallery uses a local, lower-resolution texture. No code edits or redeploys are needed to fill an existing frame.

The private API is `/api/museum/exhibits`. It uses the existing owner authorization and authenticated year, at-rest media in the existing private Storage bucket, and row-level security on the exhibit record. Actual images never belong in Git or the frontend public directory. Apply `server/supabase/migrations/20261217110000_museum_exhibits.sql` before deploying the museum media API.

## Preview scope

This opening has ten connected rooms, single-frame photo curation, guided visits, and real architectural maps. Bulk upload, films, auto-generated expansion wings, and release to other members are separate work. The current Cinema is an architectural room with a reserved screen, not a working film archive. Any wider access must be permissioned before personal media are made available. The museum retains its independent owner access check; linking from the Rose chapter does not change gallery or media permissions.

## Frame collections

A frame can hold a privately curated sequence. The lead photo is the artwork on the gallery wall. Opening the frame reveals Previous and Next controls and a position count. Each small preview and full-resolution photo is served through an independently authenticated, owner-and-year-scoped route. A hand-added photo from the original single-photo workflow keeps its place as the cover. From a privacy perspective, moving between frames never generates a public URL.

The curated sequence is stored in the private frame-collection table; thumbnails and originals remain in the existing private object bucket. Photo files and the curation manifest do not belong in the repository. The bulk collection format is separate from the existing one-at-a-time owner upload. Manual uploads still use the existing 10 MiB limit.

## Realism review checkpoint

This review continues from the last pushed museum and its architectural audit. It is not a recovery of edits that stayed in another unexported workspace. The entrance, Grand Atrium and Gallery of Her are the first benchmark scenes; do not promote this review as a finished architectural overhaul of all ten rooms.

- **Geometry:** the reusable column shaft uses a measured entasis profile and 24 shallow flutes. In the balanced profile, it uses a lower angular subdivision. The entrance adds ashlar joints, layered treads, and recessed bronze door panels. The portrait gallery uses a separate ceiling treatment. Recessed arched glazing and beveled photo mouldings read as real joinery rather than floating rectangles.
- **Lighting:** a fixed local light rig uses a key and a softer wash anchored to each room. The sculpture and columns cast shadows under the high-quality key. Balanced disables the shadow pass. Lighting and camera movement still use the existing demand renderer; leaving the experience idle does not require a continuous frame loop.
- **Materials:** update shared finish definitions in `architecture-materials.js`. Periodic material textures and correlated normal and roughness detail are generated once per finish family. Keep grayscale maps linear and color maps sRGB. Use subtle material contrast rather than stronger bloom to create depth.
- **Exhibits:** keep the frame ID and relation to the wall when changing presentation. The wall artwork keeps its original aspect ratio; loaded photographs get a title plaque. Only authenticated cover previews are prefetched, with a ten-cover window and two concurrent requests. The window prioritizes the current room, retains neighbors connected by a door, and drops/disposes covers no longer in range. Originals are still fetched through the existing exhibit viewer.
- **Not changed:** room registry and door topology, collection positions, authenticating routes, any customer originals, Supabase schema, and all non-museum routes. The SVG navigation map and camera interaction remain in their existing implementations.
- **Test scope:** the benchmark renders and browser flow use synthetic photographs. Browser checks use software WebGL for rendering and separate no-WebGL owner/member test fixtures. Verify performance and visual comfort on a physical phone before promotion. No claims about physical-device FPS.
