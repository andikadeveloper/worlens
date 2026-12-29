# Community roadmap

[Use the atlas](README.md) · [Contribute](README.md#make-a-first-contribution)

Worlens is a bilingual atlas of dated observations. A new build does not mean newer data. These are priorities, not announced releases.

## Available now

The [discovery feed](README.md#try-the-personalized-feed) lets you follow topics, play historical timelines and compare two places on a globe you can interrupt. The [trade calculator](chains.md#compare-suppliers) shows what changes when a supplier replaces only part of a cut. See the [changelog](../CHANGELOG.md) for recent releases.

## Next questions to test

1. **On real phones:** try the same question on Android and iPhone, in portrait and landscape. Can you interrupt the globe, swipe to the next card and reopen a saved view offline? Repeat with reduced motion.
2. **With volunteers:** can a reader tell their guess from the country that led, find the source and distinguish a scenario from a forecast? Follow the [pilot safeguards](feed-pilot.md). Browser tests cannot answer these questions for readers.
3. **Before adding more features:** consider linked story sequences and optional exploration history if readers need a clearer way to continue. Keep the existing feed usable without tracking or an account. These ideas are not shipped features.

## Maintain the offline edition

- **When data changes:** compare the affected years with the provider table, review reuse terms and update credits. Check the same example on the globe, in the static API and in any lesson that cites it. Keep the last reviewed figures if a check fails.
- **For each candidate:** test both languages and old links. [Build the offline ZIP](offline.md#package-an-offline-candidate) twice from the same commit, compare checksums and try the extracted file without a connection. Record changes to coverage, corrections and known limits alongside the version and commit. Keep the previous verified copy available.
- **Before publication:** review the exact candidate and its notices. Obtain separate approval for distribution and [Pages](pages.md). A successful push to `main` can trigger deployment.

## Try one lesson before adding more

Start with [nickel in Indonesia and the Philippines](classroom.md#offline-pilot). Can a teacher open the file, present the question and explain what the estimates measure, without help or a connection? Try both languages. Revise any step that needs coaching before trying another topic. Automated checks are not classroom feedback.

Keep accounts, tracking and automatic submissions out of the lesson. The [optional server](editions.md) is not a classroom prerequisite.
