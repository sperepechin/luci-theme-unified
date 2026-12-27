## Unified UI 0.9.4 Beta 2 · OpenWrt 25.12.x

[Русская инструкция](https://github.com/sperepechin/luci-theme-unified/blob/v0.9.4-beta.2/README.ru.md#установка) · [English guide](https://github.com/sperepechin/luci-theme-unified/blob/v0.9.4-beta.2/README.md#quick-start)

**Ethernet / Порты** · Добавлено определение DSA-портов через LuCI с резервным чтением board.json. Проверено на модели данных WR3000U, требуется проверка на устройстве. После обновления нажмите Ctrl+F5.

LuCI port discovery now includes DSA ports and a board.json fallback. Simulated WR3000U tests passed. Hardware confirmation is pending. Hard-refresh after installation.

**RU** Оставьте Bootstrap, Bootstrap Dark или Bootstrap Light. Установщик запомнит активный вариант и включит Unified UI. Повторная установка поверх активной темы сохраняет исходный выбор. При откате или удалении вручную выбранная другая тема останется активной.

Сохраните резервную копию. Скачайте именно **Unified-UI-0.9.4-beta.2.zip**, сверьте SHA256SUMS и распакуйте в новую папку. Выйдите из SSH через `exit`. На компьютере выполните `check`, проверьте `Rollback target` и продолжайте с `install` только после `Theme checks passed`. Проверки CSS сохранены. Для активной Beta 1 исходный вариант неизвестен. Чтобы вернуться к Dark или Light, выберите нужный вариант в LuCI перед установкой Beta 2. Иначе откат вернёт обычный Bootstrap.

**EN** Keep Bootstrap, Bootstrap Dark or Bootstrap Light selected. The installer remembers it before activating Unified UI. Reinstalling while active preserves that choice. Rollback and removal respect a later manual switch to another theme.

Back up your settings. Verify the release ZIP against SHA256SUMS and extract it into a fresh folder. Exit SSH and run `check` from your computer. Review `Rollback target` and only run `install` after `Theme checks passed`. CSS checks still apply. Active Beta 1 installations default to plain Bootstrap for rollback. To save Dark or Light instead, select it in LuCI before installing Beta 2.

Automated tests use simulated routers. Hardware reports welcome. Это бета, проверки на реальных роутерах ещё нужны.
