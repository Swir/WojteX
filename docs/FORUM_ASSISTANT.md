# Asystent AI WojteX

Wejdź w **Administracja → Asystent AI**. Zakładka pokazuje publiczne tematy najdłużej czekające na odpowiedź oraz niedawno aktywne dyskusje. Przy skonfigurowanym modelu wybierz **Do analizy** obok tematu, aby przenieść go do formularza. Użyj **Szukaj tematu po tytule lub linku**, aby znaleźć też starszy wątek. Możesz wkleić link do tematu lub jego wpisu na tym forum. Z menu moderacji publicznego wątku możesz otworzyć Asystenta z wybranym tematem. Przycisk **Analizuj wpis** otwiera Asystenta z wybranym wpisem i pozwala rozpocząć analizę po zatwierdzeniu formularza.

Wybierz **Publiczny dział** i kliknij **Zastosuj filtr**, aby ograniczyć liczniki, kolejki, wyszukiwanie po tytule, raport i odpowiedzi AI do tego działu. Zestawienie obejmuje wątki należące bezpośrednio do wybranego działu. Przy zmianie filtra tekst pytania pozostaje w edytorze, więc możesz zadać je ponownie dla nowego działu. Kopiowany raport i odpowiedź zawierają nazwę wybranego działu.

W kolejce tematów bez odpowiedzi użyj **Pokaż więcej**, aby dołączyć kolejne wątki w kolejności od najstarszego. Przycisk działa również wtedy, gdy model jest wyłączony.

**Przegląd publicznego forum** porównuje liczbę nowych tematów i odpowiedzi z ostatnich siedmiu dni z poprzednimi siedmioma dniami. Pokazuje też bieżącą liczbę otwartych tematów bez odpowiedzi. Licznik odpowiedzi uwzględnia wszystkie wpisy po wpisie otwierającym wątek, także w starszych dyskusjach. Przycisk **Przygotuj raport AI** wysyła te liczby oraz identyfikatory, tytuły i daty założenia maksymalnie ośmiu najstarszych tematów z kolejki. Raport może wskazać do trzech tematów do sprawdzenia wraz z uzasadnieniem. Kliknij tytuł w raporcie, aby wybrać dyskusję do analizy.

Przycisk **Kopiuj raport** kopiuje liczniki, podsumowanie i uzasadnienia wraz z bezpośrednimi linkami do dyskusji. Jeśli przeglądarka blokuje dostęp do schowka, WojteX zaznaczy tekst raportu do ręcznego skopiowania.

W sekcji **Zapytaj o forum** możesz zapytać własnymi słowami lub wstawić gotowe pytanie i edytować je przed wysłaniem. Model otrzymuje pytanie, liczniki aktywności oraz identyfikatory, tytuły i daty maksymalnie ośmiu tematów z każdej kolejki. Pod odpowiedzią możesz otworzyć wskazaną dyskusję lub wybrać ją do szczegółowej analizy. Odpowiedź pozostaje w otwartej zakładce do czasu przejścia dalej lub odświeżenia strony.

Przycisk **Kopiuj odpowiedź** kopiuje pytanie, odpowiedź i bezpośrednie linki do przywołanych dyskusji. Przy zablokowanym schowku WojteX zaznaczy tekst do skopiowania ręcznie.

Po podłączeniu lokalnego modelu przycisk **Przeanalizuj** prosi o streszczenie, uzasadnienie i opcjonalny szkic odpowiedzi. Model otrzymuje pierwszy wpis i maksymalnie pięć odpowiedzi, do 720 znaków z każdego wpisu. Próbka zwykle obejmuje najnowsze odpowiedzi. Jeśli wybierzesz wątek przez link do starszego wpisu, ten wpis zajmie miejsce jednej z najnowszych odpowiedzi. Kliknij **Wybierz cały wątek**, aby wrócić do standardowej próbki. W sekcji **Fragmenty użyte w analizie** możesz zobaczyć przekazany tekst i otworzyć każdy wpis źródłowy. Przycisk **Użyj w odpowiedzi** dopisuje tekst do szkicu w tej przeglądarce i otwiera edytor. Tekst można też skopiować.

Jeśli Asystent proponuje przypięcie lub zamknięcie wątku, administrator może obejrzeć źródłową dyskusję i zatwierdzić zmianę. WojteX wykonuje zatwierdzoną zmianę przez standardową moderację i zapisuje ją w historii działań.

## Konfiguracja na serwerze

1. Uruchom Ollamę na tej samej maszynie co PHP. Ustaw dla procesu Ollamy `OLLAMA_HOST=127.0.0.1:11434` i `OLLAMA_NO_CLOUD=1`. [Konfiguracja Ollamy](https://docs.ollama.com/faq#how-do-i-disable-ollamas-cloud-features)
2. Pobierz lokalny model, na przykład poleceniem `ollama pull qwen2.5:3b`. [Katalog Qwen2.5](https://ollama.com/library/qwen2.5)
3. W pliku `.env` instalacji WojteX wpisz nazwę pobranego modelu. Jeśli używasz pamięci podręcznej konfiguracji Laravel, wykonaj potem `php artisan config:clear`.

```dotenv
WOJTEX_AI_MODEL=qwen2.5:3b
WOJTEX_AI_PORT=11434
WOJTEX_AI_TIMEOUT=25
```

W zakładce Asystenta kliknij **Sprawdź połączenie z Ollamą**. Test odczytuje listę modeli, dzięki czemu odróżnia problem z połączeniem od braku wybranego modelu. [Lista modeli Ollamy](https://docs.ollama.com/api/tags)

Zakładka, liczniki i kolejki działają przy pustym `WOJTEX_AI_MODEL`. Pytania, raport i analiza tematu wymagają działającej Ollamy i pobranego modelu. Przy wolniejszym sprzęcie dostosuj limit odpowiedzi do czasu, jaki serwer WWW może czekać na PHP. PHP łączy się z modelem przez adres pętli zwrotnej. Treść wpisów trafia do modelu podczas analizy wybranego publicznego tematu.
