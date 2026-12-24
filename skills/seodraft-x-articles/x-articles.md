# X Articles, for the person writing the draft

You send Markdown to `save_x_draft`. seodraft turns it into the `content_state` X stores. You do not build that object yourself. This file is what the conversion keeps, drops or flattens, and what a draft on X can hold.

A real draft was created on 2026-12-05 through X's own tool `article_create_draft`, which calls `POST /2/articles/draft`. It was accepted on the first call. The response body was `data.id` and `data.title` only. The draft is listed under X Articles drafts, and the table and the link rendered. That call used X's own tool, and a third-party OAuth2 token calling the same endpoint is ⚠. It is the first check once seodraft has its own X app. Rows below marked **verified** were in that draft. Rows marked **⚠** were not.

The keys and the casing of `content_state` (`blocks`, `inline_style_ranges`, `entity_ranges`, `entities`, lowercase `bold`) are the shape that tool's schema describes. The exact request body of the 2026-12-05 draft was not kept. Treat every key as ⚠ until a third-party OAuth app accepts the same body. See [spike-payload.md](spike-payload.md).

## Length

Plan for a cap of 10,000 characters. `length.used` is counted on the text X will receive. The Markdown source can be longer, up to 20,000 characters. Whether the cap is the whole article or a single block, and what "weighted" counts, is ⚠. `save_x_draft` with `dryRun: true` returns `length.used` and `length.limit`. Stay under the limit. A refusal is `x-article-too-long`.

## Headings

The 2026-12-05 draft accepted `header-one` and `header-two`, and both rendered. Whether those are the only heading levels X stores is ⚠. The article title is a separate field, so the body does not repeat it as a heading.

| Markdown | Block X stores | State |
| --- | --- | --- |
| `##` | `header-one` | **verified** that `header-one` is accepted and renders |
| `###` and deeper | `header-two` | **verified** that `header-two` is accepted and renders. Flattening a deeper heading is ⚠ in the UI; the tool reports `heading-flattened` |

Use `##` for the format's main sections and `###` only when a section has parts. A `#` in the body is stored as `header-one` and reported as `heading-flattened`.

## Blocks and marks

| Markdown | What X gets | State |
| --- | --- | --- |
| A paragraph | `unstyled`, one block. A soft line break inside it becomes a space | ⚠ as a conversion; plain paragraphs were not called out separately from the draft that rendered |
| `-` item | `unordered-list-item` | **verified** |
| `1.` item | `ordered-list-item` | **verified** |
| A nested list | Flattened to one level. The tool reports `list-flattened` | ⚠ |
| `>` | `blockquote` | **verified** |
| `**text**` | inline style `bold` | **verified** |
| `*text*` | inline style `italic` | **verified** |
| `~~text~~` | inline style `strikethrough` | ⚠ |
| `` `code` `` | The backticks stay as characters. An inline code style is ⚠ | ⚠ |
| `[label](https://…)` | a `link` entity | **verified** (a link rendered) |
| `[label](/path)` | Resolved against the workspace site URL. With no site URL, the label stays and the tool reports `link-dropped` | ⚠ |
| A fenced code block | `atomic` block, entity `markdown`, the fence in `data.markdown` | ⚠ |
| A table | `atomic` block, entity `markdown`, the table as GFM inside that entity | **verified** (a GFM table rendered). A dedicated table entity is ⚠ |
| `---` | `atomic` block, entity `divider` | ⚠ |
| A line that is only an X post URL | `atomic` block, entity `post`, with `post_id` | ⚠ |
| `![alt](https://…)` or `![alt](image:slot-N)` alone on its line | Dropped. The draft carries no image block. The reply says the person adds images and the cover in X | by design |

seodraft does not upload images or a cover. The person adds both in the X draft before publishing.

The text of an `atomic` block is a single space. ⚠ That space was not confirmed in the API response; the draft rendered. Offsets inside `entity_ranges` and `inline_style_ranges` are the tool's problem. Whether X counts UTF-16 units or code points is ⚠.

## What is not a field

`tldr` and `faqs` on the blog article have nowhere to go as their own fields. When the format opens with a summary, write that summary as a `blockquote` in the body. When it asks for questions and answers, write headings and paragraphs. `get_post` already returns the blog article's `tldr` and `faqs` so you can reuse the facts.

## Where the draft goes

Verified on 2026-12-05: the draft appears in X Articles drafts for the account that created it. A stable URL for one draft was not recorded. Tell the person to open X Articles drafts. They publish from X.

## Reach

Impressions in the format sample move with the size of the account. Say which format you used and why it fits the article. Promise no number of views.
