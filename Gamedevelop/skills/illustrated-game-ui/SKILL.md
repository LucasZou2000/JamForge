---
name: illustrated-game-ui
description: Art-direct and implement an illustrated game HUD, action prompts, control icons and menus that belong to the game's setting. Use for play-screen UI work, including touch adaptations and visual reviews over live scenes.
---

# Illustrated game UI

Read the player's next decision from the game state. Fix the location of information needed during motion, such as health or the active action. Reveal longer instructions, rewards and history when the player can read them. For a coastal Japanese cartoon brief, the [harbor print profile](references/harbor-print.md) gives an example of translating this into a family of components.

Choose a physical vocabulary already present in the scene. Give each surface an appropriate job. A small identifying mark can travel with the player. The same motif can expand into an illustration when a menu opens. Let the world remain visible where the player aims, reads silhouettes, or tracks movement.

Design the symbols in a row at their actual display size. Give adjacent actions different outer silhouettes, weight their strokes for the smallest use, and keep numeral, cooldown and lock information out of the decisive part of each picture. A second cue such as a check shape, label or remaining time makes state changes readable beyond color.

Share the material, contour, type hierarchy and interaction states across the set. Review a new ability or quest using a fresh name and icon beside existing ones. Long names and changing counts must have a place before the artwork is finalized.

In a running game, give the presenter one readable snapshot and route action IDs back to the existing controller. Mount stable buttons to preserve keyboard focus as values change. Keep hit areas larger than small printed marks, let the uncovered playfield accept camera gestures, and return focus to the opener when dismissing a panel.

Review screenshots over the busiest bright and dark scenes the player actually visits. Compare the same pose, state and viewport when evaluating a revision. Exercise a locked action, a live cooldown and a modal with ordinary controls. Judge the painted mark and the actual hit area separately. Enlarge the input surface around a small mark, then tap adjacent actions at the narrowest supported width. Check that two quest states remain distinguishable with color removed. On touch, check the left stick, camera drag and right-hand actions together in the narrowest supported layout.
