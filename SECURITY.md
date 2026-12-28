# Security

Use a trusted management network and HTTPS; verify the SSH host key and keep a recovery SSH session open. Back up router settings. Do not expose LuCI, AdGuard or the Clash API to the public internet.

Beta 3 removes the same-origin AdGuard management proxy from new installs and verified migrations of Beta 1/2 full installs. The read-only statistics adapter remains. Manage AdGuard at its separately configured origin with its own authentication; do not enable a WAN-facing listener just for this theme. API credentials are stored in /etc/unified-agh.netrc with mode 0600 and survive removal. Delete that file manually only when no longer needed. Browser settings and optional chart history are local to the browser. The opt-in exit test contacts www.gstatic.com through the selected node.

Verify the downloaded ZIP against SHA256SUMS. For CI-published releases with attestations, additionally verify provenance using `gh attestation verify Unified-UI-0.9.4-beta.3.zip --repo sperepechin/luci-theme-unified`. Local test packages are unsigned and not attested. See [RECOVERY.md](RECOVERY.md).

Report security problems privately to the repository owner via GitHub private vulnerability reporting when enabled. Do not include passwords, backups, logs, configuration files or access tokens in public issues.
