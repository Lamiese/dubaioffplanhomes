/* ============================================================
   SITE CONFIG — Dubai Off Plan Homes
   Fill in the values below. Leave a value empty ("") and that
   feature stays hidden. Nothing in this file is printed on the
   site while it is empty.

   Placeholders to fill:
   - turnstileSiteKey   Cloudflare Turnstile site key
   - whatsappNumber     digits only, with country code, no +
   - phoneNumber        click-to-call, with + and country code
   - metaPixelId        Meta (Facebook) Pixel ID
   - compliance.agentName
   - compliance.reraBrn
   - compliance.brokerageName
   - compliance.orn
   - trakheesi          per-page DLD Trakheesi permit number
   - madmounQr          per-page Madmoun QR image path
   - DOCUMENT_FILES     per-project brochure and floor-plan PDFs

   PDFs live in assets/<project-folder>/brochure.pdf and
   assets/<project-folder>/floor-plans.pdf. Put the site path in
   DOCUMENT_FILES. An empty string means the download gate tells
   the visitor the file will be sent shortly. Do not put a
   developer website in here.
   ============================================================ */
(function () {
  var PROJECT_PAGES = [
    "113-residences-al-sufouh-dubai.html",
    "amali-residences-dubai-water-canal.html",
    "arancia-yards-city-of-arabia-dubai.html",
    "arthouse-hills-arjan-dubai.html",
    "athlon-aldar-dubailand.html",
    "bashayer-hudayriyat-island-abu-dhabi.html",
    "binghatti-wraith-al-jaddaf-dubai.html",
    "ellington-cove-dubai-islands.html",
    "emaar-al-maryah-island-abu-dhabi.html",
    "everly-place-ellington-mbr-city.html",
    "fior-rashid-yachts-marina-dubai.html",
    "golf-fields-emaar-south-dubai.html",
    "golf-vale-emaar-south-dubai.html",
    "hado-beyond-dubai-islands.html",
    "hudayriyat-golf-estates-abu-dhabi.html",
    "linar-alef-al-mamzar-sharjah.html",
    "manchester-city-yas-residences-abu-dhabi.html",
    "marsa-al-saadiyat-abu-dhabi.html",
    "meriva-collection-ellington-dubai-islands.html",
    "mira-coral-bay-al-mairid-ras-al-khaimah.html",
    "palm-central-frond-d-palm-jebel-ali.html",
    "palm-central-private-residences-palm-jebel-ali.html",
    "palm-springs-jebel-ali-eoi-prices-payment-plan.html",
    "raw-district-2-jebel-ali-dubai.html",
    "serra-ghaf-woods-dubai.html",
    "soma-residences-dubai-islands.html",
    "the-next-chapter-jge-2.html",
    "the-orchids-yas-acres-abu-dhabi.html",
    "tilal-binghatti-dubai.html",
    "valia-emaar-dubai-creek-harbour.html",
    "wilds-residences-aldar-dubailand.html",
    "the-grounds-aldar-dubai-silicon-oasis.html",
    "shione-beyond-dubai-islands.html",
    "bay-estate-nakheel-dubai-islands.html",
    "greencrest-emaar-dubai-hills.html",
    "serro-emaar-the-heights.html",
    "serro-2-emaar-the-heights.html",
    "salva-emaar-the-heights.html",
    "lyra-ghaf-woods-dubai.html",
    "st-regis-residences-dubai-islands.html",
    "creek-haven-emaar-dubai-creek-harbour.html",
    "creek-bay-emaar-dubai-creek-harbour.html",
    "the-woods-horizon-sobha-sanctuary.html",
    "samana-downtown-one-jebel-ali.html",
    "terra-woods-emaar-expo-living.html",
    "golf-trails-emaar-south-dubai.html",
    "grove-ridge-emaar-south-dubai.html",
    "vista-ridge-emaar-south-dubai.html",
    "binghatti-vision-iconic-nad-al-sheba.html",
    "avarra-palace-emaar-business-bay.html",
    "kamellia-beyond-maritime-city.html",
    "emaar-200-billion-mega-project-dubai.html",
    "rosehill-emaar-dubai-hills.html",
    "six-senses-residences-dubai-marina.html",
    "palace-by-the-beach-emaar-beachfront.html",
  ];

  var DOCUMENT_FILES = {
    "palm-central-frond-d-palm-jebel-ali.html": {
      brochure: "assets/palm-central-frond-d/brochure.pdf",
      floorPlans: ""
    },
    /* Mira Coral Bay. Floor plans are not in the repo yet.
       presentation is the 19-page Richmond Residences deck. */
    "mira-coral-bay-al-mairid-ras-al-khaimah.html": {
      brochure: "assets/mira-coral-bay/brochure.pdf",
      floorPlans: "",
      presentation: "assets/mira-coral-bay/presentation.pdf"
    },
    "greencrest-emaar-dubai-hills.html": {
      brochure: "assets/greencrest/brochure.pdf",
      floorPlans: "assets/greencrest/floor-plans.pdf"
    },
    "serro-emaar-the-heights.html": {
      brochure: "assets/serro-salva/brochure.pdf",
      floorPlans: "assets/serro-salva/floor-plans.pdf"
    },
    "salva-emaar-the-heights.html": {
      brochure: "assets/serro-salva/brochure.pdf",
      floorPlans: "assets/serro-salva/floor-plans.pdf"
    },
    "creek-haven-emaar-dubai-creek-harbour.html": {
      brochure: "assets/creek-haven/brochure.pdf",
      floorPlans: "assets/creek-haven/floor-plans.pdf"
    },
    "creek-bay-emaar-dubai-creek-harbour.html": {
      brochure: "assets/creek-bay/brochure.pdf",
      floorPlans: "assets/creek-bay/floor-plans.pdf"
    },
    "terra-woods-emaar-expo-living.html": {
      brochure: "assets/terra-woods/brochure.pdf",
      floorPlans: "assets/terra-woods/floor-plans.pdf"
    },
    "golf-trails-emaar-south-dubai.html": {
      brochure: "assets/golf-trails/brochure.pdf",
      floorPlans: "assets/golf-trails/floor-plans.pdf"
    },
    "grove-ridge-emaar-south-dubai.html": {
      brochure: "assets/grove-ridge/brochure.pdf",
      floorPlans: "assets/grove-ridge/floor-plans.pdf"
    },
    "vista-ridge-emaar-south-dubai.html": {
      brochure: "assets/vista-ridge/brochure.pdf",
      floorPlans: "assets/vista-ridge/floor-plans.pdf"
    },
    "avarra-palace-emaar-business-bay.html": {
      brochure: "assets/avarra/brochure.pdf",
      floorPlans: "assets/avarra/floor-plans.pdf"
    },
    "the-woods-horizon-sobha-sanctuary.html": {
      brochure: "assets/woods-horizon/brochure.pdf",
      floorPlans: ""
    },
    "samana-downtown-one-jebel-ali.html": {
      brochure: "assets/samana-downtown-one/brochure.pdf",
      floorPlans: ""
    },
    "binghatti-vision-iconic-nad-al-sheba.html": {
      brochure: "assets/binghatti-vision-iconic/brochure.pdf",
      floorPlans: ""
    },
    "bay-estate-nakheel-dubai-islands.html": {
      brochure: "assets/bay-estate/brochure.pdf",
      floorPlans: "assets/bay-estate/floor-plans.pdf",
      presentation: "assets/bay-estate/prices-payment-plans.pdf",
      labels: {
        presentation: "Prices and payment plans"
      }
    },
    "serro-2-emaar-the-heights.html": {
      brochure: "assets/serro-2/brochure.pdf",
      floorPlans: "assets/serro-2/floor-plans.pdf",
      labels: {
        brochure: "Official Salva & Serro brochure (includes Serro 2)",
        floorPlans: "Phase 1 Salva and Serro floor plans"
      }
    },
    "lyra-ghaf-woods-dubai.html": {
      brochure: "assets/lyra/brochure.pdf",
      floorPlans: ""
    },
    "st-regis-residences-dubai-islands.html": {
      brochure: "assets/st-regis/brochure.pdf",
      floorPlans: "",
      presentation: "assets/st-regis/factsheet.pdf",
      labels: {
        presentation: "Factsheet"
      }
    }
  };

  var documents = {};
  for (var i = 0; i < PROJECT_PAGES.length; i++) {
    documents[PROJECT_PAGES[i]] = { brochure: "", floorPlans: "", presentation: "" };
  }
  for (var page in DOCUMENT_FILES) {
    if (!Object.prototype.hasOwnProperty.call(DOCUMENT_FILES, page)) continue;
    documents[page] = {
      brochure: DOCUMENT_FILES[page].brochure || "",
      floorPlans: DOCUMENT_FILES[page].floorPlans || "",
      presentation: DOCUMENT_FILES[page].presentation || "",
      labels: DOCUMENT_FILES[page].labels || null
    };
  }

  window.SITE_CONFIG = {
    /* Cloudflare Turnstile site key. Empty = honeypot only, no widget. */
    turnstileSiteKey: "0x4AAAAAAGnJiQQA3KoyU_Zg",

    /* WhatsApp number, digits only with country code. Example: 971501234567. Empty = button hidden. */
    whatsappNumber: "",
    whatsappMessage: "Hello, I would like to ask about off-plan property in Dubai.",

    /* Click-to-call number with + and country code. Example: +971501234567. Empty = button hidden. */
    phoneNumber: "",

    /* Lead checker URL. Activate only AFTER deploying and testing the Worker with a new private Formspree endpoint. Empty preserves existing enquiries but does not enforce server-side verification. */
    formEndpoint: "",

    /* Tawk.to live chat script address. Empty = no chat. */
    tawkSrc: "https://embed.tawk.to/6b16db0935d31341c7066373/1k98kf7ns",

    /* Meta Pixel ID. Empty = pixel not loaded. */
    metaPixelId: "",

    /* Licensing. Any empty field is omitted. All empty = no licensing block. */
    compliance: {
      agentName: "",
      reraBrn: "",
      brokerageName: "",
      orn: ""
    },

    /* Per-page DLD Trakheesi permit numbers, keyed by filename. */
    trakheesi: {
      /* "palm-central-frond-d-palm-jebel-ali.html": "" */
    },

    /* Per-page Madmoun QR image paths, keyed by filename. */
    madmounQr: {
      /* "palm-central-frond-d-palm-jebel-ali.html": "assets/palm-central-frond-d/madmoun-qr.png" */
    },

    documents: documents,
    projectPages: PROJECT_PAGES,

    /* Homepage modal titles -> project page, so a PDF added above is offered there too. */
    titlePages: {
      "Golf Vale by Emaar Properties": "golf-vale-emaar-south-dubai.html",
      "Tilal Binghatti": "tilal-binghatti-dubai.html",
      "Fior by Emaar Properties": "fior-rashid-yachts-marina-dubai.html",
      "Amali Residences": "amali-residences-dubai-water-canal.html",
      "Manchester City Yas Residences by Ohana": "manchester-city-yas-residences-abu-dhabi.html",
      "Arthouse Hills by Adaan Developments": "arthouse-hills-arjan-dubai.html",
      "Palm Central Private Residences by Nakheel": "palm-central-private-residences-palm-jebel-ali.html",
      "Arancia Yards by Beyond": "arancia-yards-city-of-arabia-dubai.html",
      "Binghatti Wraith by Binghatti": "binghatti-wraith-al-jaddaf-dubai.html",
      "The Orchids at Yas Acres by Aldar": "the-orchids-yas-acres-abu-dhabi.html",
      "Everly Place by Ellington Properties": "everly-place-ellington-mbr-city.html",
      "Ellington Cove by Ellington Properties": "ellington-cove-dubai-islands.html",
      "Hado by Beyond": "hado-beyond-dubai-islands.html",
      "Serra at Ghaf Woods by Majid Al Futtaim": "serra-ghaf-woods-dubai.html",
      "Athlon by Aldar": "athlon-aldar-dubailand.html",
      "The Wilds Residences by Aldar": "wilds-residences-aldar-dubailand.html",
      "The Meriva Collection by Ellington Properties": "meriva-collection-ellington-dubai-islands.html",
      "Soma Residences by Origami Development": "soma-residences-dubai-islands.html"
    }
  };
})();
