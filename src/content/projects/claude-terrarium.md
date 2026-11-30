---
figure: claude-terrarium
specs:
  - { label: Runs on, value: Claude Code, tested on 2.1.325 }
  - { label: Draws in, value: Desktop app; the terminal shows text }
  - { label: Install, value: Plugin marketplace, one mod at a time }
  - { label: Network, value: Only real weather, once a town is set }
  - { label: Licence, value: MIT }
steps:
  - In the desktop app, click + next to the prompt box, choose Plugins, then Add marketplace with Guhan-SenSam/claude-terrarium.
  - Choose Add plugin and pick a mod, or at a terminal prompt use /plugin install with the mod's name and the same marketplace.
  - Pick the user scope to have a mod in every session.
  - To update a mod later, run claude plugin update with its name.
site: https://guhan-sensam.github.io/claude-terrarium/
---

## What it is

Mods for Claude Code that make a long session nicer to live in.

There is a pixel-art world behind the conversation that reacts to what Claude is doing.

There is also a pixel system monitor above the prompt, a receipt under every reply, and a pane for pinned replies. Each one installs on its own.

## Why

The mods exist to make a long session nicer to live in. The background shows what the session is doing without reading a word of it.

## How it works

The thinking-weather mod is the valley behind the conversation. Storms roll in while Claude works, and every tool call strikes lightning.

Society moves up an era for each fifth of the context window, from the Stone Age to a sci-fi city, and falls back when the conversation is compacted.

The valley also follows the clock, the seasons and your town's real weather.

Everything runs on your machine. The one exception is the real weather, which stays off until you set a town.

Then it asks Open-Meteo for the weather every 30 minutes, sending the town's name once and afterwards only its rounded coordinates.

## Status

The mods are built and tested on Claude Code 2.1.325. The backgrounds and the pixel band draw in the desktop app, and the terminal shows the text parts.
