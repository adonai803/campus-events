# Problem, requirements and scope

## Problem statement
University students who attend club events (the named user type) have no single place to see upcoming events and reserve a seat. Organizers who collect sign-ups through chats and forms struggle to enforce capacity and keep an accurate attendee list.

**Validation datapoint:** [TEAM: ask at least 10 students "In the last semester, did you miss a club event because you heard late or it was full?" Write the real result here: __ of __ said yes, asked on __.]

## Actors and goals
| Actor | Goal |
|---|---|
| Visitor | Browse upcoming events, create a student account |
| Student | Reserve a seat, cancel, see own registrations |
| Organizer | Create and manage own events, see attendees |

## Functional requirements
1. A visitor can register as a student and log in.
2. Anyone can list, search and view upcoming events with seats left.
3. An organizer can create, edit and delete their own events.
4. A student can register once per event while seats remain, and cancel before it starts.
5. A student can list their registrations; an organizer can list attendees of their own events.

## Non-functional requirements
- Passwords are hashed with bcrypt; secrets come from environment variables.
- Capacity is never exceeded, even with simultaneous requests (transaction and row lock).
- Errors share one JSON shape.
- A new developer can run the project by following the README.

## Frozen MVP scope
The five functional requirements above.

**Out of scope:** web client (next phase), payments, email notifications, waiting list, QR check-in, organizer sign-up screen (organizers are seeded).

## Scope-cut plan (cut from the top if time runs out)
1. Title search and pagination
2. Editing events
3. Attendee list
4. Cancel registration

Never cut: login, access rules, browse events, create event, register with capacity check.

## Key decisions
- **JWT rather than sessions:** the API stays stateless, needs no session table, and suits a separate web client. Trade-off: a token cannot be revoked early, so it expires after 2 hours.
- **Role is never accepted at sign-up:** every new account is a student.
- **Identity comes from the token**, never from the request body.
- **seats_left is calculated**, not stored, to avoid duplicated data.
