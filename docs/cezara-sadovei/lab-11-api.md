ID: 2405200555
- POST /pet: required = name, photoUrls, status ∈ {available, pending, sold}, responses listed= 405, lock=unlocked
- POST /Store/order: types= integer,string,boolean, status ∈ {placed, approved, delivered}, responses listed = 200,400 
- GET /stotre/order/{orderId}: valid ids = value>= 1 and <=10, other ids= Other values will generate exceptions
- Something the docs do Not says: Nu este clar dacă `DELETE` pe o resursă inexistentă trebuie să întoarcă `404` sau `200`/`400`.

## 2. Test cases
| ID  | Request              | Input             | Expected (docs) | Actual       | P/F |
|-----|----------------------|-------------------|-----------------|--------------|-----|
| T01 | POST /store/order    | my id, qty 2      | 200 + same body | 200          | P   |
| T02 | POST /store/order    | quantity -5       | 400             | 200          | F   |
| T03 | POST /store/order    | Empty body `{}    |`400` Invalid Order| 200        | F   |
| T04 | POST /store/order    | quantity two      | 400            | 400           | P   |
| T05 | POST/store/order     | shipDate tomorrow | 400            |400            | P   |
| T08 | DELETE /store/order/{orderId} | delete same order twice | 404 | 404      |   P  | 
| T09 | POST /pet             | pet without name | 405            | 200           |  F  |
| T10 | GET /store/order/{orderId} | 10-digit id | 200            | 400            |   F|

