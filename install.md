---
# The install guide, floti.dev/install/.
#
# How to edit it: this file is Markdown. Change the words, save, and rebuild
# (npm run build, or npm run dev to watch it change). The page sets them in its
# own layout, between the site's bar and its footer.
#
# - The four entries below go at the top of the page. title is the big
#   headline (and the browser tab's title), lede the paragraph under it,
#   notice the box saying Floti is not released yet (shown only until
#   Floti's first stable release puts update.json at the root of the
#   repository; see src/release.ts), and description the summary search
#   engines and link previews show. Each one is required.
# - The install command box comes after the notice. It is not in this file:
#   its labels are under install_box in copy.yaml.
# - Everything after the second --- line is the guide. A line starting "## "
#   starts a section, and each section is listed as a link under the command
#   box. "### " is a smaller heading inside a section.
# - Leave an empty line between paragraphs. "- " starts a list item and "1. "
#   a numbered step. **Two stars** make words bold, [text](address) a link,
#   and `backticks` a command or a path. Three backticks on a line of their
#   own open and close a block of commands; "sh" or "powershell" after the
#   opening ones says which shell it is for.
# - A table is rows of | cells |, with | --- | --- | as its second row. On a
#   phone each row shows as a card.
# - Lines starting > are a quotation.
#
# Every claim here is checked against Floti's code (the install scripts,
# floti setup, update and uninstall, and docs/PACKAGING.md in the floti
# repository). When the code changes, change this to match.
title: Install Floti
description: Install Floti on macOS, Windows or Linux with one command. Learn how to connect remote hosts, find Floti’s files, update Floti or uninstall it.
lede: Run this command in your terminal. On Windows, use PowerShell.
notice: Floti isn’t out yet. These commands will work when the first stable release is available.
---

## What gets installed

- **Floti host** comes with the `floti` command and runs your sessions in the background even when Floti desktop is closed. It starts when you sign in on macOS and Linux, or as needed on Windows.

  On a Linux server, Floti host starts at boot. Setup tells you if you need admin rights for that.
- **Floti desktop** is the app for computers with a screen (macOS on Apple Silicon, Windows and Linux on x64). Setup asks if you want to install it now, or you can add it later with `floti add desktop`.

Setup adds the `floti` command to your PATH. On macOS and Linux, it adds one line marked `# added by floti` to the end of your shell’s startup file.

The install script downloads Floti host from the [GitHub release](https://github.com/floti-dev/floti/releases) and checks its SHA-256 checksum before running `floti setup`. To read the script first, run the command for your system below.

```sh
curl -fsSL https://floti.dev/install.sh
```

```powershell
irm https://floti.dev/install.ps1
```

## Set up a remote host

Add a remote host to see its sessions in Floti desktop. It can be a server, another PC or a WSL distro.

1. Run `ssh <name>` in your terminal and make sure you can sign in without a password or host-key prompt. Floti desktop uses your SSH setup and can’t answer prompts.
2. Install Claude Code on that computer and sign in.
3. In Floti desktop, go to Settings > Hosts and click **Add a host…**. Pick a computer from your SSH config, enter an SSH target like `you@build-box` or select a WSL distro listed on this PC.
4. Floti desktop checks the computer and offers to install Floti host if it’s missing. Once it connects, you’ll see the sessions under the host’s name in the sidebar.

To install Floti host by hand instead, run the install command on that computer, then add it in Floti desktop.

## File locations

### macOS

- Floti host: `~/.local/bin/floti`
- Floti desktop: `~/Applications/Floti.app`
- Data and logs: `~/Library/Application Support/Floti`
- Config, themes, templates and plugins: `~/.config/floti`
- Host autostart: `~/Library/LaunchAgents/dev.floti.host.plist`

### Linux

- Floti host: `~/.local/bin/floti`
- Floti desktop: `~/Applications/Floti.AppImage`
- Data: `~/.local/share/floti`
- Logs: `~/.local/state/floti`
- Config, themes, templates and plugins: `~/.config/floti`
- Host autostart: `~/.config/systemd/user/floti.service`

### Windows

- Floti host: `%LOCALAPPDATA%\Programs\Floti\bin\floti.exe`
- Floti desktop: `%LOCALAPPDATA%\Programs\Floti\desktop`
- Data and logs: `%LOCALAPPDATA%\Floti`
- Config, themes, templates and plugins: `%USERPROFILE%\.config\floti`
- Host autostart: none

## Update

```sh
floti update
```

This updates Floti host to the latest stable release without ending your sessions. If you have Floti desktop installed, it updates the next time you quit it.

Floti checks every download against its signing key before replacing anything.

Floti host also checks for a new release once a day and updates itself. You can turn that off in Floti desktop under Settings > Updates.

## Uninstall

```sh
floti uninstall
```

Uninstalling stops Floti host, which ends any running sessions. It then removes Floti host, Floti desktop, the host’s autostart entry and the PATH entry.

You keep your data and config unless you add `--purge`.

On Linux, lingering stays on. Turn it off with `loginctl disable-linger`.

## Install by hand

Look for the minisign signature named `<file>.minisig` next to each release file.

1. Find the Floti host file for your computer on the [latest release](https://github.com/floti-dev/floti/releases/latest):

   | Computer | File |
   | --- | --- |
   | Mac with Apple Silicon | `floti-<version>-macos-arm64` |
   | Linux on x64 | `floti-<version>-linux-x64` |
   | Linux on Arm | `floti-<version>-linux-arm64` |
   | Windows on x64 | `floti-<version>-windows-x64.exe` |
   | Windows on Arm | `floti-<version>-windows-arm64.exe` |

2. Download it and its signature:

   ```sh
   v=X.Y.Z
   f=floti-$v-linux-x64
   curl -fLO "https://github.com/floti-dev/floti/releases/download/v$v/$f"
   curl -fLO "https://github.com/floti-dev/floti/releases/download/v$v/$f.minisig"
   ```

3. Verify it with [minisign](https://jedisct1.github.io/minisign/):

   ```sh
   minisign -Vm "$f" -P RWQ/o61pdxmFyI55RlxfVyDfWyZA9LYcMXYoJgwGOrZH60Ymqo7DurFT
   ```

   Or with the GitHub CLI: `gh attestation verify "$f" --repo floti-dev/floti`.

4. Install it and run setup:

   ```sh
   mkdir -p ~/.local/bin
   mv "$f" ~/.local/bin/floti
   chmod 755 ~/.local/bin/floti
   ~/.local/bin/floti setup
   ```

On Windows:

```powershell
$v = 'X.Y.Z'
$f = "floti-$v-windows-x64.exe"
$url = "https://github.com/floti-dev/floti/releases/download/v$v/$f"
Invoke-WebRequest $url -OutFile $f
Invoke-WebRequest "$url.minisig" -OutFile "$f.minisig"
minisign -Vm $f -P RWQ/o61pdxmFyI55RlxfVyDfWyZA9LYcMXYoJgwGOrZH60Ymqo7DurFT
$bin = "$env:LOCALAPPDATA\Programs\Floti\bin"
New-Item -ItemType Directory -Force $bin | Out-Null
Move-Item $f "$bin\floti.exe"
& "$bin\floti.exe" setup
```

## Privacy

Floti has no telemetry or crash reporting. The only request it makes on its own is a daily check for updates at floti.dev and GitHub.

Floti host accepts connections only from the computer it runs on. Other computers connect through SSH. Phones can also connect through a relay if you turn on Reach this computer from anywhere.
