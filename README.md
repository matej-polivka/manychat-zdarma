# Vlastní ManyChat zdarma

Někdo ti pod Instagram nebo Facebook příspěvek napíše slovo (třeba BOT) a bot mu sám pošle do zpráv odkaz. Stejně jako ManyChat, jen bez měsíčního poplatku a pod tvou kontrolou.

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

## Co tahle verze neumí

Tohle je základ, který prostě funguje. Moje vlastní verze navíc sbírá e-maily, sama píše návody ke každému novému videu, odpovídá na zprávy přes AI a dohání komentáře, které Meta nepošle.

**Jak takové systémy stavím krok za krokem, se ukazuje v mé AI komunitě:** https://www.skool.com/ai-automatizace-czsk-1552/about

Tam jsou šablony, postupy a přímý přístup ke mně, když se něco zasekne.
