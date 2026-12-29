# Third-party notices

## Narikiri Dungeon 3 replacement logo

The user supplied the unmodified 2508 × 2508 replacement image used at
`public/assets/projects/gba-narikiri3-kor/logo-2c98215cc7e8.png`.
SHA-256: `2c98215cc7e8d55c06918e53f8a5b3d00c4a9e9a481bf840017544edadb56a2c`.
The repository's logo at commit `a7f8c69abf40f4a87fa4ee05edf05d93b7ba319a`
still differed; the explicitly supplied attachment takes precedence for this portal update.
Original game, artwork and trademark rights remain with their respective owners.

## RomPatcher.js

The browser-local BPS workflow uses an unmodified subset of
[RomPatcher.js](https://github.com/marcrobledo/RomPatcher.js) **v3.2.1**
(commit `91e522e247f709e894761157ccba3189004d0859`):

- `modules/HashCalculator.js`
- `modules/BinFile.js`
- `modules/RomPatcher.format.bps.js`

The vendored files retain these upstream SHA-256 values:

- `HashCalculator.js`: `10296c3605a9b2df56afd0cae30e4d3d88c554c35ac668d52b6e0622fcf391fa`
- `BinFile.js`: `f50e1a095ad3356e34af21317de3b56cb61334dd45eeae55663cef3045948143`
- `RomPatcher.format.bps.js`: `aa32b54b8ab71be7911f28a419b671c1eee9130e01e5a5af5e1339b68df2a5cc`

Copyright (c) 2017-2024 Marc Robledo. RomPatcher.js is distributed under the
MIT License. The complete upstream license is retained at
`public/vendor/rom-patcher-js/v3.2.1/LICENSE`.

`public/vendor/rom-patcher-js/v3.2.1/adapter.js` is Project Portal integration
code and is not an upstream RomPatcher.js file.

## Narikiri Dungeon 2 v0.9 and v0.9a BPS

`public/patches/gba-narikiri2-kor/v0.9/NARIKIRI2_AN9J_K_DALMOORI_v0.9_FROM_FFR.bps`
is the unchanged public prerelease asset from
[`GimoXagros/gba-narikiri2-kor` v0.9](https://github.com/GimoXagros/gba-narikiri2-kor/releases/tag/v0.9).

- Size: `145379 bytes`
- SHA-256: `38cba8fbf0fee41af02859df1a607eda2dbedee17f37afbb05fac05316449866`

`public/patches/gba-narikiri2-kor/v0.9a/NARIKIRI2_AN9J_K_DALMOORI_v0.9a_FROM_FFR.bps`
is the unchanged public prerelease asset from
[`GimoXagros/gba-narikiri2-kor` v0.9a](https://github.com/GimoXagros/gba-narikiri2-kor/releases/tag/v0.9a).

- Size: `501338 bytes`
- SHA-256: `9289ff85f946fa661c17dee9a9cb6afcd91278caf1af23590e59964ad461810a`

No source ROM or patched ROM is included in this repository.

## Narikiri Dungeon 2 v0.9b and v0.9c BETA3 BPS

The BETA3 assets in `public/patches/gba-narikiri2-kor/v0.9b/` and
`public/patches/gba-narikiri2-kor/v0.9c/` are the unchanged public assets from
[v0.9b](https://github.com/GimoXagros/gba-narikiri2-kor/releases/tag/v0.9b) and
[v0.9c](https://github.com/GimoXagros/gba-narikiri2-kor/releases/tag/v0.9c).
They are byte-for-byte identical; v0.9c changes PC tools and verification records.

- Size (each): `3189401 bytes`
- SHA-256 (each): `51dbdb8ef24a32ca5efb05ec3196b98ae08a32f3a4d6bb88673d58266837dcf6`

New tool code/documents are MIT; Dalmoori-derived font terms are Apache-2.0.
Original game, existing FFR translation and identification image rights are excluded.
See the release package's RIGHTS.md and THIRD_PARTY_NOTICES.md for the boundaries.
No source ROM, output ROM, save or BIOS is included.

## Narikiri Dungeon 2 v0.9d BPS

Unmodified public asset from https://github.com/GimoXagros/gba-narikiri2-kor/releases/tag/v0.9d.

- File: `public/patches/gba-narikiri2-kor/v0.9d/Xagros_Narikiri2_KOR_v0.9d.bps`
- Size: `4881466 bytes`
- SHA-256: `efcbbcc5b0973ecf27ed73e4223211a9875cac0d4ba6192e26e1ea535ac6bcb5`
- Input: unmodified Japanese AN9J (8388608 bytes); output: 13107200 bytes.
- Game and prior FFR translation rights remain with their respective owners.

## Narikiri Dungeon 3 v1.1a BPS

Unmodified public asset from [gba-narikiri3-kor v1.1a](https://github.com/GimoXagros/gba-narikiri3-kor/releases/tag/v1.1a).

- File: `public/patches/gba-narikiri3-kor/v1.1a/ND3_B3TJ_K_v1.1a_FROM_J.bps`
- Size: `17230086 bytes`
- SHA-256: `1b07c32665add7c9e76b7251d67195ea9690f420e26d316ec4475a2589ee1db0`
- Input: Japanese B3TJ (16777216 bytes); output: 33554432 bytes.
- Original Korean translation 1.1: 짜알; follow-up work: Xagros.
- Dalmoori: RanolP and contributors, Apache-2.0; inherited tools: MIT.
- Game, prior translation, and image rights remain separate. See the upstream CREDITS.md and LICENSE.
- No source ROM, output ROM, save or BIOS is included.

## Narikiri Dungeon 2 v1.0 BPS

Unmodified public asset from [gba-narikiri2-kor v1.0](https://github.com/GimoXagros/gba-narikiri2-kor/releases/tag/v1.0).

- File: `public/patches/gba-narikiri2-kor/v1.0/Xagros_Narikiri2_KOR_v1.0.bps`
- Size: `5045193 bytes`
- SHA-256: `8d4a102714dccca1228215d97ae38b55eaca7ed9b74552150d3ab6aee2fa16e6`
- Input: unmodified Japanese AN9J (8388608 bytes); output: 13270790 bytes.
- Prior Korean translation: FFR team; follow-up work: Xagros. Dalmoori font: RanolP and contributors, Apache-2.0. Follow-up tools: MIT. Game, translation, and image rights remain separate. See the tagged CREDITS.md and LICENSE.
- No source ROM, output ROM, save or BIOS is included.

## Narikiri Dungeon 3 v1.2 BPS

Unmodified public asset from [gba-narikiri3-kor v1.2](https://github.com/GimoXagros/gba-narikiri3-kor/releases/tag/v1.2).

- File: `public/patches/gba-narikiri3-kor/v1.2/ND3_B3TJ_K_v1.2_FROM_J.bps`
- Size: `17235368 bytes`
- SHA-256: `e1ca88f6e12b1629b160166d33baeba035b8e738e184c98ee24f2370b2a767c2`
- Input: unmodified Japanese B3TJ (16777216 bytes); output: 33554432 bytes.
- Prior Korean translation 1.1: 짜알; follow-up work: Xagros. Dalmoori font: RanolP and contributors, Apache-2.0. Inherited tools: MIT. Game, translation, and image rights remain separate. See the tagged CREDITS.md and LICENSE.
- No source ROM, output ROM, save or BIOS is included.

## Narikiri Dungeon 2 v1.2 BPS and gameplay captures

The [v1.2 stable patch](https://github.com/GimoXagros/gba-narikiri2-kor/releases/tag/v1.2) incorporates the changes from the retired v1.1a through v1.1g previews.

- Unmodified file `public/patches/gba-narikiri2-kor/v1.2/1058ee76a3c0/Xagros_Narikiri2_KOR_v1.2.bps` (385486 bytes)
- SHA-256 `1058ee76a3c066a59869e89c5b9119f2b05e8911349e77644af3ed2fbf49113e`
- The original Japanese AN9J input and patched output are each 8,388,608 bytes.
- The screenshots and two clips in `public/assets/projects/gba-narikiri2-kor/gallery/v1.2/` show the Korean translation in use. The prologue starts from a new game. The boss reel cuts together three encounters at normal speed. Test saves set the starting location for each encounter.
- Both clips include the game audio recorded alongside gameplay in mGBA. The prologue has text-only dialogue, background music and sound effects. The battles also feature Japanese attack calls. Rights to the game footage and sound remain with their respective owners.
- Team FFR translated the original text into Korean. Xagros developed the follow-up patch. RanolP and contributors license the Dalmoori font under Apache-2.0. The follow-up tools use the MIT license.
- Game assets, images and translation rights remain with their respective owners. See the [upstream credits](https://github.com/GimoXagros/gba-narikiri2-kor/blob/v1.2/CREDITS.md).
- No source ROM, output ROM, save or BIOS is included.

## gba-narikiri3-kor v1.4 BPS and gameplay captures

Unmodified public asset from [v1.4](https://github.com/GimoXagros/gba-narikiri3-kor/releases/tag/v1.4). This release incorporates the changes from v1.3a, v1.3b and v1.3c. The three earlier test patches are no longer distributed.

- File: `public/patches/gba-narikiri3-kor/v1.4/ND3_B3TJ_K_v1.4_FROM_J.bps`
- Size: 525789 bytes
- SHA-256: b927490a46428645fabe8443b030864ed1705e77b8cd35efb321e12a667cc9ec
- Input: B3TJ Japanese original (16777216 bytes). Output: 16777216 bytes.
- The v1.4 prologue and Barbatos battle clips include game audio recorded alongside gameplay in mGBA. The battle uses a synthetic test save with a full three-member party. Rights to the game footage and sound remain with their respective owners.
- Prior Korean translation by 짜알 (1.1), follow-up work by Xagros. Dalmoori by RanolP and contributors (Apache-2.0). Inherited tools are MIT licensed. Game, translation and image rights remain separate. See [upstream credits](https://github.com/GimoXagros/gba-narikiri3-kor/blob/main/CREDITS.md).
- No source/output ROM, save or BIOS is included.
