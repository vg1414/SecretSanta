# Changelog

## 2026-12-02
- Första versionen: namnlappar, PIN-inloggning, animerad dragning (säck, karusell, paket, konfetti, klockspel), uppdragskort, infoskyltar, snö och ljusslinga.
- Admin-sida för lottning med undantag och krypterade resultat.
- Demodata (alla koder 1234).

## 2026-12-02 (säkerhetsfix)
- Krypterade resultat fylls nu ut till fast längd. Tidigare avslöjade längden hur långt mottagarens namn var. **En lottning gjord före fixen måste göras om.**
- Versionsnummer på skriptfilerna så att webbläsare hämtar den nya koden.

## 2026-12-02 (riktig lottning)
- Den riktiga lottningen för 10 deltagare är uppladdad (ersätter demon). Budget, datum och plats är ifyllda.

## 2026-12-02 (notiser)
- Push via ntfy till Davids mobil när någon loggar in och varje gång någon öppnar sitt paket. Bara namn skickas, aldrig resultat.

## 2026-12-23 (gissningslek)
- Ny sida `gissa.html`: gissa vem som gav varje julklapp, lås in, skriv facitkoden och se klapparna öppnas en i taget. Visar antal rätt och vem som gav till vem.
- Facit fylls i för hand och delas som en kod på 6 tecken eller en länk. Ingen server.
- Facit kan även hämtas med lottningens koder, utan att paren visas. En kod får saknas.

## 2026-12-23 (delning)
- Bild, rubrik och text visas när länken till gissningsleken delas (WhatsApp, iMessage, Messenger).
