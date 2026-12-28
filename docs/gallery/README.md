# Unified UI — interface gallery / галерея интерфейса

[English README](../../README.md) · [Русская версия](../../README.ru.md) · [Beta 3](https://github.com/sperepechin/luci-theme-unified/releases/tag/v0.9.4-beta.3) · [Roadmap / План развития](../ROADMAP.md)

**Offline demonstration, not hardware acceptance.** The nine new screenshots were rendered in Chromium using the CSS, JavaScript and optional AdGuard view from the published `0.9.4-beta.3` archive (ZIP SHA-256 `28851cb7024f0174b40b890afa546bfba54418b824d2a4c116ddf112eb54683b`) and archived LuCI 25.12.6 resources from the development visual-QA lab. The menu and all UCI/RPC replies are synthetic fixtures. Hostnames, MAC addresses, addresses, SSIDs, logs and DNS queries are examples, not real network records. No actual router, firewall or external service was operated. The two existing overview screenshots also use simulated data.

**Демонстрация на стенде, не аппаратная приёмка.** Девять новых снимков сделаны в Chromium с CSS, JavaScript и представлением AdGuard из опубликованного архива Beta 3, ресурсами LuCI 25.12.6 из стенда визуального тестирования и имитацией меню, UCI и RPC. Все данные вымышлены. Реальным роутером или внешними сервисами не управляли. Два ранее опубликованных снимка обзора также используют имитацию данных.

Click a screenshot to enlarge / Нажмите на снимок, чтобы увеличить.

## Overview / Обзор сети

| Dark / Тёмная | Light / Светлая |
| --- | --- |
| [![Overview dark](../dark.png)](../dark.png) | [![Overview light](../light.png)](../light.png) |

## Interfaces & Wi-Fi / Интерфейсы и Wi-Fi

Interface status cards, Ethernet link speed and status; radio cards with band, channel, SSID and encryption. / Карточки интерфейсов, скорость и состояние портов; диапазоны, каналы, SSID и шифрование Wi-Fi.

| Interfaces · Dark / Интерфейсы | Wi-Fi · Light / Wi-Fi |
| --- | --- |
| [![Interfaces and Ethernet ports](interfaces-dark.jpg)](interfaces-dark.jpg) | [![Wi-Fi radio overview](wifi-light.jpg)](wifi-light.jpg) |

## Firewall / Межсетевой экран

Zone summaries and directional forwarding; the graph represents forwarding configuration, not a complete reachability analysis. / Сводки зон и направления пересылки; схема отражает конфигурацию пересылки, а не гарантированную доступность.

| Zones / Зоны | Forwarding / Пересылка |
| --- | --- |
| [![Firewall zones](firewall-dark.jpg)](firewall-dark.jpg) | [![Zone forwarding](firewall-forwarding-dark.jpg)](firewall-forwarding-dark.jpg) |

## DHCP & DNS

Lease pools, capacity and static leases; local domain and DNS configuration. / Пулы и статические аренды, заполнение диапазонов; локальный домен и настройки DNS.

| DHCP · Light | DNS · Light |
| --- | --- |
| [![DHCP lease pools](dhcp-light.jpg)](dhcp-light.jpg) | [![DNS overview](dns-light.jpg)](dns-light.jpg) |

## Troubleshooting / Диагностика

Ping, traceroute, DNS and ARP in one workspace; severity counts, search and filtering in the log. / Ping, traceroute, DNS и ARP в едином окне; счётчики, поиск и фильтрация журнала.

| Diagnostics / Диагностика | System log / Системный журнал |
| --- | --- |
| [![Diagnostics workspace](diagnostics-dark.jpg)](diagnostics-dark.jpg) | [![System log with synthetic messages](system-log-dark.jpg)](system-log-dark.jpg) |

Known Beta 3 display limitation: the log time column can show “—” for a single-digit hour in some 12-hour locales. The original LuCI log remains available. / Известное ограничение Beta 3: при однозначном часе в некоторых 12-часовых локалях время может отображаться как «—». Исходный журнал LuCI доступен.

## Optional AdGuard Home / Дополнительная интеграция AdGuard Home

[![Read-only AdGuard Home statistics](adguard-light.jpg)](adguard-light.jpg)

Read-only sample statistics and recent DNS requests. The separate native AdGuard management address is required; this is not a router-side integration acceptance test. / Демонстрация статистики и DNS-запросов только для чтения. Управление по отдельному адресу AdGuard. Это не аппаратный тест режима `full`.

Podkop is not pictured in this gallery: a verified, current capture of its native page plus the optional adapter is still needed. / Podkop пока не включён в эту галерею: нужно актуальное подтверждение снимка его штатной страницы с адаптером.
