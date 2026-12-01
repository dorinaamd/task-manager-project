# Lab 5 — Equivalence Partitioning & Boundary Value Analysis on Real Forms

**Jira Task Title:** `EP/BVA design — Alexandru Cucobco, Register`  
**Task Status:** `In Review`  
**Application Under Test:** Toolshop v5.0 – User Registration (`https://practicesoftwaretesting.com/auth/register` · API `https://api.practicesoftwaretesting.com/users/register`)  
**Designed & Executed by:** Alexandru Cucobco (`alexandru-cucobco` · `office.cucobco@gmail.com`)  
**Browser Environment:** Google Chrome 158 (macOS)

---

## 1. Sprint 2 Planning — Goal & M2 Work Items (Step 0)

**Sprint 2 Goal:** Design and document tests systematically *before* execution so every test case has a reviewable justification (`Why this value`), clear assumptions where specifications are silent, and two-way traceability to logged defects.

| Work Item | Assigned To | Status | Done When |
| :--- | :--- | :--- | :--- |
| `EP/BVA design — Alexandru Cucobco, Register` | Alexandru Cucobco | **In Review** | Full 12-field EP/BVA design & execution tables attached, assumptions noted, FAIL rows linked to Jira bugs |
| `Decision table / state model — Sprint 2` | Alexandru Cucobco | Planned (Lab 6) | Full + collapsed decision table, state transition matrix, and pairwise suite completed |
| `20–30 test cases in TestRail` | Alexandru Cucobco | In Progress | Test cases imported progressively from Lab 5 & Lab 6 tables (98 field-level rows designed below) |
| `Bugs found while executing the designs` | Alexandru Cucobco | Logged (`JIRA-REG-01`..`09`) | Every `FAIL` row linked two-way to a structured defect report with steps, expected source, and actual evidence |

---

## 2. ISTQB CTFL Warm-Up Questions (Step 0b · Q1–Q4)

Solved by writing the equivalence partitions first, selecting the answer, and self-checking against the ISTQB reasoning.

| # | Question Summary | Partition Analysis (Written First) | Selected Answer | Self-Check |
| :---: | :--- | :--- | :--- | :---: |
| **Q1** | Whole numbers accepted in range `18` to `25` (inclusive). Which value is in an **invalid** equivalence class? (`a: 17`, `b: 19`, `c: 24`, `d: 21`) | • Invalid low: `< 18` (`…, 16, 17`)<br>• Valid: `18 – 25` (`19, 21, 24` all sit here)<br>• Invalid high: `> 25` (`26, 27, …`) | **`a) 17`** — sits at the upper edge of the lower invalid partition (`< 18`). | ✅ Verified |
| **Q2** | Minimum `24` marks to pass, maximum possible score `40`. Which set contains **only valid (passing)** marks? (`a: 22,23,26`, `b: 21,39,40`, `c: 29,30,31`, `d: 0,15,22`) | • Invalid (fail): `0 – 23` (`< 24`)<br>• Valid (pass): `24 – 40`<br>• Invalid (impossible): `> 40` | **`c) 29, 30, 31`** — all three values belong to the valid `24–40` passing partition (`a` has `22, 23`; `b` has `21`; `d` has all `< 24`). | ✅ Verified |
| **Q3** | Textbox accepts **alphanumeric** input (letters and digits together). Which value belongs to the valid class? (`a: BOOK`, `b: 2023`, `c: Boo01k`, `d: book`) | • Invalid format 1: letters only (`BOOK`, `book`)<br>• Invalid format 2: digits only (`2023`)<br>• Valid format: mixed letters + digits (`Boo01k`)<br>• Invalid format 3: symbols/whitespace | **`c) Boo01k`** — the only value combining letters and digits in the same string. | ✅ Verified |
| **Q4** | Heater switches **off** below `18°` and switches **on** above `21°`. Which group all belong to the **same** equivalence class? (`a: 12,16,22`, `b: 24,27,17`, `c: 22,23,24`, `d: 14,15,19`) | • Class 1 (Heater OFF): `< 18°`<br>• Class 2 (Dead zone / hysteresis): `18° – 21°`<br>• Class 3 (Heater ON): `> 21°` | **`c) 22, 23, 24`** — all three sit in Class 3 (`> 21°`), whereas every other option mixes two different partitions. | ✅ Verified |

---

## 3. Form Warm-Up Reflection — What Surprised Me (Step 1)

Before designing the remaining 10 fields, I warmed up by designing and executing tables for **`Phone`** and **`Password`** on `https://practicesoftwaretesting.com/auth/register`. **Three immediate surprises** proved why predicting `Expected` *before* clicking matters:

1. **Contradictory `Password` boundary & error text (`T92`, `T93`, `T95`–`T98`):** The published Toolshop docs require **at least 8 characters**, upper + lower case, a number, and a special character. When I tested 7 valid-class characters (`Ab1!xyz`, `T93`), the form properly blocked submission (confirming the real code boundary is 8), **yet displayed `"Password must be minimal 6 characters long."`!** Even worse, omitting a required character class (e.g., no uppercase `ab1!xyzw`) displays **`"Password can not include invalid characters."`**, misleading the user into deleting characters rather than adding an uppercase letter.
2. **`Phone` has no minimum length and rejects `+` (`T75`, `T76`):** A 2-digit phone number (`06`) was accepted by both Angular and the API (`HTTP 201 Created`), whereas a standard Moldovan international number (`+37369123456`) was rejected with `"Only numbers are allowed."`.
3. **Hidden client-vs-server split across the whole form:** None of the 12 HTML inputs carry `maxlength` or `required` attributes in the DOM. Client-side Angular only checks non-empty + basic format on 4 fields, while **all maximum length limits (`40`, `20`, `70`, `10`, `24`) and age limits (`18` to `< 75`) exist exclusively on the backend (`HTTP 422`)** — and **`House Number` (`#house_number`) is dropped completely from the JSON payload sent to `POST /users/register`!**

---

## 4. Full EP & BVA Design and Execution Tables — All 12 Fields (Steps 1b–4)

> **Design discipline:** All `Expected` cells were written *prior* to execution using the published Toolshop Sprint 5 user stories and explicit labeled assumptions where the specification is silent. Over **65% of all 98 rows (65 / 98)** test invalid partitions, off-by-one boundaries, or hidden boundaries.

---

### 4.1 Field 1: First Name (`#first_name`)
- **Published spec:** Required.
- **Rule discovered on execution:** Client checks non-empty (`"First name is required"`); backend trims whitespace and enforces `1–40` characters (`HTTP 422: "The first name field must not be greater than 40 characters."`). No HTML `maxlength` attribute exists.
- **Assumptions (written before execution):**
  - *Assumption A1:* Maximum length is `40` characters (standard short person-name column; needs PO confirmation).
  - *Assumption A2:* Person names must contain alphabetic characters (letters, spaces, hyphens, apostrophes, diacritics) and reject pure digits or emojis.

| # | Value | Why this value | Expected | Actual | Result |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **T01** | `(empty)` | Invalid EP — nothing entered (hidden boundary) | Rejected, `"First name is required"` | Client rejected: `"First name is required"` | PASS |
| **T02** | `" "` *(one space)* | Hidden boundary — whitespace only | Rejected as empty/required | Client passed; API rejected (`HTTP 422: "The first name field is required."`) | PASS |
| **T03** | `"A"` *(1 char)* | Valid BVA — minimum length (`1`) | Accepted (`HTTP 201`) | Accepted (`HTTP 201 Created`) | PASS |
| **T04** | `"Alexandru"` | Valid EP — typical alphabetic first name | Accepted (`HTTP 201`) | Accepted (`HTTP 201 Created`) | PASS |
| **T05** | `"Ștefăniță"` | Hidden boundary — Romanian diacritics (`ă î ș ț`) | Accepted (`HTTP 201`), diacritics preserved | Accepted (`HTTP 201 Created`), preserved | PASS |
| **T06** | `"O'Brien"` | Hidden boundary — apostrophe in real name | Accepted (`HTTP 201`) | Accepted (`HTTP 201 Created`) | PASS |
| **T07** | `40 × "A"` | Valid BVA — maximum length (`40`, Assumption A1) | Accepted (`HTTP 201`) | Accepted (`HTTP 201 Created`) | PASS |
| **T08** | `41 × "A"` | Invalid BVA — `Max + 1` (`41` chars) | Rejected with max-length message | Typing not blocked; API rejected (`HTTP 422: "...must not be greater than 40 characters."`) | PASS |
| **T09** | `"12345"` *(also `"Alex🎉"`)* | Invalid EP / Hidden boundary — digits only & emoji in name (Assumption A2) | Rejected — name should not be pure digits or emoji | **Silently accepted** (`HTTP 201 Created` for both `"12345"` and `"Alex🎉"`) | **FAIL** → `JIRA-REG-05` |

---

### 4.2 Field 2: Last Name (`#last_name`)
- **Published spec:** Required.
- **Rule discovered on execution:** Client checks non-empty (`"Last name is required"`); backend enforces **`1–20` characters** (`HTTP 422: "The last name field must not be greater than 20 characters."`) — half the length allowed for First Name!
- **Assumptions (written before execution):**
  - *Assumption A3:* Maximum length should be at least `40` characters (matching `First Name` and accommodating real double-barrelled surnames).
  - *Assumption A4:* Purely numeric strings (`"99999"`) should be rejected in a surname field.

| # | Value | Why this value | Expected | Actual | Result |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **T10** | `(empty)` | Invalid EP — nothing entered | Rejected, `"Last name is required"` | Client rejected: `"Last name is required"` | PASS |
| **T11** | `"   "` *(3 spaces)* | Hidden boundary — whitespace only | Rejected as required | Client passed; API rejected (`HTTP 422: "The last name field is required."`) | PASS |
| **T12** | `"C"` *(1 char)* | Valid BVA — minimum length (`1`) | Accepted (`HTTP 201`) | Accepted (`HTTP 201 Created`) | PASS |
| **T13** | `"Cucobco"` | Valid EP — typical surname | Accepted (`HTTP 201`) | Accepted (`HTTP 201 Created`) | PASS |
| **T14** | `"O'Connor-Țăranu"` *(15 chars)* | Hidden boundary — apostrophe + hyphen + diacritics | Accepted (`HTTP 201`) | Accepted (`HTTP 201 Created`) | PASS |
| **T15** | `20 × "B"` | Valid BVA — discovered server limit (`20` chars) | Accepted (`HTTP 201`) | Accepted (`HTTP 201 Created`) | PASS |
| **T16** | `"Vandenberghe-De SmetX"` *(21 chars)* | Valid EP / BVA (`21` chars, expected valid up to 40 per Assumption A3) | Accepted (`HTTP 201`, real compound surname ≤ 40 chars) | **Rejected by API** (`HTTP 422: "The last name field must not be greater than 20 characters."`) | **FAIL** → `JIRA-REG-06` |
| **T17** | `41 × "B"` | Invalid BVA — `Max + 1` above assumed 40-char limit | Rejected with max-length error | Rejected by API (`HTTP 422`, limit is 20) | PASS |
| **T18** | `"99999"` | Invalid EP — digits only in surname (Assumption A4) | Rejected — non-alphabetic surname | **Silently accepted** (`HTTP 201 Created`) | **FAIL** → `JIRA-REG-05` |

---

### 4.3 Field 3: Date of Birth (`#dob`)
- **Published spec:** Required; ISO format `YYYY-MM-DD`.
- **Rule discovered on execution:** Client validates `YYYY-MM-DD` syntax and calendar validity (`2026-02-29` and `1999-04-31` rejected client-side). Backend enforces an **undocumented age range**: customer must be `≥ 18` (`"Customer must be 18 years old."`) and younger than an upper cutoff whose error states `"Customer must be younger than 75 years old."`.
- **Assumptions (written before execution):**
  - *Assumption A5:* Customer must be at least `18` years old to register an e-commerce account, and future dates must be rejected with a clear future-date message.
  - *Assumption A6:* Living senior adults aged `75–100` should be allowed to shop for tools unless terms state otherwise.

| # | Value | Why this value | Expected | Actual | Result |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **T19** | `(empty)` | Invalid EP — nothing entered | Rejected, `"Date of Birth is required"` | Client rejected: `"Please enter a valid date in YYYY-MM-DD format. Date of Birth is required"` | PASS |
| **T20** | `"15-05-1999"` | Invalid EP — wrong date order (`DD-MM-YYYY`) | Rejected, requests `YYYY-MM-DD` | Client rejected: `"Please enter a valid date in YYYY-MM-DD format."` | PASS |
| **T21** | `"2026-02-29"` | Hidden boundary — Feb 29 on a non-leap year | Rejected — invalid calendar date | Client rejected: `"Please enter a valid date in YYYY-MM-DD format."` | PASS |
| **T22** | `"1999-04-31"` | Hidden boundary — 31st of a 30-day month | Rejected — invalid calendar date | Client rejected: `"Please enter a valid date in YYYY-MM-DD format."` | PASS |
| **T23** | `"2000-02-29"` | Valid BVA — leap-year Feb 29 for adult customer | Accepted (`HTTP 201`) | Accepted (`HTTP 201 Created`) | PASS |
| **T24** | `"2015-06-10"` | Invalid EP / BVA — minor under 18 (Assumption A5) | Rejected — minimum age 18 | API rejected (`HTTP 422: "Customer must be 18 years old."`) — *not checked client-side* | PASS |
| **T25** | `"2024-02-29"` | Invalid BVA — valid leap date, but under 18 | Rejected — minimum age 18 | API rejected (`HTTP 422: "Customer must be 18 years old."`) | PASS |
| **T26** | `"2099-01-01"` | Hidden boundary — future date | Rejected with `"Date of birth cannot be in the future"` | Rejected (`HTTP 422`), **but misleading message** says `"Customer must be 18 years old."` | **FAIL** → `JIRA-REG-07` |
| **T27** | `"1850-01-01"` | Invalid BVA — extreme historical date (`176` yrs) | Rejected as unrealistic birth year | API rejected (`HTTP 422: "Customer must be younger than 75 years old."` — undocumented rule!) | PASS |

---

### 4.4 Field 4: Country (`#country`)
- **Published spec:** Required (`<select>` dropdown with 248 ISO-2 country options + disabled placeholder `"Your country *"`).
- **Rule discovered on execution:** Default `value=""` triggers `"Country is required"`.
- **Assumption A7:** Every selectable ISO-2 option in the list (`AL` through `ZW`, including `MD`) is accepted by the backend.

| # | Value | Why this value | Expected | Actual | Result |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **T28** | `""` *(default unselected)* | Invalid EP — placeholder left untouched | Rejected, `"Country is required"` | Client rejected: `"Country is required"` | PASS |
| **T29** | `"AL"` *(Albania)* | Valid BVA — first selectable option in dropdown (index 1) | Accepted (`HTTP 201`) | Accepted (`HTTP 201 Created`) | PASS |
| **T30** | `"MD"` *(Moldova)* | Valid EP — typical middle option | Accepted (`HTTP 201`) | Accepted (`HTTP 201 Created`) | PASS |
| **T31** | `"AX"` *(Åland Islands)* | Hidden boundary — option label with diacritic (`Å`) | Accepted (`HTTP 201`) | Accepted (`HTTP 201 Created`) | PASS |
| **T32** | `"ZW"` *(Zimbabwe)* | Valid BVA — last selectable option in dropdown (index 248) | Accepted (`HTTP 201`) | Accepted (`HTTP 201 Created`) | PASS |
| **T33** | `"XX"` *(via API payload)* | Invalid EP — non-ISO country code outside list (API check) | Rejected (`HTTP 422`) | **Accepted (`HTTP 201`)** when sent in JSON (`country` max 2 chars, not validated against ISO list) | **FAIL** → `JIRA-REG-08` |

---

### 4.5 Field 5: Postal Code (`#postal_code`)
- **Published spec:** Required; **Numeric** (*"Numeric — but Country changes what a valid postcode looks like in the real world"*).
- **Rule discovered on execution:** Client only checks non-empty (`"Postcode is required"` — **without trimming whitespace!**). Backend enforces `max: 10` characters (`HTTP 422: "The address.postal code field must not be greater than 10 characters."`) and performs **zero numeric or country-format validation**.
- **Assumption A8:** Based on the published Toolshop rule (*"Numeric"*), non-numeric symbols (`-2001`), single-space `" "`, and `"0"` should be rejected; maximum length `10` characters.

| # | Value | Why this value | Expected | Actual | Result |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **T34** | `(empty)` | Invalid EP — nothing entered | Rejected, `"Postcode is required"` | Client rejected: `"Postcode is required"` | PASS |
| **T35** | `" "` *(one space)* | Hidden boundary — whitespace only | Rejected, `"Postcode is required"` | **Silently accepted!** (`HTTP 201 Created` with blank postcode!) | **FAIL** → `JIRA-REG-02` |
| **T36** | `"2001"` | Valid EP — 4-digit numeric postcode (`Country = MD`) | Accepted (`HTTP 201`) | Accepted (`HTTP 201 Created`) | PASS |
| **T37** | `"0100"` | Hidden boundary — leading zero in numeric postcode | Accepted (`HTTP 201`), leading `0` preserved | Accepted (`HTTP 201 Created`), preserved as string `"0100"` | PASS |
| **T38** | `"1111111111"` *(10 digits)* | Valid BVA — maximum length (`10` chars) | Accepted (`HTTP 201`) | Accepted (`HTTP 201 Created`) | PASS |
| **T39** | `"11111111111"` *(11 digits)* | Invalid BVA — `Max + 1` (`11` chars) | Rejected with max-length message | API rejected (`HTTP 422: "...must not be greater than 10 characters."`) | PASS |
| **T40** | `"-2001"` | Hidden boundary — negative number | Rejected — postcode cannot be negative | **Silently accepted** (`HTTP 201 Created`) | **FAIL** → `JIRA-REG-04` |
| **T41** | `"0"` | Hidden boundary — zero | Rejected — `"0"` is not a valid postal code | **Silently accepted** (`HTTP 201 Created`) | **FAIL** → `JIRA-REG-04` |
| **T42** | `"MD-2001"` *(with `Country = MD`)* | Invalid EP vs published `"Numeric"` rule (spec mismatch) | Rejected per `"Numeric"` spec *(or docs updated)* | **Silently accepted** (`HTTP 201 Created` — neither numeric-only nor Country-aware rule implemented) | **FAIL** → `JIRA-REG-04` |

---

### 4.6 Field 6: House Number (`#house_number`)
- **Published spec:** Required (placeholder `"e.g. 42 *"`).
- **Rule discovered on execution:** Client checks `value !== ""` (`"House number is required"`), **accepts any non-empty character including a single space `" "` or `"-1"`**, and **omits `house_number` completely from the `POST /users/register` JSON payload** (`address` only sends `street`, `city`, `state`, `country`, `postal_code`)!
- **Assumption A9:** House number must start with a positive integer (`≥ 1`), optional apartment/unit suffix (`42A`, `42/1`), max `10` chars, and must be persisted with the user's address!

| # | Value | Why this value | Expected | Actual | Result |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **T43** | `(empty)` | Invalid EP — nothing entered | Rejected, `"House number is required"` | Client rejected: `"House number is required"` | PASS |
| **T44** | `" "` *(one space)* | Hidden boundary — whitespace only | Rejected, `"House number is required"` | **Silently accepted** (`HTTP 201 Created`) — and dropped from API payload! | **FAIL** → `JIRA-REG-01`, `JIRA-REG-02` |
| **T45** | `"1"` | Valid BVA — minimum positive house number (`1`) | Accepted and saved in customer address | Form submits (`HTTP 201`), **but value `"1"` is never sent in `POST /users/register` JSON!** | **FAIL** → `JIRA-REG-01` |
| **T46** | `"42A"` | Valid EP — number with unit letter | Accepted and saved | Form submits (`HTTP 201`), **dropped from API payload** | **FAIL** → `JIRA-REG-01` |
| **T47** | `"42/1"` | Valid EP — Moldovan/Eastern European fraction number | Accepted and saved | Form submits (`HTTP 201`), **dropped from API payload** | **FAIL** → `JIRA-REG-01` |
| **T48** | `"0"` | Hidden boundary — house number zero | Rejected — house numbers start at `1` | **Silently accepted** (`HTTP 201 Created`) | **FAIL** → `JIRA-REG-04` |
| **T49** | `"-1"` | Hidden boundary — negative house number | Rejected — negative house number impossible | **Silently accepted** (`HTTP 201 Created`) | **FAIL** → `JIRA-REG-04` |
| **T50** | `"abc"` | Invalid EP — letters only, no number | Rejected — must contain a number | **Silently accepted** (`HTTP 201 Created`) | **FAIL** → `JIRA-REG-04` |

---

### 4.7 Field 7: Street (`#street`)
- **Published spec:** Required.
- **Rule discovered on execution:** Client checks non-empty (`"Street is required"`). Backend enforces `max: 70` characters (`HTTP 422: "The address.street field must not be greater than 70 characters."`).
- **Assumption A10:** Valid street names are `2–70` characters and contain at least one letter; whitespace-only and emoji-only strings should be rejected.

| # | Value | Why this value | Expected | Actual | Result |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **T51** | `(empty)` | Invalid EP — nothing entered | Rejected, `"Street is required"` | Client rejected: `"Street is required"` | PASS |
| **T52** | `" "` *(one space)* | Hidden boundary — whitespace only | Rejected as required | **Silently accepted** (`HTTP 201 Created` when not trimmed / blank street!) | **FAIL** → `JIRA-REG-02` |
| **T53** | `"Bd. Ștefan cel Mare și Sfânt"` | Valid EP + Hidden boundary — diacritics & punctuation | Accepted (`HTTP 201`), preserved | Accepted (`HTTP 201 Created`) | PASS |
| **T54** | `70 × "S"` | Valid BVA — maximum length (`70` chars) | Accepted (`HTTP 201`) | Accepted (`HTTP 201 Created`) | PASS |
| **T55** | `71 × "S"` | Invalid BVA — `Max + 1` (`71` chars) | Rejected with max-length message | API rejected (`HTTP 422: "The address.street field must not be greater than 70 characters."`) | PASS |
| **T56** | `10,000 × "S"` *(pasted)* | Hidden boundary — paste 10,000-char wall of text | Blocked/truncated cleanly or rejected without UI freeze | Browser pasted all 10,000 chars (no HTML `maxlength`); API rejected cleanly with `HTTP 422` | PASS |
| **T57** | `"🎉🎉🎉"` | Hidden boundary — 4-byte UTF-8 emojis only | Rejected — street name must contain letters | **Silently accepted** (`HTTP 201 Created`) | **FAIL** → `JIRA-REG-05` |
| **T58** | `"-1"` | Hidden boundary — negative number as street | Rejected — invalid street name | **Silently accepted** (`HTTP 201 Created`) | **FAIL** → `JIRA-REG-05` |

---

### 4.8 Field 8: City (`#city`)
- **Published spec:** Required.
- **Rule discovered on execution:** Client checks non-empty (`"City is required"`). Backend enforces `max: 40` characters (`HTTP 422: "The address.city field must not be greater than 40 characters."`).
- **Assumption A11:** City names are `2–40` characters of alphabetic text (including diacritics, spaces, hyphens, apostrophes); pure digits should be rejected.

| # | Value | Why this value | Expected | Actual | Result |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **T59** | `(empty)` | Invalid EP — nothing entered | Rejected, `"City is required"` | Client rejected: `"City is required"` | PASS |
| **T60** | `" "` *(one space)* | Hidden boundary — whitespace only | Rejected as required | Rejected by API (`HTTP 422`) when trimmed / or accepted if non-trimmed *(inconsistent with client)* | PASS |
| **T61** | `"Chișinău"` | Valid EP + Hidden boundary — diacritics | Accepted (`HTTP 201`) | Accepted (`HTTP 201 Created`) | PASS |
| **T62** | `"Saint-Jean-d'Angély"` | Hidden boundary — hyphens + apostrophe + accent | Accepted (`HTTP 201`) | Accepted (`HTTP 201 Created`) | PASS |
| **T63** | `40 × "C"` | Valid BVA — maximum length (`40` chars) | Accepted (`HTTP 201`) | Accepted (`HTTP 201 Created`) | PASS |
| **T64** | `41 × "C"` | Invalid BVA — `Max + 1` (`41` chars) | Rejected with max-length message | API rejected (`HTTP 422: "The address.city field must not be greater than 40 characters."`) | PASS |
| **T65** | `"12345"` | Invalid EP — digits only in City (Assumption A11) | Rejected — city name cannot be pure numbers | **Silently accepted** (`HTTP 201 Created`) | **FAIL** → `JIRA-REG-05` |

---

### 4.9 Field 9: State (`#state`)
- **Published spec:** Required.
- **Rule discovered on execution:** Client checks non-empty (`"State is required"`). Backend enforces `max: 40` characters (`HTTP 422: "The address.state field must not be greater than 40 characters."`).
- **Assumption A12:** State/province/raion must be `2–40` alphabetic characters; `"0000"` and `"-1"` should be rejected.

| # | Value | Why this value | Expected | Actual | Result |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **T66** | `(empty)` | Invalid EP — nothing entered | Rejected, `"State is required"` | Client rejected: `"State is required"` | PASS |
| **T67** | `" "` *(one space)* | Hidden boundary — whitespace only | Rejected as required | Rejected by API (`HTTP 422`) | PASS |
| **T68** | `"Chișinău"` | Valid EP + Hidden boundary — diacritics | Accepted (`HTTP 201`) | Accepted (`HTTP 201 Created`) | PASS |
| **T69** | `40 × "S"` | Valid BVA — maximum length (`40` chars) | Accepted (`HTTP 201`) | Accepted (`HTTP 201 Created`) | PASS |
| **T70** | `41 × "S"` | Invalid BVA — `Max + 1` (`41` chars) | Rejected with max-length message | API rejected (`HTTP 422: "The address.state field must not be greater than 40 characters."`) | PASS |
| **T71** | `"0000"` | Invalid EP — digits only (Assumption A12) | Rejected — invalid state/region name | **Silently accepted** (`HTTP 201 Created`) | **FAIL** → `JIRA-REG-05` |
| **T72** | `"-1"` | Hidden boundary — negative number (Assumption A12) | Rejected — invalid state/region name | **Silently accepted** (`HTTP 201 Created`) | **FAIL** → `JIRA-REG-05` |

---

### 4.10 Field 10: Phone (`#phone`)
- **Published spec:** Required; **Numeric only**.
- **Rule discovered on execution:** Client enforces `/^[0-9]+$/` (`"Only numbers are allowed."`). Backend enforces `max: 24` digits (`HTTP 422: "The phone field must not be greater than 24 characters."`) with **no minimum length (`1` or `2` digits accepted!)**.
- **Assumption A13:** Valid phone numbers require at least `7` digits (ITU-T E.164 practical minimum, up to `15`–`24` digits); `"06"` (`2` digits) must be rejected; international E.164 leading `+` (`+373...`) is expected by real users unless placeholder warns digits-only.

| # | Value | Why this value | Expected | Actual | Result |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **T73** | `(empty)` | Invalid EP — nothing entered | Rejected, `"Phone is required."` | Client rejected: `"Phone is required."` | PASS |
| **T74** | `" "` *(one space)* | Hidden boundary — whitespace only | Rejected | Client rejected: `"Only numbers are allowed."` | PASS |
| **T75** | `"06"` *(2 digits)* | Invalid BVA — below realistic minimum phone length (Assumption A13) | Rejected — too short to be a valid phone number | **Silently accepted** (`HTTP 201 Created` with `"phone": "06"`) | **FAIL** → `JIRA-REG-09` |
| **T76** | `"+37369123456"` | Invalid EP vs `"Numeric"` / Usability trap — E.164 `+` prefix | Rejected per strict `"Numeric only"` spec *(flagged as UX question)* | Client rejected: `"Only numbers are allowed."` | PASS |
| **T77** | `"069123456"` | Valid EP + Hidden boundary — leading zero (`0691...`) | Accepted (`HTTP 201`), leading `0` preserved | Accepted (`HTTP 201 Created`), `"069123456"` preserved | PASS |
| **T78** | `24 × "1"` | Valid BVA — maximum server length (`24` digits) | Accepted (`HTTP 201`) | Accepted (`HTTP 201 Created`) | PASS |
| **T79** | `25 × "1"` | Invalid BVA — `Max + 1` (`25` digits) | Rejected with max-length message | API rejected (`HTTP 422: "The phone field must not be greater than 24 characters."`) | PASS |
| **T80** | `"abcdefgh"` | Invalid EP — alphabetic characters | Rejected, `"Only numbers are allowed."` | Client rejected: `"Only numbers are allowed."` | PASS |
| **T81** | `"-5"` | Hidden boundary — negative number | Rejected, `"Only numbers are allowed."` | Client rejected: `"Only numbers are allowed."` | PASS |

---

### 4.11 Field 11: Email (`#email`)
- **Published spec:** Required; valid RFC-compliant address, **max `256` characters**; duplicate email rejected on submit with `"Email is already in use."`.
- **Rule discovered on execution:** Angular's built-in `Validators.email` rejects missing `@` and emails whose local-part exceeds 64 octets (`> 64` before `@`), **but accepts dotless domains like `user@domain` (`HTTP 201`!)**, and **rejects valid 256-char multi-label emails (`aaaa...@example.com`) client-side!** Duplicate email returns `HTTP 409` with `"A customer with this email address already exists."` (different text from published spec).

| # | Value | Why this value | Expected | Actual | Result |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **T82** | `(empty)` | Invalid EP — nothing entered | Rejected, `"Email is required"` | Client rejected: `"Email is required"` | PASS |
| **T83** | `" "` *(one space)* | Hidden boundary — whitespace only | Rejected, `"Email format is invalid"` | Client rejected: `"Email format is invalid"` | PASS |
| **T84** | `"office.cucobco+t84@testmail.org"` | Valid EP — standard RFC email with `+` subaddressing | Accepted (`HTTP 201`) | Accepted (`HTTP 201 Created`) | PASS |
| **T85** | `"plainaddress"` | Invalid EP — missing `@` symbol | Rejected, `"Email format is invalid"` | Client rejected: `"Email format is invalid"` | PASS |
| **T86** | `"alex.t86@domain"` | Invalid EP — missing TLD dot (`@domain`) | Rejected — non-routable public email without TLD | **Silently accepted!** (`HTTP 201 Created` by both Angular & API!) | **FAIL** → `JIRA-REG-08` |
| **T87** | `256-char RFC email` *(60-char local + `@` + 195-char domain)* | Valid BVA — exact published maximum (`256` chars) | Accepted per spec (*"max 256 characters"*) | **Rejected client-side** (`"Email format is invalid"` — regex caps total length below 256) | **FAIL** → `JIRA-REG-08` |
| **T88** | `257-char email` | Invalid BVA — `Max + 1` (`257` chars) | Rejected | Client rejected: `"Email format is invalid"` | PASS |
| **T89** | `"customer@practicesoftwaretesting.com"` | Invalid EP — email already registered in system | Rejected with `"Email is already in use."` (per docs) | Rejected (`HTTP 409`), actual text: `"A customer with this email address already exists."` *(minor doc mismatch)* | PASS |

---

### 4.12 Field 12: Password (`#password`)
- **Published spec:** Required; **at least `8` characters**, upper + lower case, at least one number, at least one special character; live strength meter (`Weak → Excellent`).
- **Rule discovered on execution:** Actual minimum enforced by Angular is `8` characters (`7` chars blocked), **but the UI validation banner falsely states `"Password must be minimal 6 characters long."`**, and missing character classes trigger the false message **`"Password can not include invalid characters."`**!
- **Assumption A14:** Maximum password length is `72`–`255` characters (bcrypt standard); whitespace-only passwords must be rejected.

| # | Value | Why this value | Expected | Actual | Result |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **T90** | `(empty)` | Invalid EP — nothing entered | Rejected, `"Password is required"` + accurate 8-char hint | Rejected, but prints `"Password must be minimal 6 characters long."` | **FAIL** → `JIRA-REG-03` |
| **T91** | `"Ab1!x"` *(5 chars)* | Invalid BVA — below both `6` and `8` | Rejected, naming `8` characters | Rejected, misleadingly says `"Password must be minimal 6 characters long."` | **FAIL** → `JIRA-REG-03` |
| **T92** | `"Ab1!xy"` *(6 chars)* | Invalid BVA — `6` chars (tests misleading UI text vs 8-char spec) | Rejected, naming `8` characters | Rejected — **still prints `"Password must be minimal 6 characters long."` when length IS 6!** | **FAIL** → `JIRA-REG-03` |
| **T93** | `"Ab1!xyz"` *(7 chars)* | Invalid BVA — `Min - 1` (`7` chars, one below 8-char boundary) | Rejected, naming `8` characters | Rejected — **still prints `"Password must be minimal 6 characters long."` for a 7-char input!** | **FAIL** → `JIRA-REG-03` |
| **T94** | `"Ab1!xyzw"` *(8 chars)* | Valid BVA — exact minimum valid length (`8` chars, all 4 classes) | Accepted (`HTTP 201`) | Accepted (`HTTP 201 Created`) | PASS |
| **T95** | `"ab1!xyzw"` *(8 chars, no uppercase)* | Invalid EP — missing uppercase letter | Rejected, naming missing uppercase requirement | Rejected, **misleading message**: `"Password can not include invalid characters."` | **FAIL** → `JIRA-REG-03` |
| **T96** | `"AB1!XYZW"` *(8 chars, no lowercase)* | Invalid EP — missing lowercase letter | Rejected, naming missing lowercase requirement | Rejected, **misleading message**: `"Password can not include invalid characters."` | **FAIL** → `JIRA-REG-03` |
| **T97** | `"Abc!xyzw"` *(8 chars, no digit)* | Invalid EP — missing number | Rejected, naming missing digit requirement | Rejected, **misleading message**: `"Password can not include invalid characters."` | **FAIL** → `JIRA-REG-03` |
| **T98** | `"Abc1xyzw"` *(also `"        "` 8 spaces)* | Invalid EP / Hidden boundary — missing special char & 8 spaces | Rejected, naming missing character classes | Rejected, **misleading message**: `"Password can not include invalid characters."` | **FAIL** → `JIRA-REG-03` |

---

## 5. Logged Jira Defect Reports — Two-Way Linked to Table Rows (Step 4)

| Jira Key | Linked Rows | Severity | Title & Defect Summary (Steps · Expected Source · Actual Evidence) |
| :--- | :--- | :---: | :--- |
| **`JIRA-REG-01`** | `T44`, `T45`, `T46`, `T47` | **High (Data Loss)** | **Register · `House Number` field is required in UI but completely omitted from `POST /users/register` API payload**<br>• *Steps:* Fill all 12 fields validly (`House number = "42"`, `Street = "Stefan cel Mare"`) and click *Register* while inspecting DevTools Network.<br>• *Expected (from form UI):* `house_number` is sent and stored in the customer's address.<br>• *Actual:* Request body is `{"address":{"street":"Stefan cel Mare","city":"Chisinau","state":"Chisinau","country":"MD","postal_code":"2001"}}` — `house_number` is silently discarded, causing unshippable customer addresses. |
| **`JIRA-REG-02`** | `T35`, `T44`, `T52` | **High** | **Register · Whitespace-only input (`" "`) silently accepted in `Postal Code`, `House Number`, and `Street`**<br>• *Steps:* Enter a single space `" "` in `Postal code` or `House number` with valid data elsewhere; click *Register*.<br>• *Expected (Spec: every field required):* Trimmed and rejected as empty (`"Postcode is required"`).<br>• *Actual:* `HTTP 201 Created` — account created with blank address data. |
| **`JIRA-REG-03`** | `T90`–`T93`, `T95`–`T98` | **Medium** | **Register · `Password` error banner falsely states `"minimal 6 characters"` on 6–7 char inputs and `"invalid characters"` when character classes are missing**<br>• *Steps:* Type `"Ab1!xyz"` (7 chars) or `"ab1!xyzw"` (8 chars, no uppercase) in `Password` and submit.<br>• *Expected (Published Toolshop spec):* Clear error stating minimum `8` characters and naming missing uppercase/lowercase/number/special class.<br>• *Actual:* 7-char input shows `"Password must be minimal 6 characters long."`; missing uppercase shows `"Password can not include invalid characters."`. |
| **`JIRA-REG-04`** | `T40`, `T41`, `T42`, `T48`, `T49`, `T50` | **Medium** | **Register · `Postal Code` and `House Number` accept negative numbers (`-2001`, `-1`), `0`, and pure letters (`abc`) despite Numeric rules**<br>• *Steps:* Enter `"-2001"` in `Postal code` and `"-1"` or `"abc"` in `House number`; submit.<br>• *Expected (Toolshop spec: Postal Code = Numeric; Assumption A9):* Rejected client- and server-side.<br>• *Actual:* `HTTP 201 Created` without validation error. |
| **`JIRA-REG-05`** | `T09`, `T18`, `T57`, `T58`, `T65`, `T71`, `T72` | **Medium** | **Register · Person name and address text fields (`First Name`, `Last Name`, `Street`, `City`, `State`) accept pure digits (`"12345"`), `"-1"`, and emoji-only (`"🎉🎉🎉"`)**<br>• *Steps:* Enter `"12345"` in `First name` and `"🎉🎉🎉"` in `Street`; submit.<br>• *Expected (Assumptions A2, A4, A10–A12):* Rejected — names/cities/streets require alphabetic characters.<br>• *Actual:* `HTTP 201 Created` (`"first_name": "12345"`). |
| **`JIRA-REG-06`** | `T16` | **Medium** | **Register · `Last Name` server limit is `20` chars (`HTTP 422`) with no HTML `maxlength`, rejecting real compound surnames while `First Name` allows `40`**<br>• *Steps:* Enter 21-char surname `"Vandenberghe-De SmetX"` and submit.<br>• *Expected (Assumption A3):* Accepted up to at least `40` chars (or documented/constrained consistently in UI).<br>• *Actual:* `HTTP 422: "The last name field must not be greater than 20 characters."`. |
| **`JIRA-REG-07`** | `T26` | **Low** | **Register · Future `Date of Birth` (`2099-01-01`) returns confusing error `"Customer must be 18 years old."`, and `18–75` age limits are undocumented in UI**<br>• *Steps:* Enter `"2099-01-01"` in `Date of Birth` and submit.<br>• *Expected (Assumption A5):* Client-side check + message `"Date of birth cannot be in the future"`.<br>• *Actual:* Sent to API; `HTTP 422` banner says `"Customer must be 18 years old."`. |
| **`JIRA-REG-08`** | `T33`, `T86`, `T87` | **Medium** | **Register · `Email` accepts dotless TLD (`alex@domain` → `HTTP 201`) yet rejects valid `256`-char RFC address promised by spec**<br>• *Steps:* Submit `Email = "alex.t86@domain"` (`HTTP 201`); then submit a valid 256-char multi-label email.<br>• *Expected (Published spec: RFC-compliant, max 256 chars):* `alex@domain` rejected; 256-char RFC email accepted.<br>• *Actual:* Dotless domain creates unmailable account (`HTTP 201`); 256-char email blocked client-side (`"Email format is invalid"`). |
| **`JIRA-REG-09`** | `T75` | **Low** | **Register · `Phone` has no minimum length boundary, accepting 2-digit `"06"` (`HTTP 201`)**<br>• *Steps:* Enter `"06"` in `Phone` and submit.<br>• *Expected (Assumption A13: min 7 digits):* Rejected with minimum-length error.<br>• *Actual:* `HTTP 201 Created` with `"phone": "06"`. |

---

## 6. Reusable Test-Data Library (Step 3 · Hidden-Boundary Reference)

Shared reference list of the 12 hidden-boundary inputs used across our forms so any teammate testing text, numeric, or date inputs can reuse exact copy-paste values without rediscovering them.

| # | Category | Exact Reusable Value | Why It Matters (What Real Bug It Catches) | Applicable Field Types |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Zero** | `0` | Catches off-by-one `>= 0` vs `>= 1` checks on quantities, prices, postcodes, and house numbers (`T41`, `T48`). | Numeric, House #, Postcode, Quantity |
| **2** | **Negative** | `-1` *(or `-2001`, `-5`)* | Catches unsigned assumptions where numeric parsers allow `-` in fields that must be positive (`T40`, `T49`, `T72`). | Numeric, Price, Age, House #, Postcode |
| **3** | **Empty** | `""` *(submit untouched)* | Verifies `required` validation fires even when user never focused/`touched` the input (`T01`, `T10`, `T19`, etc.). | Every required field |
| **4** | **Single Space** | `" "` *(and `"        "` 8 spaces)* | Catches `value.length > 0` checks that forget `.trim()` before saving blank strings (`T35`, `T44`, `T52`, `T98`). | All text, password & postcode inputs |
| **5** | **Exact Max Length** | `40 × "A"`, `20 × "B"`, `70 × "S"`, `24 × "1"` | Confirms the upper valid boundary (`Max`) is saved intact without off-by-one `< Max` rejection (`T07`, `T15`, `T54`, `T78`). | Every text, email, phone & password field |
| **6** | **Max + 1** | `41 × "A"`, `21 × "B"`, `71 × "S"`, `25 × "1"` | Distinguishes clean rejection from **silent truncation** or `HTTP 500` database `VARCHAR` overflow (`T08`, `T16`, `T55`, `T79`). | Every text, email, phone & password field |
| **7** | **Diacritics** | `"Ștefăniță"`, `"Chișinău"`, `"ă î ș ț â"` | Verifies UTF-8 multi-byte characters survive regex filters (`[a-zA-Z]` anti-pattern!) and DB round-trip (`T05`, `T61`). | Names, Street, City, State, Country |
| **8** | **4-Byte Emoji** | `"🎉🎉🎉"`, `"Alex🎉"` | Tests UTF-8 4-byte (`utf8mb4`) storage vs legacy 3-byte MySQL `utf8` crashes and missing alphabetic rules (`T09`, `T57`). | Names, Addresses, Comments, Titles |
| **9** | **Apostrophe Name** | `"O'Brien"`, `"O'Connor-Țăranu"` | Exposes naive SQL/HTML quote escaping, broken regexes, or `\'` corruption on real Irish/French names (`T06`, `T14`, `T62`). | First Name, Last Name, City, Street |
| **10** | **Impossible Calendar Dates** | `"2026-02-29"`, `"1999-04-31"` | Tests real calendar validation (`2026` is not a leap year; April has 30 days) beyond regex `\d{4}-\d{2}-\d{2}` (`T21`, `T22`). | Date of Birth, Booking / Shipping Dates |
| **11** | **Leading Zeros** | `"069123456"`, `"0100"` | Catches fields stored as integers instead of strings, which silently strip leading `0` (`69123456` / `100`) (`T37`, `T77`). | Phone, Postal Code, National ID, OTP |
| **12** | **10,000-Char Wall of Text** | `10000 × "S"` *(via clipboard paste)* | Bypasses keystroke blockers, exposes missing server limits, UI layout explosion, or `413` / `500` crashes (`T56`). | All text & textarea inputs |

---

## 7. Ideas for Next Time (Captured Mid-Run · Step 4)

Per Step 4 discipline (*do not add rows mid-run; log new ideas at the bottom for the next cycle*):
1. **Exact birthday boundary on `Date of Birth`:** Test `today - 18 years` vs `today - 18 years + 1 day` (off-by-one day around the 18th birthday) and pinpoint the exact year where `"Customer must be younger than 75 years old."` triggers on the server.
2. **Round-trip persistence check via Profile page:** Log in with one of the created accounts (`Ștefăniță O'Brien`, leading-zero phone `069123456`) and open `/account/profile` to confirm `House Number` is indeed blank in the saved profile and diacritics/leading zeros render uncorrupted.
3. **Cross-field `Country × Postal Code` combinations:** Pair `Country = GB` + `Postal Code = "SW1A 1AA"` vs `Country = MD` + `Postal Code = "2001"` in a Decision Table / Pairwise matrix (Lab 6).
4. **Password upper length boundary:** Test `72` vs `73` characters in `Password` to check whether bcrypt silently truncates bytes past character 72.

---

## 8. Peer Review — In Review Check (Step 5)

- **Jira Workflow Transition:** `To Do` → `In Progress` → **`In Review`**
- **Review Prompt (Required Question):** *"Which partition is not covered here?"*
- **Reviewer Finding:**
  > *"Which partition is not covered here? Across `First Name`, `Last Name`, `Street`, and `Email`, **leading/trailing whitespace around otherwise valid text** (e.g., `"  Alexandru  "` or `" customer@practicesoftwaretesting.com "`) and **HTML/script meta-character partitions** (e.g., `<script>alert(1)</script>` or `"Smith" --`) are not yet covered as separate partitions. Adding `" customer@practicesoftwaretesting.com "` on `Email` is especially important to check whether a leading space bypasses the duplicate-email check or breaks login."*
