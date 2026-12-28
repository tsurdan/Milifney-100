# חדשות מלפני מאה: קובץ הסבר לסשנים של Claude

אתר Jekyll (milifney100.com, GitHub Pages) שמפרסם ידיעות אמיתיות מהעיתונות העברית של לפני מאה שנה כאילו קרו היום. הריפו ציבורי: לא לכתוב בו סודות, מיילים של מנהלים או מידע אישי. ההוראות המפורטות נמצאות ב-`README.md`; כאן רק מה שצריך כדי לא לטעות.

## הרעיון, וכללי הכתיבה

- הכול נכתב **בהווה, מתוך 1926**: בלי חוכמה בדיעבד, בלי "לימים" בידיעות. (תיאורי הדמויות במשחק הם היוצא מן הכלל.)
- הקהל ישראלי. עברית טבעית, קצרה, עם קריצה. בלי קלישאות ובלי ניסוחים שנשמעים מתורגמים.
- שם הקובץ ב-`_posts/` הוא התאריך האמיתי של הפרסום (`2026-05-25-<tweet id>.md`), ו-`date` שבתוכו הוא מאה שנה קודם. הכתובת באתר: `/1926/05/25/<id>/`.

## איך ידיעה מגיעה לאתר

1. Worker של Cloudflare (`newsletter-worker/`, cron כל 10 דקות) מפעיל את `fetch-tweets.yml`.
2. `scripts/fetch_tweets.py` יוצר פוסט מכל ציוץ; `gemini_tagging.py` ו-`post_enrichment.py` מוסיפים תגיות, תקציר (`standfirst`), כותרת SEO וישויות. התקצירים נכתבים אוטומטית, ויש בהם לפעמים טעויות: **העובדות הן בגוף הידיעה**.
3. `generate_site_data.py` בונה דפי תאריך, נושאים, סיפורים ו-`related.json`. משם יוצאים גם טלגרם, אינסטגרם, Make ו-IndexNow.
4. `/admin/` (`admin.html`) שולח ל-Worker, שכותב בקשה ל-`_admin_inbox/` ומפעיל את `admin-post.yml` (`admin_apply.py`).

קבצים שנוצרים אוטומטית, ולא עורכים ביד: `date-pages/`, `topics/`, `stories/`, `tags/`, `_data/entity_index.yml`, `related.json`, `story_*.yml`, `game/<id>.html`, `game/all/`, `assets/game/share/`. כל הוורקפלואים שדוחפים חולקים `concurrency: site-update`.

## המשחק (`/game/`)

- עדיין לא מקושר מהאתר: `game_public: false` ב-`_config.yml`.
- `assets/game/game.js`: חוקים, מסכים ותמונת השיתוף. אותו קובץ נטען גם ב-Node (`check_game.js`) ובמסך הניהול (`window.GameRules`).
- 12 שאלות עם ניקוד (4 קלות, 4 בינוניות, 4 קשות), מסך מעבר, ואז 3 אישיות. סיבוב מושלם הוא תמיד 1,000.
- `_data/game_questions.yml`: התשובה הראשונה היא הנכונה. הכללים בראש הקובץ. שאלה טובה אפשר לפתור בהיגיון; לא שינון, לא מספרים, ולא "1926 או 2026" שאין דרך לדעת.
- עיצוב הכרטיס נמצא **בארבעה מקומות** שחייבים להישאר זהים: `.card` ב-`game.css`, `picture()` ב-`game.js`, `game-result.html` ו-`share_pages.py`. הצבעים מ-`_data/game_colors.yml`, הדוגמאות מ-`assets/game/backs/`.
- דמות חדשה דורשת פיסול ב-`scripts/game_art/` ורינדור עם `bpy`. צבע, טקסט ואופי אפשר לשנות בלי זה.
- `off: true` מסתיר דמות או שאלה מהמשחק. לא למחוק דמויות: קישורים ששותפו מפנים אליהן.
- `keyOf(text)` מזהה שאלה בסטטיסטיקות, ונמצא גם ב-`game.js` וגם ב-`newsletter-worker/src/game.js`. שינוי באחד מחייב שינוי בשני (יש טסט).
- כללי התקינות נמצאים גם ב-`check_game.js` וגם ב-`newsletter-worker/src/game.js`.

## בדיקות

| מה | איך |
|---|---|
| המשחק | `jekyll build`, ואז `node scripts/check_game.js [תיקיית האתר]` |
| ה-Worker | `npm test` בתוך `newsletter-worker/` |
| חפצים שמסתירים טקסט בכרטיס | `python scripts/check_card.py` |
| תמונות השיתוף | `python scripts/game_art/share_pages.py` (`--all` אחרי אמנות חדשה) |

בנייה מלאה אורכת 3 עד 4 דקות, כמעט הכול בגלל `post.html`. לתצוגה מהירה: להעתיק את המקור לתיקייה זמנית, להחליף שם את `_layouts/post.html` ב-`{{ content }}`, ולבנות משם (כ-15 שניות).

ב-Windows: קבצים עם עברית לקרוא ולכתוב ב-UTF-8 במפורש, ולהריץ Python עם `PYTHONIOENCODING=utf-8`.

## לא לעשות בלי אישור

commit, push, פריסה של ה-Worker (`wrangler deploy`), שינוי סודות, הפעלת וורקפלואים או שליחת ניוזלטר.
