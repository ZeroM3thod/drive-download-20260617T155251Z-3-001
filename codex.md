/**
 * ShoeTile.jsx — PATCH: wire the click to open ProductDetail.
 *
 * Only the props signature and handleClick function need to change.
 * Everything else (useFrame, animations, shaders) is identical.
 *
 * STEP 1 — Add `onOpenDetail` to ShoeTile props:
 *
 *   export function ShoeTile({
 *     data,
 *     index,
 *     basePos,
 *     gridVisible,
 *     transitionStartTime,
 *     interactive,
 *     matchesFilter = true,
 *     gridHeight,
 *     onOpenDetail,       // ← ADD THIS
 *   }) {
 *
 * STEP 2 — Replace the handleClick function:
 *
 *   const handleClick = (e) => {
 *     if (!interactive) return;
 *     if (rigState.isDragging) {
 *       e.stopPropagation();
 *       return;
 *     }
 *     e.stopPropagation();
 *
 *     if (rigState.activeId === index) {
 *       // Second tap on same tile → close detail
 *       rigState.activeId = null;
 *       return;
 *     }
 *
 *     // Zoom camera toward the tile
 *     const isZoomedOut = rigState.zoom > CONFIG.zoomIn + 2;
 *     rigState.target.set(-basePos.x, -basePos.y, 0);
 *     if (isZoomedOut) {
 *       rigState.zoom = CONFIG.zoomIn;
 *     }
 *     rigState.activeId = index;
 *
 *     // Open the detail panel with this shoe's data
 *     onOpenDetail?.(data);    // ← THE ONLY NEW LINE
 *   };
 *
 * STEP 3 — GridCanvas.jsx also needs to forward the prop.
 *   In GridCanvas, add `onOpenDetail` to its own props and pass it to ShoeTile:
 *
 *   export function GridCanvas({
 *     items,
 *     gridVisible,
 *     transitionStartTime,
 *     interactive,
 *     filter = "all",
 *     colorFilter = EMPTY_COLORS,
 *     onOpenDetail,          // ← ADD THIS
 *   }) {
 *     // ...existing code...
 *     return (
 *       <>
 *         {mappedItems.map((item, i) => {
 *           if (i > mountedCount) return null;
 *           return (
 *             <ShoeTile
 *               key={item.product_url || item.index}
 *               data={item}
 *               index={item.index}
 *               basePos={item.basePos}
 *               gridVisible={gridVisible}
 *               transitionStartTime={transitionStartTime}
 *               interactive={interactive && item.matchesFilter}
 *               matchesFilter={item.matchesFilter}
 *               gridHeight={filteredGridDims.height}
 *               onOpenDetail={onOpenDetail}    // ← ADD THIS
 *             />
 *           );
 *         })}
 *       </>
 *     );
 *   }
 */

// This file is a patch guide. Apply the changes above to:
//   src/components/grid/ShoeTile.jsx
//   src/components/grid/GridCanvas.jsx
//   src/components/grid/ShoeGrid.jsx  (use ShoeGrid_updated.jsx)

export const PATCH_SUMMARY = {
  files: [
    "src/components/ProductDetail.jsx",         // NEW FILE - drop in
    "src/components/grid/ShoeGrid.jsx",         // use ShoeGrid_updated.jsx
    "src/components/grid/GridCanvas.jsx",       // add onOpenDetail prop + forward to ShoeTile
    "src/components/grid/ShoeTile.jsx",         // add onOpenDetail prop + call in handleClick
  ],
  totalLinesChanged: 12,
  newLinesAdded: 320,
};