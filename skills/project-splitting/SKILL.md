---
name: project-splitting
description: Split a game project into products that work on their own, such as a UI template, an inventory or quest system, characters, environments or sounds, and package each part, the full version and a free demo, for the Projects and Art pages of Sizzle Clips or anywhere else. Use when someone wants to sell or share parts of an Unreal, Unity, Godot or Blender project separately, asks which parts of a project could be products, wants a demo or lite version of something they sell, or needs to know which licence each part may have.
---

# Splitting a project into products

Work on a copy, never on the maker's own project. Do not delete, move or rename anything in the original. Nothing is uploaded, priced or published before the maker has said yes to the list in step 2.

## 1. Look at what is there

Read the folders, the code modules and the project settings. For each thing that could stand alone, find out:

- **What it does,** in one sentence, for someone who has never seen the project.
- **What it uses.** Follow the real dependencies, not the folder names:
  - Unreal: the Reference Viewer or `AssetRegistry.get_dependencies` for assets; `*.Build.cs` and includes for code; plugins that are turned on; Input, Gameplay Tags, collision channels and Project Settings.
  - Unity: `AssetDatabase.GetDependencies(path, true)` for assets; `.asmdef` references for code; `Packages/manifest.json`; layers, tags, input actions and render pipeline.
  - Godot: `ext_resource` lines in `.tscn` and `.tres`, `preload` and `load` in scripts, autoloads, input map and layers in `project.godot`.
  - Blender: linked libraries, images, node groups, drivers and add-ons.
- **What uses it,** and how tangled that is: a clean border, a few links to cut, or not worth separating.
- **Where it came from.** See step 3 before you promise anything.

## 2. Show the maker a list and wait

One line for each: name, what it is, UI template, game system, art, animation, plugin or other, what it needs, how much work, and what stops it. Say plainly which parts are not worth selling alone. Ask them:

- Which ones, and is there a full version with everything?
- A project that people open, or a plugin or package that they add to their own? For a system, the second is usually more useful.
- Prices. Do not name a "right" one. Parts together normally cost more than the full version.
- A demo, and what may be in it?
- Which licence for each part?

## 3. Rights and licences, for every part

A licence to use something in a game is often not a licence to sell its files.

- List everything from others: shops (Fab, Unity Asset Store, Megascans, MetaHuman, Mixamo), sample projects, fonts, sounds, code from repositories. Look for LICENSE, COPYING, NOTICE, ThirdParty folders, package manifests and comments at the top of files.
- For each, write down the name, where it is from and its licence. If that is not known, it stays out, or the maker finds out.
- What that means for the part:
  - MIT, BSD, ISC, Zlib, Apache-2.0: can go along. Keep their notices, in a `ThirdParty` folder or a NOTICES file.
  - GPL and AGPL: what contains them has to be under the same licence as a whole, with its source, and buyers may pass it on. LGPL and MPL: those files stay under their own licence.
  - CC BY: name the maker. CC BY-SA: share it the same way. CC BY-NC: not in something that is sold.
  - Shop licences: read them. Most forbid passing on the files in a product like this. Replace the content, or name it as something the buyer gets there.
- The maker chooses the licence for their own work. Explain it in a sentence each, do not choose, and say that you are not a lawyer. With MIT, Apache or Creative Commons, buyers may share it for free.
- Put the chosen text into every part as `LICENSE` at the top, with the year and the maker's name. It has to be the same licence as on the page.

## 4. Take it out

For each part, in its own copy:

1. Start with an empty project of the same engine version, and bring only this part with its dependencies: Unreal **Migrate** or a plugin with content, Unity **Export Package** or a UPM package, Godot an `addons/` folder, Blender **Append** into a clean file.
2. Cut links to the rest of the game. Replace a hard reference by an interface, an event, a setting or a small stand-in. Keep names and behaviour as they are; do not rewrite what works.
3. Give it a folder and a prefix of its own, so that it does not collide with what people have.
4. Leave out private things: keys, tokens, addresses of servers, names, analytics, unreleased story and levels.
5. Add a small demo map or scene that shows it, and a `README` with: engine versions, how to add it, settings it needs (input, tags, layers), how to use it in five steps, what it does not do.

## 5. Try each one alone

- Open or add it in an **empty** project. No errors, no missing references, no pink materials.
- Use its main function. For a system that says it works online, try it with two players. For a UI, try a controller and two screen sizes if the page says so.
- Unreal: `BuildPlugin` for a plugin with code. Unity: an empty project with the same render pipeline. Godot: `--headless --import`.
- Write down what you tried and what you did not. Do not put a label on the page for something nobody tried.

If a part only works together with another, it is an add-on (`addon_to`), not a part.

## 6. The demo

Smaller, not broken. Good demos: one of the screens, one enemy, one room, or a finished game (`.exe` in a ZIP) that shows the system running. Say in it what the full version has more. Never put the paid files into a demo, also not hidden, and no time bombs or anything that touches the buyer's other files.

## 7. Pack and prepare

Pack each with the skill for its engine (`unreal-packaging`, `unity-packaging`, `godot-packaging`, `blender-packaging`), one ZIP for each engine version.

On Sizzle Clips, connected as the publisher:

1. `save_draft` for the full version, with its price and `licence`.
2. `save_draft` for each part with `part_of`: the ID of the full version. What people pay for parts comes off the full version later, so a part is never wasted money. UI templates and game systems take `motion.has`: what is in them.
3. Upload with `start_upload`. A demo is one more file in `builds` with `"demo": true`; for a finished game its `platform` is `windows`, `mac` or `linux`.
4. `get_item` for each: `still_missing` is empty, and `licence_file` names the same licence as `licence`.
5. Show the maker everything together: titles, prices, licences, what you tried. Then `submit_for_review`, the full version first.
6. Some parts sell better together: offer `save_bundle` once they are live.

At the end, say what was made, what was left out and why, and what still needs the maker.
