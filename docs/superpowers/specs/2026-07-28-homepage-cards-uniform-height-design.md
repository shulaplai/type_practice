# Homepage Cards Uniform Height & Button Alignment

**Date:** 2026-07-28
**Status:** approved

## Problem

The four mode cards on the homepage have inconsistent heights due to varying content lengths (descriptions, feature lists). The "開始XX模式" buttons sit at different vertical positions, making the layout look untidy.

## Solution

Use CSS Flexbox to push the feature list and button area to the bottom of each card, while Grid's `alignItems: stretch` ensures all cards in the same row have equal height.

### Changes (single file: `src/pages/HomePage.jsx`)

1. **Card:** Add `display: 'flex', flexDirection: 'column'` so the card becomes a flex column container.

2. **CardContent:** Add `display: 'flex', flexDirection: 'column', flex: 1` so it fills the card height and becomes a flex container for its children.

3. **Bottom area:** Wrap the feature list `<Box>` and `<Button>` in a wrapper `<Box sx={{ mt: 'auto' }}>` to push them to the card bottom.

### How it works

- Grid items in the same row stretch to equal height (default `alignItems: 'stretch'`)
- Card `height: '100%'` fills the Grid item
- CardContent `flex: 1` fills the Card
- Bottom wrapper `mt: 'auto'` consumes remaining space, pushing features + button to the bottom
- All four buttons align perfectly regardless of content length
