# Recovery / Восстановление

**RU** Сохраните доступ SSH и резервную копию настроек. При остановке установки запустите `UI.cmd recover IP` (Windows) или `sh ui.sh recover IP` (Linux/macOS) **из того же комплекта Beta 3**. Команда не останавливает процессы: при живом PID откажется работать. Если сохранённый PID уже не существует, освобождает lock. При прерванной первоначальной установке/удалении возвращает прежнюю тему, удаляет только известные файлы и сохраняет резервную копию. При прерванном обновлении возвращает прежнюю тему, затем выполните `check` и `install`. Дополнительные компоненты, успешно установленные ранее, сохраняются при обычном откате.

Если отсутствует PID (например, lock от Beta 2) или файлы не совпадают по хешам, автоматическое восстановление остановится. Через SSH с доверенной сети **вручную проверьте**, что установщик не работает, и только тогда устраните пустой старый lock. Не удаляйте каталог наугад:
- `ps w` — найдите действующие процессы установки; при сомнениях не продолжайте.
- `ls -ld /tmp/unified-ui-installer.lock /tmp/unified-ui-installer.recover` — осмотрите состояние.
- Если старый lock действительно пуст, используйте `rmdir /tmp/unified-ui-installer.lock`; не используйте `rm -rf`.
- Если LuCI недоступен, но SSH работает, проверьте штатный Bootstrap, затем вручную верните тему: `uci set luci.main.mediaurlbase=/luci-static/bootstrap; uci commit luci`. Это отдельная аварийная операция; не удаляет файлы Unified UI. Не меняйте Podkop, DNS или firewall.
- Если состояние/файлы изменены вручную, свяжитесь с автором и приложите обезличенный вывод `check`. Не публикуйте конфигурацию, DNS-журналы или пароль.

**EN** Keep SSH access and a backup. Run `UI.cmd recover IP` or `sh ui.sh recover IP` using the same Beta 3 package after a failed transaction. A live PID blocks recovery. An absent/untrusted PID, unexpected files or unknown state requires manual inspection; never recursively delete a lock or unknown data. Recovery restores the recorded Bootstrap choice and removes only known assets for interrupted first installs/removals. After an interrupted upgrade run check and install again. If LuCI is unavailable, the stock Bootstrap selector can be restored via SSH after verifying it exists: `uci set luci.main.mediaurlbase=/luci-static/bootstrap; uci commit luci`. Preserve backups.
