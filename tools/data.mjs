// Single source of truth for site-wide facts, the test catalogue and FAQs.
// Edit here, then run:  node tools/build.mjs   (regenerates the static HTML in the project root)

export const SITE = {
  // TODO: replace with the real domain once the client's hosting is set up.
  url: 'https://www.suncaremedicaldiagnostics.com',
  name: 'Suncare Medical Diagnostics',
  short: 'Suncare',
  slogan: 'Accurate Results. Informed Decisions. Better Outcomes.',
  street: '68 Old Agbor Road',
  city: 'Uromi',
  region: 'Edo State',
  country: 'NG',
  whatsapp: '2348038260161',
  phoneDisplay: '+234 803 826 0161',
  facebook: 'https://www.facebook.com/share/19mSKqj1dX/?mibextid=wwXIfr',
  tiktok: 'https://www.tiktok.com/@suncaremedia',
  mapQuery: '68 Old Agbor Road, Uromi, Edo State, Nigeria',
};

export const CATS = [
  { id: 'haematology', name: 'Haematology', long: 'The tests behind anaemia checks, pre-marital screening, pregnancy care and infection work-ups: a full blood count, blood group, genotype and clotting studies.', blurb: 'Blood cells, groups and genotype.' },
  { id: 'chemistry', name: 'Clinical Chemistry', long: 'Liver, kidney, cholesterol and blood sugar. The measurements that show how well your organs are working and help manage conditions such as diabetes.', blurb: 'Liver, kidney, sugar and lipids.' },
  { id: 'microbiology', name: 'Microbiology & Parasitology', long: 'Finding what is making you ill: malaria, urinary and stool infections, typhoid, and cultures that show which organism, and which antibiotic, to focus on.', blurb: 'Malaria, urine, stool and cultures.' },
  { id: 'serology', name: 'Serology & Infectious Disease', long: 'Antibody and antigen screening for infections such as HIV and hepatitis, plus pregnancy tests and inflammation markers. Confidential and handled with care.', blurb: 'Screening and antibody tests.' },
  { id: 'hormones', name: 'Hormones & Fertility', long: 'Thyroid and reproductive hormones, prostate screening and seminal fluid analysis, used in fertility work-ups and routine hormonal checks.', blurb: 'Thyroid, reproductive and men\'s health.' },
  { id: 'bloodbank', name: 'Blood Bank', long: 'Open every hour of every day: ask about blood availability, grouping and crossmatching, or how to donate.', blurb: 'Available around the clock.' },
];

// id, cat, name, aka (search keywords), sample, prep, desc
export const TESTS = [
  // ---- Haematology
  ['full-blood-count', 'haematology', 'Full Blood Count (FBC)', 'CBC complete blood count haemogram hemoglobin anaemia', 'Blood (EDTA)', 'No fasting needed', 'Counts red cells, white cells and platelets and measures haemoglobin. A first-line test for anaemia, infection and many blood conditions.'],
  ['pcv-hematocrit', 'haematology', 'PCV / Hematocrit', 'packed cell volume haematocrit anaemia', 'Blood (EDTA)', 'No fasting needed', 'Measures the proportion of your blood made up of red cells. A quick check for anaemia or dehydration.'],
  ['esr', 'haematology', 'Erythrocyte Sedimentation Rate (ESR)', 'sed rate inflammation', 'Blood (EDTA)', 'No fasting needed', 'A general marker of inflammation, often requested alongside other tests.'],
  ['blood-grouping', 'haematology', 'Blood Grouping (ABO & Rhesus)', 'blood group rhesus factor ABO rh', 'Blood (EDTA)', 'No fasting needed', 'Identifies your ABO group and Rhesus (Rh) factor. Essential for transfusion, pregnancy care and emergencies.'],
  ['genotype', 'haematology', 'Genotype (Haemoglobin Electrophoresis)', 'AA AS SS AC sickle cell genotyping hb electrophoresis', 'Blood (EDTA)', 'No fasting needed', 'Identifies your haemoglobin type (AA, AS, AC, SS and others). Important for sickle cell screening, especially before marriage and pregnancy.'],
  ['sickling-test', 'haematology', 'Sickling Test', 'sickle cell screening', 'Blood (EDTA)', 'No fasting needed', 'A screening test that shows whether sickle haemoglobin is present.'],
  ['blood-film', 'haematology', 'Blood Film (Peripheral Smear)', 'blood smear film comment', 'Blood (EDTA)', 'No fasting needed', 'A microscopic review of the size, shape and appearance of your blood cells.'],
  ['reticulocyte-count', 'haematology', 'Reticulocyte Count', 'retic young red cells bone marrow', 'Blood (EDTA)', 'No fasting needed', 'Counts young red cells to show how actively the bone marrow is producing red blood cells.'],
  ['coagulation-profile', 'haematology', 'Coagulation Profile (PT / INR, aPTT)', 'clotting prothrombin time inr aptt bleeding', 'Blood (citrate)', 'Tell the lab about any blood thinners', 'Assesses how well your blood clots. Used to monitor anticoagulant treatment and before surgery.'],

  // ---- Chemistry
  ['liver-function-test', 'chemistry', 'Liver Function Test (LFT)', 'LFT AST ALT ALP bilirubin albumin liver enzymes', 'Blood (serum)', 'Fasting may be advised', 'Measures liver enzymes, bilirubin and proteins to assess how well the liver is working.'],
  ['kidney-function-test', 'chemistry', 'Kidney Function Test (KFT / E,U,Cr)', 'KFT renal function urea creatinine electrolytes', 'Blood (serum)', 'No fasting needed', 'Urea, creatinine and electrolytes to assess how well the kidneys are filtering.'],
  ['lipid-profile', 'chemistry', 'Lipid Profile', 'cholesterol triglycerides HDL LDL heart risk', 'Blood (serum)', 'Fast 9 to 12 hours', 'Total cholesterol, HDL, LDL and triglycerides, used to assess cardiovascular risk.'],
  ['blood-sugar', 'chemistry', 'Blood Sugar (RBS / FBS)', 'random blood sugar fasting blood sugar glucose diabetes', 'Blood (fluoride)', 'FBS: fast 8 to 10 hours. RBS: none', 'Measures the glucose in your blood. Used to screen for and monitor diabetes.'],
  ['hba1c', 'chemistry', 'HbA1c', 'glycated haemoglobin diabetes monitoring average sugar', 'Blood (EDTA)', 'No fasting needed', 'Reflects your average blood sugar over the previous two to three months.'],
  ['ogtt', 'chemistry', 'Oral Glucose Tolerance Test (OGTT)', 'glucose tolerance GTT gestational diabetes', 'Blood (fluoride), timed', 'Fast overnight. Follow the lab\'s instructions', 'Shows how your body handles a measured glucose drink over a few hours. Used in diabetes and pregnancy screening.'],
  ['electrolytes', 'chemistry', 'Electrolytes (Na, K, Cl, HCO3)', 'sodium potassium chloride bicarbonate', 'Blood (serum)', 'No fasting needed', 'Checks the salts that control hydration, nerve and muscle function.'],
  ['bilirubin', 'chemistry', 'Serum Bilirubin (Total & Direct)', 'jaundice neonatal bilirubin', 'Blood (serum)', 'No fasting needed', 'Measures bilirubin to investigate jaundice in adults and newborns.'],
  ['uric-acid', 'chemistry', 'Uric Acid', 'gout urate', 'Blood (serum)', 'No fasting needed', 'High levels are associated with gout and some kidney stones.'],
  ['total-protein-albumin', 'chemistry', 'Total Protein & Albumin', 'serum proteins globulin', 'Blood (serum)', 'No fasting needed', 'Assesses nutritional status and liver and kidney function.'],
  ['calcium-phosphate', 'chemistry', 'Calcium & Phosphate', 'serum calcium bone mineral', 'Blood (serum)', 'No fasting needed', 'Checks mineral balance relevant to bones, nerves and kidneys.'],

  // ---- Microbiology & parasitology
  ['malaria-parasite', 'microbiology', 'Malaria Parasite (MP) Test', 'MP malaria test RDT fever plasmodium', 'Blood (EDTA or finger-prick)', 'No fasting needed', 'Detects malaria parasites in the blood. Results guide whether malaria treatment is needed.'],
  ['urinalysis', 'microbiology', 'Urinalysis', 'urine test urine microscopy protein sugar', 'Urine (midstream, clean container)', 'Collect a midstream sample', 'Checks urine for protein, sugar, blood and signs of infection. A routine screen for the kidneys and urinary tract.'],
  ['urine-mcs', 'microbiology', 'Urine Microscopy, Culture & Sensitivity', 'urine MCS UTI urinary tract infection', 'Urine (midstream)', 'Collect before starting antibiotics', 'Identifies bacteria causing a urinary infection and shows which antibiotics work against them.'],
  ['stool-microscopy', 'microbiology', 'Stool Microscopy', 'stool analysis worms ova cysts parasites', 'Stool (fresh)', 'Bring a fresh sample', 'Looks for parasites, ova and cysts in stool.'],
  ['stool-culture', 'microbiology', 'Stool Culture', 'stool MCS diarrhoea salmonella shigella', 'Stool (fresh)', 'Collect before starting antibiotics', 'Grows and identifies bacteria that cause diarrhoea.'],
  ['swab-mcs', 'microbiology', 'Wound, High Vaginal & Other Swab MCS', 'swab culture wound HVS ear swab throat swab', 'Swab', 'Collected by the lab team', 'Identifies the organisms causing an infection and the antibiotics that will work.'],
  ['widal-test', 'microbiology', 'Widal Test (Typhoid)', 'typhoid salmonella fever widal', 'Blood (serum)', 'No fasting needed', 'Detects antibodies associated with typhoid fever. Best interpreted by your doctor together with your symptoms.'],
  ['h-pylori', 'microbiology', 'H. pylori Test', 'helicobacter pylori ulcer stomach', 'Blood or stool', 'Ask the lab how to prepare', 'Screens for the bacterium linked to stomach ulcers and gastritis.'],
  ['blood-culture', 'microbiology', 'Blood Culture', 'septicaemia bacteraemia fever', 'Blood (culture bottle)', 'Collect before starting antibiotics', 'Checks whether bacteria are growing in the bloodstream.'],

  // ---- Serology
  ['hiv-screening', 'serology', 'HIV Screening', 'HIV RVS retroviral screening aids', 'Blood', 'No fasting needed. Confidential', 'Confidential screening for HIV infection, with guidance from the lab on next steps.'],
  ['hepatitis-b', 'serology', 'Hepatitis B Surface Antigen (HBsAg)', 'hepatitis B HBV liver infection', 'Blood (serum)', 'No fasting needed', 'Screens for current hepatitis B infection.'],
  ['hepatitis-c', 'serology', 'Hepatitis C Antibody (HCV)', 'hepatitis C HCV', 'Blood (serum)', 'No fasting needed', 'Screens for exposure to hepatitis C.'],
  ['vdrl-syphilis', 'serology', 'VDRL / Syphilis Screening', 'syphilis STI VDRL TPHA', 'Blood (serum)', 'No fasting needed', 'Screens for syphilis infection.'],
  ['pregnancy-test', 'serology', 'Pregnancy Test (Urine / Serum β-hCG)', 'pregnancy test beta hcg urine pregnancy', 'Urine or blood', 'First-morning urine works best', 'Confirms pregnancy by detecting the hormone hCG.'],
  ['crp', 'serology', 'C-Reactive Protein (CRP)', 'CRP inflammation infection marker', 'Blood (serum)', 'No fasting needed', 'A marker that rises with infection and inflammation.'],
  ['rheumatoid-factor', 'serology', 'Rheumatoid Factor (RF)', 'RF arthritis joint pain', 'Blood (serum)', 'No fasting needed', 'Supports the assessment of rheumatoid arthritis and related conditions.'],
  ['aso-titre', 'serology', 'ASO Titre', 'antistreptolysin O strep rheumatic', 'Blood (serum)', 'No fasting needed', 'Detects a recent streptococcal infection.'],

  // ---- Hormones & fertility
  ['thyroid-function', 'hormones', 'Thyroid Function (TSH, T3, T4)', 'thyroid TSH T3 T4 goitre', 'Blood (serum)', 'No fasting needed', 'Assesses whether the thyroid gland is underactive or overactive.'],
  ['reproductive-hormones', 'hormones', 'Reproductive Hormones (FSH, LH, Prolactin, Oestradiol, Progesterone, Testosterone)', 'fertility hormone profile FSH LH prolactin oestradiol progesterone testosterone infertility', 'Blood (serum)', 'Timing in the cycle matters. Ask the lab', 'Used in fertility work-ups and to investigate irregular periods and hormonal conditions.'],
  ['psa', 'hormones', 'PSA (Prostate-Specific Antigen)', 'PSA prostate screening men', 'Blood (serum)', 'Avoid cycling or ejaculation 48 hours before', 'Used in prostate health checks and follow-up.'],
  ['semen-analysis', 'hormones', 'Seminal Fluid Analysis', 'semen analysis sperm count fertility male', 'Semen', 'Abstain 2 to 5 days. Deliver within 1 hour', 'Assesses sperm count, movement and shape as part of a fertility evaluation.'],

  // ---- Blood bank
  ['blood-banking', 'bloodbank', '24/7 Blood Banking', 'blood bank blood availability transfusion emergency blood', 'Enquiry', 'Message us with the blood group and units needed', 'Our blood bank is open every hour of every day. Contact us to ask about availability.'],
  ['crossmatching', 'bloodbank', 'Blood Grouping & Crossmatching', 'cross match compatibility transfusion', 'Blood (EDTA)', 'Bring the doctor\'s request', 'Confirms compatibility between donor and recipient blood before transfusion.'],
  ['blood-donation', 'bloodbank', 'Blood Donation Enquiries', 'donate blood donor', 'Enquiry', 'Message us for guidance', 'Want to give blood? Reach out and the team will guide you.'],
].map(([id, cat, name, aka, sample, prep, desc]) => ({ id, cat, name, aka, sample, prep, desc }));

// Common combinations (suggestions only; the lab decides what is bundled).
export const COMBOS = [
  { name: 'Antenatal', tests: ['Full Blood Count', 'Blood group & Rhesus', 'Genotype', 'HIV screening', 'Hepatitis B', 'VDRL', 'Urinalysis', 'Blood sugar'] },
  { name: 'Diabetes follow-up', tests: ['Fasting blood sugar', 'HbA1c', 'Lipid profile', 'Kidney function', 'Urinalysis'] },
  { name: 'Pre-employment / medical', tests: ['Full Blood Count', 'Blood group & genotype', 'Urinalysis', 'HIV screening', 'Hepatitis B', 'Blood sugar'] },
  { name: 'General check-up', tests: ['Full Blood Count', 'Blood sugar', 'Lipid profile', 'Liver function', 'Kidney function', 'Urinalysis'] },
];

export const FAQ_HOME = [
  ['Is Suncare Medical Diagnostics really open 24 hours?', 'Yes. The laboratory and the blood bank run 24 hours a day, 7 days a week, including weekends and public holidays. If you are unsure, send a WhatsApp message to ' + SITE.phoneDisplay + ' before you travel.'],
  ['Where is the laboratory located?', 'We are at No. 68 Old Agbor Road, Uromi, Edo State, Nigeria. Use the map on this page for directions.'],
  ['Which tests do you run?', 'We run a full range of laboratory tests: haematology (FBC, PCV, blood group, genotype), clinical chemistry (liver, kidney, lipid, blood sugar), malaria and other parasitology, urinalysis and cultures, serology, hormones and more. The only service we do not offer at the moment is radiology. See the full test menu for the complete list.'],
  ['Do I need to fast before my test?', 'It depends on the test. A lipid profile and fasting blood sugar usually need an 8 to 12 hour fast, while a full blood count, malaria test or genotype do not. Each test on our test menu lists its preparation, and you can always message us to confirm.'],
  ['Do you offer blood grouping and genotype tests in Uromi?', 'Yes. Blood grouping (ABO and Rhesus) and genotype testing are both available, and they are among the most requested tests before marriage, pregnancy and travel.'],
  ['How and when will I get my results?', 'Timing depends on the test. Many routine tests are ready the same day, while cultures and specialised tests take longer. Ask the team when you submit your sample and they will tell you what to expect.'],
  ['Do you offer radiology or scans?', 'Not at the moment. Suncare Medical Diagnostics focuses on laboratory diagnostics and blood banking.'],
  ['Do I need a doctor\'s request to do a test?', 'Many tests can be requested directly. If your doctor has given you a request form, please bring it so we run exactly what was ordered. Your doctor should always interpret your results.'],
];

export const FAQ_BLOOD = [
  ['Is the blood bank open at night and on weekends?', 'Yes. Our blood bank operates 24 hours a day, 7 days a week.'],
  ['How do I ask about blood availability?', 'Send a WhatsApp message to ' + SITE.phoneDisplay + ' with the blood group needed and the number of units, so the team can confirm availability. In a life-threatening emergency, go to the nearest emergency facility straight away.'],
  ['What should I bring when requesting blood?', 'Bring the doctor\'s request or prescription and, if possible, the patient\'s details and a sample for blood grouping and crossmatching.'],
  ['Can I donate blood at Suncare?', 'Donors are welcome to enquire. Message us to learn about eligibility and how to donate.'],
  ['Do you test blood group and genotype too?', 'Yes. Blood grouping (ABO and Rhesus) and genotype testing are available around the clock.'],
];
