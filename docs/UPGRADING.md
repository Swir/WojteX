# Updating an existing installation

These steps cover upgrading WojteX 0.1.0 to 0.1.1. Test the upgrade on an isolated copy before updating your live forum. For 0.1.0-beta.3, start with the [0.1.0 upgrade guide](https://github.com/Swir/WojteX/blob/v0.1.0/docs/UPGRADING.md).

1. Back up the database, `.env`, private storage, installation lock, custom CSS, language packs and extensions. Verify that the backup can be restored. Stop writes while creating a consistent backup.
2. Extract the new package into a separate private directory. Use a separate database and disable outgoing mail in this copy.
3. Preserve the original `APP_KEY` and installation lock when restoring an existing installation. Do not generate a new key, rerun the installer or use database reset commands.
4. Apply application files and bundled dependencies, keeping your own assets/extensions separately. For hosting layouts with a separate public directory, also update the public files and verify the entry-point path.
5. Run `php artisan migrate --force` and `php artisan optimize:clear` against the isolated target copy. Both 0.1.0 and 0.1.1 use the same database schema.
6. Check login, permissions, topics, messages, uploads, languages and appearance. Confirm the previous backup can still be restored.

Technical identifiers such as `config/veyra.php`, the legacy session cookie and older class names remain for compatibility. Do not rename them manually. Existing `.env` values and forum names are not automatically overwritten by the public package.

Run upgrades manually. Never use `migrate:fresh`, `db:wipe` or a fresh installer to update an existing forum.
