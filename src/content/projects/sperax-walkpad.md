---
figure: sperax-walkpad-exploded
specs:
  - { label: Replaces, value: SPX Fitness app }
  - { label: Link to pad, value: Bluetooth LE }
  - { label: Runs on, value: Android 8.0 or newer }
  - { label: Tested on, value: Sperax RM01 }
  - { label: Licence, value: MIT }
steps:
  - Switch on the pad and make sure no other phone is connected to it.
  - Open Walkpad and tap Connect; the pad is found automatically.
  - Pick a speed and tap Start; the pad counts down 3-2-1, then ramps up.
  - Tap the expand icon for the full-screen controls.
  - Open Settings and choose Link Health Connect to share your steps.
---

## What it is

An open-source replacement for the SPX Fitness app, for Sperax walking pads.

It starts, pauses, resumes and stops the pad, sets the speed, and shows steps, time, distance, calories and speed on an animated 3D model of the pad.

Workouts are saved automatically, and steps, distance, calories and a walking session sync to Health Connect.

## Why

Sperax shut down the servers behind the SPX Fitness app, and owners were locked out of pads they had paid for.

Walkpad talks to the pad directly over Bluetooth, so it needs no account, no server and no internet connection.

## How it works

The pad protocols were reverse engineered for interoperability, and no code from the SPX Fitness app is included.

One driver per pad protocol is picked automatically after connecting, and a tracker turns the pad's counters into whole workouts.

Pausing never ends a workout, and the workout in progress is saved every few seconds. Each Health Connect record has a stable ID, so syncing again never creates duplicates.

## Status

The Sperax RM01 works and is tested on a real pad.

Other Sperax models and Bluetooth FTMS treadmills should work but need testers. It is not affiliated with Sperax.
