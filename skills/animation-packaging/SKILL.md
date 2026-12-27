---
name: animation-packaging
description: Prepare motion capture and animations (FBX, BVH, glTF, USD, C3D or files for one engine) so that other people can use them, for the Projects page of Sizzle Clips or anywhere else. Use when someone wants to share, sell, upload or hand over mocap, animation packs, walk cycles, face or hand capture, or when a buyer says an animation slides, floats, has the wrong size or does not fit their character.
---

# Preparing animations and mocap

Buyers need three answers: does it fit my skeleton, does it look right in motion, and may I use it?

## 1. Find out

- **How it was made**: captured (with what), by hand, with AI, or a mix. Say AI plainly.
- **Skeleton**: Unreal 5 mannequin, MetaHuman, Unity Humanoid, Mixamo, Rigify or its own. Compare the bone names; do not guess from the look.
- **What moves**: body, hands, face. Fingers that never move are not "hands".
- **Numbers**: clips, frames a second, seconds. Read them from the files.
- **Root**: does the root bone carry the movement (root motion), or does it run in place?

## 2. May it be sold?

Ask the maker, and do not decide yourself:

- Did every person who was captured agree that their movements are sold? Get this in writing. A minor needs a parent.
- Did it start from a library? Mixamo, engine samples and mocap packs usually allow use in a game, not selling the animation again.
- Does it copy a known dance or a real person's special move? The dance's maker may have rights in it.

## 3. Clean and export

- One clip in each file, or one file with named takes. Names say what happens: `Walk_Forward_Loop`, not `Take 001`.
- Same frame rate everywhere, one key for each frame, no extra frames at the ends. Loops: the first and last pose match.
- Feet stay on the floor and do not slide. Check from the side.
- FBX: baked animation, metres or centimetres stated, Y or Z up stated, no cameras, lights or the maker's paths in it. Add the skeleton once with a simple figure.
- Engine files: the animations and the skeleton they need, not a whole project. See the packing skill for that engine.
- Add a short list of all clips with length, loop and root motion.

## 4. The preview video

Every animation needs one: MP4 up to 60 MB, 20 to 60 seconds, plain figure on a grid, the camera still or following, each clip's name on screen, no cuts inside a clip. Show the feet. For faces, come close. It has to be the real animation, played at its real speed.

## 5. Try it

Import it into an empty project of one program from the page, on another skeleton if you say that it can be retargeted. Look at one loop for a minute. Say what you did not try.
