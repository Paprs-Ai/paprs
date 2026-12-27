import type { BaseLanguage } from "./language.types";
import type { CountryCode, LoopNode, MapCode, MapCountry } from "../data/countries";

/** Copy for the parts of the page that compare countries. */
export interface EuropeCopy {
  names: Record<MapCode, string>;
  status: Record<MapCountry["status"], string>;
  chooseCountry: string;
  pain: {
    pile: { tag: string; title: string; sub: string; body: string; note: string; chip: string };
    loop: {
      tag: string;
      title: string;
      sub: string;
      body: string;
      question: string;
      badge: string;
      asksFor: string;
      nodes: Record<LoopNode, string>;
    };
    clocks: {
      tag: string;
      title: string;
      sub: string;
      body: string;
      boardTitle: string;
      columns: { country: string; paper: string; office: string; time: string };
      time: Record<CountryCode, { value: string; from: string }>;
      footnote: string;
    };
    desk: {
      tag: string;
      title: string;
      sub: string;
      body: string;
      items: Array<{ country: CountryCode; paper: string; brought: string; problem: string; verdict: string }>;
      stamp: string;
      outcome: string;
      outcomeSub: string;
    };
    cost: {
      tag: string;
      title: string;
      body: string;
      bullets: [string, string, string];
      stats: Array<{ value: number | null; label: string; sub?: string }>;
      closing: string;
    };
  };
  app: {
    live: string;
    preview: string;
    procedures: { permit: string; address: string; health: string; tax: string; digitalId: string };
    badges: { done: string; active: string; next: string; queued: string };
    actionPlans: string;
    route: string;
    firstDeadline: string;
    steps: { collect: string; check: string; checkSub: string; go: string; keep: string; keepSub: string };
    openOfficial: string;
    ordered: string;
    ask: string;
    summary: string;
    documents: string;
    documentsValue: string;
    thisWeek: string;
    youSubmit: string;
    suggested: string;
    suggestions: [string, string, string];
    reuse: string;
    upload: string;
    reusable: [string, string, string];
    thoughts: Array<{ aspect: string; text: string }>;
    vaultPlanTitle: string;
    vaultPlanBody: string;
    vaultMatched: string;
    vault: {
      title: string;
      sub: string;
      tab: string;
      senders: string;
      created: string;
      review: string;
      uploading: string;
      reading: [string, string, string];
      drop: string;
      dropSub: string;
      yours: string;
      lease: string;
      processing: string;
      enrolment: string;
      passport: string;
      when: [string, string, string];
      pick: string;
      favourites: string;
      folders: [string, string, string, string];
      cancel: string;
      open: string;
    };
  };
  countries: {
    tag: string;
    hq: string;
    title: string;
    body: string;
  };
}

export const europeCopy: Record<BaseLanguage, EuropeCopy> = {
  en: {
    names: { ES: "Spain", DE: "Germany", CH: "Switzerland", FR: "France", AT: "Austria", NL: "Netherlands", PT: "Portugal", IT: "Italy", CZ: "Czechia" },
    status: { live: "Live", next: "Next", building: "After that", later: "Later" },
    chooseCountry: "Choose a country",
    pain: {
      pile: {
        tag: "Monday, 08:43",
        title: "The move is done.",
        sub: "Now come four simple papers.",
        body: "Your employer wants a tax or social security number. The bank wants proof of address. The town hall wants a lease. Barcelona, Berlin or Paris: the requests are alike, but the names, offices and deadlines are not.",
        note: "“I'll just register my address first.” That is where it starts.",
        chip: "Same papers, different names",
      },
      loop: {
        tag: "The loop",
        title: "Locked out before you start.",
        sub: "Each office asks for a paper from another.",
        body: "The bank asks for an ID or an address. The ID asks for an address. The address asks for a lease. The lease asks for a bank account. The words change at every border. The circle is much the same.",
        question: "Where do I start?",
        badge: "No obvious first step",
        asksFor: "Often asks for",
        nodes: { bank: "Bank account", home: "Rental contract", address: "Proof of address", id: "ID or permit" },
      },
      clocks: {
        tag: "The clocks",
        title: "Six countries.\nSix clocks.",
        sub: "Most start the day you arrive.",
        body: "Three days in Austria. Five in the Netherlands. Two weeks in Germany. In France the window can close two months before your permit expires. Nobody hands you the list at the border.",
        boardTitle: "First deadlines",
        columns: { country: "Country", paper: "Paper", office: "Office", time: "Time you have" },
        time: {
          ES: { value: "1 month", from: "from entry, for stays over 6 months" },
          DE: { value: "14 days", from: "from moving in" },
          CH: { value: "14 days", from: "from arrival, before you start work" },
          FR: { value: "4 to 2 months", from: "before expiry, for online renewals" },
          AT: { value: "3 days", from: "from moving in" },
          NL: { value: "5 days", from: "from arrival, for stays over 4 months" },
        },
        footnote: "General rules from official sources, read 25 December 2026. Your case can differ.",
      },
      desk: {
        tag: "The desk",
        title: "Weeks of waiting.\nSent home in 90 seconds.",
        sub: "Small gaps, whole appointments.",
        body: "You reach the desk with a full folder. One certificate is too old. One paper is the wrong one. One signature is missing. Each is easy to fix at home, and very hard to fix at the counter.",
        items: [
          { country: "ES", paper: "Volante de empadronamiento", brought: "Issued 94 days ago", problem: "Offices often want one from the last 3 months", verdict: "Too old" },
          { country: "DE", paper: "Wohnungsgeber\u00ADbestätigung", brought: "Rental contract instead", problem: "A contract does not replace the landlord's confirmation", verdict: "Wrong paper" },
          { country: "AT", paper: "Meldezettel", brought: "Form filled in", problem: "The accommodation provider has not signed it", verdict: "Unsigned" },
        ],
        stamp: "Come back later",
        outcome: "One gap is enough",
        outcomeSub: "New appointment, new wait, same folder.",
      },
      cost: {
        tag: "The real cost",
        title: "The hard part is not one form.",
        body: "No single form is impossible. What wears you down is the web between them: separate portals, look-alike names and dates that do not wait for each other.",
        bullets: [
          "The same details, typed again for every office",
          "One word, different rules: Anmeldung in Berlin and Zurich",
          "Deadlines that start before you know they exist",
        ],
        stats: [
          { value: 6, label: "Countries", sub: "each with its own rules" },
          { value: 4, label: "Languages on the forms", sub: "Spanish · German · French · Dutch" },
          { value: 3, label: "Days to register", sub: "the shortest clock, in Austria" },
          { value: 1, label: "Missing signature", sub: "enough to lose the visit" },
          { value: 5, label: "Repeated details", sub: "name · ID · address · phone · email" },
          { value: null, label: "Open browser tabs" },
        ],
        closing: "No single step is impossible. The maze is the problem.",
      },
    },
    app: {
      live: "Live",
      preview: "Preview",
      procedures: { permit: "Residence permit", address: "Address registration", health: "Health and social security", tax: "Tax number", digitalId: "Digital ID" },
      badges: { done: "Done", active: "In progress", next: "Next", queued: "Queued" },
      actionPlans: "Action plans",
      route: "route",
      firstDeadline: "First deadline",
      steps: {
        collect: "Collect your papers",
        check: "Check them against the official list",
        checkSub: "Names, dates and signatures",
        go: "Go to the office:",
        keep: "Keep the proof you get back",
        keepSub: "Later steps ask for it",
      },
      openOfficial: "Open official page",
      ordered: "Ordered by dependency",
      ask: "Ask Paprs, or drop in an official letter...",
      summary: "Papers checked, deadline counted, office found. You review, sign and submit.",
      documents: "Documents",
      documentsValue: "4 of 5 ready",
      thisWeek: "Do this first",
      youSubmit: "You stay in control: Paprs prepares, you submit.",
      suggested: "Suggested",
      suggestions: ["Check your permit's expiry date", "Confirm your registered address", "Review your tax residency"],
      reuse: "Upload once, reuse",
      upload: "Upload",
      reusable: ["Passport", "Residence permit", "Rental contract"],
      thoughts: [
        { aspect: "Country", text: "Which country's rules apply, and which city's office?" },
        { aspect: "Residence", text: "Do you need a permit, and how long does yours last?" },
        { aspect: "Housing", text: "Which proof of address does this office accept?" },
        { aspect: "Tax", text: "Which number only arrives after you register?" },
        { aspect: "Health", text: "Who covers you, and from which day?" },
        { aspect: "Deadlines", text: "Counting back from the first date that cannot move." },
      ],
      vaultPlanTitle: "Update your registered address",
      vaultPlanBody: "New lease found. The address form is ready for you to review.",
      vaultMatched: "Matched to your route",
      vault: {
        title: "Document Vault",
        sub: "Encrypted storage for passports, certificates, and tax filings",
        tab: "Documents",
        senders: "Connected Senders",
        created: "New action plan created",
        review: "Review action packet",
        uploading: "Uploading & Analysing Document…",
        reading: ["Reading document", "Detected: rental contract", "Extracted address, term & tenant"],
        drop: "Upload an Official Document",
        dropSub: "Drag and drop or click to upload PDF, image, or text. Paprs analyses it immediately and extracts the required steps.",
        yours: "Your Documents",
        lease: "Lease agreement · just now",
        processing: "Processing · just now",
        enrolment: "Enrolment certificate",
        passport: "Passport",
        when: ["2 days ago", "5 days ago", "2 weeks ago"],
        pick: "Choose a file to upload",
        favourites: "Favourites",
        folders: ["Recents", "Desktop", "Documents", "Downloads"],
        cancel: "Cancel",
        open: "Open",
      },
    },
    countries: {
      tag: "Countries",
      hq: "HQ",
      title: "Starting in\nSpain.\nGrowing\nacross Europe.",
      body: "Paprs works out the local rules so you can focus on building your life, whichever country you choose.",
    },
  },
  es: {
    names: { ES: "España", DE: "Alemania", CH: "Suiza", FR: "Francia", AT: "Austria", NL: "Países Bajos", PT: "Portugal", IT: "Italia", CZ: "Chequia" },
    status: { live: "Disponible", next: "Siguiente", building: "Después", later: "Más adelante" },
    chooseCountry: "Elige un país",
    pain: {
      pile: {
        tag: "Lunes, 08:43",
        title: "La mudanza está hecha.",
        sub: "Ahora vienen cuatro papeles sencillos.",
        body: "Tu empresa pide un número fiscal o de la seguridad social. El banco, un justificante de domicilio. El ayuntamiento, un contrato de alquiler. En Barcelona, Berlín o París piden cosas parecidas, pero cambian los nombres, las oficinas y los plazos.",
        note: "«Primero registro mi domicilio y listo.» Ahí empieza todo.",
        chip: "Los mismos papeles, otros nombres",
      },
      loop: {
        tag: "El círculo",
        title: "Bloqueado antes de empezar.",
        sub: "Cada oficina pide un papel de otra.",
        body: "El banco pide una identificación o un domicilio. La identificación, un domicilio. El domicilio, un contrato. El contrato, una cuenta bancaria. Las palabras cambian en cada frontera. El círculo es casi el mismo.",
        question: "¿Por dónde empiezo?",
        badge: "Sin un primer paso claro",
        asksFor: "Suele pedir",
        nodes: { bank: "Cuenta bancaria", home: "Contrato de alquiler", address: "Prueba de domicilio", id: "Identificación o permiso" },
      },
      clocks: {
        tag: "Los relojes",
        title: "Seis países.\nSeis relojes.",
        sub: "La mayoría arranca el día que llegas.",
        body: "Tres días en Austria. Cinco en los Países Bajos. Dos semanas en Alemania. En Francia, el plazo puede cerrarse dos meses antes de que caduque tu permiso. Nadie te da la lista en la frontera.",
        boardTitle: "Primeros plazos",
        columns: { country: "País", paper: "Papel", office: "Oficina", time: "Tiempo que tienes" },
        time: {
          ES: { value: "1 mes", from: "desde la entrada, estancias de más de 6 meses" },
          DE: { value: "14 días", from: "desde la mudanza" },
          CH: { value: "14 días", from: "desde la llegada, antes de trabajar" },
          FR: { value: "4 a 2 meses", from: "antes de caducar, renovación en línea" },
          AT: { value: "3 días", from: "desde la mudanza" },
          NL: { value: "5 días", from: "desde la llegada, estancias de más de 4 meses" },
        },
        footnote: "Reglas generales de fuentes oficiales, leídas el 25 de diciembre de 2026. Tu caso puede ser distinto.",
      },
      desk: {
        tag: "La ventanilla",
        title: "Semanas de espera.\nA casa en 90 segundos.",
        sub: "Fallos pequeños, citas enteras.",
        body: "Llegas a la ventanilla con la carpeta completa. Un certificado es antiguo. Un papel no es el correcto. Falta una firma. Todo es fácil de arreglar en casa y muy difícil en el mostrador.",
        items: [
          { country: "ES", paper: "Volante de empadronamiento", brought: "Emitido hace 94 días", problem: "Suelen pedir uno de los últimos 3 meses", verdict: "Antiguo" },
          { country: "DE", paper: "Wohnungsgeber\u00ADbestätigung", brought: "Contrato de alquiler en su lugar", problem: "El contrato no sustituye la confirmación del casero", verdict: "Papel erróneo" },
          { country: "AT", paper: "Meldezettel", brought: "Formulario rellenado", problem: "Falta la firma de quien da el alojamiento", verdict: "Sin firma" },
        ],
        stamp: "Vuelva otro día",
        outcome: "Basta un fallo",
        outcomeSub: "Otra cita, otra espera, la misma carpeta.",
      },
      cost: {
        tag: "El coste real",
        title: "Lo difícil no es un formulario.",
        body: "Ningún formulario es imposible. Lo que agota es la red que los une: portales separados, nombres parecidos y fechas que no se esperan entre sí.",
        bullets: [
          "Los mismos datos, escritos de nuevo en cada oficina",
          "Una palabra, reglas distintas: Anmeldung en Berlín y en Zúrich",
          "Plazos que empiezan antes de que sepas que existen",
        ],
        stats: [
          { value: 6, label: "Países", sub: "cada uno con sus reglas" },
          { value: 4, label: "Idiomas en los formularios", sub: "español · alemán · francés · neerlandés" },
          { value: 3, label: "Días para registrarte", sub: "el plazo más corto, en Austria" },
          { value: 1, label: "Firma que falta", sub: "basta para perder la visita" },
          { value: 5, label: "Datos repetidos", sub: "nombre · documento · domicilio · teléfono · email" },
          { value: null, label: "Pestañas abiertas" },
        ],
        closing: "Ningún paso es imposible. El problema es el laberinto.",
      },
    },
    app: {
      live: "Disponible",
      preview: "Vista previa",
      procedures: { permit: "Permiso de residencia", address: "Registro de domicilio", health: "Salud y seguridad social", tax: "Número fiscal", digitalId: "Identidad digital" },
      badges: { done: "Hecho", active: "En curso", next: "Siguiente", queued: "En cola" },
      actionPlans: "Planes de acción",
      route: "ruta",
      firstDeadline: "Primer plazo",
      steps: {
        collect: "Reúne tus papeles",
        check: "Compáralos con la lista oficial",
        checkSub: "Nombres, fechas y firmas",
        go: "Ve a la oficina:",
        keep: "Guarda el justificante",
        keepSub: "Lo pedirán en otros pasos",
      },
      openOfficial: "Abrir página oficial",
      ordered: "Ordenado por dependencias",
      ask: "Pregunta a Paprs o suelta una carta oficial...",
      summary: "Papeles revisados, plazo contado, oficina localizada. Tú revisas, firmas y presentas.",
      documents: "Documentos",
      documentsValue: "4 de 5 listos",
      thisWeek: "Haz esto primero",
      youSubmit: "Tú decides: Paprs prepara, tú presentas.",
      suggested: "Sugerencias",
      suggestions: ["Revisa cuándo caduca tu permiso", "Confirma tu domicilio registrado", "Revisa tu residencia fiscal"],
      reuse: "Sube una vez, reutiliza",
      upload: "Subir",
      reusable: ["Pasaporte", "Permiso de residencia", "Contrato de alquiler"],
      thoughts: [
        { aspect: "País", text: "¿Qué reglas se aplican y qué oficina te toca?" },
        { aspect: "Residencia", text: "¿Necesitas permiso y cuánto dura el tuyo?" },
        { aspect: "Vivienda", text: "¿Qué prueba de domicilio acepta esta oficina?" },
        { aspect: "Impuestos", text: "¿Qué número solo llega después de registrarte?" },
        { aspect: "Salud", text: "¿Quién te cubre y desde qué día?" },
        { aspect: "Plazos", text: "Contando hacia atrás desde la primera fecha fija." },
      ],
      vaultPlanTitle: "Actualiza tu domicilio registrado",
      vaultPlanBody: "Nuevo contrato encontrado. El formulario está listo para que lo revises.",
      vaultMatched: "Vinculado a tu ruta",
      vault: {
        title: "Bóveda de documentos",
        sub: "Almacenamiento cifrado para pasaportes, certificados y documentos fiscales",
        tab: "Documentos",
        senders: "Remitentes conectados",
        created: "Nuevo plan de acción creado",
        review: "Revisar plan de acción",
        uploading: "Subiendo y analizando el documento…",
        reading: ["Leyendo el documento", "Detectado: contrato de alquiler", "Dirección, plazo e inquilino extraídos"],
        drop: "Sube un documento oficial",
        dropSub: "Arrastra un PDF, una imagen o un texto, o haz clic. Paprs lo analiza al momento y extrae los pasos necesarios.",
        yours: "Tus documentos",
        lease: "Contrato de alquiler · ahora mismo",
        processing: "Procesando · ahora mismo",
        enrolment: "Certificado de matrícula",
        passport: "Pasaporte",
        when: ["hace 2 días", "hace 5 días", "hace 2 semanas"],
        pick: "Elige un archivo para subir",
        favourites: "Favoritos",
        folders: ["Recientes", "Escritorio", "Documentos", "Descargas"],
        cancel: "Cancelar",
        open: "Abrir",
      },
    },
    countries: {
      tag: "Países",
      hq: "Sede",
      title: "Empezamos en\nEspaña.\nCreciendo\npor Europa.",
      body: "Paprs aclara las reglas locales para que tú puedas centrarte en construir tu vida, en el país que elijas.",
    },
  },
  ca: {
    names: { ES: "Espanya", DE: "Alemanya", CH: "Suïssa", FR: "França", AT: "Àustria", NL: "Països Baixos", PT: "Portugal", IT: "Itàlia", CZ: "Txèquia" },
    status: { live: "Disponible", next: "Següent", building: "Després", later: "Més endavant" },
    chooseCountry: "Tria un país",
    pain: {
      pile: {
        tag: "Dilluns, 08:43",
        title: "El trasllat està fet.",
        sub: "Ara venen quatre papers senzills.",
        body: "L'empresa et demana un número fiscal o de la seguretat social. El banc, un justificant de domicili. L'ajuntament, un contracte de lloguer. A Barcelona, Berlín o París demanen coses semblants, però canvien els noms, les oficines i els terminis.",
        note: "«Primer registro el domicili i ja està.» Aquí comença tot.",
        chip: "Els mateixos papers, altres noms",
      },
      loop: {
        tag: "El cercle",
        title: "Bloquejat abans de començar.",
        sub: "Cada oficina demana un paper d'una altra.",
        body: "El banc demana una identificació o un domicili. La identificació, un domicili. El domicili, un contracte. El contracte, un compte bancari. Les paraules canvien a cada frontera. El cercle és gairebé el mateix.",
        question: "Per on començo?",
        badge: "Sense un primer pas clar",
        asksFor: "Sol demanar",
        nodes: { bank: "Compte bancari", home: "Contracte de lloguer", address: "Prova de domicili", id: "Identificació o permís" },
      },
      clocks: {
        tag: "Els rellotges",
        title: "Sis països.\nSis rellotges.",
        sub: "La majoria arrenca el dia que arribes.",
        body: "Tres dies a Àustria. Cinc als Països Baixos. Dues setmanes a Alemanya. A França, el termini es pot tancar dos mesos abans que caduqui el permís. Ningú no et dona la llista a la frontera.",
        boardTitle: "Primers terminis",
        columns: { country: "País", paper: "Paper", office: "Oficina", time: "Temps que tens" },
        time: {
          ES: { value: "1 mes", from: "des de l'entrada, estades de més de 6 mesos" },
          DE: { value: "14 dies", from: "des de la mudança" },
          CH: { value: "14 dies", from: "des de l'arribada, abans de treballar" },
          FR: { value: "4 a 2 mesos", from: "abans de caducar, renovació en línia" },
          AT: { value: "3 dies", from: "des de la mudança" },
          NL: { value: "5 dies", from: "des de l'arribada, estades de més de 4 mesos" },
        },
        footnote: "Regles generals de fonts oficials, llegides el 25 de desembre de 2026. El teu cas pot ser diferent.",
      },
      desk: {
        tag: "La finestreta",
        title: "Setmanes d'espera.\nA casa en 90 segons.",
        sub: "Errors petits, cites senceres.",
        body: "Arribes a la finestreta amb la carpeta completa. Un certificat és antic. Un paper no és el correcte. Falta una signatura. Tot és fàcil d'arreglar a casa i molt difícil al taulell.",
        items: [
          { country: "ES", paper: "Volante de empadronamiento", brought: "Emès fa 94 dies", problem: "Solen demanar-ne un dels últims 3 mesos", verdict: "Antic" },
          { country: "DE", paper: "Wohnungsgeber\u00ADbestätigung", brought: "Contracte de lloguer en lloc seu", problem: "El contracte no substitueix la confirmació del propietari", verdict: "Paper erroni" },
          { country: "AT", paper: "Meldezettel", brought: "Formulari emplenat", problem: "Falta la signatura de qui dona l'allotjament", verdict: "Sense signar" },
        ],
        stamp: "Torni un altre dia",
        outcome: "Un error és prou",
        outcomeSub: "Una altra cita, una altra espera, la mateixa carpeta.",
      },
      cost: {
        tag: "El cost real",
        title: "El difícil no és un formulari.",
        body: "Cap formulari és impossible. El que esgota és la xarxa que els uneix: portals separats, noms semblants i dates que no s'esperen entre elles.",
        bullets: [
          "Les mateixes dades, escrites de nou a cada oficina",
          "Una paraula, regles diferents: Anmeldung a Berlín i a Zúric",
          "Terminis que comencen abans que sàpigues que existeixen",
        ],
        stats: [
          { value: 6, label: "Països", sub: "cadascun amb les seves regles" },
          { value: 4, label: "Idiomes als formularis", sub: "espanyol · alemany · francès · neerlandès" },
          { value: 3, label: "Dies per registrar-te", sub: "el termini més curt, a Àustria" },
          { value: 1, label: "Signatura que falta", sub: "prou per perdre la visita" },
          { value: 5, label: "Dades repetides", sub: "nom · document · domicili · telèfon · email" },
          { value: null, label: "Pestanyes obertes" },
        ],
        closing: "Cap pas és impossible. El problema és el laberint.",
      },
    },
    app: {
      live: "Disponible",
      preview: "Vista prèvia",
      procedures: { permit: "Permís de residència", address: "Registre de domicili", health: "Salut i seguretat social", tax: "Número fiscal", digitalId: "Identitat digital" },
      badges: { done: "Fet", active: "En curs", next: "Següent", queued: "En cua" },
      actionPlans: "Plans d'acció",
      route: "ruta",
      firstDeadline: "Primer termini",
      steps: {
        collect: "Reuneix els papers",
        check: "Compara'ls amb la llista oficial",
        checkSub: "Noms, dates i signatures",
        go: "Ves a l'oficina:",
        keep: "Guarda el justificant",
        keepSub: "Te'l demanaran en altres passos",
      },
      openOfficial: "Obrir pàgina oficial",
      ordered: "Ordenat per dependències",
      ask: "Pregunta a Paprs o deixa anar una carta oficial...",
      summary: "Papers revisats, termini comptat, oficina trobada. Tu revises, signes i presentes.",
      documents: "Documents",
      documentsValue: "4 de 5 a punt",
      thisWeek: "Fes això primer",
      youSubmit: "Tu decideixes: Paprs prepara, tu presentes.",
      suggested: "Suggeriments",
      suggestions: ["Revisa quan caduca el permís", "Confirma el domicili registrat", "Revisa la residència fiscal"],
      reuse: "Puja un cop, reutilitza",
      upload: "Pujar",
      reusable: ["Passaport", "Permís de residència", "Contracte de lloguer"],
      thoughts: [
        { aspect: "País", text: "Quines regles s'apliquen i quina oficina et toca?" },
        { aspect: "Residència", text: "Necessites permís i quant dura el teu?" },
        { aspect: "Habitatge", text: "Quina prova de domicili accepta aquesta oficina?" },
        { aspect: "Impostos", text: "Quin número només arriba després de registrar-te?" },
        { aspect: "Salut", text: "Qui et cobreix i des de quin dia?" },
        { aspect: "Terminis", text: "Comptant enrere des de la primera data fixa." },
      ],
      vaultPlanTitle: "Actualitza el domicili registrat",
      vaultPlanBody: "Nou contracte trobat. El formulari està a punt perquè el revisis.",
      vaultMatched: "Vinculat a la teva ruta",
      vault: {
        title: "Caixa forta de documents",
        sub: "Emmagatzematge xifrat per a passaports, certificats i documents fiscals",
        tab: "Documents",
        senders: "Remitents connectats",
        created: "Nou pla d'acció creat",
        review: "Revisar el pla d'acció",
        uploading: "Pujant i analitzant el document…",
        reading: ["Llegint el document", "Detectat: contracte de lloguer", "Adreça, termini i llogater extrets"],
        drop: "Puja un document oficial",
        dropSub: "Arrossega un PDF, una imatge o un text, o fes clic. Paprs l'analitza a l'instant i n'extreu els passos necessaris.",
        yours: "Els teus documents",
        lease: "Contracte de lloguer · ara mateix",
        processing: "Processant · ara mateix",
        enrolment: "Certificat de matrícula",
        passport: "Passaport",
        when: ["fa 2 dies", "fa 5 dies", "fa 2 setmanes"],
        pick: "Tria un fitxer per pujar",
        favourites: "Preferits",
        folders: ["Recents", "Escriptori", "Documents", "Baixades"],
        cancel: "Cancel·lar",
        open: "Obrir",
      },
    },
    countries: {
      tag: "Països",
      hq: "Seu",
      title: "Comencem a\nEspanya.\nCreixent\nper Europa.",
      body: "Paprs aclareix les regles locals perquè et puguis centrar a construir la teva vida, al país que triïs.",
    },
  },
};
