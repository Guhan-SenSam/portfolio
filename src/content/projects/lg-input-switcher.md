---
figure: lg-input-switcher
specs:
  - { label: Runs on, value: Linux; the widget needs KDE Plasma 6 }
  - { label: Needs, value: ddcutil 2.0 or newer; python3 and python-pyudev }
  - { label: Monitor, value: DDC/CI turned on in its on-screen menu }
  - { label: Install, value: KDE Store widget, or ./install.sh from source }
  - { label: Licence, value: MIT }
steps:
  - Edit the config file to say which input this Linux machine uses and which input the other computer uses.
  - Run lg-input probe to find the switching command your monitor obeys.
  - Run lg-input find-kvm, then press the KVM button to switch away and back.
  - Turn on auto-switching with lg-input auto on.
---

## What it is

A tool that switches a monitor's input between two computers from Linux, and makes it follow a USB KVM switch automatically.

It comes with a Plasma 6 panel widget for switching by hand.

## Why

Cheap KVMs switch the keyboard and mouse, and often the monitor is wired straight to both computers.

Then every KVM press needs a second trip to the monitor's input button. This tool removes that step.

## How it works

When the KVM's USB hub leaves the Linux machine, the tool sends the monitor an input command over DDC/CI, on the same HDMI or DisplayPort cable.

When the hub comes back, it switches the monitor back.

Many LG monitors ignore the standard command, so the tool uses LG's own command and falls back to the standard one for other brands.

It does not read the input back, because many monitors, LG's included, report a wrong one. Instead it remembers the last input it set.

## Status

Tested on an LG 45GR65DC-B (UltraGear 45-inch OLED), switching between HDMI-1 and HDMI-2.

DDC input switching depends on the monitor's firmware, so expect to run `lg-input probe` on a new model.
