# Unified UI — roadmap / план развития

[Release Beta 3](https://github.com/sperepechin/luci-theme-unified/releases/tag/v0.9.4-beta.3) · [Gallery / Галерея](gallery/README.md) · [Security / Безопасность](../SECURITY.md)

Updated / Обновлено: 2026-12-29 (Moscow time).

## Release status / Состояние релиза

**0.9.4-beta.3 is a published prerelease, not a stable version.** / Опубликована предварительная Beta 3, а не стабильная версия.

| Evidence / Доказательство | Result / Результат |
| --- | --- |
| Published ZIP SHA-256 | `28851cb7024f0174b40b890afa546bfba54418b824d2a4c116ddf112eb54683b` |
| [Installer tests](https://github.com/sperepechin/luci-theme-unified/actions/runs/52350378831) | Passed / пройдены (simulated lifecycle / имитация жизненного цикла) |
| [Release workflow](https://github.com/sperepechin/luci-theme-unified/actions/runs/52350378856) | Passed / пройден |
| [Artifact provenance](https://github.com/sperepechin/luci-theme-unified/attestations/87977176) | Published / опубликована; source ref `refs/heads/main`, commit `e4723a7ce6aef3d66eb6c794c9ab75528f13b3a1` |
| Clean install + removal / чистая установка и удаление | Maintainer reported restoration of the previous light theme; exact device, firmware, client and ZIP hash were not collected. / Автор подтвердил возврат прежней светлой темы; точные устройство, прошивка, клиент и хеш ZIP не зафиксированы. |
| Visual checks / визуальные проверки | 8 distinct pages rendered in Chromium from exact Beta 3 web assets + archived LuCI 25.12.6 resources and synthetic UCI/RPC. Log severity and AdGuard decision filters worked with the fixtures. / 8 страниц отрисованы; фильтры журнала и AdGuard показали ожидаемые результаты на тестовых данных. |
| Real DSA, Windows launcher, recovery on-device, `full` | Pending / требуют отдельной приёмки. |
| GitHub adoption / Применение | Snapshot: 2 + 5 + 1 versioned installer ZIP downloads (8 total), 1 star, 0 forks, 0 issues and 0 PRs. Counts are not unique people or successful installs. / Снимок: 8 скачиваний ZIP, 1 звезда, 0 форков, 0 issues и PR; это не количество людей или успешных установок. |

The tag and signed release bytes are immutable for this documentation update; to reproduce the published ZIP build the release commit, not current main. / Изменения документации не заменяют опубликованные файлы или тег; для воспроизведения ZIP используйте коммит релиза.

## P0 — Stable acceptance / Приёмка стабильной версии

- [ ] Isolated x86/64 lab on supported 25.12.7 (plus known 25.12.6 CSS variant): check → install → rollback → enable → remove; record selected theme and result for each command. / Изолированный стенд, все операции и исходная тема.
- [ ] Repeat on WR3000U v1 and TR3000 256 MB v1. Confirm real port count, WAN/LAN role, disconnected state, link speed and no duplicate aliases; report firmware and board. / Проверить реальные порты, роль, скорость, отключённые порты и отсутствие дублей.
- [ ] Actual Windows PowerShell/OpenSSH run and one Linux/macOS client. Verify entire ZIP and SHA first. / Проверка реальных клиентов.
- [ ] Verify recovery on disposable lab only after deliberately interrupted installer/remover; backup stays intact. / Восстановление на одноразовом стенде после контролируемого прерывания.
- [ ] Default Bootstrap, Bootstrap Dark, Bootstrap Light; check seven core pages in both schemes and narrow viewport. Verify Russian when the matching LuCI language package is installed. / Три исходные темы, основные страницы, обе схемы, узкий экран, русский при установленном языковом пакете.
- [ ] Validate theme-only install with optional services absent, and with existing Podkop/AdGuard present. Never change live DNS, firewall or routing as part of theme-only tests. / Обычная установка без сервисов и с уже установленными сервисами без изменения маршрутизации, DNS, firewall.
- [ ] Confirm no blocking regressions; release candidate only after recorded results. / Отсутствие блокирующих регрессий, затем RC.

## P1 — Next fixes / Следующие исправления

- [ ] **Syslog time display**: offline LuCI log fixture in a 12-hour English locale reproduced a missing time column for single-digit hours. The parser in `web/studio.js` requires exactly two hour digits; Raw sample `[Dec 29, 2026, 1:00:00 AM UTC] daemon.info: netifd: Interface lan is now up` displayed “—”; test 12/24-hour formats and Russian locale. Do not lose the original log. / Парсер ожидает два символа часа; в 12-часовом формате время может стать «—». В исходном журнале время `1:00:00 AM UTC`, в карточке «—». Проверить AM/PM, 24-часовой и русский формат, сохранить исходный журнал.
- [ ] Review layout of Interface cards/ports when the number of interfaces leaves an empty grid row; responsive DHCP lease table width. / Отдельно проверить сетку карточек интерфейсов, размещение портов и ширину таблицы DHCP. These are observations from the offline gallery, not confirmed hardware defects.
- [ ] Keep experimental `full` distinct. Validate authenticated read-only AdGuard statistics and Podkop telemetry in an isolated lab (service stopped, absent and running; no live management proxy). / Не смешивать с обычной темой; приёмка интеграций отдельно.
- [ ] Acquire current screenshot coverage for the native Podkop page and adapter. / Добавить актуальные снимки Podkop.
- [ ] Preserve deterministic installer build and the explicit release-request gate. / Сохранить воспроизводимость и отдельный запуск публикации.

## P2 — Community / Сообщество

- [ ] Invite volunteers to report device/firmware and a complete lifecycle test using the [device report](https://github.com/sperepechin/luci-theme-unified/issues/new?template=device.md).
- [ ] Add evidence-backed entries to a compatibility matrix; distinguish candidate profiles, simulation, and verified hardware. / Таблица совместимости только по подтверждённым отчётам.
- [ ] Document release highlights and known limitations in both languages; maintain gallery from actual rendering with synthetic data. / Двуязычный changelog и актуальная честная галерея.

## P3 — Product direction / Дальнейшее развитие

Priorities after reliability: dashboard readability, card layout, phone usability, keyboard/focus and local display customization. Integrations remain optional. No fixed delivery dates or unverified hardware guarantees. All core features and updates are free.

Приоритеты после стабилизации: читаемость главной панели, расположение карточек, удобство с телефона, работа клавиатурой и настройка оформления. Интеграции остаются опциональными. Сроки и гарантии поддержки устройств не обещаются без проверки. Все функции и обновления бесплатны.
