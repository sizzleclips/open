# Sizzle Clips for developers and AI agents

Tools to publish on [sizzleclips.com](https://sizzleclips.com): pictures, videos, films, manga, games, apps, art, and projects and plugins for game engines and 3D tools.

<!-- projects -->
<!-- /projects -->

## Skills

A skill teaches an AI agent how to do something well. Copy a folder from [`skills`](skills) to where your agent keeps its skills, such as `~/.claude/skills` or `~/.codex/skills`.

| Skill | What it teaches |
|---|---|
| [`sizzle-clips`](skills/sizzle-clips/SKILL.md) | Upload, prepare drafts and send things for review |
| [`project-splitting`](skills/project-splitting/SKILL.md) | Take a project apart into products, with a demo |
| [`unreal-packaging`](skills/unreal-packaging/SKILL.md) | Pack Unreal projects and plugins |
| [`unity-packaging`](skills/unity-packaging/SKILL.md) | Pack Unity projects and packages |
| [`godot-packaging`](skills/godot-packaging/SKILL.md) | Pack Godot projects and add-ons |
| [`blender-packaging`](skills/blender-packaging/SKILL.md) | Pack Blender files and add-ons |
| [`animation-packaging`](skills/animation-packaging/SKILL.md) | Prepare animations and mocap |

## MCP servers

| Address | What for |
|---|---|
| `https://mcp.sizzleclips.com/publish` | Publish for someone who signs in and chooses what the agent may do |
| `https://mcp.sizzleclips.com/open` | Search what is public. No sign-in |

```bash
claude mcp add --transport http sizzle-clips https://mcp.sizzleclips.com/publish
codex mcp add sizzle-clips --url https://mcp.sizzleclips.com/publish
```

## Upload program

[`upload/sizzle-upload.mjs`](upload/sizzle-upload.mjs) sends one file or a whole list, and carries on after an interruption. It needs Node 20 or newer and nothing else.

```bash
node sizzle-upload.mjs --help
```

The [API guide](https://sizzleclips.com/api-docs) has every call. Make a key on the [Developers page](https://sizzleclips.com/developers). Never put a key into code or an issue.

## Support us

These projects are free. If they help you:

- **[Patreon (18+)](https://www.patreon.com/sizzleclips)**: support us every month
- **[Sizzle Clips](https://sizzleclips.com)**: buy a game, project or art from its maker
- **Star this repository**, so others find it

## Community

- **[Reddit (18+)](https://www.reddit.com/r/SizzleClips/)**: show what you made and talk to others
- **Issues**: questions, mistakes and ideas. [How to help](CONTRIBUTING.md)
- **support@sizzleclips.com**: anything private, and [security problems](SECURITY.md)

Patreon and Reddit are for adults.

## Licences

Each project has its own licence, in its `LICENSE` file. Everything outside `projects` is under the [MIT licence](LICENSE). The names and logos of Sizzle Clips are not part of any licence.
