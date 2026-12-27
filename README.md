![Unified UI](docs/banner.png)

# Unified UI for OpenWrt

[Русский](README.ru.md) · [Device candidates](docs/profiles.csv) · [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md)

[Releases](https://github.com/sperepechin/luci-theme-unified/releases) · [Holiday announcement](docs/holiday.md) · [Report a device](https://github.com/sperepechin/luci-theme-unified/issues/new?template=device.md)

**0.9.4-beta.1 · First public beta** — A LuCI theme for existing OpenWrt installations. Choose a light or dark palette, adjust card and background colors, arrange dashboard sections and inspect traffic, Ethernet links and diagnostics. Fonts and icons are bundled locally. No account or cloud service is required for the theme.

| Dark | Light |
| --- | --- |
| ![Network overview in dark mode](docs/dark.png) | ![Network overview in light mode](docs/light.png) |

Network overview with simulated traffic and device data. Select either screenshot to enlarge it. This package contains no firmware image. Never upload it to Sysupgrade.

## Compatibility

Use a clean Bootstrap installation on OpenWrt 25.12.x with LuCI ucode templates, root SSH and at least 2 MiB free. The installer recognizes two Bootstrap CSS builds from 25.12.6 and 25.12.7. A matching version number alone is insufficient. A custom build may be rejected. Keep SSH available for recovery.

| Evidence | Scope |
| --- | --- |
| Cudy TR3000 256 MB v1 | Earlier model-specific builds used on hardware. Universal beta needs confirmation. |
| x86/64 | LuCI lab resources and earlier development tests. |
| Other boards including WR3000S v1, GL-MT6000 and OpenWrt One | Candidates only. No physical beta certification. |

[935 candidate profiles](docs/profiles.csv) are derived from squashfs sysupgrade filenames in the [OpenWrt 25.12.0 target index](https://downloads.openwrt.org/releases/25.12.0/targets/) for mediatek/filogic, ath79/generic, ramips/mt7621, ipq40xx/generic, mediatek/mt7622 and qualcommax/ipq807x. Profiles include hardware and bootloader variants. This is a partial inventory for volunteers, not a list of passing devices. No need to flash anything. Run check on the installed system.

## Quick start

**The first install requires plain Bootstrap.** Bootstrap Dark, Bootstrap Light and third-party themes are rejected. You can choose a light or dark palette in Unified UI afterwards.

1. Back up your settings, apply or revert pending changes and note your previous theme. Remove older TR.cmd or Universal Test 1 installations with their original tools first.
2. In LuCI open **System → System → Language and Style → Design**. Select **Bootstrap** and click **Save & Apply**. Skip this if already selected. Stop if Bootstrap is missing.
3. Optionally run `uci get luci.main.mediaurlbase` over SSH on the router. The expected output is `/luci-static/bootstrap`. Do not run that path as a command. At a `root@…:~#` prompt, type `exit` to return to your computer. Keep SSH available for recovery.
4. On your computer download [Unified-UI-0.9.4-beta.1.zip and SHA256SUMS](https://github.com/sperepechin/luci-theme-unified/releases/tag/v0.9.4-beta.1), verify SHA-256 and extract the entire ZIP. Open a terminal in the folder containing `UI.cmd` and `UI.tgz`. Install the OpenSSH client if needed. Substitute your router’s IPv4 address below.

### Check from your computer

Run the command for your OS. Enter the router’s root password if prompted. Password input is hidden.

Windows PowerShell

```powershell
.\UI.cmd check 192.168.1.1
```

Linux / macOS

```sh
sh ui.sh check 192.168.1.1
```

**Only continue after `Theme checks passed`.** For `STOP: Select Bootstrap first`, repeat step 2 and run the check again. Stop on `Untested Bootstrap CSS` or any other error. Never bypass checks. The `Optional modules need` message applies only to `full`.

### Install the theme from your computer

The `install` command leaves Podkop, DNS and firewall settings alone. The `rollback` command restores plain Bootstrap. If you previously used Dark or Light, reselect it manually in LuCI after rollback.

Windows PowerShell

```powershell
.\UI.cmd install 192.168.1.1
```

Linux / macOS

```sh
sh ui.sh install 192.168.1.1
```

Stop on any error. Refresh the browser after installation. Replace install with one of these commands.

| Command | Effect |
| --- | --- |
| check | Read compatibility details. No persistent configuration change. |
| install | Enable the theme only. Back up LuCI under /root/unified-portable. |
| full | Also install experimental Podkop 0.7.24 and AdGuard Home adapters. Restarts rpcd. Sign in again. |
| rollback | Return to Bootstrap. Optional adapters remain installed. |
| enable | Reactivate the installed theme. |
| remove | Remove managed files, retaining the backup and any AdGuard credentials. |

Full mode requires curl, jq, ip, jsonfilter, ucode and rpcd. It does not install external services or change DNS, firewall or VPN settings. The optional sing-box integration uses a local IPv4 controller on 9090. The optional AdGuard proxy requires a configured authenticated HTTP panel at 127.0.0.1:3000. Read SECURITY.md before enabling either. To configure statistics run /usr/libexec/unified-agh-login in an interactive SSH session. Do not share passwords.

## Build and verification

Run `bash build.sh` from the repository root on Linux with Python 3, Node.js, Bash, GNU tar and coreutils. Find the ZIP and SHA256SUMS in dist. GitHub Actions runs syntax checks and the simulated lifecycle tests. Tests use mock UCI, controller and service responses and a synthetic CSS fixture. They cannot establish hardware support. On-device testing of both install and rollback is welcome.

[Apache-2.0](LICENSE) · [Inter OFL-1.1](OFL.txt) · [Notices](NOTICE). Independent community project.

## Support the project

Unified UI is free and open source for everyone. All features and updates are free. If you’d like to buy me a coffee, contributions are entirely optional and help cover development tools. Testing on another router, reporting a bug or improving a translation helps just as much.

[☕ Buy me a coffee on Boosty](https://boosty.to/cka3o4huk.us)
