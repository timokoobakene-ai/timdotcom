import React, { createContext, useContext, useState, useMemo, useEffect, useCallback } from "react";
import { api } from "@/api";

export const defaultTranslations = {
  en: {
    nav: {
      home: "Home",
      services: "Services",
      rallylynx: "RallyLynx",
      process: "Process",
      about: "About",
      contact: "Contact",
      cta: "Get Consultation",
    },
    hero: {
      eyebrow: "TimDotCom OÜ — Estonia",
      title: "Motorsport Event Solutions Built for Real Rally Operations",
      subtitle:
        "From GPS tracking and safety planning to digital registration, roadbooks and live timing — TimDotCom helps rally organizers run safer, smarter and more professional events.",
      ctaPrimary: "Request a Consultation",
      ctaSecondary: "Explore Services",
      ticker: ["GPS LIVE", "STAGE CLEAR", "SAFETY OK", "TIMING SYNC", "RED FLAG", "FINISH"],
    },
    stats: {
      events: "Rally Events Supported",
      countries: "Countries Reached",
      stages: "Special Stages Timed",
      uptime: "Live Tracking Uptime",
    },
    services: {
      eyebrow: "Services",
      title: "Operations. Safety. Technology.",
      subtitle:
        "Field-tested solutions covering the full life cycle of a rally event — from planning to results.",
      items: [
        { title: "Rally Event Consulting", desc: "Strategic advice on event format, regulations and operational structure for organizers of any scale." },
        { title: "Safety Plans & Documentation", desc: "Comprehensive safety planning, risk assessment and official documentation aligned with motorsport standards." },
        { title: "Roadbook Preparation", desc: "Accurate roadbook design, stage notes and printable layouts ready for crews and officials." },
        { title: "GPS Tracking & RallyLynx", desc: "Deploy our RallyLynx platform for real-time competitor tracking, red flag control and emergency response." },
        { title: "Digital Registration", desc: "Online competitor sign-up, document upload, eligibility checks and audit trail in one workflow." },
        { title: "Scrutineering Workflows", desc: "Digital scrutineering checklists, technical pass tracking and officials sign-off in real time." },
        { title: "Live Timing & Results", desc: "Stage timing, split capture, automatic results computation and live online publishing." },
        { title: "Event Operations & HQ Support", desc: "On-event command center support, dispatch, communications and post-event reporting." },
      ],
    },
    rallylynx: {
      eyebrow: "Product — RallyLynx",
      title: "Smart GPS Tracking & Event Management Platform",
      subtitle:
        "RallyLynx is the digital backbone of modern rally operations. One platform — live tracking, safety, registration, timing and results.",
      features: [
        { label: "Real-time Tracking", desc: "Live competitor positions on a Google Maps interface, refreshed every second." },
        { label: "Red Flag Control", desc: "Stage-wide red flag broadcast and acknowledgement workflow for officials." },
        { label: "Emergency Call", desc: "In-app SOS button connecting crews directly to rally control." },
        { label: "Crash & G-Force Data", desc: "Automatic detection of incidents with speed and impact telemetry." },
        { label: "Google Maps Engine", desc: "Familiar, fast and reliable mapping for officials, marshals and spectators." },
        { label: "Officials & Time Control", desc: "Digital time cards, control points and stage manager tools." },
        { label: "Live Timing & Results", desc: "Automatic split, stage and overall results published live online." },
        { label: "Digital Registration", desc: "Competitor sign-up, documents and eligibility — all paperless." },
      ],
    },
    why: {
      eyebrow: "Why TimDotCom",
      title: "Built by People Who Run Rally Events",
      items: [
        { title: "Real Operations Experience", desc: "We have stood in the rally HQ. Our tools and advice come from the stage, not a spreadsheet." },
        { title: "Built for Rally Conditions", desc: "Reliable in forests, mountains and remote stages. Designed for poor connectivity and high pressure." },
        { title: "Flexible Cooperation", desc: "From regional cup rounds to international championships — we scale to match your event." },
        { title: "International Potential", desc: "Multi-language ready and operating across borders with European motorsport partners." },
        { title: "Safety First", desc: "Every workflow is engineered around safer crews, marshals and spectators." },
        { title: "Speed & Reliability", desc: "Fast deployment, predictable behavior, and live support throughout the event." },
      ],
    },
    process: {
      eyebrow: "Process",
      title: "From First Call to Final Results",
      steps: [
        { title: "Initial Consultation", desc: "We listen to your event vision, regulations and operational pain points." },
        { title: "Event Needs Mapping", desc: "Structured audit of safety, timing, tracking and registration requirements." },
        { title: "Solution Setup", desc: "RallyLynx configuration, digital workflows and documentation tailored to your event." },
        { title: "On-Event Support", desc: "Our team supports HQ, officials and crews throughout race day." },
        { title: "Post-Event Reporting", desc: "Data, telemetry and operations review feeding improvements for the next round." },
      ],
    },
    about: {
      eyebrow: "About",
      title: "TimDotCom OÜ",
      body:
        "TimDotCom OÜ supports rally organizers with practical, field-tested motorsport solutions. The company combines event management experience, digital tools and safety-focused workflows to help organizers deliver professional and reliable rally events.",
      kpis: [
        { k: "01", v: "Estonia-based, internationally minded" },
        { k: "02", v: "Motorsport operations specialists" },
        { k: "03", v: "Trusted RallyLynx technology" },
      ],
    },
    contact: {
      eyebrow: "Contact",
      title: "Tell Us About Your Event",
      subtitle: "Send us the basics and we will get back with a tailored proposal within two working days.",
      labels: {
        name: "Full Name",
        organization: "Organization",
        eventName: "Event Name",
        country: "Country",
        email: "Email",
        message: "Message",
      },
      placeholders: {
        name: "Jane Doe",
        organization: "Your Club / Federation",
        eventName: "e.g. Rally Estonia 2026",
        country: "e.g. Estonia",
        email: "you@organization.com",
        message: "Briefly describe your event, dates and what you need…",
      },
      submit: "Send Request",
      sending: "Transmitting…",
      success: "Request received. We will be in touch shortly.",
      error: "Something went wrong. Please try again or email info@timdotcom.ee.",
    },
    footer: {
      tagline: "Motorsport event solutions, engineered in Estonia.",
      rights: "All rights reserved.",
      email: "info@timdotcom.ee",
    },
  },
  et: {
    nav: {
      home: "Avaleht",
      services: "Teenused",
      rallylynx: "RallyLynx",
      process: "Protsess",
      about: "Meist",
      contact: "Kontakt",
      cta: "Küsi nõu",
    },
    hero: {
      eyebrow: "TimDotCom OÜ — Eesti",
      title: "Motospordi Sündmuste Lahendused Päris Ralli Operatsioonideks",
      subtitle:
        "GPS-jälgimisest ja ohutusplaanidest kuni digitaalse registreerimise, lehekülgede ja otseajavõtuni — TimDotCom aitab ralli korraldajatel viia läbi turvalisemaid, nutikamaid ja professionaalsemaid üritusi.",
      ctaPrimary: "Küsi konsultatsiooni",
      ctaSecondary: "Vaata teenuseid",
      ticker: ["GPS LIVE", "KIIRUSKATSE OK", "OHUTUS OK", "AEG SÜNK", "PUNANE LIPP", "FINIŠ"],
    },
    stats: {
      events: "Toetatud ralliüritust",
      countries: "Riiki",
      stages: "Kiiruskatset ajastatud",
      uptime: "Otsejälgimise tööaeg",
    },
    services: {
      eyebrow: "Teenused",
      title: "Operatsioonid. Ohutus. Tehnoloogia.",
      subtitle:
        "Välitestitud lahendused, mis katavad ralli kogu elutsükli — planeerimisest tulemusteni.",
      items: [
        { title: "Ralli ürituste nõustamine", desc: "Strateegiline nõustamine vormingu, reeglite ja operatiivse struktuuri osas igas suuruses korraldajatele." },
        { title: "Ohutusplaanid ja dokumendid", desc: "Põhjalik ohutuse planeerimine, riskihinnang ja ametlik dokumentatsioon vastavalt motospordi standarditele." },
        { title: "Lehekülgede koostamine", desc: "Täpne legendi disain, kiiruskatsemärkmed ja prinditavad paigutused võistlejatele ja ametnikele." },
        { title: "GPS-jälgimine & RallyLynx", desc: "Reaalajas võistlejate jälgimine, punane lipp ja hädaolukorra reageerimine RallyLynx platvormiga." },
        { title: "Digitaalne registreerimine", desc: "Online registreerimine, dokumentide üleslaadimine ja kontroll ühes voos." },
        { title: "Tehniline kontroll", desc: "Digitaalsed checklist'id, tehnilise loa jälgimine ja ametnike kinnitused reaalajas." },
        { title: "Otseajavõtt ja tulemused", desc: "Kiiruskatse ajastus, vahepunktid, automaatne tulemuste arvutamine ja otseülekanne veebis." },
        { title: "Operatsioonid ja HQ tugi", desc: "Käsutuskeskuse tugi, dispetšer, side ja järelaruandlus." },
      ],
    },
    rallylynx: {
      eyebrow: "Toode — RallyLynx",
      title: "Nutikas GPS-jälgimise ja ürituste haldamise platvorm",
      subtitle:
        "RallyLynx on kaasaegse ralli digitaalne selgroog. Üks platvorm — jälgimine, ohutus, registreerimine, ajavõtt ja tulemused.",
      features: [
        { label: "Reaalajas jälgimine", desc: "Võistlejate asukohad Google Mapsi liideses, värskendatud iga sekund." },
        { label: "Punase lipu juhtimine", desc: "Kogu kiiruskatse punase lipu edastamine ja kinnitamise voog." },
        { label: "Hädaabikõne", desc: "SOS-nupp rakenduses, mis ühendab võistleja otse ralli juhtimisega." },
        { label: "Kokkupõrke andmed", desc: "Automaatne intsidentide tuvastus koos kiiruse ja löögi telemeetriaga." },
        { label: "Google Maps mootor", desc: "Tuttav, kiire ja usaldusväärne kaardimootor kõigile osapooltele." },
        { label: "Ametnikud ja ajakontroll", desc: "Digitaalsed ajakaardid, kontrollpunktid ja kiiruskatse juhi tööriistad." },
        { label: "Otseajavõtt ja tulemused", desc: "Automaatsed vahepunktid, kiiruskatsed ja kokkuvõtted otse veebis." },
        { label: "Digitaalne registreerimine", desc: "Võistlejate registreerimine, dokumendid ja kontroll — paberivabalt." },
      ],
    },
    why: {
      eyebrow: "Miks TimDotCom",
      title: "Loodud inimeste poolt, kes korraldavad rallit",
      items: [
        { title: "Päris kogemus", desc: "Meie tööriistad sünnivad ralli HQ-st, mitte tabelarvutusest." },
        { title: "Ralli tingimusteks", desc: "Töökindel metsades, mägedes ja kaugetes kiiruskatsetes." },
        { title: "Paindlik koostöö", desc: "Regioonist meistrivõistlusteni — skaleerume vastavalt vajadusele." },
        { title: "Rahvusvaheline", desc: "Mitmekeelne ja töötav koos Euroopa partneritega." },
        { title: "Ohutus esikohal", desc: "Kõik voogudes on ehitatud turvalisemate võistlejate ja vaatajate ümber." },
        { title: "Kiirus ja töökindlus", desc: "Kiire juurutus, ettearvatav käitumine ja otsetugi kogu ürituse vältel." },
      ],
    },
    process: {
      eyebrow: "Protsess",
      title: "Esimesest kõnest lõplike tulemusteni",
      steps: [
        { title: "Esmane konsultatsioon", desc: "Kuulame teie nägemust, reegleid ja operatiivseid kitsaskohti." },
        { title: "Vajaduste kaardistamine", desc: "Struktuurne audit ohutusele, ajastusele, jälgimisele ja registreerimisele." },
        { title: "Lahenduse seadistus", desc: "RallyLynxi seadistus ja digitaalsed voog teie üritusele kohandatud." },
        { title: "Tugi üritusel", desc: "Meie meeskond toetab HQ-d, ametnikke ja võistlejaid kogu päeva." },
        { title: "Järelaruandlus", desc: "Andmed, telemeetria ja operatsiooni ülevaade järgmiseks etapiks." },
      ],
    },
    about: {
      eyebrow: "Meist",
      title: "TimDotCom OÜ",
      body:
        "TimDotCom OÜ toetab ralli korraldajaid praktiliste, välitestitud motospordi lahendustega. Ettevõte ühendab ürituste juhtimise kogemuse, digitaalsed tööriistad ja ohutusele keskendunud töövood, et aidata korraldajatel pakkuda professionaalseid ja usaldusväärseid ralliüritusi.",
      kpis: [
        { k: "01", v: "Eestis põhinev, rahvusvahelise haardega" },
        { k: "02", v: "Motospordi operatsioonide spetsialistid" },
        { k: "03", v: "Usaldusväärne RallyLynx tehnoloogia" },
      ],
    },
    contact: {
      eyebrow: "Kontakt",
      title: "Räägi meile oma üritusest",
      subtitle: "Saada põhiandmed ja võtame ühendust kohandatud pakkumisega kahe tööpäeva jooksul.",
      labels: {
        name: "Täisnimi",
        organization: "Organisatsioon",
        eventName: "Ürituse nimi",
        country: "Riik",
        email: "E-post",
        message: "Sõnum",
      },
      placeholders: {
        name: "Mari Maasikas",
        organization: "Sinu klubi / föderatsioon",
        eventName: "nt Rally Estonia 2026",
        country: "nt Eesti",
        email: "sina@organisatsioon.com",
        message: "Kirjelda lühidalt üritust, kuupäevi ja vajadusi…",
      },
      submit: "Saada päring",
      sending: "Saadan…",
      success: "Päring vastu võetud. Võtame peagi ühendust.",
      error: "Midagi läks valesti. Palun proovi uuesti või kirjuta info@timdotcom.ee.",
    },
    footer: {
      tagline: "Motospordi ürituste lahendused, ehitatud Eestis.",
      rights: "Kõik õigused kaitstud.",
      email: "info@timdotcom.ee",
    },
  },
};

const I18nContext = createContext({
  lang: "et",
  t: defaultTranslations.et,
  setLang: () => {},
  overrides: { en: {}, et: {} },
  refreshContent: async () => {},
});

// Deep merge plain objects/arrays/strings — override wins for primitive values & arrays.
const deepMerge = (base, override) => {
  if (override === undefined || override === null) return base;
  if (Array.isArray(base) || Array.isArray(override)) return override ?? base;
  if (typeof base !== "object" || typeof override !== "object") return override;
  const out = { ...base };
  for (const key of Object.keys(override)) {
    out[key] = deepMerge(base?.[key], override[key]);
  }
  return out;
};

export const I18nProvider = ({ children }) => {
  const [lang, setLang] = useState(() => {
    if (typeof window !== "undefined") {
      return window.localStorage.getItem("tdc_lang") || "et";
    }
    return "et";
  });
  const [overrides, setOverrides] = useState({ en: {}, et: {} });

  const refreshContent = useCallback(async () => {
    try {
      const { data } = await api.get("/content");
      setOverrides({
        en: (data && data.en) || {},
        et: (data && data.et) || {},
      });
    } catch (e) {
      // Silent fall back to defaults
    }
  }, []);

  useEffect(() => {
    refreshContent();
  }, [refreshContent]);

  const value = useMemo(() => {
    const setLangPersist = (l) => {
      setLang(l);
      if (typeof window !== "undefined") {
        window.localStorage.setItem("tdc_lang", l);
      }
    };
    const base = defaultTranslations[lang] || defaultTranslations.en;
    const merged = deepMerge(base, overrides[lang] || {});
    return {
      lang,
      setLang: setLangPersist,
      t: merged,
      overrides,
      refreshContent,
    };
  }, [lang, overrides, refreshContent]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = () => useContext(I18nContext);
