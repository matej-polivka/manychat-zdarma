Zkopíruj celý text níže do Claude Code.

---

Chci si postavit vlastní ManyChat zdarma podle repozitáře https://github.com/matej-polivka/manychat-zdarma . Někdo napíše pod můj Instagram nebo Facebook příspěvek klíčové slovo a bot mu pošle do zpráv odkaz. Proveď mě tím krok za krokem. Pravidla:

- Dělej co nejvíc sám (terminál, prohlížeč, pokud k němu máš přístup). Přihlášení, hesla, platby a potvrzovací okna Facebooku nech na mně a řekni mi přesně, kam kliknout.
- Po každém kroku ověř, že funguje, než půjdeš dál.
- Tokeny a App secret nikdy nevypisuj do chatu, ukládej je rovnou do `.env` nebo do proměnných hostingu. `.env` nesmí na GitHub.
- Na začátku se mě zeptej: jaký Instagram účet, jakou Facebook stránku, jaké klíčové slovo, jakou zprávu a odkaz, a jestli mám vlastní server, nebo chci hosting zdarma (Render).

Postup:

1. **Kontrola účtu:** Instagram musí být profesionální (tvůrce nebo firma) a propojený s Facebook stránkou. Když není, vysvětli mi, jak to v aplikaci přepnout.
2. **Repozitář:** naklonuj ho (nebo mi pomoz udělat fork na můj GitHub, pokud chci hosting z GitHubu). Spusť `node bot.js --test`.
3. **Meta appka:** na developers.facebook.com/apps vytvoř se mnou appku (typ Business). Přidej use case pro Instagram (zprávy a komentáře) a Messenger. Do rolí appky musím být admin.
4. **Token:** v Graph API Exploreru (developers.facebook.com/tools/explorer) vyber appku, Get User Access Token a oprávnění `instagram_basic, instagram_manage_comments, instagram_manage_messages, pages_show_list, pages_messaging, pages_read_engagement, pages_manage_metadata, pages_read_user_content, pages_manage_engagement`. Vygeneruju ho a zkopíruju do schránky. Pak v terminálu (bez vypisování tokenu):
   - vyměň ho za dlouhodobý: `GET https://graph.facebook.com/v21.0/oauth/access_token?grant_type=fb_exchange_token&client_id=APP_ID&client_secret=APP_SECRET&fb_exchange_token=TOKEN`
   - z něj vezmi trvalý token stránky: `GET /{PAGE_ID}?fields=access_token` (když `/me/accounts` vrátí prázdno, tohle funguje i tak)
   - ID Instagramu: `GET /{PAGE_ID}?fields=instagram_business_account`
   - ověř přes `debug_token`, že token je typu PAGE a nevyprší (expires 0)
5. **.env:** vyplň podle `.env.example`. VERIFY_TOKEN vymysli náhodný.
6. **rules.json:** nastav moje slovo, zprávu a odkaz.
7. **Hosting:** buď můj server (systemd služba, HTTPS přes nginx a Let's Encrypt), nebo Render (Web Service z mého GitHubu, start `node bot.js`, proměnné z .env vlož do Environment). Bezplatný Render po čase usne a první odpověď pak trvá déle, to je v pohodě.
8. **Webhook:** v Meta appce nastav Callback URL `https://ADRESA/webhook` a stejný Verify token. U Instagramu zapni odběr `comments`, u stránky `feed`. Pak stránku k appce přihlas: `POST /{PAGE_ID}/subscribed_apps?subscribed_fields=feed&access_token=PAGE_TOKEN`.
9. **Test:** okomentuju svůj příspěvek z jiného účtu klíčovým slovem. Sleduj logy hostingu, dokud nepřijde zpráva. Když ne, zjisti proč (webhook, oprávnění, podpis, token) a oprav to.
10. Na konci mi shrň, co kde běží a jak přidám další slovo.

Appka v režimu vývoje funguje pro můj vlastní účet a stránku. Když bude zprávy posílat cizím lidem, ověř se mnou v Meta appce, jestli je potřeba přepnout ji do režimu Live.
