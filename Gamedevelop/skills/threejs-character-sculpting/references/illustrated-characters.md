# Illustrated characters at play distance

Read this for an anime or illustrated character that must survive a moving camera. Use the target game's angle, distance and lighting to decide which details need geometry.

## A face that turns

Use front and profile drawings of the same face to place brow, eye line, cheek, nose tip and chin in a common bind space. Shape the side of the jaw and forehead before fitting flat features. Increase tessellation where the nose changes the profile or the cheek turns away. An intended shadow shape can be evaluated separately after the silhouette works.

Choose the eye construction at the intended screen size. A compact dark eye with one highlight can carry the expression of a round-faced supporting character. When a design actually shows the eyelid, iris and sclera separately, build them on the same curved support. For a painted eye, check UV density and avoid splitting it across a seam. For geometry, follow the surface across several stations or project the vertices onto the cheek. A single flat polygon can pass through the skin halfway across the eye, even if its corners look right. Inspect a three-quarter view during a head turn. Look for the far eye becoming narrower and the near eyelid staying in contact. Use hue, thickness and one small catchlight to distinguish eyelid, pupil and iris at the selected camera.

Establish the hairline under the accessory. Make a broad base mass and taper a few recognisable clumps along it. Check the negative space at the temple and behind the neck. Open the visor brim or the adjacent strand where the silhouette becomes a solid wall. Give roots seated under a hat a stable head attachment. Bind longer ends to a separate pivot when the action needs overlap.

## Costume as a reusable family

Carry a few relationships across roles: head-to-body proportion, thickness of an ink stroke at conversational distance, value difference between cloth and trim, and the scale of hands beside menus and props. Vary the largest shape by occupation. Read a courier, cook, or boat pilot as small front and back silhouettes before transferring small ornaments between them. When several authors share a style, show them one accepted front, three-quarter and profile at matched head height. Specify which face and clothing cues identify the series and which may change with the occupation. Reuse the rig when shoulders, reach and required poses still fit.

Choose a painted mark for internal plane detail (an envelope seal or cheek color), a shallow ribbon for a curved high-contrast edge, and geometry for a projecting brim or hanging strap. A transparent eye card adds sampling and ordering costs of its own. Compare the version you draw at the actual viewing distance. A shared material can carry several of these treatments through a vertex color or a small atlas.

For a strap that goes over the shoulder, follow its entire path around the dressed body. Fit it against the outside of each garment it crosses. An inlaid stripe can share the fabric surface. At a grip, check both ends of the handle and seat its hinge in the attached part. Pause halfway through the gesture and turn the camera sideways to reveal narrow gaps that disappear in a front view.

For an early cartoon grip, try a rounded fist and a short opposing thumb on the wrist. Place the held part inside the closed hand so its two sides emerge below the knuckles. Check the silhouette at playing distance, then orbit the lifted arm to see where the sleeve meets the tool. For pointing, opening the palm or operating a small control, draw that gesture at its intended size before choosing the finger geometry or rig.

## Poses with an exit

Keep separate variables for travel, one-shot phase and time spent blending. A travelling actor can cast while its legs continue their stride. Distance resolved by gameplay or physics is a useful phase input; raw movement intent keeps the feet moving at a wall. At high render rates a fixed-step simulation can deliver zero travel on alternate frames. Smooth the measured speed before deriving the gait amplitude; accumulate the actual distance for stride phase. Re-entry after a teleport needs an explicit policy.

Match anticipation, contact, dwell and recovery to the time gameplay actually holds the action. Check the first release frame as well as the strongest silhouette. When interrupted, capture the displayed local bone transforms as the source for a short blend into the requested pose. The new state's elapsed clock can start at zero while gait phase continues. An interruption while another blend is active should start from the pose already on screen. Keep action follow-through in the torso or hand and skirt motion on its own parent so small-prop movement never changes the placement root.

Play walk → action → walk and idle → action → idle, then interrupt a recovery with a reaction. Inspect the hand socket displacement, sole height, leading leg and silhouette across the switch. Sole height alone cannot establish horizontal foot locking; track a planted point against a stationary ground mark when that matters to the brief.
