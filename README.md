# Kita Shortage-Day Service

> Working title. Status: clickable demo with invented families. There is no backend yet.

A service for daycare centres (Kitas) in Berlin. When an educator is absent, it asks parent volunteers for help first. If nobody can come, it suggests which children attend that day, using rules everyone agreed on beforehand.

**The Kita management always makes the final decision.**

## Try it

- **Live demo:** https://zahramrz-star.github.io/kita-sick-day/
- **On your computer:** download the repository and open `index.html`
- **Run the tests:** `npm test` (needs Node.js 18 or newer)

The demo opens in German; add `#en` to the link for English. Start with the three-minute tour, then play the Kita on the left and a parent on the phone. Notifications appear on both sides, with a sound you can turn off.

## The problem

A Kita has 15 children and 3 educators. One educator calls in sick. Management tells the parent representative, who asks every family in a group chat who can stay home. The Kita then still has to decide which children come. Absences, events and reminders run through separate calls, chats and emails.

## How it works

```mermaid
flowchart TD
    A[Educator reports sick] --> B[Management sets how many children can come]
    B --> C[Service asks parents who offered this weekday]
    C --> D{Someone says yes?}
    D -->|yes| E[Management confirms the volunteer]
    E --> F[All children can come]
    D -->|no or no reply| J[Every family is asked: do you need a place?]
    J --> G[Too many need one: the agreed order applies]
    G --> H[Management checks and confirms the list]
    H --> I[Each family gets its own answer]
```

## Priority rules (draft)

1. Children with a special need have a fixed place
2. Working single parents, then families where both parents work; studies and training count as work
3. Children who stayed home last time move up
4. If still equal: children who settled in more recently

"First come, first served" is deliberately not used: it rewards the fastest phone, not the greatest need. The number of places always stays the same: when management takes a child off the list, the first child on the waiting list moves up.

These rules still need to be agreed with an operator and parent representatives.

## Planned for the first version

- Capacity and absence report
- Family profile with volunteer weekdays and work situation
- Volunteer requests with a reply deadline
- Suggested list of children, with reasons and a change log
- Child absence report by parents, without a phone call
- An explanation for every family without a place, and a way to report an urgent case
- Two-way chat by topic, including "Other"
- Access for elected parent representatives
- Announcements with one-tap replies and reminders
- Shared calendar with closing days; announcements with a date appear there automatically, including who is coming
- Pick-up: parents choose who collects the child and keep the list of allowed people, the Kita confirms with one click

## Key product decisions

See [DECISIONS.md](DECISIONS.md) for the full list.

| Decision | Reason |
| --- | --- |
| Management decides, not the software | Supervision is the Kita's responsibility, and families need a person to talk to |
| No payslip uploads | The rules only need "works: yes or no"; a payslip reveals far more |
| Topic form before chatbot | It sorts messages well and cannot give a wrong answer |
| Website before native app | Faster to test, and parents have nothing to install |

## Roadmap

- [x] Clickable demo with invented data
- [ ] Demo visits to 3 to 5 Kitas
- [ ] Priority rules agreed with one Kita
- [ ] Working version for one group
- [ ] Data protection and legal check
- [ ] Pilot with one group
- [ ] Automatic translation of messages
- [ ] Allergies and dietary needs (health data, so only after the data protection check)
- [ ] Digital signatures, for example for trips
- [ ] Meal plan
- [ ] Photos for parents, with consent per child

## How success will be measured

| KPI | Pilot target (proposed) |
| --- | --- |
| Time from sick report to confirmed list | Under 30 minutes |
| Families who answer in time | 80% |
| Phone calls and messages per sick day | Clearly fewer than before the pilot |

Measure the current process first, otherwise there is nothing to compare with.

## What is in this repository

| Path | Content |
| --- | --- |
| `index.html`, `style.css`, `app.js` | Clickable demo, no backend, no tracking, no external requests |
| `ranking.js` | Priority rules and waiting list logic, separate from the interface |
| `ranking.test.js` | Tests for the rules and the list |
| `*.woff2` | Fonts, served locally so that no data goes to third parties |
| [PRODUCT-BRIEF.md](PRODUCT-BRIEF.md) | Users, scope, competitors, risks |
| [DECISIONS.md](DECISIONS.md) | Why the product works the way it does |

## Privacy

This repository contains invented examples only. It must never contain real names, Kita details, messages, passwords or access keys.

## About

Product concept by Zara. The demo, tests and documents were built with the help of AI (Claude).

## Licence

No licence has been granted. You are welcome to read the project; please ask before reusing it.
