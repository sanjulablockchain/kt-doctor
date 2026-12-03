import type { Doctor } from "@/lib/types";

// Rebuilt from a scrape of the real, individual location pages at
// www.ktdoctor.com/locations/<slug>/ ("Meet Our Providers" sections), which
// carry full bios and headshots that the old /our-doctors/ directory page
// does not. Specialty data still does not exist on the real site beyond
// general pediatrics, so every doctor is hardcoded as ["Pediatrics"].
//
// Compared to the previous version of this file, the following providers
// were dropped because they no longer appeared on any real location page
// at the time (Michels Savannah, Patino Cecilia, Anwar Arastu, Vaseema
// Arastu, Hantman David — still unconfirmed as of the 2026-07-17 refresh
// below), and ~40 real providers were added that the old file was missing
// entirely. photoSrc is omitted for providers whose real site only shows a
// generic site-wide placeholder headshot ("Craig.png",
// "doctor-avatar-male.png", "doctor-avatar-female.png") — those fall back
// to the initials avatar in the UI instead of a fake-specific photo.
//
// --- 2026-07-17 refresh against the practice's live Healow booking system ---
// (see docs/superpowers/specs/2026-07-17-healow-doctor-data-refresh-design.md)
//
// Source: Healow's internal JSON APIs for the practice (apu_id=328711),
// enumerated across all 29 real facilities (including 5 "UC"/urgent-care
// facilities, which share the exact same street address as their base
// clinic and were folded into that clinic's locationIds rather than kept
// as separate locations).
//
// - `healowUrl` added for every doctor Healow confirmed (41 of the doctors
//   already in this file) — this is each doctor's real, stable Healow
//   provider page and should be used as their "Book Online" link instead of
//   the shared BOOKING_URL constant.
// - `locationIds` corrected for 18 doctors where Healow's live roster
//   disagreed with this file (in both directions — some doctors had
//   locations added, e.g. Amrita Dosanjh; some had stale/incorrect locations
//   removed, e.g. Martin Fineberg no longer shows as bookable at 5 of his 7
//   previously-listed clinics). Healow's live booking roster was treated as
//   the more current source of truth per client direction.
// - 15 real doctors were added that this file was missing, including 4 who
//   were previously dropped from this file (Delaram Halavi, Yeongbu Kim,
//   Ernestine Njie, Alea Sohn) but are confirmed still active via Healow —
//   the earlier removal of those 4 specifically was incorrect.
// - Healow's own bio text was found to be unreliable for many providers —
//   either "No Info Available" or, in at least two confirmed cases
//   (Hilma Benjamin's and Jose Vargas's Healow pages), bio text that
//   describes a completely different named person. Existing bios in this
//   file were therefore left untouched rather than overwritten; only the 2
//   new doctors above with a Healow bio that actually named the correct
//   person got one (Trish Reyes). Flag to the client: Healow's own
//   provider-bio data has a data-quality problem worth reporting upstream.
// - Doctors NOT found anywhere in Healow's 29 facilities (49 doctors,
//   including all 5 Camarillo-only doctors) were initially kept as-is and
//   flagged rather than deleted. After shipping that version, the client
//   compared the live site against Healow's own booking widget location by
//   location and found the extra, unconfirmed doctors showing up
//   side-by-side with real Healow-confirmed ones (e.g. Santa Monica showing
//   6 doctors on our site vs. 2 on Healow) — confusing rather than helpful.
//   Per follow-up client decision (2026-07-17), all 49 unconfirmed doctors
//   were removed entirely, and the Camarillo location was removed from
//   data/locations.ts to match (Healow has no record of it either). Every
//   doctor in this file is now Healow-confirmed and has a healowUrl.
//
// --- 2026-07-22: Camarillo re-added per client direction ---
// (see docs/superpowers/specs/2026-07-22-add-camarillo-location-design.md)
// The Camarillo clinic and its 5 providers were re-added at the client's
// request, matching the live location page. None are in Healow, so they have
// no per-doctor `healowUrl` and their "Book Online" buttons fall back to the
// shared BOOKING_URL. They are appended as their own block at the end (this
// file groups each batch of additions rather than merging alphabetically, as
// the 2026-07-17 refresh block below already does). This is the single
// documented exception to the "every doctor is Healow-confirmed" invariant.
export const doctors: Doctor[] = [
  { id: "adrienne-altman", name: "Adrienne C. Altman", credentials: "MD", specialties: ["Pediatrics"], locationIds: ["valencia"], healowUrl: "https://healow.com/apps/provider/adrienne-altman-3156393", bio: "Grew up in Pennsylvania and New York. Undergraduate at Cornell University; medical school at SUNY Syracuse. Completed pediatric residency and a Pediatric Hematology/Oncology fellowship at UCLA before joining Dr. Greenwald in Valencia. Enjoys dressage riding.", photoSrc: "/doctors/adrienne-altman.png" },
  { id: "ahoo-sahba", name: "Ahoo Sahba", credentials: "MD", specialties: ["Pediatrics"], locationIds: ["van-nuys"], healowUrl: "https://healow.com/apps/provider/ahoo-sahba-3161338", photoSrc: "/doctors/ahoo-sahba.png" },
  { id: "amrita-dosanjh", name: "Amrita Dosanjh", credentials: "MD", specialties: ["Pediatrics"], locationIds: ["west-hills", "northridge", "agoura-hills"], healowUrl: "https://healow.com/apps/provider/amrita-dosanjh-3161324", photoSrc: "/doctors/amrita-dosanjh.png" },
  { id: "azam-jazayeri", name: "Azam Jazayeri", credentials: "MD", specialties: ["Pediatrics"], locationIds: ["culver-city"], healowUrl: "https://healow.com/apps/provider/azam-jazayeri-3161350", photoSrc: "/doctors/azam-jazayeri.webp" },
  { id: "banpreet-samra", name: "Banpreet Samra", credentials: "PA", specialties: ["Pediatrics"], locationIds: ["northridge", "west-hills", "tarzana"], healowUrl: "https://healow.com/apps/provider/banpreet-samra-3672038" },
  { id: "barbara-rodriguez", name: "Barbara Rodriguez", credentials: "MD, FAAP", specialties: ["Pediatrics"], locationIds: ["pasadena"], healowUrl: "https://healow.com/apps/provider/barbara-rodriguez-3161337", bio: "Joined Kids & Teens Medical Group in 1989 and now serves as Co-Medical Director, with over 30 years of pediatric experience. A native Angeleno, she earned her degree in Biological Sciences from USC and her medical degree from Creighton University, completing her pediatric internship and residency at LAC+USC Medical Center. Bilingual in English and Spanish, she volunteers as an Assistant Clinical Professor for UCLA School of Nursing. Outside work she enjoys soccer, scuba diving, cooking, and family time.", photoSrc: "/doctors/barbara-rodriguez.webp" },
  { id: "benjamin-behroozan", name: "Benjamin Behroozan", credentials: "MD", specialties: ["Pediatrics"], locationIds: ["hollywood", "santa-monica"], healowUrl: "https://healow.com/apps/provider/benjamin-behroozan-3350334", photoSrc: "/doctors/benjamin-behroozan.jpg" },
  { id: "brian-bhatt", name: "Brian Bhatt", credentials: "MD, FAAP", specialties: ["Pediatrics"], locationIds: ["northridge", "west-hills", "valencia"], healowUrl: "https://healow.com/apps/provider/brian-bhatt-3156398", bio: "Earned his Bachelor's in Biological Sciences from the University of Connecticut and his MD from St. George's University School of Medicine, then completed a three-year pediatric residency at NYU Langone Long Island Hospital. Fluent in English and Gujarati. Outside medicine he enjoys cooking, tennis, the beach, collecting vintage watches, and Marvel movie nights with family.", photoSrc: "/doctors/brian-bhatt.png" },
  { id: "carolina-ungs", name: "Carolina Ungs", credentials: "MD", specialties: ["Pediatrics"], locationIds: ["pico-rivera", "downey"], healowUrl: "https://healow.com/apps/provider/carolina-ungs-3161341", photoSrc: "/doctors/carolina-ungs.webp" },
  { id: "carolyn-czaplicki", name: "Carolyn Czaplicki", credentials: "DO", specialties: ["Pediatrics"], locationIds: ["san-pedro"], healowUrl: "https://healow.com/apps/provider/carolyn-czaplicki-4048106", photoSrc: "/doctors/carolyn-czaplicki.png" },
  { id: "casie-mcguire", name: "Casie McGuire", credentials: "FNP-C", specialties: ["Pediatrics"], locationIds: ["valencia", "canyon-country"], healowUrl: "https://healow.com/apps/provider/casie-mcguire-3654055", photoSrc: "/doctors/casie-mcguire.png" },
  { id: "cze-ja-tam", name: "Cze-Ja Tam", credentials: "PNP", specialties: ["Pediatrics"], locationIds: ["west-hills"], healowUrl: "https://healow.com/apps/provider/czeja-tam-3672058", photoSrc: "/doctors/cze-ja-tam.webp" },
  { id: "erik-saenz", name: "Erik Saenz", credentials: "NP", specialties: ["Pediatrics"], locationIds: ["whittier"], healowUrl: "https://healow.com/apps/provider/erik-saenz-3672034" },
  { id: "faiza-iram", name: "Faiza Iram", credentials: "MD, FAAP", specialties: ["Pediatrics"], locationIds: ["downey"], healowUrl: "https://healow.com/apps/provider/faiza-iram-3672054", bio: "Fluent in English, Hindi/Urdu, Spanish, and Punjabi. Earned her medical degree from Universidad Iberoamericana School of Medicine in the Dominican Republic and completed her pediatrics residency at the University of Medicine and Dentistry of New Jersey. Passionate about understanding patients' cultural backgrounds to provide optimal care, and an advocate for vaccines and breastfeeding support. Enjoys hiking and cooking spicy Pakistani food.", photoSrc: "/doctors/faiza-iram.webp" },
  { id: "fatemeh-anari", name: "Fatemeh Anari", credentials: "PA-C", specialties: ["Pediatrics"], locationIds: ["northridge"], healowUrl: "https://healow.com/apps/provider/fatemeh-anari-3156394", photoSrc: "/doctors/fatemeh-anari.png" },
  { id: "greta-vines-douglas", name: "Greta Vines-Douglas", credentials: "PA", specialties: ["Pediatrics"], locationIds: ["san-pedro"], healowUrl: "https://healow.com/apps/provider/greta-vinesdouglas-4048111", photoSrc: "/doctors/greta-vines-douglas.jpg" },
  { id: "hilma-benjamin", name: "Hilma Benjamin", credentials: "MD, FAAP", specialties: ["Pediatrics"], locationIds: ["northridge", "west-hills"], healowUrl: "https://healow.com/apps/provider/hilma-benjamin-3156397", bio: "Graduated from the University of the Virgin Islands with a BS in biology, earned an MS in molecular and cellular biology from University of Maryland, Baltimore County, and received her MD from Penn State College of Medicine. Completed her pediatrics residency at All Children's Hospital and Tampa General Hospital, and serves as acting Medical Director of Extended Hours/After Hours Care. Special interests include child behavior, growth and development, dental care, nutrition, and physical education.", photoSrc: "/doctors/hilma-benjamin.webp" },
  { id: "janesri-de-silva", name: "Janesri De Silva", credentials: "MD, FAAP", specialties: ["Pediatrics"], locationIds: ["la-canada"], healowUrl: "https://healow.com/apps/provider/janesri-desilva-3161323", bio: "Medical Director for General Pediatrics and Adolescent Medicine. Earned her bachelor's in neuroscience from UCLA and her medical degree from the American University of the Caribbean, completing her pediatric residency at Kaiser Permanente Sunset and a fellowship in Adolescent Medicine at Children's Hospital Los Angeles. Chaired Northridge Hospital's pediatric department from 2014-2016. Bilingual, a mother of two, and enjoys yoga, dance, and piano.", photoSrc: "/doctors/janesri-de-silva.webp" },
  { id: "jenifer-chungafung", name: "Jenifer Chungafung", credentials: "MD", specialties: ["Pediatrics"], locationIds: ["la-mirada"], healowUrl: "https://healow.com/apps/provider/jenifer-chungafung-3636023", photoSrc: "/doctors/jenifer-chungafung.png" },
  { id: "jocelyn-zuniga", name: "Jocelyn Zuniga", credentials: "MD, FAAP", specialties: ["Pediatrics"], locationIds: ["arcadia", "downey"], healowUrl: "https://healow.com/apps/provider/jocelyn-zuniga-3161348", photoSrc: "/doctors/jocelyn-zuniga.png" },
  { id: "jose-vargas", name: "Jose Vargas", credentials: "PA", specialties: ["Pediatrics"], locationIds: ["san-fernando", "van-nuys"], healowUrl: "https://healow.com/apps/provider/jose-vargas-3161343", bio: "Brings 35 years of experience in pediatric and family medicine in the San Fernando Valley. Completed the physician assistant program in family practice and pediatrics at Charles R. Drew University of Medicine and Science. Enjoys camping, hiking, and cycling, and promotes a healthy lifestyle to his patients and their families.", photoSrc: "/doctors/jose-vargas.webp" },
  { id: "laurie-beth-juarez-morales", name: "Laurie Beth Juarez-Morales", credentials: "MD", specialties: ["Pediatrics"], locationIds: ["san-fernando", "west-hills", "van-nuys"], healowUrl: "https://healow.com/apps/provider/lauriebeth-juarezmorales-3161351", bio: "Born and raised in the San Fernando Valley, where she has practiced for over a decade. Earned a molecular biology degree with an education minor from UCLA, conducting research at UCLA's Multiple Sclerosis Laboratory, before attending Loma Linda School of Medicine and completing her pediatric residency at UC Irvine. Fluent in Spanish and Tagalog. Former/incumbent Department Chair of Pediatrics at Pacifica Hospital of the Valley.", photoSrc: "/doctors/laurie-beth-juarez-morales.png" },
  { id: "luis-garcia", name: "Luis Garcia", credentials: "PNP", specialties: ["Pediatrics"], locationIds: ["pico-rivera", "downey", "whittier"], healowUrl: "https://healow.com/apps/provider/luis-garcia-3350331", photoSrc: "/doctors/luis-garcia.png" },
  { id: "mario-cuevas", name: "Mario Cuevas", credentials: "PA", specialties: ["Pediatrics"], locationIds: ["la-mirada"], healowUrl: "https://healow.com/apps/provider/mario-cuevas-3636024" },
  { id: "maria-vega", name: "Maria Vega", credentials: "PNP", specialties: ["Pediatrics"], locationIds: ["downey"], healowUrl: "https://healow.com/apps/provider/maria-vega-3161344" },
  { id: "mark-snyder", name: "Mark Snyder", credentials: "MD, FAAP", specialties: ["Pediatrics"], locationIds: ["west-hills", "agoura-hills"], healowUrl: "https://healow.com/apps/provider/mark-snyder-3161340", bio: "Joined Kids & Teens Medical Group in 2017. A California native from Woodland Hills, he earned his Bachelor of Science in Bioengineering from UC San Diego and his MD from the University of Kansas Medical School, completing his pediatrics residency at Cedars-Sinai Medical Center. Outside work he enjoys mountain biking, kayaking, astronomy, and following current events.", photoSrc: "/doctors/mark-snyder.png" },
  { id: "martin-fineberg", name: "Martin Fineberg", credentials: "MD, FAAP", specialties: ["Pediatrics"], locationIds: ["beverly-hills", "torrance"], healowUrl: "https://healow.com/apps/provider/martin-fineberg-3161325", bio: "Has practiced in the San Fernando Valley since 1988. A native of Melbourne, Australia, he studied medicine at the University of Melbourne and trained in pediatrics at the Royal Children's Hospital Melbourne before completing his residency at Emory University in Atlanta and additional neonatology training at Children's Hospital Los Angeles. Licensed in California and Australia, he has special interest in high-risk NICU graduates and children with pulmonary diseases.", photoSrc: "/doctors/martin-fineberg.png" },
  { id: "michael-green", name: "Michael Green", credentials: "PA", specialties: ["Pediatrics"], locationIds: ["san-pedro"], healowUrl: "https://healow.com/apps/provider/michael-green-4048674" },
  { id: "miguel-sutter", name: "Miguel Sutter", credentials: "PA-C", specialties: ["Pediatrics"], locationIds: ["van-nuys", "mission-hills"], healowUrl: "https://healow.com/apps/provider/miguel-sutter-3161356", bio: "A Certified Physician Assistant with over 24 years of experience and father of two. Hobbies include cycling, running, skiing, and spending time with family. Passionate about helping people.", photoSrc: "/doctors/miguel-sutter.png" },
  { id: "monique-craig", name: "Monique Craig", credentials: "PA", specialties: ["Pediatrics"], locationIds: ["culver-city"], healowUrl: "https://healow.com/apps/provider/monique-craig-3161322", photoSrc: "/doctors/monique-craig.jpg" },
  { id: "oliver-petalver", name: "Oliver Petalver", credentials: "PA-C", specialties: ["Pediatrics"], locationIds: ["downey"], healowUrl: "https://healow.com/apps/provider/oliver-petalver-3161334", photoSrc: "/doctors/oliver-petalver.png" },
  { id: "palak-shelat", name: "Palak Shelat", credentials: "MD, FAAP", specialties: ["Pediatrics"], locationIds: ["northridge", "pasadena", "valencia", "canyon-country"], healowUrl: "https://healow.com/apps/provider/palak-shelat-3161339", bio: "Fluent in English, Gujarati, and Hindi. Born and raised in India, she came to the USA as a teenager. Earned her Bachelor's in Biological Sciences from the University of Connecticut as a New England Scholar and her MD from St. George's University School of Medicine with high honors, completing her pediatric residency at NYU Langone Long Island Hospital. Enjoys painting, tennis, meditation, yoga, and long walks on the beach.", photoSrc: "/doctors/palak-shelat.png" },
  { id: "rena-keynigshteyn", name: "Rena Keynigshteyn", credentials: "MD", specialties: ["Pediatrics"], locationIds: ["tarzana", "culver-city"], healowUrl: "https://healow.com/apps/provider/rena-keynigshteyn-3161353", bio: "Has over 30 years dedicated to pediatric health. A graduate of Tashkent Pediatric Medical Institute, she completed her internship at Brookdale University Hospital and residency at White Memorial Medical Center, and treated children and adolescents in Culver City for 15 years before joining Kids & Teens Medical Group. A fluent Russian speaker.", photoSrc: "/doctors/rena-keynigshteyn.png" },
  { id: "rohina-furmuly", name: "Rohina Furmuly", credentials: "PA-C", specialties: ["Pediatrics"], locationIds: ["beverly-hills", "west-hills", "culver-city"], healowUrl: "https://healow.com/apps/provider/rohina-furmuly-3161326", bio: "A nationally board-certified physician assistant with a Bachelor of Science in physiological science from UCLA and a Master of Science in physician assistant studies from Western University of Health Sciences. Previously served veterans at the Department of Veterans Affairs Community Based Outpatient Clinic in Ventura County. Her research background includes work with UCLA Nuclear Medicine, Kaiser Permanente, and Amgen on Alzheimer's disease and dementia, with two co-authored publications. An avid traveler who enjoys reading, outdoor activities, and charitable work.", photoSrc: "/doctors/rohina-furmuly.png" },
  { id: "roobina-hakoopian", name: "Roobina Hakoopian", credentials: "NP", specialties: ["Pediatrics"], locationIds: ["pasadena"], healowUrl: "https://healow.com/apps/provider/roobina-hakoopian-3672056" },
  { id: "sharmetha-ramanan", name: "Sharmetha Ramanan", credentials: "PNP", specialties: ["Pediatrics"], locationIds: ["pasadena"], healowUrl: "https://healow.com/apps/provider/sharmetha-ramanan-3161335", bio: "Earned her master's in pediatric nursing from Massachusetts General Hospital's Institute of Health Professions in Boston. Her pediatric career began volunteering at children's hospitals in Sri Lanka, and includes experience as a medical assistant at an Australian children's heart and lung center and research on infant neuro-cognitive development at Boston Children's Hospital.", photoSrc: "/doctors/sharmetha-ramanan.webp" },
  { id: "tatiana-genjoyan", name: "Tatiana Genjoyan", credentials: "PNP", specialties: ["Pediatrics"], locationIds: ["la-canada"], healowUrl: "https://healow.com/apps/provider/tatiana-genjoyan-3272030", photoSrc: "/doctors/tatiana-genjoyan.jpg" },
  { id: "tisha-pison", name: "Tisha Pison", credentials: "PNP", specialties: ["Pediatrics"], locationIds: ["downey"], healowUrl: "https://healow.com/apps/provider/tisha-pison-3161358", photoSrc: "/doctors/tisha-pison.jpg" },
  { id: "victor-tamashiro", name: "Victor Tamashiro", credentials: "MD", specialties: ["Pediatrics"], locationIds: ["mission-hills"], healowUrl: "https://healow.com/apps/provider/victor-tamashiro-3161357", photoSrc: "/doctors/victor-tamashiro.webp" },
  { id: "yussef-sakhai", name: "Yussef Sakhai", credentials: "MD", specialties: ["Pediatrics"], locationIds: ["beverly-hills", "culver-city", "santa-monica"], healowUrl: "https://healow.com/apps/provider/yussef-sakhai-3672037", photoSrc: "/doctors/yussef-sakhai.png" },
  { id: "lisa-gutierrez", name: "Lisa Gutierrez", credentials: "NP", specialties: ["Pediatrics"], locationIds: ["la-canada"], healowUrl: "https://healow.com/apps/provider/lisa-gutierrez-3374487" },
  { id: "alea-sohn", name: "Alea Sohn", credentials: "NP", specialties: ["Pediatrics"], locationIds: ["torrance"], healowUrl: "https://healow.com/apps/provider/alea-sohn-3672062" },
  { id: "breanna-kikuchi", name: "Breanna Kikuchi", credentials: "NP", specialties: ["Pediatrics"], locationIds: ["downey"], healowUrl: "https://healow.com/apps/provider/breanna-kikuchi-3602227" },
  { id: "christine-sapinoso", name: "Christine Sapinoso", credentials: "NP", specialties: ["Pediatrics"], locationIds: ["northridge"], healowUrl: "https://healow.com/apps/provider/christine-sapinoso-3672039" },
  { id: "clarissa-gooze", name: "Clarissa Gooze", credentials: "NP", specialties: ["Pediatrics"], locationIds: ["torrance"], healowUrl: "https://healow.com/apps/provider/clarissa-gooze-3794996", photoSrc: "/doctors/clarissa-gooze.png" },
  { id: "david-razi", name: "David Razi", credentials: "MD", specialties: ["Pediatrics"], locationIds: ["hollywood"], healowUrl: "https://healow.com/apps/provider/david-razi-3672036" },
  { id: "delaram-halavi", name: "Delaram Halavi", credentials: "PA", specialties: ["Pediatrics"], locationIds: ["beverly-hills"], healowUrl: "https://healow.com/apps/provider/delaram-halavi-3672055" },
  { id: "ernestine-njie", name: "Ernestine Njie", credentials: "NP", specialties: ["Pediatrics"], locationIds: ["hollywood"], healowUrl: "https://healow.com/apps/provider/ernestine-njie-3672053" },
  { id: "helen-pensanti", name: "Helen Pensanti", credentials: "MD", specialties: ["Pediatrics"], locationIds: ["glendale", "la-mirada"], healowUrl: "https://healow.com/apps/provider/helen-pensanti-3672050", photoSrc: "/doctors/helen-pensanti.png" },
  { id: "jasmine-berookim", name: "Jasmine Berookim", credentials: "MD", specialties: ["Pediatrics"], locationIds: ["la-mirada"], healowUrl: "https://healow.com/apps/provider/jasmine-berookim-3672041" },
  { id: "lisa-tan", name: "Lisa Tan", credentials: "NP", specialties: ["Pediatrics"], locationIds: ["northridge", "la-canada"], healowUrl: "https://healow.com/apps/provider/lisa-tan-3672060" },
  { id: "lousine-frandjian", name: "Lousine Frandjian", credentials: "NP", specialties: ["Pediatrics"], locationIds: ["pasadena", "la-canada", "arcadia"], healowUrl: "https://healow.com/apps/provider/lousine-frandjian-3672046" },
  { id: "ruth-gabay", name: "Ruth Gabay", credentials: "NP", specialties: ["Pediatrics"], locationIds: ["hollywood"], healowUrl: "https://healow.com/apps/provider/ruth-gabay-3672047" },
  { id: "sonal-patel", name: "Sonal Patel", credentials: "MD", specialties: ["Pediatrics"], locationIds: ["la-canada"], healowUrl: "https://healow.com/apps/provider/sonal-patel-3672049", photoSrc: "/doctors/sonal-patel.png" },
  { id: "trish-reyes", name: "Trish Reyes", credentials: "NP", specialties: ["Pediatrics"], locationIds: ["telehealth"], healowUrl: "https://healow.com/apps/provider/trish-reyes-3161336", bio: "Trish Reyes is a Family Nurse Practitioner Board Certified. She has over 25 years of experience in the medical field. Trish provides continuing and comprehensive healthcare for the individual and family across all ages, genders, diseases, and body systems in Primary Care. The emphasis of the holistic nature of health the knowledge of the patient in the context of the family and the community, emphasizing disease, prevention, and health promotion.", photoSrc: "/doctors/trish-reyes.png" },
  { id: "yeongbu-kim", name: "Yeongbu Kim", credentials: "NP", specialties: ["Pediatrics"], locationIds: ["van-nuys", "glendale", "hollywood", "la-mirada"], healowUrl: "https://healow.com/apps/provider/yeongbu-kim-3653936" },
  // Camarillo providers — re-added 2026-07-22 (see header). Not in Healow: no
  // healowUrl (UI falls back to the shared BOOKING_URL) and no photoSrc (the
  // live page only shows generic avatars, so the card shows an initials avatar).
  { id: "brianne-guevara", name: "Brianne Guevara", credentials: "CPNP", specialties: ["Pediatrics"], locationIds: ["camarillo"] },
  { id: "deborah-marlow-mejia", name: "Deborah Marlow-Mejia", credentials: "MD", specialties: ["Pediatrics"], locationIds: ["camarillo"] },
  { id: "heidi-erickson", name: "Heidi Erickson", credentials: "CPNP", specialties: ["Pediatrics"], locationIds: ["camarillo"] },
  { id: "jon-dandrea", name: "Jon D'Andrea", credentials: "MD", specialties: ["Pediatrics"], locationIds: ["camarillo"] },
  { id: "lynn-garcia-galan", name: "Lynn Garcia-Galan", credentials: "MD", specialties: ["Pediatrics"], locationIds: ["camarillo"] },
  // Newhall provider, added 2026-12-03 with the newly acquired Newhall office
  // at Mr. Sunil's request. Specialty is "Internal Medicine", not Pediatrics:
  // the NPI registry (NPI 1790817328) lists her as Internal Medicine, with
  // Gastroenterology primary and Cardiovascular Disease, and no pediatric
  // taxonomy (Sanjula's call, 2026-12-03). Not in Healow yet: no healowUrl
  // (UI falls back to the shared BOOKING_URL) and no photo (initials avatar).
  { id: "maria-sandra-umali", name: "Maria Sandra A. Umali", credentials: "MD", specialties: ["Internal Medicine"], locationIds: ["newhall"] },
];
