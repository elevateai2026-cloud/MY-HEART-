# Museum of Us · visual audit

The reference is main at f44e9979f89671138198f73f65b29f68b07754b8. The museum client ran locally against intercepted synthetic owner responses. No production media was requested. All measurements and comparisons use the same metre-based layout. A separate test-only Vite transform controlled camera poses through the existing route graph and collision solver. It is absent from the shipped code.

## Three changes with the greatest visual impact

1. Give the architecture load-bearing connections. In the arrival view the roof is clipped and the black bulk behind the triangular front rises through its silhouette. In the atrium the column caps stop below the beams. The ceiling close-up shows detached bands, a bright slit and black gaps. A continuous vault, real arch rings and connected spring lines will make the room legible.
2. Make the light explain the building. The sculpture silhouette fills the center and the bright gold surface looks flat against uniform brown plaster. The checkerboard, plinth, bench legs and planting lack contact shadows. The two interpolating lights in World move across rooms and stop when demand rendering sleeps. Use fixed lights, local occlusion and differentiated stone, fabric and metal responses.
3. Compose each exhibit bay before placing fixtures. In Her and Origins lamps cross the images. The frames are concentric flat boxes with captions below a low sight line. The reader preserves aspect ratios but the physical print has an oversized blank margin. Wall layouts repeat through Art, Places and Little Things. Allocate the wall to each exhibit first and keep sconces outside its bounds.

## Other findings

- The arrival heading covers three columns. The high dock and lower corner panels compete with the work. The existing entrance crosses 18 m in about three seconds, starts the doors independently of camera position and has no skip during travel. Free walking jumps straight to top speed and stops at once.
- The active room hook cancels a serial load when crossing a threshold. From the atrium a visitor sees unfilled prints beyond the portal. The 3D plaque hardcodes a reserved state. Existing metadata distinguishes legacy originals from ordered companion photos and identifies available previews.
- The plan draws closed room rectangles. The projected model covers real openings with solid sides. Both depend on the same registry, so the renovation can show cutaway walls without starting another WebGL context.
- Forecourt pools, lights and columns do not participate in the original obstacle set. The tree crowns have large straight facets. The cinema seats read as two red rails. Reuse the positions of existing obstacles and register every new floor obstacle.
- Baseline Balanced, 1120 × 704 CSS pixels and 1008 × 633 drawing buffer, showed 245 draw calls and 56,936 triangles at arrival, 300 and 91,966 at the atrium, and 74 and 39,597 in Her. These readings come from the active renderer, not from counts of JSX elements.
- At 390 × 844 the entrance title crosses the door panels. The first interior composition crops both ribbons, and the window fills nearly all of the phone's field of view in Her. Keep the central approach clear and reframe for vertical screens.

## Design study

The Wallace Collection's Great Gallery informed the use of deep red wall fabric, warm plaster above the picture rail and overhead daylight in Her. Use a restrained Ionic order on the entrance, a glazed railway-style barrel roof carried on fluted columns in the atrium, and lower, quieter joinery in the side galleries. Use a shared spring line for openings, align joints with bays and lay out ornament by measured profile sections. All geometry and materials will be original.
