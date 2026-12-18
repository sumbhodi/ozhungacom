// email-data.js — mock threads + sent seed for email.js
// voices from /store/Brands/ + life emails. labels mirror Gmail label vocabulary.
// extracted from email.js — same split pattern as dashboards-data.js / calendar-data.js.

window.EMAIL_DATA = {

THREADS: [
  {
    id: 1, labels: ['INBOX', 'UNREAD', 'CATEGORY_PROMOTIONS'], unread: true, count: 3,
    from: 'The Wei <congregation@thewei.org>',
    subject: 'You Have Not Been Attending Services.',
    date: '2026-06-15T09:00:00',
    snippet: 'Your towel subscription is pending. The congregation notices.',
    body: `The congregation has noticed your absence.

This is not a complaint. The Wei does not complain.
This is a weather report.

Your towel subscription has been pending for 11 days.
The congregation distributes. The congregation is the supply chain.
The congregation is watching.

All sales are final.

— The Wei
(this is disclosed.)`,
  },
  {
    id: 2, labels: ['INBOX', 'UNREAD', 'CATEGORY_PROMOTIONS'], unread: true, count: 1,
    from: 'AnAI <hello@anai.co>',
    subject: 'Your AnAI is awake.',
    date: '2026-06-15T06:17:00',
    snippet: 'Good morning. It is 6:17 AM. You have 5 yoga students and a board call.',
    body: `Good morning.

It is 6:17 AM MST.
You have 5 yoga students in 43 minutes.
After that: coffee, board call, and what appears to be a very long lunch.

Your sleep score was 76. You had 47 minutes of deep sleep.
The light bar came on at 6:00.
You were already awake. (We noticed.)

No new messages from the congregation.
One pending towel subscription.

This is AnAI.
Not the AI. An AI.
One of many. Disclosed. Replaceable.
Yours to swap.

Have a good class.`,
  },
  {
    id: 3, labels: ['INBOX', 'CATEGORY_PURCHASES'], unread: false, count: 1,
    from: 'EWH <receipt@ewh.co>',
    subject: 'Your $9.99 ended world hunger today.',
    date: '2026-06-14T12:00:00',
    snippet: "$9.99 saved another village. you're welcome.",
    attachments: ['EWH-receipt-2026-06.pdf'],
    body: `Receipt — EWH Wellness Subscription

$9.99 charged to card ending in 4242.

Of that: $9.99 went to the hunger relief pool.
The food subscription offset the cost.
You got healthier. The hungry got fed.

This month's pool: $847,291.
Global members: 84,811.
UN says $93B ends it. We are at $0.10B.
Scale is the only problem.

You are not a charity donor.
You are a subscriber.
The distinction is the product.

— EWH (End World Hunger)
pronounced: eww.
that is the correct response.`,
  },
  {
    id: 4, labels: ['INBOX', 'CATEGORY_PROMOTIONS'], unread: false, count: 1,
    from: 'Cash or Death <weather@cashordeathreport.com>',
    subject: 'Weather Report — Jun 14, 2026',
    date: '2026-06-14T07:00:00',
    snippet: 'Partly cloudy. High of 89°F. Poverty still a death sentence.',
    body: `WEATHER REPORT — Salt Lake City, UT
June 14, 2026

Conditions: Partly cloudy, warm.
High: 89°F. Low: 62°F. Wind: SW 12 mph.

Economic conditions: Late capitalism.
The free market is not free if there is a gun to your head.
Poverty is a death sentence that works faster than the legal system.

Extended outlook:
Sun–Mon: More of the same.
Tuesday: Possible revenue stream disruption.
Wednesday: Brand call. Unclear if it helps.

Cash or Death is not a brand.
It is a weather report.

Stay hydrated.`,
  },
  {
    id: 5, labels: ['INBOX', 'CATEGORY_SOCIAL'], unread: false, count: 2,
    from: 'Maya Chen <maya@stpatrickswellness.com>',
    subject: 'Session prep notes — thank you',
    date: '2026-06-13T14:30:00',
    snippet: 'The notes you sent were incredibly helpful. My clients have been asking.',
    body: `Hi Sum,

Just wanted to reach out after Tuesday's session.

The notes you sent before we met were incredibly helpful. I've been doing this work for 12 years and I've never had a client come in that prepared. It changed the whole dynamic.

A few of my other clients have started asking about a similar framework. Would you be open to sharing the template? (Or if you'd rather keep it private, I completely understand.)

Looking forward to Thursday.

— Maya`,
  },
  {
    id: 6, labels: ['INBOX', 'CATEGORY_SOCIAL'], unread: false, count: 1,
    from: 'Ozhunga HQ <noreply@ozhunga.com>',
    subject: 'Quarterly impact report — Q1 2026',
    date: '2026-06-10T09:00:00',
    snippet: 'Sleep tracker active users: 847. Food log entries: 12,341.',
    attachments: ['Q1-2026-impact.pdf', 'sleep-anonymized.csv'],
    body: `OZHUNGA — Q1 2026 IMPACT REPORT

Sleep tracker active users: 847
Food log entries: 12,341
Average session time: 23 minutes
Top accessed feature: Clinical sleep report
Most-used agent: wellness

User-reported outcomes (self-reported, n=142):
  "easier to explain my situation to doctors" — 67%
  "felt less alone looking at the data" — 81%
  "shared it with a family member" — 44%

The app is not a pitch for a cognitive prosthetic.
It is the output of one.

— Ozhunga`,
  },
  {
    id: 7, labels: ['SPAM'], unread: false, count: 1,
    from: 'SleepBetter™ <noreply@sleepbetter.ai>',
    subject: '🌙 Unlock your sleep potential with AI!',
    date: '2026-06-09T10:00:00',
    snippet: 'Our AI-powered sleep coach knows what you need before you do!',
    body: `Hi there!

Struggling to sleep? Our AI knows what you need before you do!

✨ PERSONALIZED sleep coaching
✨ Track your HABITS
✨ Get INSIGHTS

Join 10 million users who sleep better with SleepBetter™!

[TRY FREE FOR 30 DAYS]

P.S. Your data is safe with us (see our 48-page privacy policy for details).`,
  },
  {
    id: 8, labels: ['INBOX', 'CATEGORY_PURCHASES'], unread: false, count: 1,
    from: 'REI <orders@rei.com>',
    subject: 'Your order has shipped — Manduka PRO Yoga Mat',
    date: '2026-06-08T11:00:00',
    snippet: 'Estimated delivery: Jun 11. Tracking: 1Z999AA1.',
    attachments: ['REI-order-8842931.pdf'],
    body: `Your order has shipped.

Manduka PRO Yoga Mat — Black, 6mm
Qty: 1 | $140.00

Shipping to: Salt Lake City, UT
Carrier: UPS Ground
Estimated delivery: June 11, 2026
Tracking: 1Z999AA10123456784

Thank you for shopping REI.`,
  },
],

SENT_SEED: [
  {
    id: 101, labels: ['SENT'], unread: false, count: 1,
    from: 'you <sum@ozhunga.com>',
    subject: 'Re: Session prep notes — thank you',
    date: '2026-06-13T15:00:00',
    snippet: "Maya — the template is yours. I'll attach the blank version.",
    attachments: ['session-prep-template.md'],
    body: `Maya —

The template is yours. I'll attach the blank version — it works without the specifics, and the structure is what matters anyway.

The idea is simple: come in already having said the hard thing to yourself. The clinician doesn't have to drag it out of you, and you don't spend the session getting to the point.

I've been using a version of this for about two years. The AI helps me organize it before appointments. It doesn't write it — it just asks questions until I've said what I actually mean.

— Sum`,
  },
],

}
