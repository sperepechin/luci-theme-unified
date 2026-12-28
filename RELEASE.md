## Unified UI 0.9.4 Beta 3 · OpenWrt 25.12.x

[Русская инструкция](https://github.com/sperepechin/luci-theme-unified/blob/v0.9.4-beta.3/README.ru.md#установка) · [English guide](https://github.com/sperepechin/luci-theme-unified/blob/v0.9.4-beta.3/README.md#quick-start) · [Recovery](https://github.com/sperepechin/luci-theme-unified/blob/v0.9.4-beta.3/RECOVERY.md)

### Что нового
- Улучшено определение физических LAN/WAN-портов: неполные данные DSA дополняются сведениями из board.json, дубликаты отбрасываются.
- Добавлена команда `recover` для безопасного восстановления после прерванной установки или удаления. Резервные копии сохраняются.
- Поддержано обновление неизменённых Beta 1/2 с проверкой файлов; при удалении восстанавливается сохранённый вариант Bootstrap, пока Unified UI активна.
- Убран прокси управления AdGuard Home через LuCI. Статистика остаётся доступной в режиме только чтения; для управления используйте отдельный настроенный адрес AdGuard.
- Сборка ZIP воспроизводима в локальном окружении; workflow проверяет контрольную сумму перед публикацией.

### Установка и русский язык
1. Сохраните резервную копию настроек. Нужны OpenWrt 25.12.x, штатная Bootstrap, Bootstrap Dark или Bootstrap Light, root SSH и не менее 2 МиБ свободного места. Проверяется также совместимость CSS.
2. Скачайте именно `Unified-UI-0.9.4-beta.3.zip`, сверив SHA-256 с `SHA256SUMS`, и распакуйте в новую папку. Автоматический архив исходников не является установщиком.
3. На компьютере запустите `UI.cmd check IP` (Windows PowerShell: `./UI.cmd check IP`) или `sh ui.sh check IP` (Linux/macOS). Продолжайте с `install` только после **Theme checks passed** и проверки **Rollback target**. Обновите LuCI через Ctrl+F5.
4. Русский язык штатного LuCI не устанавливается темой автоматически. Если его нет в списке, для OpenWrt 25.12.x с apk выполните на роутере `apk update` и `apk add luci-i18n-base-ru`, затем выберите русский в «Система → Система → Язык и стиль». Если пакет недоступен, проверьте репозитории своей версии OpenWrt; не обходите проверку подписи.
5. Для возврата используйте `rollback`, для повторного включения — `enable`, для удаления — `remove`. Сохраняйте доступ SSH. При прерывании см. RECOVERY.md; не удаляйте lock вручную без диагностики.

**Статус:** предварительный выпуск для тестирования. Локальные регрессионные тесты и воспроизводимость пройдены; автором сообщён успешный сценарий чистой установки, удаления и возврата штатной светлой темы. Точная конфигурация этого стенда и хеш установленного пакета не зафиксированы. Проверки на разных физических роутерах, Windows и экспериментального режима `full` ещё не завершены. Начинайте с `install` на тестовом устройстве. Отчёты об устройствах приветствуются без паролей и сетевых конфигураций.

### English
- Improved partial DSA port inventory, interruption recovery, and hash-checked migration from unmodified Beta 1/2.
- Removed same-origin AdGuard management proxy; read-only statistics remain. Use the separately configured AdGuard address.
- Keep Bootstrap, Bootstrap Dark or Bootstrap Light selected. Back up settings, verify the release ZIP against SHA256SUMS, extract into a fresh folder and run `check` before `install`. Stop on any failed check. Russian LuCI localization is a separate package (luci-i18n-base-ru for matching OpenWrt repositories).
- **Prerelease for testing.** Local regression tests and repeat packaging passed; the author reported a clean installation/removal returning to the stock light theme. Physical devices, native Windows and experimental full-mode acceptance remain incomplete.
