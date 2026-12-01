# Laborator 11 · Testare API — Duca Alexandr · id-ul meu: 2611211144
 
## 1. Documentația spune
- POST /pet: obligatorii = `name`, `photoUrls`; status ∈ {available, pending, sold}; răspunsuri listate = doar **405 Invalid input** (niciun 200 nu e listat); lacăt = da 🔒 (petstore_auth, write:pets)
- POST /store/order: tipuri = id (int64), petId (int64), quantity (int32), shipDate (date-time), status (string), complete (boolean); status ∈ {placed, approved, delivered}; răspunsuri listate = 200 successful operation, 400 Invalid Order
- GET /store/order/{orderId}: id-uri valide = numere întregi >= 1 și <= 10; alte id-uri → „vor genera excepții"; răspunsuri listate = 200, 400 Invalid ID supplied, 404 Order not found
- Ce documentația NU spune: dacă `quantity` poate fi 0 sau negativ (nu e definit niciun minim) și ce se întâmplă cu id-urile peste 10 la POST. POST /pet nu listează niciun răspuns 200.
> Verifică fiecare rând de mai sus pe petstore.swagger.io și corectează ce diferă de ce vezi tu pe ecran.
 
## 2. Cazuri de test
Coloana „Așteptat" e scrisă din documentație. Completează **Actual** și **P/F** după ce trimiți fiecare cerere (din Swagger sau din testele Playwright).
 
| ID  | Cerere                         | Date de intrare                          | Așteptat (documentație)               | Actual | P/F |
|-----|--------------------------------|------------------------------------------|---------------------------------------|--------|-----|
| T01 | GET /pet/{id}                  | id-ul meu, animal încă necreat           | 404 „Pet not found"                   |        |     |
| T02 | POST /pet apoi GET /pet/{id}   | id-ul meu, name Lab11-duca, status available | salvat, GET întoarce același name/status |    |     |
| T03 | DELETE /pet/{id} apoi GET      | id-ul meu + 1                            | ștergere reușită, apoi GET 404        |        |     |
| T04 | POST /store/order apoi GET     | id-ul meu + 2, quantity 2                | 200 + același corp                    |        |     |
| T05 | POST /store/order              | quantity -5                              | 400 Invalid Order                     |        |     |
| T06 | POST /store/order              | status „shipped" (nu e în listă)         | 400 Invalid Order                     |        |     |
| T07 | POST /store/order              | quantity „two" (text)                    | 400 Invalid Order                     |        |     |
| T08 | POST /store/order              | shipDate „tomorrow"                      | 400 Invalid Order                     |        |     |
| T09 | POST /store/order              | corp gol {}                              | 400 Invalid Order                     |        |     |
| T10 | DELETE /store/order/{id} de 2 ori | id-ul meu + 2, două ștergeri          | a doua ștergere 404 Order not found   |        |     |
| T11 | POST /pet                      | animal fără name                         | 405 Invalid input                     |        |     |
| T12 | GET /store/order/{id}          | id-ul meu de 10 cifre                    | în afara 1–10 → eroare (400/404)      |        |     |
 
Marchează cu steluță (*) orice rând pe care Swagger UI refuză să-l trimită („Please correct the following validation errors") și scrie „blocat de Swagger UI" la Actual. Trimite-l din cod.
 
## Întrebări pentru echipă
- Este quantity 0 o comandă validă? Documentația nu spune.
- Este valid un quantity negativ? Documentația nu definește un minim.
- De ce POST /pet listează doar 405 și niciun 200?
## 3. Raport de bug
> Completează după ce ai rulat T05–T09 și știi rezultatul real. Alege rândul F care i-ar afecta cel mai tare pe utilizatori.
 
Titlu: POST /store/order acceptă quantity negativ (-5) și îl salvează
Cerere: POST https://petstore.swagger.io/v2/store/order
Corp trimis:
```json
{ "id": 2611211147, "petId": 1, "quantity": -5, "status": "placed", "complete": false }
```
Așteptat: 400 Invalid Order (documentația listează „400 Invalid Order" pentru comenzi invalide)
Actual: <codul de stare + corpul răspunsului primit>
Dovada că s-a salvat: GET https://petstore.swagger.io/v2/store/order/2611211147 → <corpul>
Severitate: <Mare/Medie/Mică> deoarece <un quantity negativ într-o comandă reprezintă date de business invalide>
Dovezi:
```bash
curl -X 'POST' 'https://petstore.swagger.io/v2/store/order' \
  -H 'Content-Type: application/json' \
  -d '{"id":2611211147,"petId":1,"quantity":-5,"status":"placed","complete":false}'
```
 
## 4. Automatizare
- Teste: 6 · trecute <5> · eșuate <1> (DOC-GAP: comanda cu quantity -5 este respinsă cu 400)
- Testul roșu corespunde cu: T05 / raportul de bug din secțiunea 3
- Trace: a trimis <corpul cererii>, a primit <cod + corp>, a durat <N> ms
 