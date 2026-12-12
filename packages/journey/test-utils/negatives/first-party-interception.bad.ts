// @expect-rule: TJ-3.3 / first-party-interception
await page.route('**/api/**', (route) => route.fulfill({ status: 200, body: '{}' }))
