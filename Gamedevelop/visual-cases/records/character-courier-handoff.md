# Recognize the courier through a turn and a moving cast

The revised courier carries a pale post cap, a short red neckerchief and a side bag. Inspect the silhouette from behind before zooming in on the face. The individual hair masses frame the eyes in a front view, then overlap the neck as the camera travels around the head. The eye markings follow the curvature of the face so they remain attached in profile. The courier stays in one skinned mesh.

![Front, three-quarter and profile of the courier](../styles/japanese-sunny/evidence/courier-turn.jpg)

Check a short sequence in the playable scene. Start walking, cast while moving, release movement, then change direction. The renderer passes the distance actually traveled in the last simulation interval to the actor. This makes collision and real displacement available to the legs while the upper body plays the action. Inspect the first recovery pose and the bag's attachment through a turn.

[Action sequence](../styles/japanese-sunny/evidence/courier-actions.jpg) · [Editable actor](../../examples/tidewatch/actors.js) · [Sculpt and rig Skill](../../skills/threejs-character-sculpting/SKILL.md) · [Separate head-lighting comparison](render-face-threshold.md)
