# Task areas

Every task carries one area from this closed list, and a `method` in free text that says how the work was done. The area says what kind of work it is; the method names the tool or the technique.

| Area | The work | Examples |
| --- | --- | --- |
| `audit` | Reading the site or a page to find what fails | A page audit of the pricing page; a crawl of the blog |
| `technical` | Crawling, indexing, performance, redirects, sitemaps, robots, hreflang, images | 301s for retired pages; hreflang between two languages; a sitemap that lists noindex pages |
| `schema` | Structured data | Product and Offer on the pricing pages; FAQ markup on a guide |
| `content` | Pages that are not an article of the workspace: reoptimize, fix, create a landing page | Rewrite the meta descriptions of the category pages; a new landing page |
| `strategy` | Plan, architecture, comparison pages, programmatic SEO | A comparison page against a competitor; a template for city pages |
| `geo` | Visibility in AI answers and readiness for agents | An llms.txt; letting AI crawlers read the docs |
| `links` | Inbound links and the site's internal linking | Links from the guides to the pricing page; a backlink gap |
| `local` | Local business: profile, citations, reviews, maps | The business profile's categories; citations with the wrong address |
| `commerce` | A shop: product, catalog, marketplaces | Product page titles; a feed for a marketplace |
| `experience` | Search experience: page type, intent, conversion | A page whose type does not match what the search expects |
| `measurement` | Reading Search Console, analytics, rankings or unexpected changes, and connecting those sources | Connect Search Console to the weekly report; a baseline before a migration |
| `other` | What fits none of the above. `method` is required | |

An article of the blog is a post, never a task, and the content map is the map. A task can point at either through `refs`.

## Coverage of claude-seo

This table maps the commands of claude-seo to the areas, checked against claude-seo v2.7.1 (its `skills/seo/SKILL.md`, 34 commands). It is the only place in seodraft that names a third-party tool, and it may lag behind that tool's newer versions: the rule below still applies to a command it does not list. "In seodraft" is what seodraft already keeps with a contract of its own; the rest is a task with its result.

| Command | Area | In seodraft | How to record it |
| --- | --- | --- | --- |
| `/seo audit` | `audit` | In part: `run_audit` and findings with a reference | A task with the report as its result; each actionable finding, a task of its own that refers to it |
| `/seo page` | `audit` | No | A task |
| `/seo technical` | `technical` | No | A task |
| `/seo sitemap` | `technical` | In part: the audit's sitemap inventory | A task |
| `/seo hreflang` | `technical` | No | A task |
| `/seo images` | `technical` | No | A task |
| `/seo schema` | `schema` | No | A task |
| `/seo content` | `content` | In part: the rules, for articles of the workspace | A task for pages that are not a post |
| `/seo content-brief` | `content` | Yes for articles: the post's brief | A task only for pages that are not a post |
| `/seo plan` | `strategy` | In part: the strategy in memory | A task; the approved plan is saved as the strategy in memory |
| `/seo cluster` | `strategy` | Yes: `save_map` | No task when it ends in the map |
| `/seo competitor-pages` | `strategy` | No | A task |
| `/seo programmatic` | `strategy` | No | A task |
| `/seo flow` | `strategy` | No | A task |
| `/seo geo` | `geo` | In part: followed prompts and the AI crawler reading | A task |
| `/seo agentic` | `geo` | In part: `get_map` reports what crawlers read | A task |
| `/seo backlinks` | `links` | No | A task |
| `/seo bing` | `links` | No | A task |
| `/seo local` | `local` | No | A task |
| `/seo maps` | `local` | No | A task |
| `/seo ecommerce` | `commerce` | No | A task |
| `/seo shopify` | `commerce` | No | A task |
| `/seo sxo` | `experience` | No | A task |
| `/seo google` | `measurement` | No | A task; the figures go in the result with their source and window |
| `/seo drift baseline` | `measurement` | No | A task; the baseline goes in the result |
| `/seo drift compare` | `measurement` | No | A task; a critical change goes to a person |
| `/seo drift history` | `measurement` | No | A read; no task |
| `/seo matomo` | `measurement` | No | A task |
| `/seo posthog` | `measurement` | No | A task |
| `/seo dataforseo` | By what is asked | In part: `research` pays from the data budget | If `research` has the data, use it. If not, a task |
| `/seo firecrawl` | `audit` | No | A task |
| `/seo image-gen` | `content` | No: images are slots | A task |
| `/seo setup`, `/seo doctor` | None | None | Not work on the site |

An extension the table does not list (SE Ranking, Profound, Ahrefs, Unlighthouse, or any other) follows the same rule: the area by the work, the tool's name in `method`.
