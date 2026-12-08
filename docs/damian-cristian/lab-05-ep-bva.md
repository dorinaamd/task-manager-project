# Lab 5 — Equivalence Partitioning and Boundary Value Analysis

**Student:** Damian Cristian · **Group:** TI-241
**Form under test:** Toolshop Register — https://practicesoftwaretesting.com/auth/register
**Full version (all 12 fields, 113 rows):** `Lab5_EP_BVA_Damian_Cristian.docx`. This page keeps the 4 most important fields.

## How I designed it

1. For each field I wrote down the rule and where it comes from: **Spec** (lab requirements), **UI** (form messages), **API** (server validation), or **Assumption** (no source, my guess — a question for the product owner).
2. I split the inputs into valid and invalid **partitions** (EP). One value from a partition is enough, because all values in it should behave the same.
3. I tested the **edges** of each range (BVA): the last valid value and the first invalid value on each side.
4. Each test row changes **one field only**. All other fields keep a valid baseline value, so a rejection can only come from the field under test.

## ISTQB warm-up

| Q | Partitions | Answer |
|---|---|---|
| Q1 — range 18–25, which value is invalid? | < 18 · 18–25 · > 25 | a) 17 |
| Q2 — pass mark 24–40 | < 24 · 24–40 · > 40 | c) 29, 30, 31 |
| Q3 — alphanumeric textbox | letters · digits · letters + digits | c) Boo01k |
| Q4 — heater off < 18, on > 21 | < 18 · 18–21 · > 21 | c) 22, 23, 24 |

## Field 1 — First Name

**Rule:** required (Spec, UI); max 40 characters (API). **Assumption:** whitespace only = empty; digits only is not a name.

| Partition | Type |
|---|---|
| letters, length 1–40 | Valid |
| empty / whitespace only | Invalid |
| length > 40 | Invalid |
| digits only | Invalid (assumption) |

**Boundaries:** length 0 / 1 and 40 / 41.

| # | Value | Why | Expected |
|---|---|---|---|
| FN1 | (empty) | boundary 0, empty partition | "First name is required" |
| FN2 | one space | whitespace only | "First name is required" |
| FN3 | `A` | min valid length 1 | Accepted |
| FN4 | 40 letters | max valid length | Accepted, saved in full |
| FN5 | 41 letters | one over max | Rejected, not silently cut |
| FN6 | `12345` | digits only | Rejected (assumption) |

## Field 2 — Email

**Rule:** required; valid format; local part max 64; total max 256; must be unique (Spec, UI).

| Partition | Type |
|---|---|
| well-formed address within limits | Valid |
| empty | Invalid |
| no `@` | Invalid |
| local part > 64 / total > 256 | Invalid |
| already registered | Invalid |

**Boundaries:** local part 64 / 65 · total length 256 / 257.

| # | Value | Why | Expected |
|---|---|---|---|
| EM1 | (empty) | empty partition | "Email is required" |
| EM2 | `damian.lab5+01@example.com` | typical valid | Account created |
| EM3 | `damian.example.com` | no `@` | "Email format is invalid" |
| EM4 | 64 × `a` + `@example.com` | local part at max | Accepted |
| EM5 | 65 × `a` + `@example.com` | local part one over | Rejected |
| EM6 | same email as EM2 again | duplicate | "Email is already in use." |

## Field 3 — Password

**Rule:** required; min 8 characters; upper + lower case; a digit; a symbol (Spec). **Assumption:** max 40 (from the error text, not from the Spec).

| Partition | Type |
|---|---|
| 8–40 chars with upper, lower, digit, symbol | Valid |
| shorter than 8 | Invalid |
| missing upper / lower / digit / symbol | Invalid (4 partitions) |
| longer than 40 | Invalid (assumption) |

**Boundaries:** length 7 / 8 and 40 / 41.

| # | Value | Why | Expected |
|---|---|---|---|
| PW1 | `Qz7!mwK` (7) | one below min | Rejected, message says 8 |
| PW2 | `Qz7!mwKt` (8) | min valid | Accepted |
| PW3 | `qz7!mwkt` | no upper case | Rejected |
| PW4 | `Qzx!mwKt` | no digit | Rejected |
| PW5 | `Qz7 mwKt` | space is not a symbol | Rejected |
| PW6 | 41 characters | one over assumed max | Rejected |

## Field 4 — Postal Code

**Rule:** required; the format depends on the country (e.g. Netherlands `1234 AB`, space optional); max 10 characters (UI, API).

| Partition | Type |
|---|---|
| matches the country's format | Valid |
| empty | Invalid |
| wrong format for the country | Invalid |
| longer than 10 | Invalid |

**Boundaries (Netherlands):** 3 / 4 / 5 digits · space present / absent.

| # | Value | Why | Expected |
|---|---|---|---|
| PC1 | (empty) | empty partition | "Postcode is required" |
| PC2 | NL `1011AB` | typical valid | Accepted |
| PC3 | NL `1011 AB` | optional space | Accepted |
| PC4 | NL `101AB` | 3 digits, one below | Rejected |
| PC5 | NL `10111AB` | 5 digits, one over | Rejected |
| PC6 | Moldova, 11 characters | one over max 10 | Rejected |

## Summary

| Field | Partitions | Boundary values | Rows |
|---|---|---|---|
| First Name | 4 | 4 | 6 |
| Email | 5 | 4 | 6 |
| Password | 7 | 4 | 6 |
| Postal Code | 4 | 4 | 6 |

18 of 24 rows use an invalid value, so the design tests rejections, not only the happy path.

**Risks I noticed in the source code before running:** the password message says "minimal 6" while the rule is 8; the 40-character password limit is not enforced anywhere; whitespace-only values pass the form and are rejected later by the server with a technical message.
