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

## Blue hour renovation

The [visual audit](MUSEUM-VISUAL-AUDIT.md) records the original problems, the baseline camera route and the design direction. See the [validation notes](MUSEUM-VALIDATION.md) for rendered views, test coverage and performance limits.

### Operation

Enter the museum from the Rose chapter. Use **Skip entrance** to omit the 5.25 second walk from the forecourt, or disable entrance motion in Visitor settings. A device requesting reduced motion starts with this option off. The scene uses a 1.66 m eye height, 56° vertical field of view on landscape and 69° in portrait. Use Q/E to turn, Shift plus arrows to look around, or drag. Touch users have a virtual stick. Select a frame or its plaque for the reader. The map and Collection list also work with keyboard input. Choose a tour, pause at each destination and select Continue tour when ready. Walking or turning manually cancels an active route. Closing the reader leaves the camera where it was.

**Cinematic** uses full material maps, a 2048² cached directional shadow and up to 1.4 device pixels per CSS pixel. The browser uses its native pixel ratio up to this limit. Multisample antialiasing was dropped after testing its high fill cost and its persistence across quality switches. **Balanced** uses a mix of diffuse and physically based finishes, a 1024² shadow and 0.95 pixel ratio. **Performance** uses baked vertex shading, lighter surface materials, lower tessellation and 0.75 pixel ratio. The default considers pointer type, memory and logical processors. The previous High preference maps to Cinematic. Motion that stays above 42 ms per frame for four frames temporarily reduces the drawing ratio by 26%. A final still frame restores the profile setting. No continuous animation loop or screen-space blur, vignette shader, bloom or camera-following light runs in the gallery.

### Geometry and finishes

All dimensions are in metres. Work inside `client/src/pages/museum/`.

- Change room limits, openings, stable frames and footprints only through `museum-layout.js`. Keep registered frame IDs and room assignments intact. Add a collision rectangle for any new freestanding object and give a large obstacle `guide: true` if it needs route waypoints. Confirm the door margins and all route pairs in the tests. Both maps draw the same data.
- `architecture-kit.js` defines sweeps, curved arches, fluted columns, millwork and indexed material batches. Each local bay faces +Z. Position it with `wallPose` and the kit's local transform. The surround profile uses inset and projection pairs. Bind new surfaces through the shared library. Reuse repeated assemblies through the instancing helper. The renderer disposes of the batches on profile change and unmount.
- `portico.js` builds the forecourt and hinged leaves. Its centre remains level. `atrium.js` defines the glass barrel vault, spring beams, side orders, inlays and elliptical bronze sweeps. Preserve the sculpture clearance when editing the band section. `exhibition.js` owns the salon, print layout, mouldings and upholstery. `galleries.js` contains each wing's distinctive details. `architecture-build.js` handles shared wall, arch and floor construction.
- The side galleries use an angular portal test in `museum-sightlines.js`. Distant geometry retains openings, frame positions and real print planes. At 6, 8 or 13 metres beyond a room boundary, depending on quality, the renderer can omit small profiles and use a simpler material batch. Geometry is built on the first entrance and retained for the visit. Visibility changes on demand.
- The original offline recipe is `surfaces/generate.py`. Run it with Python, NumPy, SciPy and Pillow to regenerate the eight seamless 768² WebP tiles. Keep those tools out of the client build. The seed, scale, grain anisotropy, noise warp, pore distribution and source colours are editable. Colour uses sRGB, red stores bump height and green holds roughness in linear data maps. World-scale projection uses dominant surface axes. Tile spans in `architecture-materials.js` are 3.1 m for limestone, 4.9 m for veined slab, 1.85 m for walnut and 0.84 m for textile.
- An original linear HDR environment supplies broad highlight sources, with a fixed spotlight for the bronze and a cached sun for the nave and portico. The room constructors bake a warm wash, contact falloff, corner darkening and cool skylight into vertex colours. The pools use environment reflections, surface relief and a baked light pattern. No second reflection pass is required. Adjust the lamp and its wash together when moving exhibits. Frame materials and their shadows receive room lighting. The mounted print uses an sRGB colour-preserving plane, avoiding a second tone curve on the photograph.
- All models, lighting data and surface textures were authored here. There are no additional external model, image or audio licenses or runtime packages. No photographic source material is part of the geometry, environment, map or fallbacks.

### Private media lifecycle

The browser requests the current covers first. Ordered previews in neighbouring galleries, the destination and the long atrium sight line can follow. The memory cache holds up to 12 covers on desktop and 10 for coarse pointers. Three reads can run together, with at most one legacy original. The server can return an original for a legacy cover, so background requests only include records with declared derivatives. The reader independently fetches the selected rendition. Selecting original size requests that photo alone. Both workflows retain authenticated no-store requests.

Decoded bitmaps use EXIF orientation, are constrained to a 640 px long edge for display textures and closed after drawing. Replacement, cancellation and eviction release stale textures. A storage session change, sign-out or a denied media request unmounts the visit. No browser database, service worker or persistent photo cache was added. Local preferences contain the room and visitor settings only. The chapter link, owner middleware, year filter, original paths, ordered collections and database schema are unchanged. No migration or reimport is required for this renovation.

### One-click museum tour
At the entrance, choose **Start full walking tour**, or open **Tours** to start it
from inside. It visits all ten galleries, pausing briefly in each and ending
in the Forever Room. Next, pause/resume and end controls appear at each stop.
Opening an exhibit or another panel pauses the automatic countdown. Visitors
using reduced motion advance manually without camera travel. The accessible
floor-plan view supports the same complete itinerary.

Still views use sharper, pixel-budgeted rendering per quality profile; the
drawing buffer reduces only during sustained slow camera movement and sharpens
again when the camera settles. The setting does not change photo resolution.
Private image delivery aborts when the visitor disconnects, and a timed-out
image transfer cannot terminate the backend process.

### Full photo tour
**Start full photo tour** opens the owner's photos one by one, independently
of the 3D walkthrough. Each slide shows its title, collection and position,
with previous/next, play/pause, restart and a position slider. Preview files
load one at a time behind the existing owner session. Playback waits for an
image to render; a failed image can be retried rather than silently skipped.
Reduced-motion visits start manually. If private archive labels and order are
provided, they take priority; remaining photos retain their gallery order.

Archive collection labels are private metadata stored with each matched photo.
The slideshow uses the archive order, and **Jump to collection** takes visitors
to the first photo in a named album. Unmatched photos remain in the tour under
their existing gallery. Source labels and storage object paths are never bundled.

### Wall-by-wall walking tour
The museum now mounts every private photo as an individual print on a solid
wall, with its matched Drive folder and an album number below it. The current
ten gallery capacities fit all 146 photos without adding new rooms. The old
20 frame IDs remain private storage groupings, not the number of visible prints.

**Start full walking tour** uses the existing arrival. Starting it again from
inside routes back through the entrance before the first work. The guide
walks the walls in archive order, keeps looking at a wall while moving along
it, and finishes in the Forever Room. It uses the eye-level camera for the
compositions and restores the preferred camera when the walk ends.

`wall-tour.js` checks neighboring mounts on each continuous wall. It tests
the full sightline to the corners, including the plaque, against the room
obstacles and projects both frames through the same camera as the museum.
A pair needs at least 136 CSS pixels per frame, with larger targets on wider
screens. The planner minimizes stops and prefers the closer pairing on ties.
`museum-navigation.js` includes extra walking waypoints around piers and
furniture only for the full wall tour.

The guide prioritizes both current textures and the following previews.
Counting and the 4.2 second solo or 6.2 second paired hold start only once the
camera settles and every scheduled print is ready. Use Pause, Next or End
tour. A failed preview can be retried. Reduced motion advances manually.
Resizing replans the unseen portion without adding to the count.

Run `node --test client/test/wall-collection.test.js` after editing the
gallery geometry. With the 146-print synthetic fixture, 1440 × 900 has
51 pairs and 44 singles. At 390 × 844 there are 45 pairs and 56 singles.
At 320 × 640 each work gets its own view. Recheck the window trim, columns
and labels in WebGL when changing architecture. The map and the separate
photo reader use the same unchanged collection order.

### Optional private third-person visitor

The owner-only museum route loads the approved GLB only in third-person
mode. Render supplies the compressed model in the four
`MUSEUM_VISITOR_BR_*` runtime values for `MUSEUM_VISITOR_YEAR` only. The
backend checks the asset digest and header before serving it with
`private, no-store`; no GLB or reference imagery is tracked by Git. A
missing model keeps the procedural visitor available. The GLB limb
pivots are driven by the existing distance-based walking cycle. Guided
photo framing, the camera switch and footsteps are unchanged.

The third-person toolbar switches between a rear walking camera and a
closer front portrait camera. Both retract around the actual gallery
geometry; guided photo stops keep their original lens. Footfalls and
avatar poses use the same distance-driven gait, including an alternating
heel strike and sole contact. Walking eases into a stop, and the model's
shin flex is baked into a morph target at load instead of adding another
asset or updating mesh vertices every frame.
