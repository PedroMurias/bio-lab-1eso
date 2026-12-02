# Contingut dels esquemes de cada tema (sintaxi JS dins de cadenes)
ESQ = {
't1': ("La Terra a l'Univers", r"""[
  { id: 'univ', nom: "L'Univers", root: "L'Univers", c: [
    { t: 'Galàxies', col: C.vi, d: 'Agrupacions de milers de milions d\'estrelles', c: [
      { t: 'La Via Làctia', d: 'La nostra galàxia, espiral', ch: ['100.000 anys llum', '200.000 milions d\'estrelles'] },
      { t: 'Andròmeda', d: 'La galàxia gran més propera', ch: ['2,5 milions d\'anys llum'] } ] },
    { t: 'Estrelles', col: C.am, d: 'Boles de gas amb llum i calor pròpies', c: [
      { t: 'El Sol', d: 'La nostra estrella' }, { t: 'Pròxima Centauri', d: 'La més propera: 4,2 anys llum' } ] },
    { t: 'Mesurar distàncies', col: C.bl, d: 'Distàncies enormes', c: [
      { t: 'Any llum', d: 'Distància que recorre la llum en un any', ch: ['9,5 bilions de km'] },
      { t: 'Model heliocèntric', d: 'Copèrnic: el Sol al centre' } ] } ],
    rec: 'Un <b>any llum</b> és una distància, no un temps.' },
  { id: 'ss', nom: 'El sistema solar', root: 'Sistema solar', c: [
    { t: 'El Sol', col: C.am, d: 'Estrella central amb el 99,8 % de la massa', c: [ { t: 'Fa llum i calor pròpies' } ] },
    { t: 'Planetes rocosos', col: C.or, d: 'Petits i fets de roca', c: [ { t: 'Mercuri' }, { t: 'Venus' }, { t: 'La Terra' }, { t: 'Mart' } ] },
    { t: 'Planetes gasosos', col: C.bl, d: 'Gegants de gas, amb anells', c: [ { t: 'Júpiter', d: 'El més gran' }, { t: 'Saturn' }, { t: 'Urà' }, { t: 'Neptú' } ] },
    { t: 'Altres astres', col: C.vi, d: 'Sense llum pròpia', c: [ { t: 'Satèl·lits', d: 'Giren al voltant d\'un planeta: la Lluna' }, { t: 'Asteroides', d: 'Cinturó entre Mart i Júpiter' }, { t: 'Cometes', d: 'Gel i pols amb cua' } ] } ],
    rec: 'Entre els planetes rocosos i els gasosos hi ha el <b>cinturó d\'asteroides</b>.' },
  { id: 'mov', nom: 'Moviments de la Terra', root: 'La Terra es mou', c: [
    { t: 'Rotació', col: C.te, d: 'Gira sobre el seu eix', c: [ { t: '24 hores' }, { t: 'Dia i nit' } ] },
    { t: 'Translació', col: C.gr, d: 'Volta al voltant del Sol', c: [ { t: '365 dies i 6 hores', d: 'Anys de traspàs' }, { t: 'Amb l\'eix inclinat 23,4°', d: 'Estacions de l\'any' } ] },
    { t: 'La Lluna', col: C.pk, d: 'Satèl·lit de la Terra', c: [ { t: 'Fases', ch: ['Nova', 'Quart creixent', 'Plena', 'Quart minvant'] }, { t: 'Eclipsis', ch: ['De Sol: lluna nova', 'De Lluna: lluna plena'] }, { t: 'Marees', d: 'L\'atracció de la Lluna' } ] } ],
    rec: 'A l\'estiu fa calor perquè els raigs arriben més <b>perpendiculars</b>, no perquè siguem més a prop del Sol.' },
  { id: 'cien', nom: 'El mètode científic', chain: [
    { t: 'Observació', d: 'Veure un fenomen' }, { t: 'Pregunta', d: 'Què vull saber?' }, { t: 'Hipòtesi', d: 'Possible explicació comprovable' }, { t: 'Experiment', d: 'Només canvia una variable' }, { t: 'Conclusió', d: 'Es confirma o es rebutja' } ],
    rec: 'L\'<b>astronomia</b> és una ciència; l\'astrologia no es pot comprovar.' },
]"""),
't2': ('La geosfera', r"""[
  { id: 'capes', nom: 'La Terra per dins', chain: [
    { t: 'Escorça', d: '5-70 km, roca sòlida' }, { t: 'Mantell', d: 'La capa més gruixuda' }, { t: 'Nucli extern', d: 'Ferro i níquel líquids' }, { t: 'Nucli intern', d: 'Ferro i níquel sòlids, >5.000 °C' } ],
    rec: 'Com més endins, més <b>densitat</b>, més <b>temperatura</b> i més pressió.' },
  { id: 'min', nom: 'Els minerals', root: 'Minerals', c: [
    { t: 'Què són', col: C.te, d: 'Substàncies naturals, sòlides i inorgàniques', c: [ { t: 'Composició química fixa' }, { t: 'Sovint formen cristalls' } ] },
    { t: 'Propietats', col: C.am, d: 'Per identificar-los', c: [
      { t: 'Duresa', d: 'Escala de Mohs', ch: ['Talc 1', 'Guix 2', 'Calcita 3', 'Quars 7', 'Diamant 10'] },
      { t: 'Ratlla', d: 'Color de la pols', ch: ['Pirita: negra', 'Or: daurada'] },
      { t: 'Brillantor', ch: ['Metàl·lica', 'No metàl·lica'] }, { t: 'Densitat', d: 'La galena és molt densa' } ] } ],
    rec: 'Un mineral <b>ratlla</b> tots els que tenen una duresa més petita.' },
  { id: 'roq', nom: 'Les roques', root: 'Roques', c: [
    { t: 'Magmàtiques', col: C.or, d: 'Del magma refredat', c: [ { t: 'Plutòniques', d: 'Refredament lent, cristalls grans', ch: ['Granit'] }, { t: 'Volcàniques', d: 'Refredament ràpid', ch: ['Basalt', 'Pumita'] } ] },
    { t: 'Sedimentàries', col: C.am, d: 'De sediments compactats', c: [ { t: 'Calcària', d: 'Amb fòssils; fa bombolles amb àcid' }, { t: 'Gres', d: 'Sorra cimentada' }, { t: 'Conglomerat', d: 'Còdols arrodonits' } ] },
    { t: 'Metamòrfiques', col: C.vi, d: 'Transformades per pressió i temperatura', c: [ { t: 'Marbre', d: 'Ve de la calcària' }, { t: 'Pissarra', d: 'Ve de l\'argila' } ] } ],
    rec: 'Les roques es classifiquen per <b>com s\'han format</b>.' },
  { id: 'cicle', nom: 'El cicle de les roques', chain: [
    { t: 'Magma', d: 'Roca fosa' }, { t: 'Roca magmàtica', d: 'En refredar-se' }, { t: 'Meteorització i erosió', d: 'Es trenca i es desgasta' }, { t: 'Transport i sedimentació', d: 'Capes al fons del mar' }, { t: 'Roca sedimentària', d: 'Compactació' }, { t: 'Roca metamòrfica', d: 'Pressió i temperatura' } ],
    rec: 'Si una roca metamòrfica es <b>fon</b>, torna a ser magma: el cicle continua.' },
]"""),
't3': ("L'atmosfera i la hidrosfera", r"""[
  { id: 'atm', nom: "L'atmosfera", chain: [
    { t: 'Troposfera', d: '0-12 km: núvols, pluja, vida' }, { t: 'Estratosfera', d: 'Capa d\'ozó' }, { t: 'Mesosfera', d: 'Estrelles fugaces' }, { t: 'Termosfera', d: 'Aurores, ISS' }, { t: 'Exosfera', d: 'Satèl·lits' } ],
    rec: 'L\'<b>ozó</b> ens protegeix dels raigs ultraviolats.' },
  { id: 'aire', nom: "L'aire", root: "L'aire", c: [
    { t: 'Composició', col: C.bl, d: 'Barreja de gasos', c: [ { t: 'Nitrogen', d: '78 %' }, { t: 'Oxigen', d: '21 %: per respirar' }, { t: 'Altres', d: '1 %', ch: ['Argó', 'CO₂ 0,04 %', 'Vapor d\'aigua'] } ] },
    { t: 'Efecte hivernacle', col: C.or, d: 'Alguns gasos retenen calor', c: [ { t: 'Natural', d: 'Sense ell, −18 °C' }, { t: 'Augmentat', d: 'Canvi climàtic', ch: ['Crema de combustibles fòssils'] } ] },
    { t: 'Contaminació', col: C.pk, d: 'Gasos perjudicials', c: [ { t: 'Pluja àcida', d: 'Diòxid de sofre i òxids de nitrogen' }, { t: 'Solucions', ch: ['Renovables', 'Transport públic'] } ] } ],
    rec: 'El <b>temps</b> és com és l\'atmosfera avui; el <b>clima</b>, la mitjana de molts anys.' },
  { id: 'cic', nom: "El cicle de l'aigua", chain: [
    { t: 'Evaporació', d: 'El Sol escalfa el mar' }, { t: 'Condensació', d: 'Es formen núvols' }, { t: 'Precipitació', d: 'Pluja, neu, calamarsa' }, { t: 'Escolament', d: 'Rius cap al mar' }, { t: 'Infiltració', d: 'Aqüífers' } ],
    rec: 'El motor del cicle és el <b>Sol</b>; la gravetat fa baixar l\'aigua.' },
  { id: 'hid', nom: 'La hidrosfera', root: "L'aigua", c: [
    { t: 'Salada', col: C.bl, d: '97 %: mars i oceans', c: [ { t: 'No es pot beure sense dessalinitzar' } ] },
    { t: 'Dolça', col: C.te, d: 'Només un 3 %', c: [ { t: 'Glaceres', d: 'La majoria, congelada' }, { t: 'Aigües subterrànies', d: 'Aqüífers' }, { t: 'Rius i llacs', d: 'Una part petitíssima' } ] },
    { t: 'Usos i tractament', col: C.gr, d: 'Cal cuidar-la', c: [ { t: 'Potabilitzadora', ch: ['Decantació', 'Filtració', 'Desinfecció'] }, { t: 'Depuradora', d: 'Neteja l\'aigua bruta' }, { t: 'Estalvi', ch: ['Dutxa curta', 'Reductors de cabal'] } ] } ],
    rec: 'El gel <b>sura</b>: és menys dens que l\'aigua líquida.' },
]"""),
't5': ('Moneres, protoctists i fongs', r"""[
  { id: 'mon', nom: 'Moneres', root: 'Moneres', c: [
    { t: 'Bacteris', col: C.pk, d: 'Procariotes: sense nucli', c: [ { t: 'Formes', ch: ['Cocs', 'Bacils', 'Espirils'] }, { t: 'Beneficiosos', ch: ['Iogurt', 'Descomposició', 'Intestí'] }, { t: 'Perjudicials', ch: ['Tètanus', 'Salmonel·losi'] } ] },
    { t: 'Cianobacteris', col: C.gr, d: 'Bacteris que fan la fotosíntesi', c: [ { t: 'Fan oxigen' } ] } ],
    rec: 'Els <b>antibiòtics</b> maten bacteris, però no fan res contra els virus.' },
  { id: 'pro', nom: 'Protoctists', root: 'Protoctists', c: [
    { t: 'Protozous', col: C.or, d: 'Heteròtrofs, unicel·lulars', c: [ { t: 'Ameba', d: 'Pseudòpodes' }, { t: 'Parameci', d: 'Cilis' }, { t: 'Plasmodi', d: 'Malària' } ] },
    { t: 'Algues', col: C.gr, d: 'Autòtrofes, amb clorofil·la', c: [ { t: 'Unicel·lulars', ch: ['Diatomees'] }, { t: 'Pluricel·lulars', ch: ['Verdes: enciam de mar', 'Brunes: laminària', 'Vermelles'] } ] } ],
    rec: 'Les algues del mar fan <b>més de la meitat</b> de l\'oxigen del planeta.' },
  { id: 'fon', nom: 'Fongs', root: 'Fongs', c: [
    { t: 'Característiques', col: C.am, d: 'Eucariotes heteròtrofs', c: [ { t: 'Paret de quitina' }, { t: 'Es reprodueixen per espores' } ] },
    { t: 'Tipus', col: C.vi, d: 'Unicel·lulars o pluricel·lulars', c: [ { t: 'Llevats', d: 'Pa, cervesa' }, { t: 'Floridures', d: 'Hifes sobre els aliments' }, { t: 'Bolets', d: 'Barret, làmines i peu; miceli sota terra' } ] },
    { t: 'Com s\'alimenten', col: C.or, d: 'Per absorció', c: [ { t: 'Sapròfits', d: 'Restes mortes' }, { t: 'Paràsits', d: 'Peu d\'atleta' }, { t: 'Simbiòtics', d: 'Líquens' } ] } ],
    rec: 'Els fongs <b>no són plantes</b>: no tenen clorofil·la.' },
  { id: 'vir', nom: 'Virus i defenses', chain: [
    { t: 'Virus', d: 'No és una cèl·lula' }, { t: 'Entra en una cèl·lula', d: 'Hi injecta el material genètic' }, { t: 'Còpies', d: 'La cèl·lula fabrica virus' }, { t: 'Defenses', d: 'Glòbuls blancs i anticossos' }, { t: 'Vacunes', d: 'Ensenyen el sistema immunitari' } ],
    rec: 'Els virus no són de cap regne perquè <b>no són cèl·lules</b>.' },
]"""),
't6': ('Les plantes', r"""[
  { id: 'pla', nom: 'Les plantes', root: 'Plantes', c: [
    { t: 'Característiques', col: C.gr, d: 'Pluricel·lulars, eucariotes i autòtrofes', c: [ { t: 'Clorofil·la' }, { t: 'Paret de cel·lulosa' } ] },
    { t: 'Parts', col: C.am, d: 'Òrgans', c: [ { t: 'Arrel', d: 'Absorbeix aigua i sals' }, { t: 'Tija', d: 'Sosté i transporta' }, { t: 'Fulla', d: 'Fotosíntesi' }, { t: 'Flor', d: 'Reproducció' } ] } ],
    rec: 'Les plantes també <b>respiren</b>, de dia i de nit.' },
  { id: 'nut', nom: 'La nutrició', chain: [
    { t: 'Absorció', d: 'Aigua i sals per les arrels' }, { t: 'Saba bruta', d: 'Puja pel xilema' }, { t: 'Fotosíntesi', d: 'A les fulles, amb llum i CO₂' }, { t: 'Saba elaborada', d: 'Baixa pel floema' }, { t: 'Respiració', d: 'Energia de la glucosa' } ],
    rec: 'Pels <b>estomes</b> entra el CO₂ i surten l\'oxigen i el vapor d\'aigua.' },
  { id: 'rep', nom: 'Relació i reproducció', root: 'Relació i reproducció', c: [
    { t: 'Relació', col: C.bl, d: 'Responen a estímuls', c: [ { t: 'Tropismes', d: 'Creixement orientat', ch: ['Fototropisme'] }, { t: 'Nàsties', d: 'Moviments no orientats', ch: ['Mimosa'] } ] },
    { t: 'Sexual', col: C.pk, d: 'Amb flors', c: [ { t: 'Pol·linització', d: 'Pol·len a l\'estigma' }, { t: 'Fecundació', d: 'Dins de l\'òvul' }, { t: 'Llavor i fruit', d: 'Òvul → llavor; ovari → fruit' } ] },
    { t: 'Asexual', col: C.am, d: 'Un sol progenitor', c: [ { t: 'Estolons', ch: ['Maduixera'] }, { t: 'Tubercles', ch: ['Patata'] } ] } ],
    rec: 'Per germinar una llavor necessita <b>aigua, oxigen i temperatura</b> adequada.' },
  { id: 'cla', nom: 'Classificació', root: 'Plantes', c: [
    { t: 'Sense llavors', col: C.te, d: 'Espores', c: [ { t: 'Molses', d: 'Sense vasos' }, { t: 'Falgueres', d: 'Amb vasos' } ] },
    { t: 'Amb llavors', col: C.gr, d: 'Espermatòfits', c: [ { t: 'Gimnospermes', d: 'Llavors nues: pins' }, { t: 'Angiospermes', d: 'Flors i fruits', ch: ['Monocotiledònies', 'Dicotiledònies'] } ] } ],
    rec: 'Angiosperma vol dir «llavor dins d\'un <b>recipient</b>»: el fruit.' },
]"""),
't7': ('Els animals invertebrats', r"""[
  { id: 'ani', nom: 'Els animals', root: 'Animals', c: [
    { t: 'Característiques', col: C.or, d: 'Pluricel·lulars, eucariotes, heteròtrofs', c: [ { t: 'Sense paret cel·lular' }, { t: 'Teixits i òrgans' } ] },
    { t: 'Simetria', col: C.vi, d: 'Forma del cos', c: [ { t: 'Radial', ch: ['Medusa', 'Estrella'] }, { t: 'Bilateral', ch: ['Papallona', 'Cuc'] }, { t: 'Sense', ch: ['Esponja'] } ] } ],
    rec: 'El <b>95 %</b> de les espècies animals són invertebrats.' },
  { id: 'sen', nom: 'Invertebrats senzills', root: 'Invertebrats', c: [
    { t: 'Porífers', col: C.am, d: 'Esponges', c: [ { t: 'Porus, sèssils' } ] },
    { t: 'Cnidaris', col: C.vi, d: 'Meduses, coralls, anemones', c: [ { t: 'Cnidòcits urticants' }, { t: 'Un sol orifici' } ] },
    { t: 'Cucs', col: C.pk, d: 'Cos tou i allargat', c: [ { t: 'Anèl·lids', d: 'Cos en anells: cuc de terra' }, { t: 'Nematodes', d: 'Cos llis' }, { t: 'Platihelmints', d: 'Plans: tènia' } ] } ],
    rec: 'El <b>cuc de terra</b> airega el sòl i l\'adoba.' },
  { id: 'mol', nom: 'Mol·luscs i equinoderms', root: 'Cos tou o espines', c: [
    { t: 'Mol·luscs', col: C.am, d: 'Peu, massa visceral i mantell', c: [ { t: 'Gasteròpodes', d: 'Peu al ventre: cargol' }, { t: 'Bivalves', d: 'Dues valves: musclo' }, { t: 'Cefalòpodes', d: 'Peus al cap: pop' } ] },
    { t: 'Equinoderms', col: C.or, d: 'Pell amb espines', c: [ { t: 'Simetria de 5 parts' }, { t: 'Peus ambulacrals' } ] } ],
    rec: 'El calamar té una <b>closca interna</b>; el pop no en té.' },
  { id: 'art', nom: 'Artròpodes', root: 'Artròpodes', c: [
    { t: 'Característiques', col: C.te, d: 'Potes articulades', c: [ { t: 'Exosquelet', d: 'Han de mudar per créixer' } ] },
    { t: 'Grups', col: C.am, d: 'Segons les potes', c: [ { t: 'Insectes', d: '6 potes, 3 parts, antenes' }, { t: 'Aràcnids', d: '8 potes, sense antenes' }, { t: 'Crustacis', d: '10 potes, 2 parells d\'antenes' }, { t: 'Miriàpodes', d: 'Moltes potes' } ] },
    { t: 'Metamorfosi', col: C.gr, d: 'Canvis en créixer', c: [ { t: 'Completa', ch: ['Ou', 'Larva', 'Pupa', 'Adult'] }, { t: 'Incompleta', ch: ['Ou', 'Nimfa', 'Adult'] } ] } ],
    rec: 'Els insectes són el grup amb <b>més espècies</b> del planeta.' },
]"""),
't8': ('Els animals vertebrats', r"""[
  { id: 'ver', nom: 'Els vertebrats', root: 'Vertebrats', c: [
    { t: 'Esquelet intern', col: C.am, d: 'Endosquelet d\'os o cartílag', c: [ { t: 'Columna vertebral', d: 'Protegeix la medul·la' }, { t: 'Crani', d: 'Protegeix l\'encèfal' } ] },
    { t: 'Temperatura', col: C.or, d: 'Com la regulen', c: [ { t: 'Ectoterms', d: 'Depenen de l\'ambient', ch: ['Peixos', 'Amfibis', 'Rèptils'] }, { t: 'Homeoterms', d: 'Temperatura constant', ch: ['Ocells', 'Mamífers'] } ] } ],
    rec: 'Els vertebrats són només el <b>5 %</b> de les espècies animals.' },
  { id: 'aq', nom: 'Peixos i amfibis', root: 'Lligats a l\'aigua', c: [
    { t: 'Peixos', col: C.bl, d: 'Aletes, escates, brànquies', c: [ { t: 'Ossis', d: 'Opercle i bufeta natatòria' }, { t: 'Cartilaginosos', d: 'Taurons i rajades' } ] },
    { t: 'Amfibis', col: C.gr, d: 'Pell nua i humida', c: [ { t: 'Metamorfosi', ch: ['Ou', 'Capgròs', 'Adult'] }, { t: 'Respiren per pulmons i pell' }, { t: 'Grups', ch: ['Anurs: granota', 'Urodels: salamandra'] } ] } ],
    rec: 'L\'ou de granota <b>no té closca</b>: s\'ha de pondre a l\'aigua.' },
  { id: 'ter', nom: 'Rèptils, ocells i mamífers', root: 'Fora de l\'aigua', c: [
    { t: 'Rèptils', col: C.am, d: 'Escates i pulmons', c: [ { t: 'Ous amb closca' }, { t: 'Grups', ch: ['Ofidis', 'Saures', 'Quelonis', 'Cocodrils'] } ] },
    { t: 'Ocells', col: C.or, d: 'Plomes i bec', c: [ { t: 'Ossos pneumàtics' }, { t: 'Sacs aeris' }, { t: 'Ous amb closca' } ] },
    { t: 'Mamífers', col: C.pk, d: 'Pèl i glàndules mamàries', c: [ { t: 'Placentaris', d: 'Placenta' }, { t: 'Marsupials', d: 'Marsupi' }, { t: 'Monotremes', d: 'Ponen ous: ornitorinc' } ] } ],
    rec: 'El ratpenat vola però és un <b>mamífer</b>; el dofí neda però també.' },
  { id: 'cla', nom: 'Classificar vertebrats', chain: [
    { t: 'Pell', d: 'Escates, nua, plomes o pèl?' }, { t: 'Respiració', d: 'Brànquies o pulmons?' }, { t: 'Reproducció', d: 'Ous amb closca, sense, o vivípar?' }, { t: 'Temperatura', d: 'Ectoterm o homeoterm?' }, { t: 'Grup', d: 'Peix, amfibi, rèptil, ocell o mamífer' } ],
    rec: 'Formes semblants (tauró i dofí) poden ser de <b>grups diferents</b>: adaptació al mateix medi.' },
]"""),
}
