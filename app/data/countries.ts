/**
 * One source of truth for the countries shown on the marketing page.
 *
 * Spain is live. The planned order (Austria, France, Netherlands, Germany, Switzerland)
 * is LAUNCH_ORDER below; we publish no dates. A country only becomes "live" when its
 * gate in the country rollout plan is met.
 *
 * Names of papers and offices stay in the local language on purpose: that is what
 * people see on the real form. Translated text lives in app/i18n/europe.ts.
 */
export const COUNTRY_CODES = ["ES", "DE", "CH", "FR", "AT", "NL"] as const;
export type CountryCode = (typeof COUNTRY_CODES)[number];
export type CountryStatus = "live" | "next" | "building";

/** The four papers that block each other, in the order they appear on the loop. */
export type LoopNode = "bank" | "home" | "address" | "id";

export interface Country {
  code: CountryCode;
  /** Name as the country writes it. */
  localName: string;
  /** Name in the world-atlas map data. */
  mapName: string;
  city: string;
  status: CountryStatus;
  coords: [number, number];
  /** The sample paper drawn on the floating document cards. */
  paper: {
    title: string;
    subtitle: string;
    ref: string;
    fields: [holder: string, nationality: string, validity: string];
    nationality: string;
    stamp: string;
  };
  loop: Record<LoopNode, { name: string; needs: string }>;
  /** The first deadline a newcomer meets. */
  route: {
    name: string;
    office: string;
    papers: string[];
    result: string;
    /** Official page the deadline was read on, and when. */
    source: string;
    checkedOn: string;
  };
  /** Local names for the five procedures every newcomer meets. */
  procedures: { permit: string; address: string; health: string; tax: string; digitalId: string };
}

export const COUNTRIES: Record<CountryCode, Country> = {
  ES: {
    code: "ES",
    localName: "España",
    mapName: "Spain",
    city: "Barcelona",
    status: "live",
    coords: [2.17, 41.39],
    paper: {
      title: "Empadronamiento",
      subtitle: "Volante de residencia",
      ref: "REG 08019-2026",
      fields: ["Titular", "Nacionalidad", "Validez"],
      nationality: "Reino Unido",
      stamp: "Urgente",
    },
    loop: {
      bank: { name: "Cuenta bancaria", needs: "NIE" },
      home: { name: "Contrato de alquiler", needs: "IBAN" },
      address: { name: "Padrón", needs: "Contrato de alquiler" },
      id: { name: "NIE / TIE", needs: "Padrón" },
    },
    route: {
      name: "Tarjeta TIE",
      office: "Policía Nacional",
      papers: ["EX-17", "Tasa 790-012", "Pasaporte"],
      result: "Resguardo",
      source:
        "https://www.interior.gob.es/opencms/es/servicios-al-ciudadano/tramites-y-gestiones/extranjeria/regimen-general/tarjeta-de-identidad-de-extranjero/",
      checkedOn: "2026-12-25",
    },
    procedures: {
      permit: "NIE / TIE",
      address: "Empadronamiento",
      health: "Seguridad Social",
      tax: "Modelo 030",
      digitalId: "Cl@ve",
    },
  },
  DE: {
    code: "DE",
    localName: "Deutschland",
    mapName: "Germany",
    city: "Berlin",
    status: "building",
    coords: [13.405, 52.52],
    paper: {
      title: "Meldebestätigung",
      subtitle: "Anmeldung einer Wohnung",
      ref: "AZ 10115-2026",
      fields: ["Inhaber", "Staatsangehörigkeit", "Gültig bis"],
      nationality: "Britisch",
      stamp: "Frist",
    },
    loop: {
      bank: { name: "Girokonto", needs: "Meldebestätigung" },
      home: { name: "Mietvertrag", needs: "Girokonto" },
      address: { name: "Anmeldung", needs: "Wohnungsgeber\u00ADbestätigung" },
      id: { name: "Steuer-ID", needs: "Anmeldung" },
    },
    route: {
      name: "Anmeldung",
      office: "Bürgeramt",
      papers: ["Anmeldeformular", "Wohnungsgeber\u00ADbestätigung", "Reisepass"],
      result: "Meldebestätigung",
      source: "https://www.gesetze-im-internet.de/bmg/__17.html",
      checkedOn: "2026-12-25",
    },
    procedures: {
      permit: "Aufenthaltstitel",
      address: "Anmeldung",
      health: "Krankenversicherung",
      tax: "Steuer-ID",
      digitalId: "BundID",
    },
  },
  CH: {
    code: "CH",
    localName: "Schweiz",
    mapName: "Switzerland",
    city: "Zürich",
    status: "building",
    coords: [8.5417, 47.3769],
    paper: {
      title: "Ausländerausweis B",
      subtitle: "Aufenthaltsbewilligung",
      ref: "ZH 8001-2026",
      fields: ["Inhaber", "Nationalität", "Gültig bis"],
      nationality: "Britisch",
      stamp: "Frist",
    },
    loop: {
      bank: { name: "Bankkonto", needs: "Ausweis B / L" },
      home: { name: "Mietvertrag", needs: "Mietkautionskonto" },
      address: { name: "Anmeldung", needs: "Mietvertrag" },
      id: { name: "Ausweis B / L", needs: "Anmeldung" },
    },
    route: {
      name: "Anmeldung",
      office: "Einwohnerkontrolle",
      papers: ["Mietvertrag", "Arbeitsvertrag", "Reisepass"],
      result: "Ausweis B / L",
      source: "https://www.ch.ch/en/foreign-nationals-in-switzerland/working-in-switzerland/",
      checkedOn: "2026-12-25",
    },
    procedures: {
      permit: "Ausweis B / L",
      address: "Anmeldung",
      health: "Krankenkasse",
      tax: "Quellensteuer",
      digitalId: "AGOV",
    },
  },
  FR: {
    code: "FR",
    localName: "France",
    mapName: "France",
    city: "Paris",
    status: "next",
    coords: [2.3522, 48.8566],
    paper: {
      title: "Titre de séjour",
      subtitle: "Demande de renouvellement",
      ref: "DOSSIER 75011-2026",
      fields: ["Titulaire", "Nationalité", "Validité"],
      nationality: "Britannique",
      stamp: "Urgent",
    },
    loop: {
      bank: { name: "Compte bancaire", needs: "Pièce d'identité" },
      home: { name: "Bail", needs: "RIB" },
      address: { name: "Justificatif de domicile", needs: "Bail" },
      id: { name: "Titre de séjour", needs: "Justificatif de domicile" },
    },
    route: {
      name: "Titre de séjour",
      office: "ANEF · Préfecture",
      papers: ["Titre de séjour", "Justificatif de domicile", "Passeport"],
      result: "Attestation",
      source: "https://www.service-public.gouv.fr/particuliers/vosdroits/F35799?lang=en",
      checkedOn: "2026-12-25",
    },
    procedures: {
      permit: "Titre de séjour",
      address: "Justificatif de domicile",
      health: "Assurance Maladie",
      tax: "Numéro fiscal",
      digitalId: "FranceConnect",
    },
  },
  AT: {
    code: "AT",
    localName: "Österreich",
    mapName: "Austria",
    city: "Wien",
    status: "next",
    coords: [16.3738, 48.2082],
    paper: {
      title: "Meldezettel",
      subtitle: "Anmeldung der Unterkunft",
      ref: "ZMR 1010-2026",
      fields: ["Inhaber", "Staatsangehörigkeit", "Gültig bis"],
      nationality: "Britisch",
      stamp: "Frist",
    },
    loop: {
      bank: { name: "Girokonto", needs: "Aufenthaltstitel" },
      home: { name: "Mietvertrag", needs: "Girokonto" },
      address: { name: "Meldezettel", needs: "Unterkunftgeber" },
      id: { name: "Aufenthaltstitel", needs: "Unterkunftsnachweis" },
    },
    route: {
      name: "Meldezettel",
      office: "Meldebehörde",
      papers: ["Meldezettel", "Reisepass", "Geburtsurkunde"],
      result: "Meldebestätigung",
      source: "https://www.oesterreich.gv.at/de/lebenslagen/Ich-wohne-bald-in-einem-neuen-Zuhause/Melden",
      checkedOn: "2026-12-25",
    },
    procedures: {
      permit: "Aufenthaltstitel",
      address: "Meldezettel",
      health: "ÖGK · e-card",
      tax: "Steuernummer",
      digitalId: "ID Austria",
    },
  },
  NL: {
    code: "NL",
    localName: "Nederland",
    mapName: "Netherlands",
    city: "Amsterdam",
    status: "next",
    coords: [4.9041, 52.3676],
    paper: {
      title: "BRP-inschrijving",
      subtitle: "Basisregistratie Personen",
      ref: "BRP 1012-2026",
      fields: ["Houder", "Nationaliteit", "Geldig tot"],
      nationality: "Britse",
      stamp: "Spoed",
    },
    loop: {
      bank: { name: "Bankrekening", needs: "BSN" },
      home: { name: "Huurcontract", needs: "IBAN" },
      address: { name: "BRP-inschrijving", needs: "Huurcontract" },
      id: { name: "BSN", needs: "BRP-inschrijving" },
    },
    route: {
      name: "BRP-inschrijving",
      office: "Gemeente",
      papers: ["Huurcontract", "Geboorteakte", "Paspoort"],
      result: "BSN",
      source:
        "https://www.government.nl/topics/personal-data/question-and-answer/when-should-i-register-with-the-personal-records-database-as-a-resident",
      checkedOn: "2026-12-25",
    },
    procedures: {
      permit: "Verblijfsvergunning",
      address: "BRP-inschrijving",
      health: "Zorgverzekering",
      tax: "M-aangifte",
      digitalId: "DigiD",
    },
  },
};

export const COUNTRY_LIST: Country[] = COUNTRY_CODES.map((c) => COUNTRIES[c]);

/** Later launches. They appear on the map and the launch list only; the page has no paperwork for them yet. */
export type LaterCode = "PT" | "IT" | "CZ";
export type MapCode = CountryCode | LaterCode;

export interface MapCountry {
  code: MapCode;
  status: CountryStatus | "later";
  /** Name used by the map data. */
  mapName: string;
  city: string;
  coords: [number, number];
}

const LATER: MapCountry[] = [
  { code: "PT", status: "later", mapName: "Portugal", city: "Lisboa", coords: [-9.1393, 38.7223] },
  { code: "IT", status: "later", mapName: "Italy", city: "Roma", coords: [12.4964, 41.9028] },
  { code: "CZ", status: "later", mapName: "Czechia", city: "Praha", coords: [14.4378, 50.0755] },
];

export const MAP_COUNTRIES: MapCountry[] = [...COUNTRY_LIST, ...LATER];

/** The order in which countries open, used by the launch list. The map keeps its own route. */
export const LAUNCH_ORDER: MapCode[] = ["ES", "AT", "FR", "NL", "DE", "CH", "PT", "IT", "CZ"];
