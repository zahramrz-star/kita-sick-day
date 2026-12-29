# Kita Shortage-Day Service

> Working title. Status: clickable demo with invented families. There is no backend yet.

A service for daycare centres (Kitas) in Berlin. When an educator is absent, it asks parent volunteers for help first. If nobody can come, it suggests which children attend that day, using rules everyone agreed on beforehand.

**The Kita management always makes the final decision.**

## Try it

- **Live demo:** https://zahramrz-star.github.io/kita-sick-day/
- **On your computer:** download the repository and open `index.html`
- **Run the tests:** `npm test` (needs Node.js 18 or newer)

The demo works in English and German; add `#de` to the link to open it in German. Start with the two-minute tour, then play the Kita on the left and a parent on the phone.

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

1. Children management marks as "must attend", for example because of support needs
2. Children whose parents all work, including working single parents; studies and training count as work
3. Within each work group, children who finished settling in more recently
4. Fairness: a child who stayed home on the last shortage day moves to the front of their work group

These rules still need to be tested with Kita managers and parent representatives.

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

## Key product decisions

See [docs/decisions.md](docs/decisions.md) for the full list.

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
| `index.html` | Clickable demo, no backend |
| `ranking.js` | Priority rules, separate from the interface |
| `tests/` | Tests for the priority rules |
| `docs/product-brief.md` | Users, scope, competitors, risks |
| `docs/decisions.md` | Why the product works the way it does |

## Privacy

This repository contains invented examples only. It must never contain real names, Kita details, messages, passwords or access keys.

## About

Product concept by Zara. The demo, tests and documents were built with the help of AI (Claude).

## Licence

No licence has been granted. You are welcome to read the project; please ask before reusing it.
