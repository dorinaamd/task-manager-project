# Lab 6 — Decision Tables, State Transitions & Pairwise Testing

**Author:** Alexandru Cucobco (`alexandru-cucobco` · `office.cucobco@gmail.com`)  
**Course:** Software Testing · ASEM · Lab 6  
**Tools used:** Markdown Tables · Mermaid State Diagram · PictRider v1.0.15 (`https://pictrider.takeyaqa.dev`)

---

## A · Decision table

### A.1 Primary Rule Set — Option 2: Car Insurance Premium

#### Specification rules given
- Everyone starts at the **standard premium** (for concrete test calculations below, standard base premium = **1,000 EUR**).
- **Driver under 25** → **+30%**, unless they completed a **safety course**.
- **Any accident in the last 3 years** → **+20%**.
- **Under 25 and an accident in the last 3 years** → **refused**.

#### Conditions and Actions
- **Conditions (3 boolean inputs → $2^3 = 8$ full rules):**
  - **C1:** Driver under 25? (`Y` / `N`)
  - **C2:** Completed a safety course? (`Y` / `N`)
  - **C3:** Any accident in the last 3 years? (`Y` / `N`)
- **Actions (mutually exclusive outcomes):**
  - **A1:** Standard premium (`+0%`)
  - **A2:** Standard premium `+20%`
  - **A3:** Standard premium `+30%`
  - **A4:** Policy refused

#### Step 1 — Full Decision Table ($2^3 = 8$ columns)

Built systematically: C1 alternates in blocks of 4 (`Y Y Y Y N N N N`), C2 in blocks of 2 (`Y Y N N Y Y N N`), and C3 every column (`Y N Y N Y N Y N`).

| Condition / Action | Col 1 | Col 2 | Col 3 | Col 4 | Col 5 | Col 6 | Col 7 | Col 8 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **C1: Driver under 25?** | Y | Y | Y | Y | N | N | N | N |
| **C2: Completed safety course?** | Y | Y | N | N | Y | Y | N | N |
| **C3: Accident in last 3 years?** | Y | N | Y | N | Y | N | Y | N |
| **A1: Standard premium (+0%)** | | X | | | | X | | X |
| **A2: Standard + 20%** | | | | | X | | X | |
| **A3: Standard + 30%** | | | | X | | | | |
| **A4: Refused** | X | | X | | | | | |

#### Step 2 — Collapsing Rules (identifying don't-care `–` conditions)
1. **Merge Col 1 (`Y, Y, Y`) + Col 3 (`Y, N, Y`) → `R1 (Y, –, Y)`:** Both represent a driver under 25 with an accident in the last 3 years; both result in **A4 (Refused)** regardless of C2 (safety course). *(Note: logged as Open Question Q1 to confirm with the product owner that a safety course does not override refusal).*
2. **Keep Col 2 (`Y, Y, N`) → `R2 (Y, Y, N)`:** Driver under 25, completed safety course, no accident → **A1 (Standard premium)**. Cannot merge with `R5 (N, –, N)` because C2 matters when `C1 = Y` (`Col 2` vs `Col 4` have different outcomes!).
3. **Keep Col 4 (`Y, N, N`) → `R3 (Y, N, N)`:** Driver under 25, no safety course, no accident → **A3 (Standard + 30%)**.
4. **Merge Col 5 (`N, Y, Y`) + Col 7 (`N, N, Y`) → `R4 (N, –, Y)`:** Driver aged 25 or older with an accident → **A2 (Standard + 20%)**; safety course has no effect for drivers aged 25+.
5. **Merge Col 6 (`N, Y, N`) + Col 8 (`N, N, N`) → `R5 (N, –, N)`:** Driver aged 25 or older with no accident → **A1 (Standard premium)**; safety course has no effect for drivers aged 25+.

Self-check: **5 collapsed rules** (`R1`–`R5`), matching the expected rule count for Set 2 (`8 columns → 5 rules`).

#### Step 3 — Collapsed Decision Table (5 rules)

| Condition / Action | R1 | R2 | R3 | R4 | R5 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **C1: Driver under 25?** | Y | Y | Y | N | N |
| **C2: Completed safety course?** | – | Y | N | – | – |
| **C3: Accident in last 3 years?** | Y | N | N | Y | N |
| **A1: Standard premium (+0%)** | | X | | | X |
| **A2: Standard + 20%** | | | | X | |
| **A3: Standard + 30%** | | | X | | |
| **A4: Refused** | X | | | | |

#### Step 4 — Derived Test Cases (1 concrete test per collapsed rule)

Assuming base standard premium = **1,000 EUR**:

| Test ID | Rule | Concrete Test Data | Expected Result |
| :--- | :---: | :--- | :--- |
| **DT-A1** | **R1** | Driver age: `21` (DOB `2005-04-12`), Safety course: `Yes` (Cert `#SC-884`), Accidents in last 3 yrs: `1` (on `2025-09-10`), Base: `1,000 EUR` | **Policy refused** — application blocked with refusal notice (under 25 with recent accident) |
| **DT-A2** | **R2** | Driver age: `22` (DOB `2004-06-20`), Safety course: `Yes` (Cert `#SC-912`), Accidents in last 3 yrs: `0`, Base: `1,000 EUR` | **Standard premium (`1,000 EUR`, +0%)** — young-driver surcharge waived by safety course |
| **DT-A3** | **R3** | Driver age: `24` (DOB `2002-11-03`), Safety course: `No`, Accidents in last 3 yrs: `0`, Base: `1,000 EUR` | **Standard + 30% (`1,300 EUR`)** — under-25 surcharge applied |
| **DT-A4** | **R4** | Driver age: `31` (DOB `1995-02-18`), Safety course: `No`, Accidents in last 3 yrs: `2` (`2024-03-01`, `2025-11-15`), Base: `1,000 EUR` | **Standard + 20% (`1,200 EUR`)** — accident surcharge applied |
| **DT-A5** | **R5** | Driver age: `25` (exact boundary, DOB `2001-12-01`), Safety course: `No`, Accidents in last 3 yrs: `0` (last accident 4 years ago in `2022`), Base: `1,000 EUR` | **Standard premium (`1,000 EUR`, +0%)** — neither surcharge applies |

---

### A.2 Bonus Rule Set — Option 3: Discount Code ("Go Further" Exercise)

Included to demonstrate collapsing when identical outcomes (`10% off`) come from two non-mergeable business rules (`R1` vs `R2`).

#### Specification rules given
- Code not valid → message `"Invalid code"`, no discount.
- Valid code + member → `10% off`, any cart.
- Valid code + non-member + cart ≥ 100 → `10% off`.
- Valid code + non-member + cart under 100 → no discount, message `"Spend 100 to use this code"`.

#### Full Decision Table ($2^3 = 8$ columns)

| Condition / Action | Col 1 | Col 2 | Col 3 | Col 4 | Col 5 | Col 6 | Col 7 | Col 8 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **C1: Code valid?** | Y | Y | Y | Y | N | N | N | N |
| **C2: Member?** | Y | Y | N | N | Y | Y | N | N |
| **C3: Cart total ≥ 100?** | Y | N | Y | N | Y | N | Y | N |
| **A1: 10% discount applied** | X | X | X | | | | | |
| **A2: No discount, `"Spend 100 to use this code"`** | | | | X | | | | |
| **A3: No discount, `"Invalid code"`** | | | | | X | X | X | X |

#### Collapsed Decision Table (4 rules)
- Cols 1 & 2 merge into **R1 (`Y, Y, –`)**; Col 3 stays **R2 (`Y, N, Y`)** (cannot merge with R1 because `Y, N, N` gives A2); Col 4 stays **R3 (`Y, N, N`)**; Cols 5–8 merge into **R4 (`N, –, –`)**.

| Condition / Action | R1 | R2 | R3 | R4 |
| :--- | :---: | :---: | :---: | :---: |
| **C1: Code valid?** | Y | Y | Y | N |
| **C2: Member?** | Y | N | N | – |
| **C3: Cart total ≥ 100?** | – | Y | N | – |
| **A1: 10% discount applied** | X | X | | |
| **A2: No discount, `"Spend 100 to use this code"`** | | | X | |
| **A3: No discount, `"Invalid code"`** | | | | X |

#### Derived Test Cases (Option 3)

| Test ID | Rule | Concrete Test Data | Expected Result |
| :--- | :---: | :--- | :--- |
| **DT-B1** | **R1** | Code: `"SAVE10"` (valid), Account: `Member (logged in)`, Cart: `45.00 MDL` | **10% off** — final total `40.50 MDL` |
| **DT-B2** | **R2** | Code: `"SAVE10"` (valid), Account: `Guest (non-member)`, Cart: `100.00 MDL` (exact ≥ 100 boundary) | **10% off** — final total `90.00 MDL` |
| **DT-B3** | **R3** | Code: `"SAVE10"` (valid), Account: `Guest (non-member)`, Cart: `99.99 MDL` | **No discount** (`99.99 MDL`), message `"Spend 100 to use this code"` |
| **DT-B4** | **R4** | Code: `"EXPIRED99"` (invalid), Account: `Member (logged in)`, Cart: `250.00 MDL` | **No discount** (`250.00 MDL`), message `"Invalid code"` |

---

## B · State transitions

### Chosen Specification — Option 2: Online Order Lifecycle

> *"An order starts as New. The customer can pay, and it becomes Paid. A Paid order can be shipped, and then delivered. The customer can cancel an order that is New or Paid. A Delivered order can be returned within 14 days."*

### 1. States, Events, and Matrix Size
- **States (6):**
  1. `New` *(initial state when an order is placed)*
  2. `Paid` *(payment confirmed)*
  3. `Shipped` *(handed to courier / in transit)*
  4. `Delivered` *(received by customer)*
  5. `Cancelled` *(terminal state after cancellation)*
  6. `Returned` *(terminal state after a valid return within ≤ 14 days)*
- **Events (5):**
  1. `pay`
  2. `ship`
  3. `deliver`
  4. `cancel`
  5. `return` *(subject to guard condition: `days_since_delivery ≤ 14`)*
- **Total cells to decide:** $6 \text{ states} \times 5 \text{ events} = \mathbf{30\text{ cells}}$:
  - **6 valid transitions** (explicitly permitted by the specification)
  - **22 forbidden/impossible cells (`–`)** (must be actively refused by the system)
  - **2 unspecified cells (`?`)** (ambiguous in-transit scenarios not addressed by the specification → logged in Open Questions)

### 2. State Transition Diagram

```mermaid
stateDiagram-v2
    [*] --> New : create order
    New --> Paid : pay
    New --> Cancelled : cancel
    Paid --> Shipped : ship
    Paid --> Cancelled : cancel
    Shipped --> Delivered : deliver
    Shipped --> Cancelled : cancel? (Unspecified Q4)
    Shipped --> Returned : return? (Unspecified Q5)
    Delivered --> Returned : return [within 14 days]
    Cancelled --> [*]
    Returned --> [*]
```

### 3. Complete State Transition Table ($6 \times 5 = 30$ cells)

Legend:
- **State name** = valid transition target state
- **`–`** = impossible / forbidden transition (system must refuse the event and keep the current state)
- **`?`** = unspecified in requirements (logged as an Open Question)

| State ↓ \ Event → | `pay` | `ship` | `deliver` | `cancel` | `return` |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **New** | **Paid** | – | – | **Cancelled** | – |
| **Paid** | – | **Shipped** | – | **Cancelled** | – |
| **Shipped** | – | – | **Delivered** | **?** *(Q4)* | **?** *(Q5)* |
| **Delivered** | – | – | – | – | **Returned** *(if ≤ 14 days; `–` if > 14 days)* |
| **Cancelled** | – | – | – | – | – |
| **Returned** | – | – | – | – | – |

### 4. Derived State Transition Test Cases

#### Valid Transitions (all 6 valid cells + 14-day boundary guard)

| # | Start State | Event (with concrete input / condition) | Expected Result |
| :---: | :--- | :--- | :--- |
| **V1** | `New` | `pay` (Order `#ORD-101`, card payment `450 MDL` approved) | State becomes **`Paid`**; payment receipt recorded |
| **V2** | `New` | `cancel` (Customer clicks *Cancel Order* on unpaid `#ORD-102`) | State becomes **`Cancelled`**; no charge made, stock released |
| **V3** | `Paid` | `ship` (Warehouse dispatches paid `#ORD-101` with tracking AWB) | State becomes **`Shipped`**; tracking number attached |
| **V4** | `Paid` | `cancel` (Customer clicks *Cancel Order* on paid `#ORD-103` before dispatch) | State becomes **`Cancelled`**; refund initiated *(see Q6)* |
| **V5** | `Shipped` | `deliver` (Courier confirms delivery of `#ORD-101`) | State becomes **`Delivered`**; delivery timestamp saved |
| **V6** | `Delivered` | `return` on **Day 14** after delivery (`#ORD-101`, upper boundary of 14-day rule) | State becomes **`Returned`**; return label issued |

#### Invalid / Forbidden Transitions (`–` cells — testing that harmful actions are refused)

| # | Start State | Event (attempted invalid action) | Expected Result |
| :---: | :--- | :--- | :--- |
| **I1** | `Paid` | `pay` (Customer or retry webhook submits payment a second time on `#ORD-101`) | **Refused** — stays **`Paid`**, **no second charge** applied to card |
| **I2** | `New` | `ship` (Warehouse/API attempts to ship unpaid order `#ORD-104`) | **Refused** — stays **`New`**, error `"Cannot ship an unpaid order"` |
| **I3** | `Cancelled` | `ship` (Warehouse attempts to dispatch already cancelled order `#ORD-103`) | **Refused** — stays **`Cancelled`**, dispatch blocked |
| **I4** | `Cancelled` | `pay` (Payment link clicked after order `#ORD-102` was cancelled) | **Refused** — stays **`Cancelled`**, payment rejected |
| **I5** | `Delivered` | `cancel` (Customer tries to *Cancel* delivered order `#ORD-101` instead of *Return*) | **Refused** — stays **`Delivered`**, user directed to Return flow |
| **I6** | `Delivered` | `return` on **Day 15** after delivery (`#ORD-105`, 1 day past 14-day boundary) | **Refused** — stays **`Delivered`**, message `"14-day return window has expired"` |
| **I7** | `Returned` | `return` (Customer submits a duplicate return request on `#ORD-101`) | **Refused** — stays **`Returned`**, prevents duplicate refund |

#### Unspecified Transitions (`?` cells — probing specification gaps)

| # | Start State | Event | Expected / Question to Confirm |
| :---: | :--- | :--- | :--- |
| **U1** | `Shipped` | `cancel` (Customer clicks *Cancel* while parcel is in transit) | **Unspecified (`?` → Q4):** Should `Cancel` be disabled in `Shipped` (stays `Shipped`, message `"Wait for delivery to request a return"`), or trigger carrier recall? |
| **U2** | `Shipped` | `return` (Customer refuses package at courier handoff before `Delivered`) | **Unspecified (`?` → Q5):** Can courier refusal move `Shipped → Returned` directly, or must it pass through `Delivered` first? |

---

## C · Pairwise

### 1. Parameters and Combinatorial Space

Target feature: **"Create account" page**

- **Browser (3):** `Chrome`, `Firefox`, `Edge`
- **Device (3):** `Laptop`, `Phone`, `Tablet`
- **Language (3):** `English`, `Romanian`, `Russian`
- **Sign-up (2):** `Email`, `Google`

Exhaustive combinations: $3 \times 3 \times 3 \times 2 = \mathbf{54\text{ combinations}}$.

### 2. PictRider Generated Pairwise Table + Manual High-Risk Row

Input entered into **PictRider v1.0.15** (`https://pictrider.takeyaqa.dev`):
```text
Browser: Chrome, Firefox, Edge
Device: Laptop, Phone, Tablet
Language: English, Romanian, Russian
Sign-up: Email, Google
```

- **Exact row count generated by PictRider:** **10 rows** (`T1`–`T10`), reducing test execution effort from 54 combinations to 10 (**81.5% reduction**) while covering **100% of all 45 parameter-value pairs**.
- **Hand-added high-risk test (`T11`):** Added manually per Step C instructions, bringing the total suite to **11 rows**.

| Test # | Browser | Device | Language | Sign-up | Origin | Expected Result |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| **T1** | Edge | Phone | Romanian | Google | PictRider #1 | Account created via Google OAuth; welcome page in Romanian |
| **T2** | Chrome | Laptop | English | Email | PictRider #2 | Account created via Email; welcome page in English |
| **T3** | Firefox | Laptop | Russian | Google | PictRider #3 | Account created via Google OAuth; welcome page in Russian |
| **T4** | Edge | Tablet | English | Email | PictRider #4 | Account created via Email; welcome page in English |
| **T5** | Chrome | Phone | Russian | Email | PictRider #5 | Account created via Email; welcome page in Russian |
| **T6** | Firefox | Tablet | Romanian | Email | PictRider #6 | Account created via Email; welcome page in Romanian |
| **T7** | Firefox | Phone | English | Google | PictRider #7 | Account created via Google OAuth; welcome page in English |
| **T8** | Chrome | Laptop | Romanian | Google | PictRider #8 | Account created via Google OAuth; welcome page in Romanian |
| **T9** | Chrome | Tablet | Russian | Google | PictRider #9 | Account created via Google OAuth; welcome page in Russian |
| **T10** | Edge | Laptop | Russian | Email | PictRider #10 | Account created via Email; welcome page in Russian |
| **T11 ★** | **Chrome** | **Phone** | **Romanian** | **Google** | **Manual (High-Risk)** | Account created via Google OAuth mobile redirect; Romanian diacritics & mobile layout intact |

> **Why `T11` (`Chrome + Phone + Romanian + Google`) was added by hand:** In Moldova/Romania, **Chrome on a mobile Phone** using **Google Sign-Up** in **Romanian** is the single highest-traffic real-world user path, and mobile OAuth redirect popups combined with longer Romanian translated button labels (`Înregistrare cu contul Google`) frequently clip or lose session state on mobile viewports. In PictRider's 10 rows (`T1`–`T10`), `Chrome + Phone` was only paired with `Russian + Email` (`T5`), so this critical 4-way production scenario was never exercised.

### 3. Pairwise Coverage Verification Grids (every cell holds a test number from `T1`–`T10`)

#### Grid 1 (Required): `Browser × Device` (9 pairs — 9/9 covered)

| Browser ↓ \ Device → | Laptop | Phone | Tablet |
| :--- | :---: | :---: | :---: |
| **Chrome** | T2, T8 | T5 *(+T11)* | T9 |
| **Firefox** | T3 | T7 | T6 |
| **Edge** | T10 | T1 | T4 |

#### Grid 2 (Second pair check): `Browser × Language` (9 pairs — 9/9 covered)

| Browser ↓ \ Language → | English | Romanian | Russian |
| :--- | :---: | :---: | :---: |
| **Chrome** | T2 | T8 *(+T11)* | T5, T9 |
| **Firefox** | T7 | T6 | T3 |
| **Edge** | T4 | T1 | T10 |

#### Grid 3: `Device × Language` (9 pairs — 9/9 covered)

| Device ↓ \ Language → | English | Romanian | Russian |
| :--- | :---: | :---: | :---: |
| **Laptop** | T2 | T8 | T3, T10 |
| **Phone** | T7 | T1 *(+T11)* | T5 |
| **Tablet** | T4 | T6 | T9 |

#### Grids 4, 5 & 6: All `Sign-up` pairs (18 pairs — 18/18 covered)

| Parameter Value ↓ \ Sign-up → | Email | Google |
| :--- | :---: | :---: |
| **Browser: Chrome** | T2, T5 | T8, T9 *(+T11)* |
| **Browser: Firefox** | T6 | T3, T7 |
| **Browser: Edge** | T4, T10 | T1 |
| **Device: Laptop** | T2, T10 | T3, T8 |
| **Device: Phone** | T5 | T1, T7 *(+T11)* |
| **Device: Tablet** | T4, T6 | T9 |
| **Language: English** | T2, T4 | T7 |
| **Language: Romanian** | T6 | T1, T8 *(+T11)* |
| **Language: Russian** | T5, T10 | T3, T9 |

Zero empty cells across all 45 possible pairs ($9 + 9 + 9 + 6 + 6 + 6 = 45$).

### 4. What Kind of Bug Could Pairwise Miss?

Pairwise testing guarantees every **2-way pair** of values is tested together, so it can miss **3-way or 4-way interaction defects** that only trigger when three or more specific values coincide (for example, `Chrome + Phone + Romanian + Google` OAuth redirect failing only on mobile Romanian UI), as well as bugs involving **values omitted from the model** (such as Safari on iOS or invalid/empty inputs).

---

## Open questions

1. **Q1 (Section A — Car Insurance, Rule R1):** When a driver is **under 25** AND had an **accident in the last 3 years**, but ALSO **completed a safety course** (`Col 1: Y, Y, Y`), does the refusal rule strictly override the safety-course exemption, or does a post-accident safety course allow manual underwriting?
2. **Q2 (Section A — Car Insurance, Boundary):** For *"accident in the last 3 years"*, is the 3-year window measured to the exact calendar day from the policy start date (e.g., `≤ 3 years` inclusive), and does an accident where the driver was **not at fault** still trigger the `+20%` surcharge / refusal?
3. **Q3 (Section A.2 — Discount Code, Rule R4):** If a customer enters an **invalid code** while their cart is **also under 100** (`Col 8: N, N, N`), we assumed `"Invalid code"` takes priority over `"Spend 100 to use this code"` — is that validation order confirmed?
4. **Q4 (Section B — Online Order, `[Shipped, cancel]` = `?`):** The specification states a customer can cancel an order that is `New` or `Paid`, and return a `Delivered` order, but says nothing about `Shipped`. Should `Cancel` be disabled/refused once `Shipped` (requiring the customer to wait for delivery and use `Return`), or can support intercept a parcel in transit?
5. **Q5 (Section B — Online Order, `[Shipped, return]` = `?`):** What state should an order enter if the customer refuses delivery at the doorstep or the courier returns an undeliverable parcel directly from `Shipped` without ever reaching `Delivered`?
6. **Q6 (Section B — Online Order, `[Paid, cancel]`):** When a `Paid` order is cancelled (`V4`), is the customer refunded automatically, and should there be a separate `Refunded` state to track whether the money actually returned to the customer's card?
7. **Q7 (Section B — Online Order, 14-day return boundary):** Does *"within 14 days"* mean **14 calendar days** or **14 business days**, does Day 1 start on the `Delivered` date or the day after, and is the deadline checked when the customer *requests* the return online or when the warehouse *receives* the parcel?
