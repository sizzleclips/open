#!/usr/bin/env node
// Uploads files to Sizzle Clips, one or many, and publishes them when asked.
// Needs Node 20 or newer and nothing else. Guide: https://sizzleclips.com/api-docs
const HELP = `
  node sizzle-upload.mjs clip.mp4                      upload one file, private
  node sizzle-upload.mjs videos.json                   upload everything in a list
  node sizzle-upload.mjs *.mp4 --visibility public     upload and publish

  --check          only say what would happen
  --yes            do not ask before publishing
  --visibility     private (the default), unlisted or public
  --rating         0 General, 1 18+ only, 2 NSFW, 3 Pornographic
  --category       such as MetaHuman; left out, posts are sorted for you
  --format short   publish vertical videos up to 90 seconds as Shorts
  --site URL       another address, for testing

Put your token in SIZZLE_TOKEN, or alone in a file named .sizzle-token in your
home folder. Make one in Account settings, Creator tools. To publish, it needs
"Can publish". Never put it in a list or on the command line.

A list looks like this; paths are relative to it:
  { "items": [
    { "file": "walk.mp4", "title": "Morning walk", "caption": "Quiet.",
      "category": "MetaHuman", "format": "short", "visibility": "public", "rating": 0 },
    { "file": "film.mp4", "format": "film", "title": "The Clearing", "synopsis": "…",
      "genre": "Animation", "cover": "film.jpg", "rights": true, "rating": 0 },
    { "file": "moss.zip", "format": "game", "title": "Moss", "tagline": "Grow.", "about": "…",
      "genre": "Puzzle", "platform": "windows", "version": "1.0", "price": 0,
      "cover": "moss.jpg", "pictures": ["1.jpg", "2.jpg"], "rights": true,
      "needs": { "windows": { "min": { "memory": "8 GB" } } } },
    { "file": "forest.zip", "format": "project", "engine": "unity", "for": "6000.3", "title": "Forest", "tagline": "…",
      "about": "…", "genre": "Environment", "licence": "use", "version": "1.0", "price": 0,
      "cover": "forest.jpg", "pictures": ["1.jpg"], "rights": true }
  ] }

With "draft": true and "game", only the files are added to a draft of yours.
For several systems give "builds": [{ "file", "platform", "version" }] instead of
"file". For a new version add "game": its ID from the address of its page.
A system takes: windows zip, exe, msi; mac zip, dmg, pkg; linux zip, tar.gz, appimage,
deb; android and quest zip, apk; web a zip with index.html, which is hosted for you at
"address" once web hosting is open. "format": "app" is for apps that are not games.
A game can also have "features": { "play": ["single", "online", "local"], "most": 4,
"style": ["coop", "versus", "shared"], "pad": "full" or "part", "pads": ["xbox",
"playstation", "nintendo", "other"], "vr": "also" or "only", "headsets": ["quest",
"steamvr", "playstation", "other"], "space": ["seated", "standing", "room"],
"also": ["voice", "chat", "cross", "internet"], "buys": ["content", "currency", "random",
"subscription"] }. "most" is how many can play together. "buys" is what people can buy in it
with real money; an app can have that one too.
For an add-on, "addon_to" is the ID of the game, app or project it belongs to.
For a part of a full version, "part_of" is the ID of that project; what people pay for parts
comes off its price. A free demo is one more of "builds" with "demo": true; for a project it can
also be a finished game with "platform": "windows", "mac" or "linux".
Projects and plugins work the same way, with "format": "project" or "plugin". Instead of
"platform" say what they are for: "engine" (unreal, unity, godot, blender, maya, max,
houdini, c4d, autocad, fusion, inventor, revit, solidworks, rhino, sketchup, freecad, motion or other) and "for", its version, such as "5.6", "6000.3" or "4.8". A Unity
plugin can be a .unitypackage and a Blender project a .blend. "licence": "use" (people may use it in their own
work) or "open" (they may also share and change it), or a licence
by name: MIT, Apache-2.0, GPL-3.0, CC-BY-4.0 and others, or "own". Put it into the ZIP as LICENSE. "systems" lists what it works on:
windows, mac, linux, android, ios, quest. With "plan": "also" your
subscribers get it too, with "only" nobody else does. For mocap and animations use "engine": "motion", "for": fbx, bvh, glb, usd, c3d or an
engine such as ue5.6, a "clip", and "motion": { "made": "mocap", "hand", "ai" or "mixed",
"parts": ["body", "hands", "face"], "rig": "ue5", "metahuman", "ue4", "humanoid", "mixamo",
"rigify" or "own", "fps", "clips", "seconds", "people", "has": ["loops", "root", "inplace",
"cleaned", "raw"] }. "clip" is a preview video for any item, MP4 or WebM up to 60 MB.
For art use "engine": "art2d" ("for": psd, png, jpg, svg, ai, clip, kra, procreate, aseprite
or brushes) or "art3d" (fbx, obj, glb, stl, usd, blend, ztl, 3mf or step), and "motion":
{ "made": "hand", "scan", "ai" or "mixed", "pieces", "tris", "has": ["source", "layers",
"transparent", "vector", "seamless", "textures", "uv", "rigged", "animated", "printable"] }.
For "genre": "UI templates" or "Game systems", say what is in it: "motion": { "has": ["menu",
"hud", "inventory"], "code": ["visual"], "ready": ["pad", "touch", "docs"], "screens": 12 }.
The API guide lists every word.
Leave out what the engine
makes again by itself, such as Saved, Library or .godot.

Interrupted? Run the same command again: finished items are skipped and large
files carry on where they stopped.`;

import { createHash } from 'node:crypto';
import { open, readFile, stat, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { pathToFileURL } from 'node:url';

const types = { '.mp4': 'video/mp4', '.webm': 'video/webm', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.gif': 'image/gif' };
const systems = ['windows', 'mac', 'linux', 'android', 'quest', 'web'];
const shelved = ['game', 'app', 'project', 'plugin'];
// How the versions of each engine are written for the site.
const marks = { unreal: 'ue', unity: 'unity', godot: 'godot', blender: 'blender', maya: 'maya', max: 'max', houdini: 'houdini', c4d: 'c4d', autocad: 'autocad', fusion: 'fusion', inventor: 'inventor', revit: 'revit', solidworks: 'solidworks', rhino: 'rhino', sketchup: 'sketchup', freecad: 'freecad', motion: '', art2d: '', art3d: '', other: 'any' };
// These have no version to name.
const single = ['fusion', 'other'];
export const licences = ['use', 'open', 'MIT', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', 'ISC', 'Zlib', 'MPL-2.0', 'LGPL-3.0', 'GPL-2.0', 'GPL-3.0', 'AGPL-3.0', 'Unlicense', 'CC0-1.0', 'CC-BY-4.0', 'CC-BY-SA-4.0', 'CC-BY-NC-4.0', 'CC-BY-NC-SA-4.0', 'OFL-1.1', 'own'];
const year = /^20[12]\d$/;
export const versions = { unreal: /^(4\.2[0-7]|5\.\d{1,2})$/, unity: /^(20(1[7-9]|2\d)\.\d|[67]\d{3}\.\d{1,2})$/, godot: /^[3-5]\.\d{1,2}$/, blender: /^([3-9]\.\d{1,2}|2\.[89]\d)$/, maya: year, max: year, houdini: /^\d{2}\.\d$/, c4d: year,
  autocad: year, inventor: year, revit: year, solidworks: year, rhino: /^([5-9]|1\d)$/, sketchup: year, freecad: /^(0\.\d{2}|[1-9]\.\d{1,2})$/, motion: /^(fbx|bvh|glb|usd|c3d|(ue|unity|godot|blender|maya)\d+(\.\d+)?)$/, art2d: /^(psd|png|jpg|svg|ai|clip|kra|procreate|aseprite|brushes)$/, art3d: /^(fbx|obj|glb|stl|usd|blend|ztl|3mf|step)$/ };
const fits = { windows: ['zip', 'exe', 'msi'], mac: ['zip', 'dmg', 'pkg'], linux: ['zip', 'tar.gz', 'appimage', 'deb'], android: ['zip', 'apk'], quest: ['zip', 'apk'], web: ['zip'] };
const ending = (file) => /\.(tar\.gz|tgz|[^.]+)$/i.exec(file)?.[1].toLowerCase().replace('tgz', 'tar.gz') ?? '';
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const size = (n) => n >= 2 ** 30 ? (n / 2 ** 30).toFixed(1) + ' GB' : (n / 2 ** 20).toFixed(1) + ' MB';

export class Refused extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export function client({ site, token, pause = (n) => [1000, 3000, 8000, 20000, 40000][n] }) {
  async function send(path, { method = 'POST', json, body, type } = {}) {
    for (let attempt = 0; ; attempt++) {
      let answer, reason;
      try {
        answer = await fetch(new URL('/api/' + path, site), {
          method, redirect: 'error',
          headers: { Authorization: 'Bearer ' + token, ...(json || body ? { 'Content-Type': type ?? 'application/json' } : {}) },
          body: json ? JSON.stringify(json) : body,
        });
      } catch (e) { reason = e.cause?.code ?? e.message; }
      if (answer?.ok) return answer.json();
      if (answer && answer.status < 500 && answer.status !== 429) {
        throw new Refused(answer.status, (await answer.json().catch(() => ({}))).error ?? 'Refused with ' + answer.status);
      }
      if (attempt === 5) throw new Error('No connection to Sizzle Clips (' + (reason ?? answer.status) + '). Run the same command again to carry on.');
      await wait(pause(attempt));
    }
  }

  // Sends the parts that are missing, three at a time.
  async function parts(file, bytes, { chunk, received, head }, path, progress) {
    const handle = await open(file);
    try {
      const count = Math.ceil(bytes / chunk), have = new Set(received);
      const read = async (n) => {
        const data = Buffer.alloc(Math.min(chunk, bytes - (n - 1) * chunk));
        let at = 0;
        while (at < data.length) {
          const { bytesRead } = await handle.read(data, at, data.length - at, (n - 1) * chunk + at);
          if (!bytesRead) throw new Error('The file changed while it was read.');
          at += bytesRead;
        }
        return data;
      };
      if (head && createHash('sha256').update(await read(1)).digest('hex') !== head) return false;
      let next = 1, done = [...have].length;
      const work = async () => {
        while (next <= count) {
          const n = next++;
          if (have.has(n)) continue;
          await send(path(n), { body: await read(n), type: 'application/octet-stream' });
          progress(++done / count);
        }
      };
      progress(done / count);
      const lanes = await Promise.allSettled([work(), work(), work()]);
      const bad = lanes.find((l) => l.status === 'rejected');
      if (bad) throw bad.reason;
      return true;
    } finally { await handle.close(); }
  }

  // One step of a game upload. What the site already has is not sent again.
  async function build(game, { file, platform, version = '1.0' }, progress) {
    const { size: bytes } = await stat(file), extension = ending(file);
    for (const resume of [true, false]) {
      const start = await send('games/file/' + game, { json: { platform, version, extension, bytes, resume } });
      if (await parts(file, bytes, start, (n) => `games/part/${start.id}?part=${n}`, progress)) return send('games/finish/' + start.id, { json: {} });
    }
  }

  return {
    send,
    async upload(file, progress = () => {}) {
      const { size: bytes } = await stat(file), type = types[extname(file).toLowerCase()];
      for (const resume of [true, false]) {
        const session = await send('large-upload/start', { json: { name: basename(file), target: 'media', type, bytes, resume } });
        if (await parts(file, bytes, session, (n) => `large-upload/part/${session.id}/${n}`, progress))
          return (await send('large-upload/finish/' + session.id, { json: {} })).id;
      }
    },
    publish: (id, item) => send(`media/${id}/publication`, { json: {
      title: item.title, caption: item.caption ?? '', visibility: item.visibility, rating: item.rating ?? 0,
      format: item.format === 'short' ? 'short' : 'post', slideIds: [],
      ...(item.category ? { category: item.category } : {}), ...(item.credits ? { credits: item.credits } : {}) } }),
    async cover(id, file) {
      return send(`media/${id}/thumbnail`, { body: await readFile(file), type: types[extname(file).toLowerCase()] });
    },
    // `entry` remembers how far it came, so running it again carries on with the same game.
    async game(item, entry = {}, progress = () => {}, keep = async () => {}) {
      const about = { title: item.title, tagline: item.tagline, about: item.about, genre: item.genre, link: item.link ?? '',
        adult: item.adult === true, rights: item.rights === true, ...(item.price !== undefined ? { price: item.price } : {}), ...(item.needs ? { needs: item.needs } : {}), ...(item.features && ['game', 'app'].includes(item.format) ? { features: item.features } : {}), ...(item.addon_to !== undefined ? { parent: item.addon_to } : {}), ...(item.part_of !== undefined ? { whole: item.part_of } : {}),
        ...(item.address ? { address: item.address } : {}), ...(item.isolated !== undefined ? { isolated: item.isolated === true } : {}),
        ...(item.format === 'game' ? {} : item.format === 'app' ? { kind: 'app' } : { kind: item.format, engine: item.engine, ...(item.motion ? { motion: item.motion } : {}), licence: item.licence, ...(item.systems ? { systems: item.systems } : {}), ...(item.plan ? { plan: item.plan } : {}) }) };
      const known = item.game ?? entry.id;
      // Files for a draft that is already here, without touching its words or sending it.
      if (item.draft) entry.id = item.game; else
      entry.id = (await send('games/save' + (known ? '/' + known : ''), { json: about })).id; await keep();
      const picture = async (path, file) => send(path, { body: await readFile(file), type: 'application/octet-stream' });
      if (item.cover) await picture('games/cover/' + entry.id, item.cover);
      if (item.clip) await picture('games/clip/' + entry.id, item.clip);
      for (const [i, file] of (item.pictures ?? []).entries()) await picture(`games/shot/${entry.id}/${i + 1}`, file);
      for (const [i, b] of item.builds.entries()) {
        const key = `${b.file}|${b.version ?? '1.0'}`;
        if (entry.builds?.includes(key)) continue;
        await build(entry.id, b, (p) => progress((i + p) / item.builds.length));
        (entry.builds ??= []).push(key); await keep();
      }
      if (!item.draft) await send('games/submit/' + entry.id, { json: {} });
      return entry.id;
    },
    async film(item, progress = () => {}) {
      const { size: bytes } = await stat(item.file);
      for (const resume of [true, false]) {
        const start = await send('watch/start', { json: { title: item.title, synopsis: item.synopsis, genre: item.genre ?? 'Film',
          series: item.series ?? '', season: item.season ?? 1, episode: item.episode ?? 1, rights: item.rights === true, rating: item.rating ?? (item.adult === true ? 2 : 0), bytes, resume } });
        await send('watch/cover/' + start.id, { body: await readFile(item.cover), type: 'application/octet-stream' });
        if (await parts(item.file, bytes, start, (n) => `watch/part/${start.id}?part=${n}`, progress)) {
          await send('watch/submit/' + start.id, { json: {} });
          return start.id;
        }
      }
    },
  };
}

// Every problem at once, before anything is sent.
export async function plan(items, root) {
  const problems = [], out = [];
  for (const [i, raw] of items.entries()) {
    const item = { visibility: 'private', ...raw }, say = (text) => problems.push(`${raw.file ?? raw.title ?? 'Item ' + (i + 1)}: ${text}`);
    if (shelved.includes(item.format)) {
      const shared = ['project', 'plugin'].includes(item.format);
      // Lists from before there were other engines name only "unreal".
      if (shared) item.engine ??= 'unreal';
      if (shared && !Object.hasOwn(marks, item.engine)) say('"engine" is ' + Object.keys(marks).join(', ') + '.');
      const a = `${item.format === 'app' ? 'an' : 'a'} ${item.format}`;
      const there = async (file) => typeof file === 'string' && (await stat(file).catch(() => null))?.isFile();
      item.builds = (Array.isArray(item.builds) ? item.builds : item.draft && !item.file ? [] : [{ file: item.file, platform: item.platform, unreal: item.unreal, for: item.for, version: item.version }]).map((b) => ({ ...b, ...(shared ? { platform: marks[item.engine] + (single.includes(item.engine) ? '' : b.for ?? b.unreal) } : {}), file: resolve(root, b.file ?? '') }));
      item.pictures = (item.pictures ?? []).map((p) => resolve(root, p));
      if (item.cover) item.cover = resolve(root, item.cover);
      if (item.clip) item.clip = resolve(root, item.clip);
      item.file = item.builds[0]?.file ?? item.cover ?? item.pictures[0] ?? '';
      item.bytes = 0;
      for (const b of item.builds) {
        if (!await there(b.file)) { say(`the file ${basename(b.file)} cannot be found.`); continue; }
        item.bytes += (await stat(b.file)).size;
        if (shared) {
          if (versions[item.engine] && !versions[item.engine].test(b.for ?? b.unreal)) say('"for" is the version it was made for, in quotes, such as "5.6".');
          const takes = ['zip', ...(item.engine === 'unity' && item.format === 'plugin' ? ['unitypackage'] : []), ...(item.engine === 'blender' && item.format === 'project' ? ['blend'] : []), ...(item.engine === 'motion' ? ['fbx', 'bvh', 'glb', 'c3d'] : []), ...(item.engine === 'art2d' ? ['psd', 'png', 'jpg', 'svg'] : item.engine === 'art3d' ? ['fbx', 'glb', 'blend', 'stl'] : [])];
          if (!takes.includes(ending(b.file))) say(`${a} is a ${takes.join(' or ')}.`);
          continue;
        }
        if (!systems.includes(b.platform)) say('"platform" is ' + systems.join(', ') + '.');
        else if (!fits[b.platform].includes(ending(b.file))) say(`for ${b.platform} use ${fits[b.platform].join(', ')}.`);
        if (b.platform === 'web' && !item.game && !item.address) say('a web version needs an "address", such as "moss".');
        if (b.platform === 'web' && item.adult) say('a web version is open to everyone, so it cannot be 18+.');
      }
      if (new Set(item.builds.map((b) => b.platform)).size !== item.builds.length) say(`give one file for each ${shared ? 'version' : 'system'}.`);
      if (item.draft && !item.game) say('"draft" adds files to one that exists: give its ID as "game".');
      for (const [key, most] of [['title', 80], ['tagline', 140], ['about', 4000]]) if (!item.draft && (typeof item[key] !== 'string' || !item[key].trim() || item[key].length > most)) say(`${a} needs a "${key}" of up to ${most} characters.`);
      if (!item.genre && !item.draft) say(`${a} needs a "genre".`);
      if (shared && !item.draft && !licences.includes(item.licence)) say('"licence" is use, open, own or one of ' + licences.slice(2, -1).join(', ') + '.');
      if (shared && ![undefined, 'no', 'also', 'only'].includes(item.plan)) say('"plan" is no, also or only.');
      if (item.plan === 'only' && item.price) say('something that is only in your subscription has no "price".');
      if (item.price !== undefined && !(Number.isInteger(item.price) && item.price >= 0 && item.price <= 100000)) say('the price is in whole coins, 0 for free.');
      if (item.pictures.length > 8) say(`${a} has up to 8 pictures.`);
      if (!item.game && (!item.cover || !item.pictures.length)) say(`a new ${item.format} needs a "cover" and at least one of "pictures".`);
      if (item.clip && (!await there(item.clip) || !/\.(mp4|webm)$/i.test(item.clip) || (await stat(item.clip)).size > 60 * 2 ** 20)) say('"clip" is an MP4 or WebM up to 60 MB.');
      if (item.engine?.startsWith('art') && !item.game && !item.motion?.made) say('art needs "motion" with "made": hand, scan, ai or mixed.');
      if (['UI templates', 'Game systems'].includes(item.genre) && !item.game && !item.motion?.has?.length) say(`${item.genre} need "motion" with "has": what is in it.`);
      if (item.engine === 'motion' && !item.game && (!item.clip || !item.motion?.made || !item.motion.rig || !item.motion.parts?.length)) say('an animation needs a "clip", and "motion" with "made", "parts" and "rig".');
      for (const p of [item.cover, ...item.pictures].filter(Boolean)) if (!await there(p)) say(`the picture ${basename(p)} cannot be found.`);
      if (item.rights !== true && !item.draft) say('confirm that you own the rights with "rights": true.');
      item.title ??= basename(item.file);
      out.push(item);
      continue;
    }
    if (typeof item.file !== 'string') { say('has no "file".'); continue; }
    item.file = resolve(root, item.file);
    if (item.cover) item.cover = resolve(root, item.cover);
    const found = await stat(item.file).catch(() => null), type = types[extname(item.file).toLowerCase()];
    if (!found?.isFile()) { say('cannot be found.'); continue; }
    item.bytes = found.size;
    if (!type) say('is not a JPEG, PNG, GIF, MP4 or WebM.');
    if (!item.title) item.title = basename(item.file, extname(item.file)).replace(/[-_]+/g, ' ').trim().slice(0, 80);
    if (!['private', 'unlisted', 'public'].includes(item.visibility)) say('visibility is private, unlisted or public.');
    if (![undefined, 0, 1, 2, 3].includes(item.rating)) say('rating is 0, 1, 2 or 3.');
    if (![undefined, 'post', 'short', 'film'].includes(item.format)) say('format is post, short, film, game, app, project or plugin.');
    if (item.cover && !(await stat(item.cover).catch(() => null))?.isFile()) say('the cover cannot be found.');
    if (item.format === 'film') {
      if (type !== 'video/mp4') say('a film is an MP4.');
      if (!item.synopsis) say('a film needs a "synopsis".');
      if (!item.cover) say('a film needs a "cover", a JPEG or PNG.');
      if (item.rights !== true) say('confirm that you own the rights with "rights": true.');
      if (item.title.length > 120) say('the title is over 120 characters.');
    } else {
      if (item.title.length > 80) say('the title is over 80 characters.');
      if ((item.caption ?? '').length > 280) say('the caption is over 280 characters.');
      if (item.format === 'short' && !type?.startsWith('video/')) say('a Short is a video.');
    }
    out.push(item);
  }
  return { items: out, problems };
}

export const goesOut = (item) => item.draft ? 'for your draft' : shelved.includes(item.format) ? `sent to ${{ game: 'Games', app: 'Apps' }[item.format] ?? 'Projects'} for review, ` + (item.plan === 'only' ? 'subscribers only' : item.price ? item.price + ' coins' : item.price === 0 || !item.game ? 'free' : 'price unchanged') : item.format === 'film' ? 'sent to Watch for review' : item.visibility === 'private' ? 'private' : item.visibility === 'public' ? 'published for everyone' : 'shared by link';

async function main() {
  const args = process.argv.slice(2), files = [], o = {};
  while (args.length) {
    const a = args.shift();
    if (['--check', '--yes', '--help'].includes(a)) o[a.slice(2)] = true;
    else if (['--visibility', '--rating', '--category', '--format', '--site'].includes(a)) o[a.slice(2)] = args.shift();
    else if (a.startsWith('--')) throw new Error('Unknown option ' + a);
    else files.push(a);
  }
  if (o.help || !files.length) return console.log(HELP);
  const list = files.length === 1 && extname(files[0]).toLowerCase() === '.json' ? resolve(files[0]) : null;
  const shared = { ...(o.visibility ? { visibility: o.visibility } : {}), ...(o.rating !== undefined ? { rating: Number(o.rating) } : {}), ...(o.category ? { category: o.category } : {}), ...(o.format ? { format: o.format } : {}) };
  const raw = list ? JSON.parse(await readFile(list, 'utf8')).items : files.map((file) => ({ file }));
  if (!Array.isArray(raw) || !raw.length) throw new Error('The list has no "items".');
  const { items, problems } = await plan(raw.map((i) => ({ ...shared, ...i })), list ? dirname(list) : process.cwd());
  if (problems.length) { console.error('Nothing was sent.\n  ' + problems.join('\n  ')); process.exitCode = 1; return; }

  // What is finished is remembered beside the list, by file and size.
  const log = join(list ? dirname(list) : process.cwd(), '.sizzle-uploaded.json');
  const done = JSON.parse(await readFile(log, 'utf8').catch(() => '{}')), keyOf = (i) => `${i.file}|${i.bytes}|${i.format ?? 'post'}`;
  const save = () => writeFile(log, JSON.stringify(done, null, 1));
  const todo = items.filter((i) => !done[keyOf(i)]?.finished);
  for (const i of items) console.log(`${todo.includes(i) ? ' ' : '✓'} ${basename(i.file)}  ${size(i.bytes)}  "${i.title}"  ${todo.includes(i) ? goesOut(i) : 'done earlier'}`);
  for (const i of todo) {
    const with_ = [i.cover && 'cover ' + basename(i.cover), i.clip && 'video ' + basename(i.clip), i.pictures?.length && i.pictures.length + (i.pictures.length === 1 ? ' picture' : ' pictures')].filter(Boolean);
    if (with_.length) console.log('    with ' + with_.join(', '));
  }
  if (o.check) return console.log('This was only a check. Nothing was sent.');
  if (!todo.length) return;
  const visible = todo.filter((i) => !i.draft && (['film', ...shelved].includes(i.format) || i.visibility !== 'private')).length;
  if (visible && !o.yes) {
    if (!process.stdin.isTTY) throw new Error(`${visible} of these will be seen by others. Add --yes to confirm.`);
    const ask = createInterface({ input: process.stdin, output: process.stdout });
    const answer = await ask.question(`\n${visible} of these will be seen by others. Go ahead? (yes/no) `); ask.close();
    if (!/^y(es)?$/i.test(answer.trim())) return console.log('Nothing was sent.');
  }
  const token = (process.env.SIZZLE_TOKEN ?? await readFile(join(homedir(), '.sizzle-token'), 'utf8').catch(() => '')).trim();
  if (!/^s[ac]_[a-f0-9]{64}$/.test(token)) throw new Error('No token found. Make one in Account settings, Creator tools, and put it in SIZZLE_TOKEN or ~/.sizzle-token.');
  const site = new URL(o.site ?? 'https://sizzleclips.com');
  if (site.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(site.hostname)) throw new Error('Use an https address.');
  const api = client({ site, token });

  let failed = 0;
  for (const [n, item] of todo.entries()) {
    const name = `${n + 1}/${todo.length} ${basename(item.file)}`, entry = done[keyOf(item)] ??= {};
    const progress = (p) => process.stdout.isTTY && process.stdout.write(`\r${name}  ${Math.floor(p * 100)}%   `);
    try {
      if (item.format === 'film') entry.id = await api.film(item, progress);
      else if (shelved.includes(item.format)) await api.game(item, entry, progress, save);
      else {
        if (!entry.id) { entry.id = await api.upload(item.file, progress); await save(); }
        if (item.cover) await api.cover(entry.id, item.cover);
        if (item.visibility !== 'private') await api.publish(entry.id, item);
      }
      entry.finished = true; await save();
      console.log(`\r${name}  ${goesOut(item)}${['film', ...shelved].includes(item.format) ? '' : item.visibility === 'private' ? '  ID ' + entry.id : '  ' + new URL('/post/' + entry.id, site)}`);
    } catch (e) {
      failed++; await save();
      console.error(`\r${name}  FAILED: ${e.message}`);
      if (e.status === 401) { console.error('The token is wrong, has expired, or may not publish.'); break; }
    }
  }
  if (failed) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href)
  main().catch((e) => { console.error(e.message); process.exitCode = 1; });
