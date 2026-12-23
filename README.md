# 🎅 Hemliga Tomten

En julig Secret Santa-sida i tomteverkstadsstil, för cirka 8–15 personer. Var och en trycker på sin namnlapp, skriver sin PIN-kod och får se en animerad lottning. Där visas vem man ska ge en julklapp till.

**Sidan:** https://vg1414.github.io/SecretSanta/
**Admin:** https://vg1414.github.io/SecretSanta/admin.html

## Funktioner
- **Namnlappar** som hänger och gungar på väggen. Tryck på din egen för att logga in.
- **PIN-ark** som glider upp nerifrån. Det går att svepa ner eller trycka utanför för att stänga det.
- **Dragningsshow:** säcken skakar, namnlapparna flyger ut och snurrar i en 3D-karusell och vänds sedan. En lapp väljs och sjunker ner i ett paket. Locket faller på och rosetten ritas fram. Man trycker på paketet, det skakar och locket flyger av. Konfetti, ljusstrålar och klockspel följer, och namnet stiger upp.
- **Uppdragskort** med vaxsigill efter dragningen. Nästa gång man loggar in visas kortet direkt, men animationen kan spelas upp igen.
- **Infoskyltar:** budget, datum, plats och ett valfritt meddelande.
- **Atmosfär:** snöfall, en blinkande ljusslinga, en gungande träskylt och ljud som skapas direkt i webbläsaren (kan stängas av med 🔔).
- **Push till Davids mobil (ntfy):** en notis när någon loggar in och varje gång någon öppnar sitt paket. Bara namnet skickas, aldrig vem man fått. Ämnet står i `index.html` och i KONTON.md. Inga notiser skickas i demoläge.
- **Undantag:** par som inte får dra varandra. Man kan också välja att inga två personer får varandra.

## Gissningsleken: Vem gav vad?
`gissa.html` är en egen sida där var och en gissar på sin mobil vem som gav varje julklapp.
1. Välj vem du är, tryck på ett paket och välj givare. Din egen klapp hänger du på Jag, den räknas inte.
2. Lås in gissningarna.
3. När alla klappar är öppnade trycker en person på **Fyll i facit** och får en kod på 6 tecken och en länk.
4. Alla skriver koden (eller öppnar länken). Klapparna öppnas en i taget, och sedan visas antal rätt, vem som gav till vem och trådar mellan namnen.

Facit kan också hämtas med koderna från lottningen (Fyll i facit → Hämta facit med koder). Det räcker med alla koder utom en, och paren visas inte för den som skriver in dem. Koderna sparas bara i den webbläsaren. Kräver https.

Ingen server: gissningarna sparas bara i den egna webbläsaren. Facitkoden är ordningen på givarna packad i 30 bitar, varav 8 är en kontrollsumma som fångar felskrivningar. Kommer facit före inlåsningen sparas koden, men inget avslöjas. Namnen läses ur `data.js` (koden klarar högst 10 personer).

## Så fungerar det (ingen server)
1. Öppna `admin.html`, fyll i info och deltagare och tryck **Gör lottningen**.
2. Admin-sidan lottar och ger varje person en 4-siffrig PIN-kod. Varje persons resultat krypteras (AES-GCM med en nyckel som tas fram ur PIN + namn med PBKDF2 i 300 000 varv).
3. Du får ladda ner `data.js` och en lista med koder. **Ingen ser vem som fått vem, inte ens du.**
4. Ersätt `data.js` i repot och pusha. Skicka var och en sin kod.
5. Behöver budget, datum eller plats ändras efteråt kan admin-sidan göra en ny `data.js` med samma lottning ("Ändra bara infon").

### Säkerhet, ärligt sagt
Det här räcker gott för en kompisgrupp. Men den som har allas koder (du) kan logga in som någon annan. Och den som verkligen vill kan i teorin prova alla 10 000 koder mot sin egen dator (det tar en stund på grund av PBKDF2).

## Filer
| Fil | Vad |
|---|---|
| `index.html` | Själva sidan |
| `gissa.html`, `gissa.css`, `gissa.js` | Gissningsleken |
| `bilder/gissa-dela.jpg` | Bilden som visas när länken till gissningsleken delas (ritas av `verktyg/skapa-delningsbild.js`) |
| `admin.html` | Lottning och koder |
| `santa-crypto.js` | Kryptering och lottningsalgoritm (delas av båda) |
| `data.js` | Krypterade resultat. Just nu en **demo** där alla koder är 1234 |
| `verktyg/skapa-demo.js` | Skapar demo-`data.js` (`node verktyg/skapa-demo.js`) |

Made by: David Hefner
