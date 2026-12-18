// Single source of truth for site-wide facts, the test catalogue, packages and FAQs.
// Edit here, then run:  node tools/build.mjs   (regenerates the static HTML in the project root)

export const SITE = {
  // Where the site is live today. When the domain is bought and connected, change this to
  // 'https://www.suncaremedicaldiagnostics.com' (no trailing slash), add a CNAME file, and rebuild.
  url: 'https://martinblaze.github.io/SuncareDiagnostics',
  // Google Search Console > Add property > HTML tag: paste only the content="..." value here, then rebuild.
  gscVerification: '',
  name: 'Suncare Medical Diagnostics',
  short: 'Suncare',
  slogan: 'Accurate Results. Informed Decisions. Better Outcomes.',
  tagline: 'Reliable Diagnostics. Trusted Results. Better Healthcare Outcomes.',
  street: '68 Old Agbor Road',
  landmark: 'Idijie Junction',
  city: 'Uromi',
  region: 'Edo State',
  country: 'NG',
  whatsapp: '2348038260161',
  phoneDisplay: '+234 803 826 0161',
  phones: [['0803 826 0161', '+2348038260161'], ['0705 648 3707', '+2347056483707'], ['0905 476 8059', '+2349054768059']],
  // Lab bench hours. Calls / WhatsApp and blood-bank emergencies are answered round the clock.
  hours: { days: 'Monday to Saturday', open: '8:00 AM', close: '7:00 PM', openH: 8, closeH: 19, openDays: [1, 2, 3, 4, 5, 6] },
  email: '', // TODO: add once the lab has an address on its own domain
  facebook: 'https://www.facebook.com/share/19mSKqj1dX/?mibextid=wwXIfr',
  tiktok: 'https://www.tiktok.com/@suncaremedia',
  mapQuery: '68 Old Agbor Road, Uromi, Edo State, Nigeria',
  director: { name: 'Dr. Okparaku Sunday O.', creds: 'BMLS, MSc, PhD', role: 'Director' },
};

export const CATS = [
  { id: 'haematology', name: 'Haematology', long: 'Anaemia checks, pre-marital screening, pregnancy care and infection work-ups: a full blood count, blood group, genotype and clotting studies.', blurb: 'Blood cells, groups and genotype.', img: 'scientist-microscope' },
  { id: 'chemistry', name: 'Clinical Chemistry', long: 'Liver, kidney, cholesterol and blood sugar. The measurements that show how well your organs are working and help manage conditions such as diabetes.', blurb: 'Liver, kidney, sugar and lipids.', img: 'spectro' },
  { id: 'microbiology', name: 'Microbiology & Parasitology', long: 'Finding what is making you ill: malaria, urinary, stool and respiratory infections, and cultures that show which organism, and which antibiotic, to focus on.', blurb: 'Malaria, urine, stool and cultures.', img: 'petri' },
  { id: 'serology', name: 'Serology & Infectious Disease', long: 'Antibody and antigen screening for infections such as HIV and hepatitis, plus pregnancy tests and inflammation markers. Confidential and handled with care.', blurb: 'Screening and antibody tests.', img: 'kits' },
  { id: 'hormones', name: 'Hormones & Fertility', long: 'Thyroid and reproductive hormones, AMH, prostate screening and seminal fluid analysis, used in fertility work-ups and routine hormonal checks.', blurb: 'Thyroid, reproductive and men\'s health.', img: 'microscope-close' },
  { id: 'ultrasound', name: 'Ultrasound Imaging', long: 'Pelvic, obstetric and abdominal ultrasound in a calm, clean room, reported promptly and available alongside your laboratory tests under one roof.', blurb: 'Pelvic, obstetric and abdominal scans.', img: '' },
  { id: 'bloodbank', name: 'Blood Bank', long: 'Safe, screened blood for emergency transfusion, with proper grouping and compatibility testing. Support for hospitals, maternity centres and emergency care providers.', blurb: 'Screened blood, on call.', img: 'tubes' },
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

  ['h-pylori-ag', 'microbiology', 'H. pylori Antigen (Stool)', 'helicobacter active infection stool antigen', 'Stool', 'Ask the lab how to prepare', 'Detects active Helicobacter pylori infection.'],
  ['fob', 'microbiology', 'Faecal Occult Blood (FOB)', 'hidden blood stool bleeding', 'Stool', 'Ask the lab how to prepare', 'Detects hidden blood in stool, which can point to bleeding in the digestive tract.'],
  ['sputum-mcs', 'microbiology', 'Sputum MCS', 'sputum culture chest infection cough', 'Sputum (early morning)', 'Rinse mouth, then cough deeply', 'Identifies respiratory pathogens and guides antibiotic therapy.'],
  ['tb-test', 'microbiology', 'Tuberculosis Test', 'TB AFB sputum tuberculosis', 'Sputum', 'Early morning sample', 'Screens for tuberculosis in people with a persistent cough.'],
  ['ecs', 'microbiology', 'Endocervical Swab (ECS) MCS', 'ECS PID pelvic inflammatory disease', 'Swab', 'Collected by the lab team', 'Detects infection linked to pelvic inflammatory disease and guides treatment.'],
  ['chlamydia', 'microbiology', 'Chlamydia Antigen Test', 'chlamydia trachomatis urethritis PID', 'Swab or urine', 'Collected by the lab team', 'Detects Chlamydia trachomatis in pelvic inflammatory disease or urethritis.'],
  ['semen-culture', 'hormones', 'Semen Culture', 'semen MCS infection male infertility', 'Semen', 'Abstain 2 to 5 days. Deliver within 1 hour', 'Detects infection associated with male infertility.'],
  ['amh', 'hormones', 'Anti-Müllerian Hormone (AMH)', 'AMH ovarian reserve fertility egg', 'Blood (serum)', 'No fasting needed', 'Assesses ovarian reserve and helps clinicians plan fertility treatment.'],
  ['male-hormones', 'hormones', 'Male Hormonal Profile', 'testosterone FSH LH prolactin male fertility', 'Blood (serum)', 'Morning sample preferred', 'Assesses male reproductive hormones.'],
  ['pelvic-us', 'ultrasound', 'Pelvic Ultrasound', 'pelvic scan uterus ovaries fibroids cyst', 'Scan', 'Full bladder usually needed. Ask the team', 'Evaluates the uterus, ovaries, cervix, bladder and other pelvic structures. Commonly requested for pelvic pain, abnormal bleeding, infertility, ovarian cysts and fibroids.'],
  ['obstetric-us', 'ultrasound', 'Obstetric Ultrasound', 'pregnancy scan antenatal baby fetal', 'Scan', 'Ask the team how to prepare', 'Confirms pregnancy and gestational age, checks fetal growth and wellbeing, placental position, presentation, amniotic fluid and multiple pregnancies.'],
  ['abdominal-us', 'ultrasound', 'Abdominal Ultrasound', 'abdominal scan liver kidney gallbladder pancreas spleen', 'Scan', 'Fasting is usually advised. Ask the team', 'Evaluates the liver, gallbladder, kidneys, pancreas, spleen and bladder. Useful for abdominal pain, gallstones, kidney stones and liver disease.'],

  // ---- Blood bank
  ['blood-banking', 'bloodbank', 'Blood Banking', 'blood bank blood availability transfusion emergency blood', 'Enquiry', 'Call or message us with the blood group and units needed', 'Safe, screened blood available for emergency transfusion. Call or WhatsApp any hour to ask about availability.'],
].map(([id, cat, name, aka, sample, prep, desc]) => ({ id, cat, name, aka, sample, prep, desc }));

export const PACKAGES = [
  { id: 'executive', name: 'Executive Wellness Check', tag: 'Annual check', for: ['Business executives', 'Professionals', 'Civil servants', 'Anyone above 35', 'Annual health check'], tests: ['Full Blood Count (FBC)', 'Liver Function Test (LFT)', 'Electrolytes, Urea & Creatinine', 'Lipid Profile', 'Fasting Blood Sugar', 'HbA1c', 'Abdominal Ultrasound', 'BP check (free)'], benefits: ['Detects silent diseases before symptoms appear', 'Liver, kidney, blood sugar, cholesterol and blood health in one visit', 'Includes abdominal ultrasound for internal organ assessment', 'Helps prevent complications of hypertension, diabetes and kidney disease'] },
  { id: 'fertility', name: 'Fertility Assessment', tag: 'Couples', for: ['Couples trying to conceive', 'Men and women with infertility concerns', 'Women planning pregnancy', 'Referrals from fertility specialists', 'Recurrent miscarriages'], tests: ['Female Hormonal Profile', 'Anti-Müllerian Hormone (AMH)', 'High Vaginal Swab MCS', 'Endocervical Swab MCS', 'Chlamydia Ag Test', 'Semen Analysis', 'PSA', 'Abdominal Ultrasound'], benefits: ['Assesses both male and female fertility', 'Detects hormonal, infectious and structural causes', 'Includes semen analysis and ovarian reserve testing', 'Saves time by combining the essential investigations'] },
  { id: 'pregnancy', name: 'Pregnancy Care', tag: 'Antenatal', for: ['Pregnant women', 'Women registering for antenatal care', 'Women planning delivery'], tests: ['PCV', 'Blood Group', 'HIV Screening', 'VDRL', 'HBV', 'HCV', 'Urinalysis', 'Pelvic / Obstetric Ultrasound'], benefits: ['Screens for infections that may affect mother and baby', 'Determines blood group and key pregnancy risk factors', 'Includes obstetric ultrasound for fetal monitoring', 'Recommended at early pregnancy booking'] },
  { id: 'school', name: 'School Medical Fitness', tag: 'Admission', for: ['Nursery admission', 'Primary school admission', 'Secondary school admission', 'Higher institution admission'], tests: ['Blood Group', 'Genotype', 'HBV', 'HCV', 'Stool Microscopy'], benefits: ['Meets school medical admission requirements', 'Screens for hepatitis and intestinal infections', 'Fast and affordable', 'Results accepted for institutional documentation'] },
  { id: 'preemployment', name: 'Pre-Employment Medical', tag: 'Recruitment', for: ['Job applicants', 'Corporate recruitment', 'Government employment', 'Security agencies', 'Industrial workers'], tests: ['Full Blood Count', 'Malaria Parasite', 'Fasting Blood Sugar', 'Blood Group', 'Genotype', 'HIV Screening', 'VDRL', 'HBV', 'HCV', 'Urinalysis'], benefits: ['Determines medical fitness before employment', 'Screens for infectious and chronic illness', 'Meets employer medical requirements', 'Fast turnaround'] },
  { id: 'staff', name: 'Staff Wellness Assessment', tag: 'Organisations', for: ['Companies', 'Banks', 'Schools', 'Churches', 'Government agencies', 'NGOs', 'Factories'], tests: ['Full Blood Count', 'Lipid Profile', 'Fasting Blood Sugar', 'Urinalysis', 'BP check (free)'], benefits: ['Healthier, more productive teams', 'Detects hypertension, diabetes and high cholesterol early', 'Suited to annual staff medicals', 'Can be customised for your organisation'] },
  { id: 'essential', name: 'Essential Health Check', tag: 'Routine', for: ['Adults', 'Families', 'Recurring illness', 'First-time screening', 'Routine annual check-up'], tests: ['Full Blood Count', 'Malaria Parasite', 'Widal Test', 'FBS / RBS', 'H. pylori Antibody', 'HIV Screening', 'VDRL', 'HCV', 'HBV', 'Urinalysis', 'Urine MCS', 'HVS MCS', 'ECS MCS', 'Lipid Profile', 'Abdominal Ultrasound', 'BMI (free)', 'BP check (free)'], benefits: ['Covers common infectious and non-communicable diseases', 'Microbiology, ultrasound and cardiovascular risk assessment', 'Excellent value for money', 'A broad picture of overall health'] },
  { id: 'advanced', name: 'Advanced Health Assessment', tag: 'Comprehensive', for: ['Adults over 40', 'High-risk individuals', 'Chronic illness', 'Professionals', 'Detailed evaluation'], tests: ['Full Blood Count', 'Malaria Parasite', 'Widal Test', 'ESR', 'FBS / RBS', 'H. pylori Antibody', 'FOB', 'HIV Screening', 'VDRL', 'HCV', 'HBV', 'Urinalysis', 'Urine MCS', 'HVS MCS', 'ECS MCS', 'Chlamydia Antigen', 'Semen Analysis', 'Sputum MCS', 'Stool Microscopy', 'Stool Culture', 'EUCr', 'LFT', 'Lipid Profile', 'Calcium', 'Uric Acid', 'PSA', 'Abdominal Ultrasound', 'BMI (free)', 'BP check (free)'], benefits: ['Extensive screening across the major body systems', 'Infections, metabolic, gastrointestinal and prostate conditions', 'Kidney, liver, cardiovascular and cancer-related assessments', 'Ideal for annual comprehensive reviews'] },
  { id: 'elite', name: 'Elite Health', tag: 'Most complete', for: ['Executives', 'Individuals above 40', 'High-net-worth clients', 'Annual executive physicals', 'The most comprehensive evaluation'], tests: ['Full Blood Count', 'Malaria Parasite', 'Widal Test', 'ESR', 'FBS / RBS', 'H. pylori Antibody', 'FOB', 'HIV Screening', 'VDRL', 'HCV', 'HBV', 'Urinalysis', 'Urine MCS', 'HVS MCS', 'ECS MCS', 'Chlamydia Antigen', 'Semen Analysis', 'Sputum MCS', 'Stool Microscopy', 'Stool Culture', 'Blood Culture', 'EUCr', 'LFT', 'Lipid Profile', 'Calcium', 'Uric Acid', 'PSA', 'Hormonal Profile', 'AMH', 'TSH', 'T3', 'T4', 'HbA1c', 'Blood Group (optional)', 'Genotype (optional)', 'Abdominal Ultrasound', 'BMI (free)', 'BP check (free)'], benefits: ['The most comprehensive screening Suncare offers', 'Infectious, hormonal, fertility, metabolic, thyroid and cancer-risk coverage', 'Advanced laboratory investigations plus ultrasound', 'An extensive baseline for long-term health monitoring'] },
];

export const QUALITY = [
  ['Registered', 'Registered with the Corporate Affairs Commission (CAC) and the Medical Laboratory Science Council of Nigeria (MLSCN).'],
  ['External quality assurance', 'Participation in the National External Quality Assurance (NEQA) programme, so our performance is assessed against independent standards.'],
  ['Internal quality control', 'Routine internal quality control, with experienced Medical Laboratory Consultants providing independent oversight and technical review.'],
  ['Continuous training', 'Ongoing staff training and competency assessment, led by qualified Medical Laboratory Scientists.'],
  ['Power that does not stop', '24-hour solar-powered electricity keeps analysers running and protects sensitive reagents and blood products.'],
  ['Confidential by default', 'Strict confidentiality of patient information, from sample to report.'],
];

export const PARTNER_TYPES = ['Hospitals', 'Medical clinics', 'Specialist practices', 'Nursing homes', 'Pharmacies', 'Consulting physicians', 'Corporate organisations', 'Banks', 'Insurance companies', 'Manufacturers', 'Schools & universities', 'Religious organisations', 'NGOs', 'Community health programmes'];

export const FAQ_HOME = [
  ['What are your opening hours?', 'The laboratory is open ' + SITE.hours.days + ', ' + SITE.hours.open + ' to ' + SITE.hours.close + ', including public holidays. Our phone lines and WhatsApp, and the blood bank for emergencies, are answered around the clock.'],
  ['Where is the laboratory located?', 'We are at No. 68 Old Agbor Road, Uromi, Edo State, Nigeria, at Idijie Junction. Use the map on the contact page for directions.'],
  ['Do I need a doctor\'s request to do a test?', 'No. We receive both walk-in patients and referrals from doctors, clinics and hospitals. If your doctor has given you a request form, please bring it so we run exactly what was ordered. Your doctor should always interpret your results.'],
  ['How will I receive my results?', 'You can collect them in person, or receive them on WhatsApp or by email. Many routine tests are ready the same day; cultures and specialised tests take longer, and the team will tell you what to expect.'],
  ['Which tests do you run?', 'Haematology, clinical chemistry, microbiology and parasitology, serology, hormones and fertility tests, and ultrasound (pelvic, obstetric and abdominal), plus blood banking. See the full test menu for the complete list.'],
  ['Do I need to fast before my test?', 'It depends. A lipid profile and fasting blood sugar usually need an 8 to 12 hour fast, while a full blood count, malaria test or genotype do not. Each test on the menu lists its preparation, and you can always message us to confirm.'],
  ['How can I pay?', 'We accept cash, bank transfer and POS.'],
  ['Do you accept HMO or health insurance?', 'Not yet. We have no HMO partnerships at the moment, but we are open to them. HMOs and insurers who would like to partner with us are welcome to get in touch.'],
  ['Do you collect samples at home?', 'Home sample collection can be arranged where security is guaranteed. The patient covers the cost of transportation. Call or message us to discuss your location.'],
  ['Do you receive samples from other clinics and hospitals?', 'Yes. We work with referring hospitals, clinics, pharmacies and practitioners. See the partners page for how referral partnerships and the Diagnosis Aware Bonus work.'],
  ['Is there somewhere to wait?', 'Yes, there is a waiting area at the lab. Please note we do not currently have a wheelchair ramp or a dedicated children\'s area.'],
];

export const FAQ_BLOOD = [
  ['Is the blood bank available at night and on weekends?', 'Our blood banking service is built for emergencies. Call or WhatsApp any hour and the team will respond.'],
  ['What does the blood bank provide?', 'Safe, screened blood, blood grouping and compatibility testing, and reliable support for hospitals, maternity centres and emergency care providers.'],
  ['How do I ask about availability?', 'Call or WhatsApp us with the blood group needed and the number of units, so the team can confirm availability. In a life-threatening emergency, go to the nearest emergency facility straight away while you call.'],
  ['Do you test blood group and genotype too?', 'Yes. Blood grouping (ABO and Rhesus) and genotype testing are available during lab hours.'],
];
