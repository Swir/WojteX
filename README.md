# WojteX Forum

**0.1.0 · wydanie stabilne · by Swir**

Samodzielnie hostowane forum z polskim i angielskim interfejsem, panelem administracji i wyborem wyglądu dla każdego odwiedzającego. Projekt rozwija wcześniejszy prototyp Veyra; nazwy niektórych wewnętrznych klas i ustawień zachowano dla zgodności.

![WojteX Forum — strona główna w motywie nocnego granatu, z działami, dyskusjami, shoutboxem i rankingiem](docs/screenshots/wojtex-beta-desktop.jpg)

*Rzeczywisty widok beta.1 na lokalnej instalacji testowej — nocny granat z niebieskim akcentem, interfejs angielski. Forum obsługuje również język polski.*

<details>
<summary>Panel zmiany wyglądu / Appearance settings</summary>

![Panel wyglądu WojteX — wybór motywu, koloru akcentu i odstępów](docs/screenshots/wojtex-beta-appearance.jpg)

</details>

Zakres testów i obsługiwanej aktualizacji opisuje [kontrola wydania](docs/RELEASE_CHECKS.md).

## Pobierz i zainstaluj

Pobierz **WojteX-0.1.0-install.zip** z [wydania 0.1.0](https://github.com/Swir/WojteX/releases/tag/v0.1.0). Paczka zawiera zależności PHP w `vendor/`. Archiwa GitHub „Source code” wymagają uruchomienia `composer install`.

- [Instalacja po polsku](docs/INSTALL_PL.md)
- [Installation in English](docs/QUICKSTART_EN.md)
- [Historia zmian](docs/CHANGELOG.md)
- [Aktualizacja z beta.3](docs/UPGRADING.md)

## Funkcje forum

- Kategorie, tematy, odpowiedzi, reakcje, obserwowanie i zakładki.
- Szkice, podgląd edytora, wiele załączników i wyszukiwanie plików na wszystkich stronach dyskusji.
- Konta użytkowników, profile, administracja, moderacja, grupy i uprawnienia działów.
- Prywatne wiadomości, preferencje odbioru, blokady i zgłoszenia.
- Shoutbox i ranking jako włączane moduły.
- Wbudowany asystent administracyjny z opcjonalnym lokalnym modelem Ollama. Przygotowuje raporty, analizuje tematy i sugeruje działania do zatwierdzenia przez administratora.
- Polski i angielski oraz dodatkowe paczki językowe JSON.
- Panel **Wygląd**: grafit, nocny granat, jasny, tryb urządzenia; sześć kolorów i dwa warianty odstępów. Osobiste ustawienia są zapisywane w przeglądarce, nie na koncie.
- Instalator z kodem właściciela i opcjonalnymi danymi demonstracyjnymi.
- Eksperymentalny importer MyBB. Zakres i ograniczenia: [MYBB_IMPORT.md](docs/MYBB_IMPORT.md).

## Wymagania

PHP **8.3+** z Argon2id, rozszerzeniami `ctype`, `curl`, `dom`, `fileinfo`, `filter`, `hash`, `mbstring`, `openssl`, `pcre`, `pdo`, `session`, `tokenizer`, `xml` oraz `pdo_sqlite` albo `pdo_mysql`. Domyślna instalacja korzysta z SQLite; MySQL/MariaDB ustawia się w `.env` przed uruchomieniem instalatora. Testy PHPUnit wymagają dodatkowo `xmlwriter` i SQLite.

Katalogiem publicznym serwera musi być **`public/`**. Pliki `.env`, `vendor/`, `storage/` i baza nie mogą być dostępne przez WWW. Nie wgrywaj całego projektu do publicznego katalogu strony bez odpowiedniego rozdzielenia.

## Praca nad kodem

```sh
composer install
php vendor/bin/phpunit --no-progress
node tests/appearance.mjs
python tools/verify_source.py
```

Testy należy uruchamiać w osobnej kopii, bez konfiguracji i bazy czynnego forum. [Dokumentacja dla twórców](docs/DEVELOPMENT.md) opisuje budowanie paczki.

[Konfiguracja opcjonalnego Asystenta AI z lokalnym modelem Ollama](docs/FORUM_ASSISTANT.md).

Kod projektu: MIT, © 2026 Swir. Zależności mają własne licencje — patrz [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

---

**English:** WojteX 0.1.0 is the first stable release of the self-hosted forum with Polish and English interfaces. Download the installer ZIP for bundled PHP dependencies. Start with the [English installation guide](docs/QUICKSTART_EN.md).
