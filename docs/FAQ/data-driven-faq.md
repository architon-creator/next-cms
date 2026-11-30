# Data-driven FAQ (groups → categories → questions)

> Replaces the "copy the same slices onto every FAQ page" approach described in [faq-system.md](./faq-system.md). That doc is still the reference for the old slice-based design.

## The problem it solves

Before, the FAQ sidebar and footer were **12 `FaqQuestionList` slices pasted onto every FAQ page**, and each link was a typed-in text string like `/payment`.

Scenario: the business adds a new category, "Pets on board".

- **Before:** an editor opens every FAQ page (3 today, 40+ eventually), adds 2 slices to each, and types the link by hand. Miss one page and its sidebar is out of date. Mistype a link and nobody notices until a customer hits a dead end.
- **Now:** an editor creates one `faq_category` document. Every FAQ page shows it in its sidebar, footer and the `/faq` hub immediately.

## The content model

Three Prismic custom types that point at each other:

```
faq_group      "About Reservations"                      (6 of these)
   ▲
   │  group (link)
faq_category   "Payment"  → /payment                     (32 of these)
   ▲
   │  category (link)
faq_question   "What payment methods are accepted?"      (one per question)
```

| Type           | Key fields                                                                                  |
| -------------- | ------------------------------------------------------------------------------------------- |
| `faq_group`    | `title`, `sort_order`                                                                       |
| `faq_category` | `uid` (the URL), `title`, `group` (link), `sort_order`, optional `target_page`, meta fields |
| `faq_question` | `uid` (the URL), `question`, `answer`, `category` (link), `sort_order`, meta fields         |

`group` and `category` are **Prismic link fields**, not typed text. Prismic warns you if you try to delete a document something still points to, so links can't silently break.

## What each page is made of

| URL                         | Document used                          | Page shows                                        |
| --------------------------- | -------------------------------------- | ------------------------------------------------- |
| `/faq`                      | `content_page` + `faq_directory` slice | All groups with their category links              |
| `/payment`                  | `faq_category`                         | The category's questions                          |
| `/where-does-zipair-fly-to` | `faq_question`                         | The answer, plus a switcher for sibling questions |

The sidebar and footer are not stored on any page. They are built from the groups and categories every time, by [`packages/cms/src/faq/`](../../packages/cms/src/faq/).

## Rules worth knowing

- **Which group is open in the sidebar** is worked out from the page being viewed (its category's group). Nobody sets a "current" flag by hand any more.
- **A category appears as a link only if it has questions** (or a `target_page`). An empty category shows as plain text, so there are no dead `#` links.
- **A question gets its own page only once it has an answer.** Questions without answers (the Payment ones today) are listed but not clickable.
- **`target_page`** lets a category point at an existing hand-built page instead. "Special Assistance" uses it to open `/special-assistance`.
- **Order** comes from `sort_order` (lower first). Leave it empty and the item goes last.
- **UIDs share one URL space** with the rest of the site. Don't use a UID the app already owns: `booking` is served by the booking app (that's why the category is `booking-faq`), and `check-in` / `special-assistance` are existing content pages (hence `check-in-faq` / `special-assistance-faq`).
- **Lookup order** for `/<uid>`: `faq_category` → `faq_question` → `content_page`. So an old hand-built `content_page` with the same UID as a FAQ document is simply ignored; delete it from the Prismic dashboard when convenient.

## Adding content (editor steps)

1. **New category:** create a `faq_category`, give it a UID, title and group. It shows up everywhere.
2. **New question:** create a `faq_question`, pick its category, write the answer. It appears in the category's list and in the sibling switcher.
3. **Reorder:** change `sort_order`.

## Code map

| File                                                                             | Job                                                          |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| [`faq/data.ts`](../../packages/cms/src/faq/data.ts)                              | Fetches the three types once per request, builds nav + pages |
| [`faq/FaqNav.tsx`](../../packages/cms/src/faq/FaqNav.tsx)                        | Sidebar accordion and footer grid                            |
| [`faq/FaqQuestionSwap.tsx`](../../packages/cms/src/faq/FaqQuestionSwap.tsx)      | Client-side answer switcher (updates the URL, no reload)     |
| [`faq/FaqPages.tsx`](../../packages/cms/src/faq/FaqPages.tsx)                    | Shared layout + the category and question pages              |
| [`slices/FaqDirectory`](../../packages/cms/src/slices/FaqDirectory/index.tsx)    | The `/faq` hub listing                                       |
| [`app/[locale]/[uid]/page.tsx`](../../apps/frontend/app/[locale]/[uid]/page.tsx) | Tries FAQ documents, then `content_page`                     |

## What became unused

`FaqQuestionList`'s `accordion`, `footer_grid` and `grid` variations and `FaqAnswerSwap` are no longer used by any FAQ page. They are left in place (other pages could still use them); remove them in a later cleanup.
