---
name: blender-packaging
description: Pack a Blender file, scene, rig, asset library or add-on so that it opens complete on another computer, for the Projects page of Sizzle Clips or anywhere else. Use when someone wants to share, sell, upload or hand over a .blend or a Blender add-on or extension, when textures are missing (pink) after opening, or when an add-on does not install.
---

# Packing Blender files and add-ons

Work on a copy.

## .blend files

1. Everything it needs has to come with it. Either pack it inside (File, External Data, Pack Resources) and share one `.blend`, or put textures, fonts, sounds, caches and linked files in folders beside it and use File, External Data, Make All Paths Relative.
2. File, External Data, Report Missing Files has to find nothing.
3. Take out what is not used: File, Clean Up, Purge Unused Data. Ask first; some makers keep spare materials on purpose.
4. Leave out `.blend1` backups, render output and simulation caches that can be made again.
5. Look for private things: names in the output path, file paths, hidden collections, text blocks with notes or keys.

For assets that people should find in the Asset Browser, mark them as assets and give them a preview and a catalogue.

## Add-ons

- Blender 4.2 and later: an extension with `blender_manifest.toml` (`schema_version`, `id`, `version`, `name`, `tagline`, `maintainer`, `type`, `blender_version_min`, `license`) and `__init__.py` at the top. Build it with `blender --command extension build`, and check with `blender --command extension validate`.
- Before 4.2: one folder with `__init__.py` and `bl_info`.
- The ZIP itself is what people install. Tell them not to unpack it.
- Leave out `__pycache__`, `.git` and tests. Say on the page when it uses the internet or files.

## Check

- List content that came from someone else, and ask whether it may be shared as files. A licence to use something in a product is often not a licence to pass on its files. Do not decide this yourself. Models, textures and HDRIs from shops are the usual case. Add-ons that use Blender's Python functions normally have to be under the GPL, so buyers may pass them on; tell the maker, and let them ask someone who knows licences when it matters.
- Which render engine is it made for, and are other add-ons needed?

## Try it

Copy it to an empty folder, better on another computer, start Blender with factory settings and open it. No pink surfaces, no missing files. For an add-on: install it from the ZIP, turn it on, use its main function, turn it off again. Say which versions you tried.
