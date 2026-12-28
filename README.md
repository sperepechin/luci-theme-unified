![Unified UI](docs/banner.png)

# Unified UI for OpenWrt

[Русский](README.ru.md) · [Device candidates](docs/profiles.csv) · [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md)

[Releases](https://github.com/sperepechin/luci-theme-unified/releases) · [Screenshot gallery](https://github.com/sperepechin/luci-theme-unified/blob/main/docs/gallery/README.md) · [Roadmap](https://github.com/sperepechin/luci-theme-unified/blob/main/docs/ROADMAP.md) · [Report a device](https://github.com/sperepechin/luci-theme-unified/issues/new?template=device.md)

**[0.9.4-beta.3 · Published prerelease](https://github.com/sperepechin/luci-theme-unified/releases/tag/v0.9.4-beta.3)** — A LuCI theme for existing OpenWrt installations. Choose a light or dark palette, adjust card and background colors, arrange dashboard sections and inspect traffic, Ethernet links and diagnostics. Fonts and icons are bundled locally. No account or cloud service is required for the theme.

| Dark | Light |
| --- | --- |
| ![Network overview in dark mode](docs/dark.png) | ![Network overview in light mode](docs/light.png) |

Network overview with simulated traffic and device data. Select either screenshot to enlarge it.

## Interface preview

| Interfaces and Ethernet | Wi-Fi |
| --- | --- |
| [![Dark interface cards and physical port status](https://raw.githubusercontent.com/sperepechin/luci-theme-unified/main/docs/gallery/interfaces-dark.jpg)](https://github.com/sperepechin/luci-theme-unified/blob/main/docs/gallery/interfaces-dark.jpg) | [![Light Wi-Fi view](https://raw.githubusercontent.com/sperepechin/luci-theme-unified/main/docs/gallery/wifi-light.jpg)](https://github.com/sperepechin/luci-theme-unified/blob/main/docs/gallery/wifi-light.jpg) |
| **Firewall zones** | **Optional AdGuard Home** |
| [![Dark firewall zones and forwarding](https://raw.githubusercontent.com/sperepechin/luci-theme-unified/main/docs/gallery/firewall-dark.jpg)](https://github.com/sperepechin/luci-theme-unified/blob/main/docs/gallery/firewall-dark.jpg) | [![Light read-only AdGuard statistics](https://raw.githubusercontent.com/sperepechin/luci-theme-unified/main/docs/gallery/adguard-light.jpg)](https://github.com/sperepechin/luci-theme-unified/blob/main/docs/gallery/adguard-light.jpg) |

[**Explore all 11 screenshots →**](https://github.com/sperepechin/luci-theme-unified/blob/main/docs/gallery/README.md) — includes DHCP, DNS, diagnostics, log and zone forwarding. Nine new images are actual offline renders of Beta 3 web files with simulated UCI/RPC and menu data. They are not a hardware compatibility claim.

**This package contains no firmware image. Never upload it to Sysupgrade.**

**Current status:** prerelease; automated lifecycle tests and provenance are available. Hardware, Windows and optional `full` acceptance are still pending. See the [status and release checklist](https://github.com/sperepechin/luci-theme-unified/blob/main/docs/ROADMAP.md).

## Compatibility

Use a clean Bootstrap installation on OpenWrt 25.12.x with LuCI ucode templates, root SSH and at least 2 MiB free. The installer recognizes two Bootstrap CSS builds from 25.12.6 and 25.12.7. A matching version number alone is insufficient. A custom build may be rejected. Keep SSH available for recovery.

| Evidence | Scope |
| --- | --- |
| Cudy WR3000U v1 | Beta 1 dashboard loaded on 25.12.7 but missed DSA ports. Beta 2 detection tested with simulated data only. |
| Cudy TR3000 256 MB v1 | Earlier model-specific builds used on hardware. Universal beta needs confirmation. |
| x86/64 | LuCI lab resources and earlier development tests. |
| Other boards including WR3000S v1, GL-MT6000 and OpenWrt One | Candidates only. No physical beta certification. |

[935 candidate profiles](docs/profiles.csv) are derived from squashfs sysupgrade filenames in the [OpenWrt 25.12.0 target index](https://downloads.openwrt.org/releases/25.12.0/targets/) for mediatek/filogic, ath79/generic, ramips/mt7621, ipq40xx/generic, mediatek/mt7622 and qualcommax/ipq807x. Profiles include hardware and bootloader variants. This is a partial inventory for volunteers, not a list of passing devices. No need to flash anything. Run check on the installed system.

## Quick start

**Bootstrap, Bootstrap Dark and Bootstrap Light are supported.** The installer activates Unified UI directly. It stops on third-party themes.

1. Back up your settings, apply or revert pending changes and note your previous theme. Remove older TR.cmd or Universal Test 1 installations with their original tools first.
2. Keep the desired Bootstrap variant selected under LuCI → System → System → Language and Style → Design. For an unmodified Beta 1 installation, use the new Beta 3 folder for all commands. Active Beta 1 defaults to plain Bootstrap on rollback. To save Dark or Light instead, select and apply it in LuCI **before** installing Beta 3.
3. Optionally run `uci get luci.main.mediaurlbase` over SSH. The returned path is output, not a command. Type `exit` to return to your computer. Keep SSH available for recovery.
4. On your computer download [Unified-UI-0.9.4-beta.3.zip and SHA256SUMS](https://github.com/sperepechin/luci-theme-unified/releases/tag/v0.9.4-beta.3), verify SHA-256 and extract the entire ZIP. Open a terminal in the folder containing `UI.cmd` and `UI.tgz`. Install the OpenSSH client if needed. Substitute your router’s IPv4 address below.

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

**Only continue after `Theme checks passed`.** Review `Rollback target`. For `Unsupported theme`, select a supported theme and check again. Stop on `Untested Bootstrap CSS` or any other error. Never bypass checks. The `Optional modules need` message applies only to `full`.

### Install the theme from your computer

The `install` command leaves Podkop, DNS and firewall settings alone. Both `rollback` and `remove` restore the saved variant only while Unified UI is active. After rollback, `enable` remembers the currently selected Bootstrap variant.

Windows PowerShell

```powershell
.\UI.cmd install 192.168.1.1
```

Linux / macOS

```sh
sh ui.sh install 192.168.1.1
```

Stop on any error. Refresh the browser after installation. The theme does not install LuCI language packs: if Russian is not available, use the matching `luci-i18n-base-ru` package from your firmware repositories (e.g. `apk update`, then `apk add luci-i18n-base-ru` in router SSH on supported 25.12.x), and select Russian in LuCI. Replace install with one of these commands.

| Command | Effect |
| --- | --- |
| check | Read compatibility details. No persistent configuration change. |
| install | Enable the theme only. Back up LuCI under /root/unified-portable. |
| full | Also install experimental Podkop 0.7.24 and AdGuard Home adapters. Restarts rpcd. Sign in again. |
| rollback | Restore the saved Bootstrap variant. Optional adapters remain installed. |
| enable | Reactivate the installed theme. |
| remove | Remove managed files, retaining the backup and any AdGuard credentials. |
| recover | Recover an interrupted lifecycle operation; see RECOVERY.md. |

Full mode requires curl, jq, ip, jsonfilter and rpcd. It does not install external services or change DNS, firewall or VPN settings. The optional sing-box integration uses a local IPv4 controller on 9090. The read-only AdGuard statistics adapter requires an authenticated local API at 127.0.0.1:3000. The native management panel must use its own configured address. Read SECURITY.md before enabling either. To configure statistics run /usr/libexec/unified-agh-login in an interactive SSH session. Do not share passwords.

## Build and verification

To reproduce the published ZIP, check out the **release tag**; later main-branch documentation can change the bundled README bytes. Run `bash build.sh` from the repository root on Linux with Python 3, Node.js, Bash, GNU tar and coreutils. Find the ZIP and SHA256SUMS in dist. GitHub Actions runs syntax checks and the simulated lifecycle tests. Tests use mock UCI, controller and service responses and a synthetic CSS fixture. They cannot establish hardware support. On-device testing of both install and rollback is welcome.

[Apache-2.0](LICENSE) · [Inter OFL-1.1](OFL.txt) · [Notices](NOTICE). Independent community project.

## Support the project

Unified UI is free and open source for everyone. All features and updates are free. If you’d like to buy me a coffee, contributions are entirely optional and help cover development tools. Testing on another router, reporting a bug or improving a translation helps just as much.

[☕ Buy me a coffee on Boosty](https://boosty.to/cka3o4huk.us)

## Beta 3 migration and recovery

Verified Beta 1/2 installations can upgrade with `check` then `install`. The previous Bootstrap choice is preserved for Beta 2; active Beta 1 still defaults to plain Bootstrap. The same-origin AdGuard proxy is removed on upgrade, including from a verified full installation; read-only statistics remain. Use the separately configured AdGuard address. If an install stops, use the [recovery guide](RECOVERY.md). Hardware and native Windows acceptance are still pending.
