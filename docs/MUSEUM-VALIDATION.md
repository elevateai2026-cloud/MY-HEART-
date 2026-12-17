# Museum of Us · Blue hour validation

Reviewed against main at `f44e9979f89671138198f73f65b29f68b07754b8`. The release changes only the museum client, its original surface assets, the client regression suite and museum documentation. No photo data, access configuration or database code changed. The independent review branch was left untouched.

## Visual walkthrough

The local Vite application ran against synthetic owner and media responses. The test browser blocked nonlocal requests. Test-only instrumentation moved the camera through the actual route and collision functions, logged renderer counters and recorded matching views. Separate interaction tests exercised ordinary input. No test bridge, synthetic account, scene screenshots or image fixtures ship with the museum.

- **Exterior.** Compared the original forecourt, the view from z = 26 m and the approach at z = 19 m. The new opening begins at z = 31 m. The level entrance, column order, fanlight, bronze leaves, pool edges and stepped flanks read together. Revised the first lighting pass to deepen the shadow behind the colonnade.
- **Atrium.** Checked the original z = 8 m pose, upward vault view and oblique sculpture close-up. Continuous glazing closes the original gaps. A smaller section and longer approach reveal the two loops, their support and the next gallery. The new entrance stop is z = 9.55 m.
- **Her.** Compared the east and south walls, direct print inspection, all three aspect ratios and the 390 × 844 touch layout. The fixtures now clear the prints. The matched phone view centres a window. The final cache order keeps Forever ahead of the side galleries’ return walls on phones. The guided stop faces the lead exhibit on narrow screens.
- **Other galleries.** Walked all ten galleries, including the walnut salon, intimate cases, acoustic screening room, clock passage and pale north room. Reviewed both map modes, reader, curtain and reserved screen. Reduced the cinema lettering after inspecting the first render.
- **Mobile.** Chromium tested at 390 × 844, 412 × 915, 915 × 412 and 820 × 1180, with simulated touch. Verified thumbstick displacement, drag, floor travel, tap-to-inspect, map controls, original-size viewing, tour interruption and skipping entry. A synthetic metadata-rotated JPEG exercised native orientation. A deliberately missing preview recovered after retry. The empty frame offered the single-photo form. No live write was attempted.

## Correctness

From `client`, run `node --test test/museum*.js`, `node_modules/.bin/eslint src/pages/museum test/museum*.js` and `npm run build`. From `server`, use `node --test test/museum.test.js`. No database or media service is needed for these tests.

| Check | Result |
| --- | --- |
| Client navigation and museum regression tests | 13 passed. All ten thresholds, every room pair, furniture, walls, sculpture, twenty frame assignments, cover priorities, stale decodes, eviction, finite geometry and UVs |
| Existing server museum suite | 8 passed. Signed out, member, stale and disabled access, owner access, malformed upload, arbitrary frame IDs, storage protection, cross-year isolation, collection ordering, original and preview requests |
| Museum lint and production build | Passed. Vite also reports its chunk-size advisory for the application |
| Browser compatibility | Chromium 151 with SwiftShader and WebKit 26.5 rendered WebGL. Firefox 153 exercised the forced no-WebGL map and reader. Actual Edge, branded Chrome, Safari, physical iPhone/iPad and Android hardware were not tested |
| Lifecycle | Restored a lost WebGL context, re-entered after reload, switched profiles, forced a session change and confirmed removal of the canvas. Two repeated Atrium → Origins → Her circuits both ended at 21 textures and 80 geometries in Performance. This is a short regression check, not a long-duration leak study |

## Performance

The following Chromium 151 results come from a shared Linux environment using software rasterization. The browser ran the local development build. Performance used a phone viewport, Balanced a 960 × 600 laptop and Cinematic a 1280 × 800 desktop. A 1600 × 900 viewport was also inspected. FPS measures intervals between renderer submissions during a rightward walk from the atrium, including deceleration, resolution changes and the final still frame. The call and triangle counts are the first sampled frame. First view measures navigation to the local test harness's first rendered canvas, including Vite work and shader startup. Network latency from live private storage is excluded.

| Profile | Still buffer | Smallest moving buffer | Calls | Triangles | FPS | First view |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Performance | 292 × 633 | 216 × 468 | 31 | 84,852 | 2.52 | 7.72 s |
| Balanced | 912 × 570 | 674 × 421 | 47 | 157,522 | 0.87 | 5.3 s |
| Cinematic | 1280 × 800 | 947 × 592 | 65 | 205,230 | 0.35 | 4.88 s |

All three runs submitted zero further frames during a 1.3 s idle observation. The earlier Balanced design submitted 446,464 triangles in 126 calls in the same entry view. Distant batches and portal visibility reduced that cost. The original museum recorded 4.8 FPS in a separate 864 × 540 software test. The tests use different geometry, camera stops, sample lengths and buffers. Software rendering remains slow. These measurements do not establish the requested 30 or 60 FPS targets on supported hardware.

Eight original WebP tiles total 440,916 bytes on disk. At four bytes per texel including mipmaps, a 768² tile is about 3 MiB. The surface budget is approximately 12 MiB in Performance, 18 MiB in Balanced and 24 MiB in Cinematic before shadow, environment, inscription and render targets. At a worst-case square 640 px, the private cover textures need at most about 21 MiB for ten slots or 25 MiB for twelve, separate from CPU decode buffers and the active reader. Actual dimensions depend on the photograph.

## Release verification

The GitHub pull request and deployment status on its merge commit are the source of release state. Verify Vercel's production alias with an HTML request to the museum route and the entry bundle's lazy museum chunk. Compare the returned chunk with the expected renovation code. Check the backend deployment and that an unauthenticated metadata request remains denied. No authenticated production photographs should be opened or recorded for this check.
