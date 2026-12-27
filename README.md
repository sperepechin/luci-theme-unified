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

Download **Unified-UI-0.9.4-beta.1.zip** from Releases, compare its SHA-256 with SHA256SUMS, and extract it. Back up LuCI configuration, resolve pending changes, select Bootstrap and use your own router address. Do not mix with older TR.cmd or Universal Test 1 installations. Use their original removal tools first.

Windows PowerShell with OpenSSH

```powershell
.\UI.cmd check 192.168.1.1
.\UI.cmd install 192.168.1.1
```

Linux or macOS with OpenSSH

```sh
sh ui.sh check 192.168.1.1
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
