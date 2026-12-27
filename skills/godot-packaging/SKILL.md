---
name: godot-packaging
description: Pack a Godot project or add-on so that other people can import it, for the Projects page of Sizzle Clips or anywhere else. Use when someone wants to share, sell, upload or hand over a Godot project, plugin or GDExtension, or when a ZIP was refused for the .godot folder.
---

# Packing Godot projects and add-ons

Work on a copy. Never delete folders in the original.

## Projects

`project.godot` is at the top of the project. `config/features` in it says the version. Keep `.import` **files** beside pictures and models, and `.uid` files.

Leave out the folders `.godot` (Godot 4) and `.import` (Godot 3), `.git`, `.mono`, exported games, and `export_credentials.cfg`. Look in `export_presets.cfg` for key files, passwords and paths.

## Add-ons

- The ZIP holds `addons/<name>/` with `plugin.cfg` (`name`, `description`, `author`, `version`, `script`), so that it can be unpacked into any project.
- A GDExtension has a `.gdextension` file and a library for each system. Name only systems whose library is in it, and check that every path in the file exists.
- A small example project may come with it, beside `addons`.
- Put a licence file inside the add-on's folder.

## Check

- List content that came from someone else, and ask whether it may be shared as files. A licence to use something in a product is often not a licence to pass on its files. Do not decide this yourself. Also read the licences of add-ons under `addons` that are not theirs; many ask to keep their licence file.
- C# projects need the .NET version of Godot. Say so on the page.

## Try it

Import it from an empty folder with that version. The first import finishes without red errors, and the main scene runs. For an add-on, copy it into a new project and turn it on under Project, Project Settings, Plugins. Say what you did not try.
