# Security

Use a trusted management network and HTTPS. Keep an SSH recovery session open. Do not expose LuCI, AdGuard or the Clash API to the public internet. The optional proxy shares the LuCI origin. Only enable it for a trusted local AdGuard installation. API credentials are stored in /etc/unified-agh.netrc with mode 0600 and survive removal. Browser settings and optional chart history are local to the browser. The opt-in exit test contacts www.gstatic.com through the selected node.

Report security problems privately to the repository owner via GitHub private vulnerability reporting when enabled. Do not include passwords, backups, logs, configuration files or access tokens in public issues.
