# Lab 11 — API testing with Swagger Petstore

Student: Gurău Maxim, INFa-241 · Executed 8 December 2026 · Branch `lab-11-gurau-maxim`

## 1. The docs say

Sources read before requests: [Swagger UI](https://petstore.swagger.io/) and [live Swagger 2.0 specification](https://petstore.swagger.io/v2/swagger.json), Petstore version 1.0.7. Base URL: `https://petstore.swagger.io/v2`.

| Operation | Documented contract |
| --- | --- |
| POST /pet | JSON/XML body parameter required, schema Pet. Only documented response: 405 Invalid input; no success response is listed. |
| POST /store/order | JSON body parameter required, schema Order. 200 returns Order; 400 Invalid Order. |
| GET /store/order/{orderId} | Required integer int64 path parameter, minimum 1, maximum 10. Responses: 200 Order; 400 Invalid ID supplied; 404 Order not found. |

| Schema | Fields, types and constraints |
| --- | --- |
| Pet | Required properties: name (string) and photoUrls (array of strings). Optional id: integer int64; category: Category object; tags: array of Tag; status: string enum available/pending/sold. |
| Category and Tag | id: integer int64; name: string. Neither schema declares required properties. |
| Order | id and petId: integer int64; quantity: integer int32; shipDate: string date-time; status: string enum placed/approved/delivered; complete: boolean. No property is marked required; no quantity minimum is declared. |

The order body itself is required; that does not make every property required. The GET order ID limit conflicts with the worksheet's safe 10-digit test data, so large-ID readback is documented as a discrepancy rather than silently treating it as a conforming GET.

Other relevant contracts: GET pet/{petId} documents 200, 400 and 404 (description Pet not found). GET pet/findByStatus accepts available/pending/sold and documents a 200 Pet array or 400 Invalid status value. DELETE store/order/{orderId} requires a positive integer and documents 400/404; successful DELETE status is omitted. The JSON error object's exact message shape is not defined for every operation; assertions on message text also capture the observed baseline.

## 2. Test cases

The expected results below were specified before execution in a local plan. These are exploratory HTTP cases sent with Playwright's API client, **not claimed as clicks executed through Swagger UI**. All IDs are random 10-digit integers; each was checked with GET=404 first. Each created record was cleaned up and its absence confirmed with GET=404. No IDs 1–10 were used or modified. Omitted petId was returned as 0 by the service; no pet with that ID was modified.

| ID | Input/scenario | Expected (docs) | Actual status and response body | Result |
| --- | --- | --- | --- | --- |
| API01 | Create a valid order; ID 4293912072 | 200 and matching order fields | 200: `{"id":4293912072,"petId":0,"quantity":1,"shipDate":"2026-12-08T12:00:00.000+0000","status":"placed","complete":false}` | Pass |
| API02 | Order quantity zero; ID 1677076756 | 200; integer quantity has no documented minimum | 200: `{"id":1677076756,"petId":0,"quantity":0,"shipDate":"2026-12-08T12:00:00.000+0000","status":"placed","complete":false}` | Pass |
| API03 | Order quantity negative; ID 6054823917 | 200; integer quantity has no documented minimum | 200: `{"id":6054823917,"petId":0,"quantity":-5,"shipDate":"2026-12-08T12:00:00.000+0000","status":"placed","complete":false}` | Pass |
| API04 | Order status outside enum; ID 5185462124 | 400 Invalid Order; status must be placed, approved or delivered | 200: `{"id":5185462124,"petId":0,"quantity":1,"shipDate":"2026-12-08T12:00:00.000+0000","status":"not-a-status","complete":false}` | Fail |
| API05 | Order quantity as text; ID 2046353772 | 400 Invalid Order; quantity must be integer int32 | 500: `{"code":500,"type":"unknown","message":"something bad happened"}` | Fail |
| API06 | Invalid shipDate; ID 2037464691 | 400 Invalid Order; shipDate must have date-time format | 500: `{"code":500,"type":"unknown","message":"something bad happened"}` | Fail |
| API07 | Pet without required name; ID 1647720820 | 405 Invalid input; Pet requires name and photoUrls | 200: `{"id":1647720820,"photoUrls":[],"tags":[],"status":"available"}` | Fail |
| API08 | Delete own order twice; ID 1039627326 | Second delete: 404 Order not found; first successful DELETE status is unspecified | 404: `{"code":404,"type":"unknown","message":"Order Not Found"}` | Pass |
| API09 | Read own 10-digit order ID; ID 5882995481 | 400 Invalid ID supplied: documented maximum orderId is 10 | 200: `{"id":5882995481,"petId":0,"quantity":1,"shipDate":"2026-12-08T12:00:00.000+0000","status":"placed","complete":false}` | Fail |
| API10* | In Swagger UI, enter own 10-digit ID into GET /store/order/{orderId} and press Execute. | UI may reject the maximum-10 constraint before sending; this must be observed, not inferred. | No request sent through UI; no server response observed. Browser-control environment blocked inspection. | Not run — needs manual UI verification |

HTTP cases: **4 Pass, 5 Fail, 0 transport-blocked**. UI case: **1 Not run**. The requested two observed failures were exceeded; the required **observed Swagger-UI-blocked row was not achieved**. API10 is not labelled Blocked by Swagger UI because only the automation environment restriction was observed.

API01 evaluates POST; its extra GET readback is persistence evidence, not a pass verdict on the documented large-ID restriction. API09 specifically evaluates that restriction. Quantities 0 and -5 are valid integers under the published schema; accepting them is not a documented defect. Empty-body creation was not selected, because the server could allocate an uncontrolled ID and safe preflight/ownership would not be established.

## Questions for the team

- Should quantity have a minimum of 1, and which order fields should actually be required?
- Should optional order fields default to 0/false or remain absent?
- Is the GET orderId range 1–10 obsolete, or should the server enforce it?
- What are the success status/body contracts for POST pet and DELETE pet/order?
- Should schema validation happen consistently on the server, including required pet fields and enums?
- What error response body and status should malformed values return, and which checks should Swagger UI perform locally?

## 3. Bug report

**Title:** [POST /pet] Persists a nameless pet when the required name property is omitted.

**Preconditions:** The random test ID 1647720820 returned GET 404 before creation. No authentication secret was used in requests.

**Request:** `POST https://petstore.swagger.io/v2/pet`

```json
{
  "id": 1647720820,
  "photoUrls": [],
  "status": "available"
}
```

**Expected:** Pet schema declares `"required":["name","photoUrls"]`; POST lists `405` with description `Invalid input`. Reject the missing name without storing the record.

**Actual:** HTTP 200, response:

```json
{"id":1647720820,"photoUrls":[],"tags":[],"status":"available"}
```

**Persistence proof:** GET `https://petstore.swagger.io/v2/pet/1647720820` returned HTTP 200 with exactly `{"id":1647720820,"photoUrls":[],"tags":[],"status":"available"}`. This confirms an invalid saved object, beyond merely observing POST 200.

**Severity:** High — the required-field contract is not enforced and incomplete records are saved. **Priority:** P1 — consistent server validation is needed. Cleanup DELETE returned 200; final GET returned 404.

**Reproduction cURL (derived from the actual request):** The recorded ID has been cleaned up. Before repeating, generate a fresh random 10-digit ID and confirm GET=404; substitute it in all three commands. Do not overwrite a record if its lookup returns 200.

```bash
curl -i -X POST 'https://petstore.swagger.io/v2/pet' -H 'Accept: application/json' -H 'Content-Type: application/json' --data '{"id":1647720820,"photoUrls":[],"status":"available"}'
curl -i -H 'Accept: application/json' 'https://petstore.swagger.io/v2/pet/1647720820'
curl -i -X DELETE 'https://petstore.swagger.io/v2/pet/1647720820'
```

## 4. Automation

The spec has exactly six API tests using the request fixture; no browser page is created. The shared project is named chromium but API fixtures do not launch Chromium. The two additional green scenarios check available and sold status filtering. Every test that creates a pet allocates a separate unused ID and cleans up in finally, checking final absence. Unknown-pet and filter checks create no data.

| Test | Result | Test duration |
| --- | --- | --- |
| An unknown pet returns 404 and Pet not found | Pass | 1026 ms |
| A created pet can be read back with its name and status | Pass | 1233 ms |
| A deleted pet is no longer returned by GET | Pass | 1422 ms |
| Finding available pets returns only available pets | Pass | 1137 ms |
| Finding sold pets returns only sold pets | Pass | 834 ms |
| DOC-GAP POST pet rejects a missing required name | Fail (intentional) | 1239 ms |

**5 passed, 1 failed, 0 skipped**; suite duration 8152 ms. The DOC-GAP case genuinely fails against the live required-name discrepancy. Its soft assertions also record the returned body and persistence; finally still removes the created pet. It is not marked test.fail() or skipped. Successful POST/DELETE 200 checks in green lifecycle tests are observed baselines, since those success responses are absent from the spec.

### Actual failed trace

Extracted trace Network record for POST:

- Request: `POST https://petstore.swagger.io/v2/pet`.
- Exact body: `{"id":4648034386,"photoUrls":[],"status":"available"}`.
- Status: **200**.
- Exact response: `{"id":4648034386,"photoUrls":[],"tags":[],"status":"available"}`.
- Network duration: **145.510 ms**, read from the trace's resource-snapshot time field. The test's additional request/body-reading measurement was 150 ms; these measurements have different boundaries.
- Subsequent GET returned 200 with the saved nameless pet. Cleanup DELETE returned 200 and the final GET returned 404, also recorded in this trace.

Lab 10 comparison: the recorded Delete click took 57.647 ms; the full failed UI test took 6059 ms, including a 5000 ms assertion timeout. The failed API test took 1239 ms including setup/requests/cleanup. These are observations from different operations, not a performance benchmark.

The HTML report and trace server commands started successfully at ports 9324 and 9334. Their interactive GUI review remains unverified because Computer Use could not confidently determine the Windows browser URL. The requests, bodies, timing and cleanup above were verified directly from the actual trace files.

### Commands and local evidence

From the isolated Lab 11 worktree, using the existing installed dependency/config:

```powershell
$env:PLAYWRIGHT_HTML_OUTPUT_DIR='../evidence/lab11/report'
$env:PLAYWRIGHT_JSON_OUTPUT_FILE='../evidence/lab11/results.json'
npx playwright test tests/gurau-maxim-api.spec.ts --workers=1 --output=../evidence/lab11/results --reporter=list,html,json
npx playwright show-report ../evidence/lab11/report --host 127.0.0.1 --port 9324
npx playwright show-trace ../evidence/lab11/results/gurau-maxim-api-DOC-GAP-PO-3ed71-cts-a-missing-required-name-chromium/trace.zip --host 127.0.0.1 --port 9334
```

Portable command: `npx playwright test tests/gurau-maxim-api.spec.ts`.

Original workspace evidence: `.lab-work/evidence/lab11/report/index.html`, `.lab-work/evidence/lab11/results.json`, `.lab-work/evidence/lab11/results/gurau-maxim-api-DOC-GAP-PO-3ed71-cts-a-missing-required-name-chromium/trace.zip`. Exploratory request logs: `.lab-work/api-manual-results.json`. These generated artifacts stay local. The only student deliverables are this Markdown file and the API spec, plus necessary .gitignore entries missing from the base branch. Shared config and application code are unchanged.

### Request/response evidence for the exploratory cases

### API01: Create a valid order

All HTTP request/response bodies below were recorded from execution. Expected result was written in the local plan before requests were sent.

- `GET https://petstore.swagger.io/v2/store/order/4293912072` — 404, 779 ms; response `{"code":1,"type":"error","message":"Order not found"}`.
- `POST https://petstore.swagger.io/v2/store/order` — 200, 218 ms; request `{"id":4293912072,"quantity":1,"shipDate":"2026-12-08T12:00:00.000Z","status":"placed","complete":false}`; response `{"id":4293912072,"petId":0,"quantity":1,"shipDate":"2026-12-08T12:00:00.000+0000","status":"placed","complete":false}`.
- `GET https://petstore.swagger.io/v2/store/order/4293912072` — 200, 166 ms; response `{"id":4293912072,"petId":0,"quantity":1,"shipDate":"2026-12-08T12:00:00.000+0000","status":"placed","complete":false}`.
- Cleanup: DELETE 200, body `{"code":200,"type":"unknown","message":"4293912072"}`; GET 404, body `{"code":1,"type":"error","message":"Order not found"}`.

### API02: Order quantity zero

All HTTP request/response bodies below were recorded from execution. Expected result was written in the local plan before requests were sent.

- `GET https://petstore.swagger.io/v2/store/order/1677076756` — 404, 155 ms; response `{"code":1,"type":"error","message":"Order not found"}`.
- `POST https://petstore.swagger.io/v2/store/order` — 200, 270 ms; request `{"id":1677076756,"quantity":0,"shipDate":"2026-12-08T12:00:00.000Z","status":"placed","complete":false}`; response `{"id":1677076756,"petId":0,"quantity":0,"shipDate":"2026-12-08T12:00:00.000+0000","status":"placed","complete":false}`.
- `GET https://petstore.swagger.io/v2/store/order/1677076756` — 200, 149 ms; response `{"id":1677076756,"petId":0,"quantity":0,"shipDate":"2026-12-08T12:00:00.000+0000","status":"placed","complete":false}`.
- Cleanup: DELETE 200, body `{"code":200,"type":"unknown","message":"1677076756"}`; GET 404, body `{"code":1,"type":"error","message":"Order not found"}`.

### API03: Order quantity negative

All HTTP request/response bodies below were recorded from execution. Expected result was written in the local plan before requests were sent.

- `GET https://petstore.swagger.io/v2/store/order/6054823917` — 404, 162 ms; response `{"code":1,"type":"error","message":"Order not found"}`.
- `POST https://petstore.swagger.io/v2/store/order` — 200, 222 ms; request `{"id":6054823917,"quantity":-5,"shipDate":"2026-12-08T12:00:00.000Z","status":"placed","complete":false}`; response `{"id":6054823917,"petId":0,"quantity":-5,"shipDate":"2026-12-08T12:00:00.000+0000","status":"placed","complete":false}`.
- `GET https://petstore.swagger.io/v2/store/order/6054823917` — 200, 232 ms; response `{"id":6054823917,"petId":0,"quantity":-5,"shipDate":"2026-12-08T12:00:00.000+0000","status":"placed","complete":false}`.
- Cleanup: DELETE 200, body `{"code":200,"type":"unknown","message":"6054823917"}`; GET 404, body `{"code":1,"type":"error","message":"Order not found"}`.

### API04: Order status outside enum

All HTTP request/response bodies below were recorded from execution. Expected result was written in the local plan before requests were sent.

- `GET https://petstore.swagger.io/v2/store/order/5185462124` — 404, 171 ms; response `{"code":1,"type":"error","message":"Order not found"}`.
- `POST https://petstore.swagger.io/v2/store/order` — 200, 230 ms; request `{"id":5185462124,"quantity":1,"shipDate":"2026-12-08T12:00:00.000Z","status":"not-a-status","complete":false}`; response `{"id":5185462124,"petId":0,"quantity":1,"shipDate":"2026-12-08T12:00:00.000+0000","status":"not-a-status","complete":false}`.
- `GET https://petstore.swagger.io/v2/store/order/5185462124` — 200, 152 ms; response `{"id":5185462124,"petId":0,"quantity":1,"shipDate":"2026-12-08T12:00:00.000+0000","status":"not-a-status","complete":false}`.
- Cleanup: DELETE 200, body `{"code":200,"type":"unknown","message":"5185462124"}`; GET 404, body `{"code":1,"type":"error","message":"Order not found"}`.

### API05: Order quantity as text

All HTTP request/response bodies below were recorded from execution. Expected result was written in the local plan before requests were sent.

- `GET https://petstore.swagger.io/v2/store/order/2046353772` — 404, 180 ms; response `{"code":1,"type":"error","message":"Order not found"}`.
- `POST https://petstore.swagger.io/v2/store/order` — 500, 147 ms; request `{"id":2046353772,"quantity":"two","shipDate":"2026-12-08T12:00:00.000Z","status":"placed","complete":false}`; response `{"code":500,"type":"unknown","message":"something bad happened"}`.
- `GET https://petstore.swagger.io/v2/store/order/2046353772` — 404, 197 ms; response `{"code":1,"type":"error","message":"Order not found"}`.
- Cleanup: DELETE 404, body `{"code":404,"type":"unknown","message":"Order Not Found"}`; GET 404, body `{"code":1,"type":"error","message":"Order not found"}`.

### API06: Invalid shipDate

All HTTP request/response bodies below were recorded from execution. Expected result was written in the local plan before requests were sent.

- `GET https://petstore.swagger.io/v2/store/order/2037464691` — 404, 145 ms; response `{"code":1,"type":"error","message":"Order not found"}`.
- `POST https://petstore.swagger.io/v2/store/order` — 500, 193 ms; request `{"id":2037464691,"quantity":1,"shipDate":"tomorrow","status":"placed","complete":false}`; response `{"code":500,"type":"unknown","message":"something bad happened"}`.
- `GET https://petstore.swagger.io/v2/store/order/2037464691` — 404, 144 ms; response `{"code":1,"type":"error","message":"Order not found"}`.
- Cleanup: DELETE 404, body `{"code":404,"type":"unknown","message":"Order Not Found"}`; GET 404, body `{"code":1,"type":"error","message":"Order not found"}`.

### API07: Pet without required name

All HTTP request/response bodies below were recorded from execution. Expected result was written in the local plan before requests were sent.

- `GET https://petstore.swagger.io/v2/pet/1647720820` — 404, 196 ms; response `{"code":1,"type":"error","message":"Pet not found"}`.
- `POST https://petstore.swagger.io/v2/pet` — 200, 164 ms; request `{"id":1647720820,"photoUrls":[],"status":"available"}`; response `{"id":1647720820,"photoUrls":[],"tags":[],"status":"available"}`.
- `GET https://petstore.swagger.io/v2/pet/1647720820` — 200, 171 ms; response `{"id":1647720820,"photoUrls":[],"tags":[],"status":"available"}`.
- Cleanup: DELETE 200, body `{"code":200,"type":"unknown","message":"1647720820"}`; GET 404, body `{"code":1,"type":"error","message":"Pet not found"}`.

### API08: Delete own order twice

All HTTP request/response bodies below were recorded from execution. Expected result was written in the local plan before requests were sent.

- `GET https://petstore.swagger.io/v2/store/order/1039627326` — 404, 195 ms; response `{"code":1,"type":"error","message":"Order not found"}`.
- `POST https://petstore.swagger.io/v2/store/order` — 200, 180 ms; request `{"id":1039627326,"quantity":1,"shipDate":"2026-12-08T12:00:00.000Z","status":"placed","complete":false}`; response `{"id":1039627326,"petId":0,"quantity":1,"shipDate":"2026-12-08T12:00:00.000+0000","status":"placed","complete":false}`.
- `GET https://petstore.swagger.io/v2/store/order/1039627326` — 200, 171 ms; response `{"id":1039627326,"petId":0,"quantity":1,"shipDate":"2026-12-08T12:00:00.000+0000","status":"placed","complete":false}`.
- `DELETE https://petstore.swagger.io/v2/store/order/1039627326` — 200, 150 ms; response `{"code":200,"type":"unknown","message":"1039627326"}`.
- `DELETE https://petstore.swagger.io/v2/store/order/1039627326` — 404, 435 ms; response `{"code":404,"type":"unknown","message":"Order Not Found"}`.
- Cleanup: DELETE 404, body `{"code":404,"type":"unknown","message":"Order Not Found"}`; GET 404, body `{"code":1,"type":"error","message":"Order not found"}`.

### API09: Read own 10-digit order ID

All HTTP request/response bodies below were recorded from execution. Expected result was written in the local plan before requests were sent.

- `GET https://petstore.swagger.io/v2/store/order/5882995481` — 404, 171 ms; response `{"code":1,"type":"error","message":"Order not found"}`.
- `POST https://petstore.swagger.io/v2/store/order` — 200, 147 ms; request `{"id":5882995481,"quantity":1,"shipDate":"2026-12-08T12:00:00.000Z","status":"placed","complete":false}`; response `{"id":5882995481,"petId":0,"quantity":1,"shipDate":"2026-12-08T12:00:00.000+0000","status":"placed","complete":false}`.
- `GET https://petstore.swagger.io/v2/store/order/5882995481` — 200, 166 ms; response `{"id":5882995481,"petId":0,"quantity":1,"shipDate":"2026-12-08T12:00:00.000+0000","status":"placed","complete":false}`.
- Cleanup: DELETE 200, body `{"code":200,"type":"unknown","message":"5882995481"}`; GET 404, body `{"code":1,"type":"error","message":"Order not found"}`.


### Remaining worksheet steps

Manually execute API10 in Swagger UI and record whether the UI truly blocks the request before sending. Complete the interactive report/trace walkthrough. No classroom review or teacher merge is claimed.
