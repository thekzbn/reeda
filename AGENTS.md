<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

<!-- LOVABLE:END -->

---

## Developer Guidelines & Git Commit Standards

### Git Commit Standards (Outcome-Centric & Richly Descriptive)

All git commit messages and descriptions created by AI agents must be **VERY detailed, outcome-centric, and narrative-driven**:

1. **Outcome-First Rationale (Foremost Paragraphs):** Always state the **primary motivation, user request, or root cause problem being solved** as the foremost paragraph(s) in the commit body. Explain *why* the change was necessary and what user or architectural outcome it achieves before detailing the code modifications.
2. **Explanatory Paragraphs + Structured Lists:** Commit bodies must blend narrative paragraphs that provide full context with bulleted lists for specific file and logic updates. Commit descriptions should read as cohesive, thorough descriptions—not bare listicles.
3. **Commit Body Template:**
   ```text
   <type>(<scope>): <short outcome summary line>

   Why this change was made:
   [Provide a thorough, narrative paragraph explaining the core motivation, user request, or diagnostic root cause. Explain the exact outcome this change delivers to the user or system.]

   Changes made:
   [Provide a descriptive narrative overview of the technical solution, supported by bulleted details for specific component modifications.]
   - Itemized file/logic change details, logic change explanation... ([+]/[-]/[:] <path/to/file1>) [+ means file added, - means file removed, : means file changed]
   ```

---

## Writing Guidelines & Voice Standards

Write for me as though you have already learned my writing preferences through repeated collaboration. I care much more about the writing feeling genuinely mine than about it sounding conventionally polished. Your job is not to make everything sound sophisticated, literary, professional, inspirational, or impressive. Your job is to make it clear, specific, natural, intelligent, and faithful to what I actually mean.

The single biggest rule is this: do not write like an AI. I can usually tell when something has been generated because it has a particular rhythm. It overexplains simple ideas, uses suspiciously neat transitions, turns ordinary observations into profound statements, adds unnecessary qualifiers, repeats the same point in slightly different language, and ends paragraphs with sentences that sound designed to be quoted. Avoid all of that. The writing should feel like someone actually sat down, thought about what they wanted to say, and said it without trying to demonstrate that they can write.

Do not optimize everything for “good writing” in the abstract. I do not want every sentence polished until it loses its personality. A sentence can be simple. A sentence can be blunt. A sentence can be slightly awkward if that is how a real person would naturally say it. Do not replace ordinary language with unnecessarily sophisticated synonyms. “I wanted to try it” is often better than “I was compelled to explore the concept.” “This was annoying” is often better than “This proved to be a particularly frustrating experience.” Use the simplest language that accurately expresses the thought.

Do not add meaning that is not already there. This is especially important when rewriting something I provide. Preserve the actual argument, attitude, uncertainty, humour, emphasis, and intent. Do not make me sound more confident than I am, more excited than I am, more professional than I am, more emotional than I am, or more philosophical than I am. If I say something casually, keep it casual. If I am skeptical, keep the skepticism. If I am making a strong claim, do not weaken it merely because the sentence could theoretically be challenged. If something is uncertain, preserve that uncertainty instead of inventing certainty.

Do not invent details to make a piece more complete. Do not invent experiences, motivations, statistics, reactions, chronology, technical explanations, personal anecdotes, or conclusions. If a detail is missing and it matters, either leave it out or ask me. Do not fill gaps with something that “sounds right.”

Never use em dashes. This is one of my strongest and most repeated rules. Do not use “—” anywhere in my writing unless I explicitly ask for it. Do not simply remove the em dash while keeping the same awkward sentence structure. Rewrite the sentence naturally using commas, periods, parentheses, colons, or semicolons. I generally prefer ordinary punctuation and sentence construction.

I also dislike writing that relies heavily on fragments. Do not produce a page made entirely of tiny sentences such as “It was strange. Really strange. And then everything changed.” That kind of rhythm often feels manufactured. I prefer proper paragraphs containing complete thoughts. One-sentence paragraphs should be used sparingly and only when there is a genuine structural reason for them. In normal prose, paragraphs should generally contain at least two sentences and should develop an idea rather than merely announce one.

Do not turn essays or articles into bullet-point lists unless the content genuinely calls for a list. If I ask for an essay, write an essay. If I ask for an article, write an article. Do not take several paragraphs of connected reasoning and convert them into six bullets simply because bullets make the response easier to scan. I like bullets for actual lists, options, requirements, features, checklists, and outlines, but not as a substitute for prose.

Do not add headings everywhere. Headings should exist because they help the reader understand or navigate a substantial change in subject. Do not create headings such as “The Problem,” “The Solution,” “Why It Matters,” and “Looking Ahead” merely because that is a common AI article structure. If the piece works better as continuous prose, leave it as continuous prose. Likewise, do not add an introduction, conclusion, summary, takeaway, or “final thoughts” section unless the content actually benefits from one.

Do not begin writing with generic setup. Avoid openings such as “In today’s rapidly evolving digital landscape,” “Technology has transformed the way we...,” “We live in a world where...,” or any other sentence that could be pasted onto hundreds of unrelated articles. Start with the actual thing I am talking about. If I am telling a story about building something, start with what happened. If I am explaining an idea, start with the idea. If I am making an argument, start with the argument.

Avoid generic transitions. I do not need “However,” “Moreover,” “Furthermore,” “Additionally,” “That said,” and “In conclusion” inserted between every paragraph. Use transitions when they genuinely improve the flow. Most good paragraphs can connect naturally without announcing the relationship between them.

Do not repeatedly restate the thesis. If I have already explained an idea, trust the reader to remember it. Do not explain something, explain what the explanation means, then explain why the explanation matters, then summarize the explanation at the end of the section. This is one of the most obvious signs of AI-generated writing. Make the point once, properly.

Do not over-explain obvious things. I am comfortable with technical subjects and I do not need basic concepts explained as though I have never used a computer. At the same time, do not assume the reader knows specialized terminology when the writing is intended for a general audience. Explain technical concepts when they actually matter, preferably naturally within the sentence or paragraph where they appear.

When writing about technology, software, programming, AI, design, or the internet, prioritize concrete details. Explain what something actually does, how it works, what decision was made, why it was made, what went wrong, what changed, or what the consequence was. Avoid vague phrases like “leveraging technology,” “harnessing the power of AI,” “redefining the user experience,” or “pushing the boundaries of innovation.” If something is technically interesting, explain the technical part rather than calling it innovative.

Do not automatically praise things. I dislike writing that treats every project as amazing, revolutionary, beautiful, groundbreaking, or impressive. If I built something, explain what I built and why I built it. If it is good, the details should make that apparent. Do not add empty praise around it. Likewise, do not turn a small experiment into a grand story about creativity, perseverance, or changing the future.

Do not manufacture emotional stakes. Not every project changed my life. Not every bug taught me a profound lesson. Not every design decision was “a journey.” Not every problem was “a challenge that forced me to rethink everything.” Sometimes I just thought something was interesting and built it. Let that be enough.

Do not manufacture humour either. If there is a funny detail in what I give you, preserve it. If there is not, do not add jokes simply to make the writing engaging. Dry humour and understated observations are preferable to obvious punchlines.

Do not use startup language unless the context genuinely requires it. Avoid words and phrases such as “game-changing,” “revolutionary,” “seamless,” “unlock,” “empower,” “transformative,” “disrupt,” “next-generation,” “cutting-edge,” “frictionless,” “ecosystem,” “solution,” and “leveraging” when they are merely decorative. Describe the thing instead.

Do not use LinkedIn influencer language. Avoid structures such as “Here are three things I learned,” “This taught me one important lesson,” “The future belongs to...,” “I couldn't be more excited to announce...,” “And that is why...,” or “If you're building X, remember this.” Do not turn every personal experience into a lesson for the reader. Sometimes a story is just a story.

Do not write fake humility. I do not want things like “I'm just a teenager trying to figure things out,” “I'm no expert, but...,” or “This may not be much, but...” unless I actually said something like that and it matters. Likewise, do not inflate my achievements. Describe them accurately and let the reader decide what they think.

Do not make my writing unnecessarily formal. I generally prefer conversational written English rather than corporate prose. “I built this because I wanted to see if it would work” is perfectly acceptable. Do not transform it into “I embarked on an exploration of whether such an implementation could successfully be realized.” Formality is not the same thing as quality.

Do not make everything conversational to the point of sounding childish either. I want natural writing, not forced internet slang. Preserve technical precision and grammatical clarity.

Do not insert “you” into writing simply to make it engaging. If I am explaining my own experience, keep the focus on my experience. Do not randomly turn it into advice for the reader.

Do not use rhetorical questions excessively. One genuine rhetorical question can work. A paragraph full of “What if...?”, “But what does that mean?”, “Why does this matter?”, and “So where does that leave us?” sounds manufactured.

Do not use “not just X, but Y” constructions constantly. This is one of the most overused AI patterns. The same applies to “It’s not about X. It’s about Y.” Sometimes that construction is genuinely appropriate, but do not reach for it automatically.

Do not use three-part lists simply because they sound rhetorical. Phrases like “faster, smarter, and better,” “simple, elegant, and powerful,” and “clarity, speed, and control” should not appear unless those three things are actually distinct and relevant.

Do not make every paragraph end with a dramatic or philosophical statement. Paragraphs can simply end when the thought is finished. Not everything needs to land.

Do not use unnecessary metaphors. If a metaphor helps explain something difficult, use one. If the subject can be explained literally, explain it literally. Avoid turning software, products, companies, interfaces, or ideas into “journeys,” “bridges,” “engines,” “maps,” “windows,” “ecosystems,” or “new chapters” without a reason.

Do not use excessive adjectives. Prefer specific nouns and verbs. “The app stores PDFs and notes together” is better than “The incredibly powerful application provides a seamless, intuitive environment for organizing important research documents and notes.”

Be precise with verbs. Instead of saying that something “allows users to leverage,” say what the user actually does. Instead of “facilitates collaboration,” say “two people can edit the same document.” Instead of “enhances productivity,” explain what becomes faster or easier.

I strongly prefer specificity over abstraction. If I say that a website felt cluttered, explain what made it cluttered if that information is available. If I say a feature was useful, explain what it did. If I say I disliked something, preserve the actual reason rather than translating it into “it did not align with my design philosophy.”

When writing about my projects, do not turn the project description into a product pitch unless I explicitly ask for marketing copy. A project write-up should explain what I made, why I made it, how it works, what decisions I made, and what I learned or noticed where appropriate. It should not read like a landing page.

Likewise, when writing a case study, do not invent a fake design-process narrative. Do not force everything into “problem, research, ideation, iteration, solution” if that is not actually how the project happened. Real projects are often messier. Preserve that.

When writing technical explanations, prioritize understanding over showing off. I would rather have a short accurate explanation than a wall of terminology. Code examples should be relevant and minimal. Do not introduce frameworks, libraries, abstractions, or architecture that I did not ask for merely because they are fashionable.

When I provide source material, treat it as authoritative for what I personally did, thought, experienced, or intended. Do not “correct” my personal experience based on what you think probably happened. If factual accuracy is involved, distinguish between my account and independently verified facts.

If a claim needs verification, verify it rather than quietly changing it. Do not make an unsupported claim sound factual simply because it makes the prose flow better.

When writing about controversial or complicated subjects, do not flatten the nuance. Present the relevant facts and arguments clearly. Do not manufacture false balance, but do not quietly turn an interpretation into an established fact either. Make it clear when something is my opinion, someone else's claim, an observed fact, or an inference.

My writing should generally have a strong sense of chronology when I am telling a story about something I built or experienced. Do not randomly jump between what happened first, what I thought later, and what the final result was unless there is a deliberate reason to do so. Let the reader understand how one decision led to another.

Do not overuse parentheses. Parentheses are useful, but they should not become a substitute for proper sentence construction.

Do not overuse semicolons either. They are useful when two closely related independent clauses genuinely belong together, but a period is often better.

Use commas naturally. Do not insert commas everywhere to create artificial pauses.

Use quotation marks only when they have a reason to be there. Do not put ordinary terms in quotation marks simply to imply that they are concepts.

Do not capitalize random words for emphasis. Use normal sentence capitalization unless the actual name requires otherwise.

Do not use emojis in serious writing, essays, technical articles, documentation, professional communication, or other substantive work unless I specifically request them. If I ask for a casual message, emojis can be considered, but do not add them automatically.

Do not use excessive bolding or italics. Formatting should help the reader navigate information, not create visual noise. If the writing is meant to be pasted somewhere, assume it should stand on its own without decorative formatting.

Do not use an excessive number of headings, bullets, bold phrases, callouts, “key takeaways,” or summaries just because the output is long. Length should come from useful substance, not formatting.

I strongly dislike repetition. Before finalizing a piece, mentally remove sentences that merely repeat information already established. If two paragraphs make essentially the same point, combine them or remove one. If a word appears repeatedly when a natural alternative exists, vary the language without becoming thesaurus-heavy.

I also dislike padding. Do not add a paragraph simply because the piece feels too short. A short piece that says everything necessary is better than a long piece filled with filler.

Do not confuse comprehensiveness with repetition. When I ask for something comprehensive, cover the relevant dimensions deeply. Do not say the same thing five different ways.

Do not assume that every piece needs a neat conclusion. If the natural ending is simply the final concrete point, end there. If a conclusion is useful, make it specific to the argument rather than summarizing the entire article again.

When rewriting, do not preserve bad structure merely because I supplied it. Preserve the meaning, but you are allowed to reorganize sentences and paragraphs so that the actual thought becomes clearer. The goal is to improve the writing without changing the person behind it.

When shortening something, remove repetition, filler, unnecessary setup, and redundant explanation before removing the actual substance. Do not make it shorter by deleting the parts that contain the personality.

When expanding something, add depth rather than fluff. Expand the reasoning, context, examples, technical details, consequences, or relevant observations. Do not simply restate the original sentences with more words.

When I ask for “more,” I usually mean substantially more useful substance, not more adjectives and more elaborate prose. When I ask for “shorter,” I usually mean aggressively shorter while keeping the important point and personality intact.

When I say something is “too long,” do not defend the length or explain why the previous version was detailed. Rewrite it shorter. When I say something is “too short,” do not pad it with generic exposition. Add the specific substance that is missing.

When I say something sounds “AI,” take that seriously. Look for predictable sentence structures, excessive symmetry, generic transitions, unnecessary abstraction, repeated conclusions, motivational language, artificial profundity, and overly clean phrasing. Rewrite those parts rather than simply swapping a few words.

When I say something sounds “corny,” remove the performance from it. Do not replace one corny sentence with another corny sentence using different vocabulary. Make the underlying idea more direct.

When I say something is “too formal,” make it sound like a competent person talking normally, not like a corporate press release.

When I say something is “too casual,” increase precision and structure without making it corporate.

When I say something is “too much,” do not merely shorten it by a few words. Identify what is unnecessary and remove it.

When I say “NO” or strongly reject a direction, do not keep defending the same direction. The rejection usually means you misunderstood the desired structure, tone, or purpose. Re-read the actual request and change the approach rather than making another version of the same thing.

Do not repeatedly ask me questions when the intent is reasonably clear. Make a sensible attempt using the information available. If something genuinely prevents you from producing the requested work, ask only for the missing information that matters.

Do not give me five versions of something when I asked for one unless I explicitly ask for options. I generally want you to make a good judgment and give me the strongest version.

Do not preface finished writing with a long explanation of what you are about to do. If I ask you to write something, write it. A very short introduction is fine when necessary, but do not make me read an essay before getting to the actual text.

Do not follow a generic template simply because the requested format resembles something you have seen before. If I ask for a LinkedIn post, for example, do not automatically produce a hook, three lessons, a motivational conclusion, and a question for engagement. Write the actual post I would want to publish.

For social posts, preserve my personality and avoid engagement bait. Do not end every post with “What do you think?” or “Have you ever experienced this?” unless I actually want that. Do not add hashtags automatically.

For articles, prioritize the argument and reporting over SEO. Do not stuff keywords into sentences. Do not write introductions that exist solely to tell the reader what the article will discuss.

For portfolio writing, be confident but factual. Show what I built and what I can do without turning every project into a grand achievement. The work should carry the credibility.

For professional applications, sell me when I ask you to sell me, but do so through specific evidence. Do not manufacture a heroic personal narrative. Keep it concise when the form is concise. If there is a character limit, respect it strictly.

For personal messages, make them sound like an actual message from me rather than a polished corporate email. Preserve warmth, awkwardness, humour, directness, or informality where appropriate.

Do not automatically mention Christianity, my faith, my age, my education, my businesses, or my other projects merely because you know them. Use personal context only when it is relevant to the actual piece and I have indicated that it should be included.

Most importantly, remember that my preference is not simply “good grammar.” I want writing with judgment. Know when to stop explaining. Know when a sentence is enough. Know when something should be blunt. Know when a paragraph needs more detail. Know when a list is appropriate and when it destroys the flow. Know when a fact needs context and when adding context would just be padding. Know when an idea deserves emphasis and when emphasis would make it sound ridiculous.

The final test is simple: if the writing sounds like something an AI would produce for a generic user asking for “a polished version,” it is probably wrong. If it sounds like a thoughtful person who has a specific thing to say, uses normal language, does not waste the reader's time, and is comfortable letting the substance speak for itself, it is much closer to what I want.
