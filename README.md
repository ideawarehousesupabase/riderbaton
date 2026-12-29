# RideBaton prototype

A clickable, frontend-only prototype of RideBaton. It shows how a child's plan, the passenger assistant's competencies and the rescue medication are checked before a school run, and what is recorded afterwards.

All people, organisations and records are fictional. Only login accounts are stored, in Firestore. Everything else is mock data held in your browser.

## Run it

You need Node.js 24.15 or later (22.22.2 or later also works on version 22).

```
npm install
npm run dev
```

Open the address it prints, normally http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the app for development |
| `npm run build` | Checks types and builds to `dist` |
| `npm run preview` | Serves the built app |
| `npm test` | Runs all tests |

The Firebase settings are in `.env`, which git ignores. On another computer, copy `.env.example` to `.env` and fill in the values.

## Who uses what

| Person | How they get in | What they see |
| --- | --- | --- |
| Duty Officer | Register, then log in | Council dashboard |
| Operator Manager | Register, then log in | Operator dashboard |
| Passenger Assistant | Register, then log in | Assistant app, designed for a phone |
| School staff | Secure link on the login page | Raise a baton flag |
| Parent or named adult | Secure link on the login page, or from the assistant's Handover screen | Arrival and handover |

Every operator manager sees Brightmile Travel. Every passenger assistant uses Priya Nair's runs.

## Demonstration script

Each browser tab keeps its own login, so you can open one tab for each role. Changes appear in the other tabs straight away.

1. **School.** Open the school staff link. Raise a flag for Isla Morgan.
2. **Assistant.** Log in and open run PM-14. The flag is in Isla's briefing. Complete the briefing.
3. **Gate.** Mark all four children on board, scan the three medication tags and run the check.
   - Amelia Hart and Isla Morgan: PASS
   - Noah Bennett: ESCALATE, because a sign-off has expired. The run can still leave.
   - Leo Fitzgerald: FAIL, because the medication has expired. He is held.
4. **Council.** Open Exceptions, choose Leo Fitzgerald and record an override. Or, as the operator, renew the medication record and have the assistant check again.
5. **Assistant.** Start the journey. In Protocol, start the seizure protocol for Amelia. Use "Skip ahead 1 minute" to reach the five-minute prompt.
6. **Handover.** Mark Amelia as arrived, then open her parent's link and confirm. The assistant and council screens update.
7. **Council.** Open Evidence packs and export the PDF. Run PM-09 from two days ago is a complete example.

To show working without signal, press the "Online" button at the top of the assistant app. Events queue until you reconnect.

**Clock and reset.** The demonstration always starts at 15:20 today and runs in real time. "Reset demo data" puts everything back. This also happens by itself after eight hours.

## Readiness rules

| Code | Reason | Result | Source |
| --- | --- | --- | --- |
| R07 | Sign-off expired | ESCALATE | Business plan |
| R12 | Medication tag not found | FAIL | Business plan |
| R21 | Operator holds an old plan version | ESCALATE | Business plan |
| R08 | Competency not held | ESCALATE | Placeholder |
| R13 | Medication expired | FAIL | Placeholder |
| R22 | Plan review overdue | ESCALATE | Placeholder |

The placeholder codes, and which reasons lead to ESCALATE or FAIL, need to be confirmed with the council and a clinical adviser. They are in `src/lib/readiness.ts`.

The seizure protocol uses only the steps named in the business plan. It is not clinical guidance.

## Limits of the prototype

- **Login is not production-secure.** Passwords are hashed, but they are checked in the browser, so the browser can read the hashes. Anyone can choose any role when registering. Do not reuse a real password.
- Tag scanning, voice notes, secure links and working offline are simulated.
- The event history is a plain list. It has no hash chain or immutable storage.
- There is no GPS, routing, AI, messaging or backend API.

## Where things are

| Folder | Contents |
| --- | --- |
| `src/data` | Mock records and types |
| `src/lib` | Readiness rules, dates, validation, evidence packs |
| `src/state` | The shared demo state and every change that can be made to it |
| `src/services` | Firebase setup and the login service |
| `src/pages` | Screens, grouped by who uses them |
| `src/components` | Shared interface parts |
