// @expect-rule: TJ-3.3 / forced-action
await page.getByRole('button').click({ force: true })
