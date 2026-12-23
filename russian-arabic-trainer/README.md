# Linguobyte Content API — Russian/Arabic trainer demo

This standalone JavaScript widget fetches exercises directly from the **same Content API used by Quest's admin-panel demo**. It has no embedded vocabulary or exercise data, no additional database, no account system, no persistence, and no answer grading or check requests. It uses two GET calls: `/v1/courses` and `/v1/courses/{course}/lessons/{lesson}`. The latter's nested, final, and unlinked exercises are collected in Quest's order.

## Russian / Arabic embedding snippet

```html
<script src="https://cdn.jsdelivr.net/gh/nianatazzi/test@2567e2d8418406b58d90178753063c8ae0740adb/russian-arabic-trainer/trainer.js"
        data-course="basic_ru" data-lesson="1" data-lang="ar"></script>
```

The widget requests a public, narrowly scoped demo key at runtime. A publicly shareable key may alternatively be supplied via a `data-key` attribute. Do not put a partner/private/admin key in browser code. Change `data-lesson` for another lesson.

## Existing Quest French sample (technical demonstration)

```html
<script src="https://cdn.jsdelivr.net/gh/nianatazzi/test@2567e2d8418406b58d90178753063c8ae0740adb/russian-arabic-trainer/trainer.js" data-demo="quest"></script>
```

This explicit mode uses the intentionally published French evaluation key and does not masquerade as Russian/Arabic content.

## Current limitations

The locally inspected Content API accepts `ui_lang=ru,en,fr,es`, not `ar`. Arabic mode requests `ui_lang=ru&raw=true`, selects Arabic fields and skips exercises without Arabic content. It requires a demo key scoped to `basic_ru` and actual Arabic content in the API. Neither was provisioned or verified live; the existing demo key is documented for `basic_fr`, lessons 1–3. No changes were made to production Firebase, admin-panel code or GetCourse.

All graded exercise interactions are ungraded in this prototype, including voice translation (read the prompt aloud; no recording). No results or keys are stored. No local dataset fallback is used. Network/authorization errors appear rather than showing substitute words.

`embed.html` is the minimal standalone loader. Locally, syntax and mock API smoke tests passed. Live Content API and CDN availability could not be verified from the restricted execution environment. The GitHub JS file was retrieved from its exact commit and verified.
