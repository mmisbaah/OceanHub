# Online worksheets

`/worksheets` adds 40 supplemental worksheets (120 questions) using OceanHub's existing Grade 1–5 labels. The existing English levels 1–7 and maths skill levels 1–5 remain linked separately. School grades are not mapped to framework levels by this collection.

Each grade includes number answers, island word problems, English gap filling, vocabulary matching, sentence ordering, reading comprehension, science multiple choice, and science short answers. Every checked answer has a written explanation. Incorrect questions can be retried while correct answers stay filled in.

The homepage, main navigation and resource library link to the collection. Filter by grade, subject or format; direct links use `/worksheets?sheet=online-g1-numbers`. The library supports `?type=Worksheet&online=1`.

Answers save on every change in localStorage under `atollingo_worksheet_progress_v1:<studentId>` (or `:guest`). Drafts, latest checked state, best result and check count are stored separately for each learner. Switching learners reloads their own work. A blocked or full store shows an explicit warning and keeps answers in page memory; Save again retries persistence. Progress does not sync across devices or subdomains and is not part of the existing parent-portal backup export.

Question content is versioned. Increment a worksheet's version when changing questions or answer keys so an older draft is not graded against changed content. Content is supplemental practice pending educator review, rather than a certified curriculum or formal assessment.

Run `npm test` for the production build and all existing/new tests. The worksheet tests check coverage, supported answer formats, strict numeric validation, text normalization, draft recovery, profile isolation, retries and storage failures. Browser verification should cover reload, learner switching, filters, mobile layout and printing.
