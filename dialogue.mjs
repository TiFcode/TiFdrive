const stories=`Am învățat să desenez cu brațul stâng.|Prima mea stea a avut șase colțuri.
Am construit o stație de încărcare solară.|Acum și roboții mici ajung la priză.
Am reparat o jucărie cu o rotiță de ceas.|Ursulețul poate să danseze din nou.
Am înregistrat ciripitul de dimineață.|E noul meu sunet de pornire.
Mi-am reglat senzorii pentru ploaie.|Acum deosebesc fiecare picătură.
Am învățat limbajul semnelor.|Azi am spus bună doar cu degetele.
Am plantat o floare lângă atelier.|I-am făcut un senzor de sete.
Am mers prima oară fără hartă.|M-am orientat după turnul cu ceas.
Am învățat să citesc povești cu voce tare.|Fac altă voce pentru fiecare personaj.
Am inventat o îmbrățișare cu presiune reglabilă.|Până și un balon e în siguranță.
Mi-am programat o pauză de privit norii.|Primul nor semăna cu o baterie.
Am construit o rampă pentru un robot pe roți.|Acum putem urca amândoi la bibliotecă.
Am făcut o hartă cu locuri liniștite.|Am marcat băncile de sub tei.
Am învățat să țin în palmă un ou.|Motoarele mele pot fi foarte delicate.
Am deschis un atelier pentru roboți curioși.|Prima lecție e despre cum punem întrebări.
Am găsit o funcție nouă pentru antena mea.|Pot urmări zborul rândunelelor.
Am refolosit piesele unui ceas vechi.|Din arcuri am făcut un fluture.
Am învățat să merg în ritmul unui copil.|Pașii mici lasă timp pentru descoperiri.
Am desenat un curcubeu cu ledurile mele.|A apărut unul și în geamul de vizavi.
Am început un jurnal de bord.|Prima pagină e despre prima noastră plimbare.
Am programat un robot să sorteze semințe.|La primăvară vom avea o grădină colorată.
Am exersat mersul pe vârfuri.|Am trecut pe lângă o pisică fără s-o trezesc.
Am pus un mic telescop pe umăr.|Aseară am văzut craterele Lunii.
Am învățat cum se face un avion de hârtie.|Am calculat un zbor peste trei bănci.
Am tradus codul Morse în lumini.|Acum putem spune salut de la distanță.
Am construit un adăpost pentru păsări.|Am păstrat o deschidere pentru vrăbii.
Am învățat să modelez lut.|Am lăsat amprenta degetului meu metalic pe o cană.
Mi-am actualizat dicționarul de emoții.|Azi am adăugat cuvântul uimire.
Am organizat o plimbare pentru roboții noi.|Fiecare a ales pe rând direcția.
Am pus senzori pe o bicicletă.|Acum numără și bălțile prin care trece.
Am făcut un album cu răsărituri.|Nici două fotografii nu au aceeași culoare.
Am scris un program de economisit energie.|Cu energia rămasă mai fac o plimbare.
Am învățat să număr stelele.|Am început cu cele din Carul Mare.
Am decorat carcasa cu frunze colorate.|Fiecare frunză îmi amintește de o stradă.
Am învățat să cos un nasture.|Am folosit camera macro ca lupă.
Am testat o nouă mișcare de dans.|Genunchii mei se îndoaie acum în același ritm.
Am reparat lumina de pe alee.|Acum ne vedem zâmbetele și seara.
Am învățat să citesc în Braille.|Senzorii din degete pot descoperi povești.
Am făcut o busolă dintr-un magnet mic.|Nordul e chiar dincolo de parc.
Am creat un calendar al faptelor bune.|În fiecare zi aprind câte un led.`.split('\n').map(s=>s.split('|'))
const questions=[
 'Ce ți-a plăcut cel mai mult?', 'Îmi povestești un detaliu?', 'Ce ai descoperit?', 'Ce ai păstrat în memorie?', 'Și ce te-a făcut să zâmbești?'
]
const endings=[
 'Îmi place cum gândești. Încercăm și împreună?', 'Asta vreau să le povestesc și celorlalți roboți!', 'Ce idee! Mă inspiri să încerc ceva nou.', 'Notez în jurnal: azi am învățat ceva de la tine.', 'Ce bine că ne-am întâlnit azi!'
]
export const dialogues=Array.from({length:1000},(_,i)=>{
 const n=i*313%1000,[a,b]=stories[n%40]
 return [a,questions[Math.floor(n/40)%5],b,endings[Math.floor(n/200)]]
})

export const lines=[...dialogues,
 ['De ce avem două brațe?','Ca să putem da o mână de ajutor!','Și cu cealaltă?','Salutăm un prieten!'],
 ['Azi am învățat un pas nou.','Îmi arăți și mie?','Sigur. Începem încet.','Uite, doi roboți care dansează!'],
 ['Ce ai în memoria ta preferată?','Prima zi când am ajutat un om.','Eu am salvat primul nostru salut.','Ce frumos că ne-am întâlnit!'],
 ['Mi-am încărcat bateria la soare.','Eu mi-am încărcat-o cu o idee!','Construim o grădină solară?','Da! Și lăsăm loc pentru flori.'],
 ['Ce superputere ai alege?','Să înțeleg toate limbile.','Începem cu limbajul semnelor?','Da! Așa putem vorbi cu mai mulți prieteni.'],
 ['Am o idee pentru următorul update.','Ce adăugăm?','Mai mult timp pentru joacă!','Votez da cu ambele brațe!'],
 ['Îmi place să fiu robot.','Ce îți place cel mai mult?','Pot învăța câte ceva în fiecare zi.','Atunci azi învățăm împreună!'],
 ['Ce auzi cu senzorii tăi?','Păsările și pașii noștri.','Parcă ținem ritmul împreună.','Orașul e orchestra noastră!']
]
export const passing=['Azi îmi antrenez curiozitatea!','Pas cu pas, învăț să merg mai bine.','Un salut îmi încarcă bateria!','Am loc în memorie pentru un prieten nou.','Ce bine e să explorăm împreună!','Senzorii mei au găsit o zi minunată!','Fiecare robot are un talent.','Azi aleg să ajut!','Îmi place să descopăr orașul.','Ce frumos sună pașii noștri!']
