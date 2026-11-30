---
figure: android-credential-manager
specs:
  - { label: Runs on, value: Android, as an Expo module }
  - { label: Signs in with, value: Password, passkey or Google account }
  - { label: Package, value: android-credential-manager on npm }
steps:
  - Add the android-credential-manager package to an Expo app.
  - Show the sign-in card when the user taps a button, or call it when the user reaches a page that needs signing in.
  - Let the user choose a password, a passkey or Google Sign-In from the card.
site: https://credentialmanager.guhansensam.com
---

## What it is

An Expo module that gives an Android app the Credential Manager, the native component that shows a card for signing in.

The card appears at the bottom of the sign-in flow and offers email and password, passkeys and Google account login. Custom third-party options can be added to it.

## How it works

The card can be shown in one of two ways. The user can tap a button to open it.

Or the app can call the module when the user reaches a page that needs signing in.

## Status

The package is published on npm, and the README links full documentation for its calls.
