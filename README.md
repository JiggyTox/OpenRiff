<div align="center">
# OpenRiff

**A free guitar rhythm game for Windows, played with your own songs.**

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/F4Z5219S1S)


[![Download for Windows](https://img.shields.io/badge/Download%20for%20Windows-Free-e8590c?style=for-the-badge)](https://github.com/JiggyTox/OpenRiff/releases/latest/download/OpenRiff-Setup.exe)

[Website](https://jiggytox.github.io/OpenRiff/) · [All versions and what's new](https://github.com/JiggyTox/OpenRiff/releases)

Windows 10 and 11 · English and עברית · Keyboard or guitar controller

<img src="media/play-metal.jpg" alt="A song in the Metal theme: a five-fret note highway over a lava stage" width="100%">

</div>

## Three places to get songs

- **Your Clone Hero folder.** Point OpenRiff at it and your charts show up with every difficulty they have.
- **Community charts from Bridge.** Search by artist or song inside the game, download and play.
- **A chart made from YouTube.** OpenRiff listens to the song and writes the notes, and the video plays behind the note highway.

A practice song is built in, so you can play before you add anything.

## Play it your way

- **Guitar, bass, drums, keys or vocals**, with a keyboard, pads, a MIDI instrument or a microphone. Map every button of your guitar controller.
- **Many themes** for the menus and the stage, each with its own lettering, note highway and score display.
- **Your layout.** Pick the neck, frets and background, and move or resize what's on screen.
- **3D stages** with moving lights and a live crowd, and a YouTube song’s video behind the notes.
- **A story career** with a band called TBA, six venues and three endings. Use the set songs or choose your own.
- **Playlists**, a **coach** that drills your weakest part, a **picture of your score** to share, and a live **leaderboard**.
- **Menus you can play from a guitar:** strum to move, green to pick, red to go back.
- **Synced lyrics**, when the game can find or hear them.
- **Practice mode** for slowing a song down and repeating the hard part.
- **Five graphics presets**, from Low-end PC to Ultra.

<table>
<tr>
<td><img src="media/play-rock.jpg" alt="In a song, Rock theme"></td>
<td><img src="media/play-synthwave.jpg" alt="In a song, Synthwave theme"></td>
</tr>
<tr>
<td><img src="media/play-y2k.jpg" alt="In a song, Y2K theme"></td>
<td><img src="media/play-disco.jpg" alt="In a song, Disco theme"></td>
</tr>
<tr>
<td><img src="media/play-punk.jpg" alt="In a song, Punk theme"></td>
<td><img src="media/play-headliner.jpg" alt="In a song, Band theme"></td>
</tr>
</table>

## New in 0.8

<table>
<tr>
<td><img src="media/story.jpg" alt="A cutscene from the story career"><br>Story career</td>
<td><img src="media/career.jpg" alt="The career's set list"><br>Six venues</td>
</tr>
<tr>
<td><img src="media/playlist.jpg" alt="A playlist"><br>Playlists</td>
<td><img src="media/coach.jpg" alt="The coach's list of weak parts"><br>Coach</td>
</tr>
<tr>
<td><img src="media/share.jpg" alt="The picture of a score"><br>Score picture</td>
<td><img src="media/star.jpg" alt="Star power in the Metal theme"><br>Star power</td>
</tr>
</table>

## Every theme has its own home screen

<table>
<tr>
<td><img src="media/menu-rock.jpg" alt="Home screen, Rock theme"></td>
<td><img src="media/menu-synthwave.jpg" alt="Home screen, Synthwave theme"></td>
</tr>
<tr>
<td><img src="media/menu-y2k.jpg" alt="Home screen, Y2K theme"></td>
<td><img src="media/menu-metal.jpg" alt="Home screen, Metal theme"></td>
</tr>
</table>

## Getting started

1. [Download the installer](https://github.com/JiggyTox/OpenRiff/releases/latest/download/OpenRiff-Setup.exe) and run it. It installs for your own Windows user, so no administrator is needed.
2. The installer isn't code signed yet, so Windows may show an "unknown publisher" warning. Choose **More info**, then **Run anyway**.
3. Take the update the game offers on its home screen. The installer holds an older version, and your songs and settings stay.
4. On a keyboard, the frets are **A S D F G** and you strum with the **up and down arrows**. You can turn strumming off in Settings > Gameplay.

The first chart made from a YouTube song downloads the charting tools (about 340 MB, plus 130 MB for bass and 170 MB for drums).

**Needs:** 64-bit Windows 10 (21H1 or newer) or Windows 11, and a graphics card with DirectX 10.

## Credits

- **Built with [Autochart](https://github.com/dvar0/autochart).** Guitar, bass and drum charts for YouTube songs come from Fretformer 3 (Fretformer 3 Model License 1.0, non-commercial use only). The Autochart engine is a separate, unchanged program under the GNU AGPL 3.0, downloaded with its source and licences when first needed.
- [STRUM](https://github.com/opria123/strum) (MIT) charts vocals and keys.
- [Whisper](https://huggingface.co/onnx-community/whisper-small_timestamped) by OpenAI (MIT), as converted by onnx-community, recognises lyrics.
- [Basic Pitch](https://github.com/spotify/basic-pitch) model, Copyright 2022 Spotify AB, Apache License 2.0.
- [FFmpeg 7.1.1](https://github.com/FFmpeg/FFmpeg/tree/n7.1.1) (LGPL 2.1 or later), built to read WAV files only.
- 3D models by their authors, CC BY 4.0 or CC0: [full list](docs/model-credits.txt).
- Materials and lighting from [ambientCG](https://ambientcg.com) and [Poly Haven](https://polyhaven.com).
- Fonts under the SIL Open Font License and Apache License 2.0.

The full licence texts come with the game, in `Third-party licences.txt` and its notice files.

<sub>OpenRiff is an independent game. It isn't affiliated with Clone Hero, Bridge or YouTube. Made with ♥ by Jiggy.</sub>
