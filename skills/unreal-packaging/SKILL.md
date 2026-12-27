---
name: unreal-packaging
description: Pack an Unreal Engine project or plugin into a ZIP that other people can open, for the Projects page of Sizzle Clips or anywhere else. Use when someone wants to share, sell, upload or hand over a .uproject or .uplugin, when a ZIP was refused for Saved, Intermediate or DerivedDataCache, or when a download is far larger than its content.
---

# Packing Unreal projects and plugins

The receiver has to be able to unpack it, open it and see what the page promised. Work on a copy; never delete folders in the original.

## 1. Find out what it is

- `.uproject`: a project. Its `EngineAssociation` is the version it was last saved in. A long code in braces means an engine built from source: ask which version the receiver needs.
- `.uplugin`: a plugin. `EngineVersion` is the version it was built for. Look at `Modules`: with modules it has C++ code, without it is content only.

## 2. Leave out

| Folder | Project | Plugin |
|---|---|---|
| `Saved`, `DerivedDataCache`, `.git`, `.vs` | out | out |
| `Intermediate` | out | out when `Source` is included; **keep** when it ships ready built without source |
| `Binaries` | out when there is C++ source, unless the receiver has no compiler | keep for a ready built plugin |
| `Build`, packaged games, `*.sln` | out | out |

`Saved` can hold logs with user names and paths, and settings with keys. Search `Config`, `Source` and `Content` for tokens, passwords, server addresses and personal paths as well.

## 3. Check what may be passed on

List content that came from someone else: folders such as `Megascans`, `MetaHumans`, `StarterContent`, `Fab`, names of shops, and plugins under `Plugins`. A licence to use something in a product is often not a licence to share its editable files. Show the list and ask. Do not decide this yourself.

## 4. Pack

- One folder at the top with the name of the project or plugin, and everything in it.
- One ZIP for each engine version, with the version in its name: `Wind_5.6.zip`. For plugins with code, build each version with its own engine: `RunUAT BuildPlugin -Plugin=... -Package=... -TargetPlatforms=Win64`.
- Windows PowerShell 5 cannot make ZIPs over 2 GB. Use `tar -a -c -f Name.zip Name` or 7-Zip.

## 5. Try it

Unpack it to an empty folder and open it with that engine version. A project opens its start map without missing files. A plugin goes into `Plugins` of an empty project, builds or loads, and can be turned on. Say honestly what you did not try, such as other systems.

## 6. Tell the receiver

Engine version, which systems it works on, plugins that have to be turned on, how to start, what is in it and what is not, and what they may do with it.
