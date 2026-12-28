![Unified UI](docs/banner.png)

# Unified UI для OpenWrt

[English](README.md) · [Профили устройств](docs/profiles.csv) · [Безопасность](SECURITY.md)

[Скачать](https://github.com/sperepechin/luci-theme-unified/releases) · [Галерея](https://github.com/sperepechin/luci-theme-unified/blob/main/docs/gallery/README.md) · [План развития](https://github.com/sperepechin/luci-theme-unified/blob/main/docs/ROADMAP.md) · [Рассказать об устройстве](https://github.com/sperepechin/luci-theme-unified/issues/new?template=device.md)

**[0.9.4-beta.3 · опубликованная предварительная версия](https://github.com/sperepechin/luci-theme-unified/releases/tag/v0.9.4-beta.3)**. Тема меняет оформление LuCI на уже установленном OpenWrt. Есть светлая и тёмная схемы, настройка цветов и порядка карточек, графики, отображение портов и диагностика. Шрифты и значки загружаются с роутера.

| Тёмная схема | Светлая схема |
| --- | --- |
| ![Обзор сети](docs/dark.png) | ![Обзор сети](docs/light.png) |

Главная панель с тестовыми данными об устройствах и трафике. Нажмите на снимок, чтобы увеличить его.

## Галерея интерфейса

| Интерфейсы и порты | Wi-Fi |
| --- | --- |
| [![Тёмная схема: интерфейсы и Ethernet-порты](https://raw.githubusercontent.com/sperepechin/luci-theme-unified/main/docs/gallery/interfaces-dark.jpg)](https://github.com/sperepechin/luci-theme-unified/blob/main/docs/gallery/interfaces-dark.jpg) | [![Светлая схема: Wi-Fi](https://raw.githubusercontent.com/sperepechin/luci-theme-unified/main/docs/gallery/wifi-light.jpg)](https://github.com/sperepechin/luci-theme-unified/blob/main/docs/gallery/wifi-light.jpg) |
| **Межсетевой экран** | **Дополнительный AdGuard Home** |
| [![Тёмная схема: зоны и пересылка](https://raw.githubusercontent.com/sperepechin/luci-theme-unified/main/docs/gallery/firewall-dark.jpg)](https://github.com/sperepechin/luci-theme-unified/blob/main/docs/gallery/firewall-dark.jpg) | [![Светлая схема: статистика AdGuard только для чтения](https://raw.githubusercontent.com/sperepechin/luci-theme-unified/main/docs/gallery/adguard-light.jpg)](https://github.com/sperepechin/luci-theme-unified/blob/main/docs/gallery/adguard-light.jpg) |

[**Все 11 скриншотов →**](https://github.com/sperepechin/luci-theme-unified/blob/main/docs/gallery/README.md) — также DHCP, DNS, диагностика, системный журнал и пересылка зон. Девять новых снимков — реальный браузерный рендер файлов Beta 3 на стенде с имитацией меню, UCI и RPC. Не аппаратная сертификация.

**Статус:** предварительный выпуск; автоматические тесты жизненного цикла и аттестация сборки доступны. Физические устройства, Windows и режим `full` ещё требуют приёмки. [Текущий статус и план тестов](https://github.com/sperepechin/luci-theme-unified/blob/main/docs/ROADMAP.md).

**Архив не содержит прошивку. Не загружайте его в Sysupgrade.**

## Подойдёт ли мой роутер

Требуется OpenWrt 25.12.x, Bootstrap, Bootstrap Dark или Bootstrap Light, шаблоны LuCI на ucode, доступ root по SSH и минимум 2 МиБ свободного места. Установщик сверяет CSS с двумя известными вариантами из 25.12.6 и 25.12.7. При несовпадении он остановится. Проверка не гарантирует работу каждой страницы.

На Cudy WR3000U v1 с OpenWrt 25.12.7 пользователь подтвердил запуск Beta 1, но карточка портов была пустой. В Beta 2 изменено определение DSA-портов; в Beta 3 добавлено объединение неполных ответов RPC и board.json. Ждём подтверждения на устройстве.

На Cudy TR3000 256 MB v1 использовались предыдущие сборки. На стенде применялись ресурсы LuCI из образа x86/64. Универсальную бету на физических устройствах ещё нужно проверить. WR3000S v1, GL-MT6000, OpenWrt One и другие модели пока кандидаты.

[Таблица из 935 профилей](docs/profiles.csv) собрана по именам образов squashfs sysupgrade в [каталоге OpenWrt 25.12.0](https://downloads.openwrt.org/releases/25.12.0/targets/) для шести платформ. В ней встречаются разные ревизии и загрузчики одной модели. Метка check-required означает, что нужна проверка. Перепрошивать устройство ради теста не нужно.

## Установка

**Поддерживаются Bootstrap, Bootstrap Dark и Bootstrap Light.** Установщик сам активирует Unified UI. Сторонние темы он не переключает.

1. Сохраните резервную копию настроек, примените или отмените несохранённые изменения. Запишите прежнюю тему. Если уже стоит сборка TR.cmd или Universal Test 1, сначала удалите её исходным установщиком.
2. Оставьте нужный вариант Bootstrap активным. Проверить его можно в LuCI → Система → Система → Язык и стиль. При переходе с неизменённой Beta 1 используйте новую папку Beta 3 для всех команд. Если активна Beta 1, по умолчанию откат вернёт обычный Bootstrap. Чтобы сохранить Dark или Light, выберите этот вариант в LuCI и примените изменения **до** установки Beta 3.
3. В SSH можно проверить текущую тему командой `uci get luci.main.mediaurlbase`. Путь в ответе — вывод, не команда. Введите `exit` для возврата на компьютер. Оставьте SSH доступным для отката.
4. На компьютере скачайте [Unified-UI-0.9.4-beta.3.zip и SHA256SUMS](https://github.com/sperepechin/luci-theme-unified/releases/tag/v0.9.4-beta.3), сверьте SHA-256 и полностью распакуйте ZIP. Откройте терминал в папке с `UI.cmd` и `UI.tgz`. Нужен клиент OpenSSH. Замените адрес в примерах на IPv4 роутера.

### Проверка на компьютере

Выполните одну команду для своей ОС. При запросе введите пароль root от роутера. При вводе символы не отображаются.

Windows PowerShell

```powershell
.\UI.cmd check 192.168.1.1
```

Linux / macOS

```sh
sh ui.sh check 192.168.1.1
```

**Продолжайте только после `Theme checks passed`.** Проверьте строку `Rollback target`. При `Unsupported theme` выберите поддерживаемую тему и повторите проверку. При `Untested Bootstrap CSS` или другой ошибке остановитесь. Не обходите проверку. Сообщение `Optional modules need` относится только к режиму `full`.

### Установка темы с компьютера

Команда `install` не меняет настройки Podkop, DNS и межсетевого экрана. Команды `rollback` и `remove` возвращают сохранённый вариант, только если Unified UI ещё активна. После отката `enable` запоминает заново выбранный Bootstrap.

Windows PowerShell

```powershell
.\UI.cmd install 192.168.1.1
```

Linux / macOS

```sh
sh ui.sh install 192.168.1.1
```

Обновите страницу через Ctrl+F5. Тема не устанавливает языковой пакет LuCI автоматически. Если русского языка нет, установите `luci-i18n-base-ru` из репозиториев вашей версии (для поддерживаемой 25.12.x в SSH роутера: `apk update`, затем `apk add luci-i18n-base-ru`) и выберите русский в настройках LuCI. Для возврата к Bootstrap замените install на rollback. Команда enable снова включает тему, remove удаляет установленные компоненты. Резервная копия остаётся в /root/unified-portable. Поверх прежней установки TR.cmd или Universal Test 1 этот выпуск не ставится. Пользуйтесь исходным установщиком для её удаления.

## Дополнительные компоненты

Режим full включает экспериментальные интеграции с Podkop и AdGuard Home. Устанавливаются оба адаптера. Потребуется повторный вход после перезапуска rpcd. Для обычной темы этот режим не нужен. Требования и команды описаны в [инструкции](README.txt). Не публикуйте LuCI во внешней сети. При включении проверки узла используется внешний адрес www.gstatic.com. Файл статистики AdGuard содержит пароль и остаётся после удаления.

Чтобы воспроизвести опубликованный ZIP, используйте **тег релиза**: последующие правки документации в main меняют байты упакованного README. Сборка из исходников выполняется командой `bash build.sh` в Linux. Для отчёта об устройстве укажите точную ревизию, версию OpenWrt, платформу, хеш Bootstrap и результат отката. Не прикладывайте настройки сети, пароли и журналы запросов.

Спасибо всем, кто помогает тестировать проект!

## Поддержать проект

Unified UI — бесплатная тема с открытым исходным кодом для всех. Все функции и обновления останутся бесплатными. Если хочется угостить меня кофе, добровольные донаты помогут оплачивать инструменты разработки. Тест на другом роутере, сообщение об ошибке или помощь с переводом тоже очень ценны.

[☕ Угостить автора кофе на Boosty](https://boosty.to/cka3o4huk.us)

## Beta 3: обновление и восстановление

Неизменённые Beta 1 и Beta 2 обновляются через `check`, затем `install`. Для Beta 2 сохраняется исходная тема; для активной Beta 1 по умолчанию обычный Bootstrap. При обновлении full удаляется прежний прокси AdGuard на origin LuCI, статистика сохраняется. Управляйте AdGuard по отдельному настроенному адресу. При прерывании установки см. [восстановление](RECOVERY.md). Физические роутеры и Windows ещё требуют приёмочных проверок.
