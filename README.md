# Vlastní ManyChat zdarma

Někdo ti pod Instagram nebo Facebook příspěvek napíše slovo (třeba BOT) a bot mu sám pošle do zpráv odkaz. Funguje to jako ManyChat, jen neplatíš žádný měsíční poplatek a všechno máš u sebe.

- jeden soubor `bot.js`, žádné balíčky, stačí Node 18+
- slova a odkazy nastavuješ v `rules.json`
- funguje na Instagramu i Facebooku přes oficiální API od Mety

## Nejrychlejší cesta: ať to nastaví Claude

Otevři Claude Code (nebo Claude s přístupem k prohlížeči), zkopíruj mu celý obsah souboru [PROMPT.md](PROMPT.md) a jdi krok za krokem s ním. Přihlášení a potvrzení oprávnění klikáš ty, zbytek udělá on.

## Ruční postup ve zkratce

1. **Meta appka:** na developers.facebook.com vytvoř appku typu Business, přidej Instagram (zprávy a komentáře) a Messenger. Potřebuješ profesionální Instagram propojený s Facebook stránkou.
2. **Token:** v Graph API Exploreru vygeneruj token s oprávněními `instagram_basic`, `instagram_manage_comments`, `instagram_manage_messages`, `pages_show_list`, `pages_messaging`, `pages_read_engagement`, `pages_manage_metadata`, `pages_read_user_content`, `pages_manage_engagement`. Pak ho vyměň za trvalý token stránky (postup je v PROMPT.md).
3. **Hosting:** nahraj repozitář na jakýkoli Node hosting (Render, Railway, vlastní server) a nastav proměnné podle `.env.example`.
4. **Webhook:** v Meta appce nastav URL `https://tvoje-adresa/webhook`, stejný `VERIFY_TOKEN` a odebírej `comments` (Instagram) a `feed` (stránka).
5. **Pravidla:** v `rules.json` nastav slovo, zprávu a odkaz. `posts` prázdné = funguje pod všemi příspěvky, nebo tam dej ID konkrétních příspěvků.
6. **Test:** `node bot.js --test` zkontroluje rozpoznání slov, pak si sám okomentuj příspěvek.

## Pravidla v rules.json

```json
{
  "keyword": "BOT",
  "posts": [],
  "message": "Ahoj, tady je návod:",
  "link": "https://tvuj-web.cz/navod",
  "public_reply": "Poslal jsem ti to do zpráv"
}
```

Velikost písmen ani diakritika nehraje roli, slovo musí být celé („robot“ nespustí BOT).

## Chceš víc?

Tohle je základní verze. Ta moje navíc sbírá e-maily, sama napíše návod ke každému novému videu a lidem ve zprávách odpovídá přes AI.

Přesně takové nástroje si s AI stavíme v mojí komunitě AI Automatizace CZ/SK. Najdeš tam hotové šablony, postupy krok za krokem a když se něco zasekne, napíšeš přímo mně.

Připoj se tady: https://www.skool.com/ai-automatizace-czsk-1552/about
