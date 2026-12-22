# Diagrams

## Use case
```mermaid
flowchart LR
  V[Visitor]
  S[Student]
  O[Organizer]
  subgraph CampusEvents
    U1([Register account])
    U2([Log in])
    U3([Browse and search events])
    U4([Reserve a seat])
    U5([Cancel registration])
    U6([View my registrations])
    U7([Create, edit, delete own event])
    U8([View attendees])
  end
  V --- U1
  V --- U3
  S --- U2
  S --- U3
  S --- U4
  S --- U5
  S --- U6
  O --- U2
  O --- U3
  O --- U7
  O --- U8
```

## ER
```mermaid
erDiagram
  USERS ||--o{ EVENTS : organizes
  USERS ||--o{ REGISTRATIONS : makes
  EVENTS ||--o{ REGISTRATIONS : has
  USERS {
    int id PK
    string name
    string email UK
    string password_hash
    string role
    timestamptz created_at
  }
  EVENTS {
    int id PK
    int organizer_id FK
    string title
    string description
    string location
    timestamptz starts_at
    int capacity
    timestamptz created_at
  }
  REGISTRATIONS {
    int event_id PK, FK
    int user_id PK, FK
    timestamptz created_at
  }
```

## C4 level 1: system context
```mermaid
flowchart TB
  S["Student or visitor<br>[Person]"] -->|browses, reserves seats| SYS["Campus Events<br>[Software system]"]
  O["Organizer<br>[Person]"] -->|manages events| SYS
```

## C4 level 2: containers
```mermaid
flowchart TB
  U["Student or organizer<br>[Person]"] -->|HTTP and JSON| API
  subgraph Campus Events
    API["API<br>[Container: Node, Express]"] -->|SQL| DB[("Database<br>[Container: PostgreSQL]")]
  end
```
In this phase users call the API through an API client. A React client is planned as a third container.

## Layers inside the API
Route, middleware, controller (input), service (rules), repository (SQL), database.
