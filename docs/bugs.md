# Lista bug-urilor
    pasul 1 pentru toate bugurile mai intai accesam siteul

## 1.Task-ul poate fi creat fara denumire
    pasii: 
        2. apasam butonul create task (fara a introduce denumire)
        3. nu trebuie sa apara un task nou


## 2.La stergerea unui task cu aceeasi denumire, sunt sterse toate
    - indiferent de denumire
    - infiferent de importanta / categorir
    pasii:
        2. creem 2 taskuri cu aceeasi denumire (de exemplu testare)
            a.introducem denumirea 'testare' in caseta "What do you need to do"
            b.apasam butonul create task
            c.repetam a si b inca o data        
        3. apasam butonul delete
        4. asteptam sa fie sters doar un task

## 3.Editarea unui task nu este vizibila
    de facto aceasta este vizibila dupa salvare, dar nu functioneza corect caseta cascada la Importance si Category (Nu este afisata schimbarea)


## 4.Dupa editari sortarea nu este corecta
    putem edita importanta unui task de la low la high dar ordinea acestuia nu se va modifica

## 5.Editarea nu modifica importanta / categoria
    este afisata schimbarea, dar sistemul nu ia in considerare aceasta

## 6.Stergerea nu este definitiva
    dispare pe moment, apare la refresh
        Pasii:
            1.introducem denumirea testare in caseta "What do you need to do"
            2.apasam butonul create task
            3.apasam butonul delete la taskul creat
            4.facem refresh la pagina
            5.asteptam sa nu existe nicio testare


## 7.Editarea se realizeaza incorect
    se modifica importanta, categoria, dispare descrierea
        Pasii:
            1.introducem denumirea testare in caseta "What do you need to do"
            2.introducem nota 'testarea modificarii' in caseta Add a note (optional)
            3.apasam butonul create task
            4.accesam butonul Edit la taskul creat
            5.modificam importanta taskului din lista derulanta de la medium la high
            6.Accesam butonul save changes
            7.asteptam ca nota 'testarea modificarii' sa fie afisata 

## 8.Sortatrea nu este corecta
    La selectarea de la important la neimportant mai intai se afiseaza medium, low apoi high
        Pasii:
            1.introducem denumirea 'low priority' in caseta "What do you need to do"
                selectam prioritatea low
            2.accesam butonul create task
            1.introducem denumirea 'medium priority' in caseta "What do you need to do"
                selectam prioritatea medium
            2.accesam butonul create task
            1.introducem denumirea 'high priority' in caseta "What do you need to do"
                selectam prioritatea high
            2.accesam butonul create task
            7.din caseta derulanta setam sortarea priority low to high
            8.asteptam ca teskurile sa fie in ordinea  low priority  ->   medium priority  ->  high priority
        
## 9.Titlurile taskurilor editate sunt cu litera mica
    la editarea titlului, nu apare majuscula la fel ca la creeare
        Pasii:
            1.introducem denumirea 'testare' in caseta "What do you need to do"            
            3.apasam butonul create task
            4.accesam butonul Edit la taskul creat
            5.modificam denumirea din caseta title la 'test'
            6.Accesam butonul save changes
            7.asteptam ca nota 'testarea modificarii' sa fie afisata