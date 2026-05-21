# FakeDeafen

A [Vencord](https://github.com/Vendicated/Vencord) userplugin that lets you **appear muted or deafened to everyone else** while you can still hear and speak on your side.

## What it does

- **Fake deafen:** Others see the deafened icon; you can still hear the voice channel.
- **Fake mute:** Others see you as muted; you can still use your microphone.

The plugin blocks Discord from applying mute/deafen on your client, while still sending the correct voice state to other users when you use Discord's mute/deafen controls.

## Requirements

- A **source build** of Vencord (custom userplugins are not supported on the stock installer alone).
- See [Installing Vencord from source](https://docs.vencord.dev/installing) and [Installing custom plugins](https://docs.vencord.dev/installing/custom-plugins/).

## Installation

You need a [Vencord source install](https://docs.vencord.dev/installing) first. Then add this plugin and run the commands below.

### 1. Clone Vencord (first time only)

```powershell
cd $HOME\Documents
git clone https://github.com/Vendicated/Vencord
cd Vencord
pnpm install --frozen-lockfile
```

### 2. Add FakeDeafen to userplugins

**Option A — folder (recommended):**

```powershell
# Change the first path if your fake_deafen repo is somewhere else
New-Item -ItemType Directory -Force -Path "$HOME\Documents\Vencord\src\userplugins\FakeDeafen"
Copy-Item -Force "$HOME\Desktop\fake_deafen\index.tsx" "$HOME\Documents\Vencord\src\userplugins\FakeDeafen\index.tsx"
```

**Option B — single file:**

```powershell
Copy-Item -Force "$HOME\Desktop\fake_deafen\index.tsx" "$HOME\Documents\Vencord\src\userplugins\FakeDeafen.tsx"
```

### 3. Rebuild and inject

Run these from your Vencord folder every time you change the plugin:

```powershell
cd $HOME\Documents\Vencord
pnpm build
pnpm inject
```

`pnpm inject` opens the Vencord Installer — patch your Discord install, then restart Discord.

### 4. Enable the plugin

Open **Settings → Vencord → Plugins** and turn on **FakeDeafen**.

## How to use

1. Join a voice channel.
2. Turn on **Fake mute** and/or **Fake deafen** in the plugin settings (or use the command below).
3. Click Discord's normal **Mute** or **Deafen** button — others will see that state; you will not be actually muted/deafened locally.

### `/fd` command

Type `/fd` in any text channel to **toggle fake deafen** on or off. The plugin replies with the current status.

## Settings

| Setting | Description |
|--------|-------------|
| **Fake mute** | When enabled, others believe you are muted; you can still speak. |
| **Fake deafen** | When enabled, others believe you are deafened; you can still hear. |

You can change these in **Vencord → Plugins → FakeDeafen**, or toggle fake deafen quickly with `/fd`.

## Disclaimer

Using client modifications may violate Discord's Terms of Service. Use at your own risk.

## License

This project is licensed under the **GNU General Public License v3.0** (GPL-3.0). See [LICENSE](https://www.gnu.org/licenses/gpl-3.0.html) for the full text.
