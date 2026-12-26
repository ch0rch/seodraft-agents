# Spike payload, 2026-12-05

The draft that rendered was created with X's own tool `article_create_draft`. The exact request body was not kept. A third-party OAuth2 token calling `POST /2/articles/draft` is ⚠, and it is the first end-to-end check once seodraft has an X app.

The tool's schema, which is ⚠ until that check accepts it, describes this shape. Styles are lowercase. Entity keys in `entities` are strings. Entity keys inside `entity_ranges` are integers.

```json
{
  "title": "A title",
  "content_state": {
    "blocks": [
      {
        "key": "b0",
        "text": "A bold link",
        "type": "unstyled",
        "inline_style_ranges": [{ "offset": 2, "length": 4, "style": "bold" }],
        "entity_ranges": [{ "offset": 2, "length": 4, "key": 0 }]
      }
    ],
    "entities": [
      {
        "key": "0",
        "value": {
          "type": "link",
          "mutability": "mutable",
          "data": { "url": "https://example.com" }
        }
      }
    ]
  }
}
```

Entity `type` values the schema names: `post`, `link`, `image`, `emoji`, `markdown`, `divider`, `latex`. ⚠ Which of those a third-party token may send is unverified. The 2026-12-05 draft exercised `header-one`, `header-two`, `bold`, `italic`, `link`, `unordered-list-item`, `ordered-list-item`, `blockquote`, and `markdown` holding a GFM table.

seodraft does not send `cover_media` or image blocks. The person adds images and the cover in X.
