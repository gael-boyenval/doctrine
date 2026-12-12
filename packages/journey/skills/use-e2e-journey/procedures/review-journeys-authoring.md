Use this when the owner wants a journey spec reviewed against the standard.

Read [testing-rules](../references/testing-rules.md) and [semantic-rules](../references/semantic-rules.md). The API is in the package README. Do not rewrite the spec unless they ask.

## 1. Read the spec

One file at a time. Note the actor, the device, the slug, and the outcome.

## 2. Check the test

Walk [testing-rules](../references/testing-rules.md). A miss is a finding: the short name, what, use. The linter's shape bans are in the package README.

## 3. Check the capture text

Walk [semantic-rules](../references/semantic-rules.md). A line that fills a section and changes no decision is a finding.

## 4. Report

List the findings. When there are none, say the spec is clean and stop.
