---
name: unity-packaging
description: Pack a Unity project, package or .unitypackage so that other people can open or import it, for the Projects page of Sizzle Clips or anywhere else. Use when someone wants to share, sell, upload or hand over a Unity project or plugin, or when a ZIP was refused for Library, Temp or UserSettings.
---

# Packing Unity projects and packages

Work on a copy. Never delete folders in the original.

## Projects

Keep `Assets`, `Packages` and `ProjectSettings`, with every `.meta` file: without them links between files break.

Leave out `Library`, `Temp`, `Obj`, `Logs`, `UserSettings`, `Build` or `Builds`, `*.csproj`, `*.sln`, `.vs`, `.idea` and `.git`. Unity makes them again, and `UserSettings` belongs to one person.

`ProjectSettings/ProjectVersion.txt` says the version. Look in `Packages/manifest.json` for packages from a private address or a folder on this computer (`file:`); the receiver cannot get those.

## Plugins, two ways

- **A package folder** with `package.json` (`name`, `version`, `displayName`, `unity`), code in `Runtime` and `Editor` with their `.asmdef` files, and examples in `Samples~`. Pack that folder in a ZIP.
- **A `.unitypackage`**: in Unity select the folder, then Assets, Export Package. Turn off "Include dependencies" when it would pull in things that are not yours.

## Check

- Look for keys and addresses: `ProjectSettings/ProjectSettings.asset` (keystore names, cloud IDs), analytics and ad settings, `Resources`, `StreamingAssets`, `google-services.json`.
- List content that came from someone else, and ask whether it may be shared as files. A licence to use something in a product is often not a licence to pass on its files. Do not decide this yourself. The Unity Asset Store is the usual source.
- One ZIP with one folder at the top, named with the version: `Cave_6000.3.zip`. Projects are often large; say the size.

## Try it

Unpack it to an empty folder and open it in Unity Hub with that version. The Console has no red errors and the start scene opens. For a plugin, import it into a new empty project, once for each render pipeline that the page names. Say what you did not try.
