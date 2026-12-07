-- Seed data: test categories, tests with Nigerian market reference prices,
-- packages, default settings, appointment config, and Uromi service areas.
-- Prices are reference values and must be reviewed by laboratory management.

-- ═══════════ CATEGORIES ═══════════
insert into test_categories (name, slug, sort_order) values
  ('Haematology', 'haematology', 1),
  ('Clinical Chemistry', 'clinical-chemistry', 2),
  ('Microbiology & Parasitology', 'microbiology', 3),
  ('Serology & Infectious Disease', 'serology', 4),
  ('Hormones & Fertility', 'hormones', 5),
  ('Ultrasound', 'ultrasound', 6),
  ('Tumour Markers', 'tumour-markers', 7),
  ('Cardiac Markers', 'cardiac-markers', 8),
  ('Blood Bank', 'blood-bank', 9);

-- ═══════════ TESTS ═══════════
-- Haematology
insert into tests (name, slug, category_id, price, preparation, turnaround, home_collection_ok, description) values
  ('Full Blood Count (FBC)', 'fbc', (select id from test_categories where slug='haematology'), 3000, 'No special preparation required.', '2-4 hours', true, 'Complete blood count including white cells, red cells, platelets and differentials.'),
  ('PCV / Hematocrit', 'pcv', (select id from test_categories where slug='haematology'), 1000, 'No special preparation required.', '1-2 hours', true, 'Measures the proportion of red blood cells in your blood.'),
  ('Erythrocyte Sedimentation Rate (ESR)', 'esr', (select id from test_categories where slug='haematology'), 1500, 'No special preparation required.', '2 hours', true, 'Measures how fast red blood cells settle; elevated in inflammation and infection.'),
  ('Blood Grouping (ABO & Rhesus)', 'blood-group', (select id from test_categories where slug='haematology'), 1500, 'No special preparation required.', '1-2 hours', true, 'Determines your ABO blood group and Rhesus factor.'),
  ('Genotype (Haemoglobin Electrophoresis)', 'genotype', (select id from test_categories where slug='haematology'), 2500, 'No special preparation required.', '2-4 hours', true, 'Identifies haemoglobin variants (AA, AS, SS, AC, SC).'),
  ('Sickling Test', 'sickling', (select id from test_categories where slug='haematology'), 1500, 'No special preparation required.', '1-2 hours', true, 'Screens for the presence of sickle haemoglobin.'),
  ('Blood Film (Peripheral Smear)', 'blood-film', (select id from test_categories where slug='haematology'), 2000, 'No special preparation required.', '2-4 hours', true, 'Microscopic examination of blood cells for abnormalities.'),
  ('Reticulocyte Count', 'reticulocyte', (select id from test_categories where slug='haematology'), 2000, 'No special preparation required.', '2-4 hours', true, 'Measures young red blood cells to assess bone marrow function.'),
  ('Coagulation Profile (PT/INR, aPTT)', 'coagulation', (select id from test_categories where slug='haematology'), 5000, 'Fasting may be recommended. Inform staff if you are on blood thinners.', '4-6 hours', false, 'Evaluates blood clotting function.');

-- Clinical Chemistry
insert into tests (name, slug, category_id, price, preparation, turnaround, home_collection_ok, description) values
  ('Liver Function Test (LFT)', 'lft', (select id from test_categories where slug='clinical-chemistry'), 5000, 'Fasting for 8-12 hours recommended.', '4-6 hours', true, 'Comprehensive panel assessing liver health including ALT, AST, ALP, bilirubin, proteins.'),
  ('Kidney Function Test (E, U, Cr)', 'kft', (select id from test_categories where slug='clinical-chemistry'), 5000, 'Fasting for 8-12 hours recommended.', '4-6 hours', true, 'Evaluates kidney health through electrolytes, urea and creatinine.'),
  ('Lipid Profile', 'lipid', (select id from test_categories where slug='clinical-chemistry'), 4000, 'Fasting for 10-12 hours required.', '4-6 hours', true, 'Measures total cholesterol, HDL, LDL and triglycerides.'),
  ('Blood Sugar (RBS/FBS)', 'blood-sugar', (select id from test_categories where slug='clinical-chemistry'), 1500, 'FBS: fast for 8-12 hours. RBS: no preparation.', '1-2 hours', true, 'Measures blood glucose level.'),
  ('HbA1c', 'hba1c', (select id from test_categories where slug='clinical-chemistry'), 5000, 'No fasting required.', '4-6 hours', true, 'Average blood sugar over 2-3 months; key diabetes monitoring test.'),
  ('Oral Glucose Tolerance Test (OGTT)', 'ogtt', (select id from test_categories where slug='clinical-chemistry'), 4000, 'Fasting for 8-12 hours. Test takes 2 hours at the laboratory.', '3-4 hours', false, 'Measures how your body processes glucose over time.'),
  ('Electrolytes (Na, K, Cl, HCO3)', 'electrolytes', (select id from test_categories where slug='clinical-chemistry'), 3500, 'Fasting for 8 hours recommended.', '4-6 hours', true, 'Measures essential minerals in the blood.'),
  ('Serum Bilirubin (Total & Direct)', 'bilirubin', (select id from test_categories where slug='clinical-chemistry'), 2500, 'Fasting recommended.', '2-4 hours', true, 'Measures bilirubin levels to assess liver and bile duct function.'),
  ('Uric Acid', 'uric-acid', (select id from test_categories where slug='clinical-chemistry'), 2500, 'Fasting for 8 hours recommended.', '2-4 hours', true, 'Measures uric acid level; elevated in gout and kidney conditions.'),
  ('Total Protein & Albumin', 'protein-albumin', (select id from test_categories where slug='clinical-chemistry'), 3000, 'Fasting recommended.', '2-4 hours', true, 'Assesses nutritional status and liver/kidney function.'),
  ('Calcium & Phosphate', 'calcium-phosphate', (select id from test_categories where slug='clinical-chemistry'), 3000, 'Fasting recommended.', '2-4 hours', true, 'Measures minerals important for bone health.');

-- Microbiology & Parasitology
insert into tests (name, slug, category_id, price, preparation, turnaround, home_collection_ok, description) values
  ('Malaria Parasite (MP) Test', 'malaria', (select id from test_categories where slug='microbiology'), 1500, 'No special preparation. Best when symptomatic.', '1-2 hours', true, 'Microscopic detection of malaria parasites in blood.'),
  ('Urinalysis', 'urinalysis', (select id from test_categories where slug='microbiology'), 1500, 'Collect midstream urine in a clean container.', '1-2 hours', true, 'Complete physical, chemical and microscopic urine examination.'),
  ('Urine MCS', 'urine-mcs', (select id from test_categories where slug='microbiology'), 4000, 'Collect early morning midstream urine before antibiotics if possible.', '24-48 hours', true, 'Culture and sensitivity testing to identify urinary tract infections.'),
  ('Stool Microscopy', 'stool-micro', (select id from test_categories where slug='microbiology'), 1500, 'Collect fresh stool sample.', '1-2 hours', true, 'Detects parasites, ova and abnormal cells in stool.'),
  ('Stool Culture', 'stool-culture', (select id from test_categories where slug='microbiology'), 4000, 'Collect fresh stool sample in sterile container.', '24-48 hours', false, 'Identifies bacterial infections in the gastrointestinal tract.'),
  ('Wound/HVS/Swab MCS', 'swab-mcs', (select id from test_categories where slug='microbiology'), 4000, 'Sample collected at the laboratory.', '24-48 hours', false, 'Culture and sensitivity of wound, vaginal or other swab specimens.'),
  ('Widal Test (Typhoid)', 'widal', (select id from test_categories where slug='microbiology'), 2000, 'No special preparation required.', '1-2 hours', true, 'Serological test for typhoid fever antibodies.'),
  ('H. pylori Test', 'h-pylori', (select id from test_categories where slug='microbiology'), 2500, 'Fasting for 4 hours recommended.', '30 minutes', true, 'Rapid test for Helicobacter pylori infection.'),
  ('Blood Culture', 'blood-culture', (select id from test_categories where slug='microbiology'), 6000, 'Sample must be collected before starting antibiotics.', '48-72 hours', false, 'Detects bacteria or fungi in the bloodstream.'),
  ('H. pylori Antigen (Stool)', 'h-pylori-stool', (select id from test_categories where slug='microbiology'), 3000, 'Fresh stool sample required.', '30 minutes', false, 'Detects H. pylori antigen in stool.'),
  ('Faecal Occult Blood (FOB)', 'fob', (select id from test_categories where slug='microbiology'), 2000, 'Avoid red meat 3 days before test.', '30 minutes', false, 'Detects hidden blood in stool.'),
  ('Sputum MCS', 'sputum-mcs', (select id from test_categories where slug='microbiology'), 4000, 'Collect early morning sputum.', '24-48 hours', false, 'Culture of sputum for respiratory infections.'),
  ('Tuberculosis Test', 'tb', (select id from test_categories where slug='microbiology'), 3000, 'No special preparation required.', '2-4 hours', false, 'Screening test for tuberculosis.'),
  ('Endocervical Swab (ECS) MCS', 'ecs-mcs', (select id from test_categories where slug='microbiology'), 4500, 'Sample collected at the laboratory.', '24-48 hours', false, 'Culture for cervical infections.'),
  ('Chlamydia Antigen Test', 'chlamydia', (select id from test_categories where slug='microbiology'), 3500, 'Sample collected at the laboratory.', '30 minutes', false, 'Rapid test for chlamydia infection.');

-- Serology & Infectious Disease
insert into tests (name, slug, category_id, price, preparation, turnaround, home_collection_ok, description) values
  ('HIV Screening', 'hiv', (select id from test_categories where slug='serology'), 2000, 'No special preparation. Confidential testing available.', '30 minutes', true, 'Rapid and confirmatory HIV antibody testing.'),
  ('Hepatitis B Surface Antigen (HBsAg)', 'hbsag', (select id from test_categories where slug='serology'), 2000, 'No special preparation required.', '30 minutes', true, 'Screens for active hepatitis B infection.'),
  ('Hepatitis C Antibody (HCV)', 'hcv', (select id from test_categories where slug='serology'), 2500, 'No special preparation required.', '30 minutes', true, 'Screens for hepatitis C exposure.'),
  ('VDRL / Syphilis Screening', 'vdrl', (select id from test_categories where slug='serology'), 1500, 'No special preparation required.', '30 minutes', true, 'Screens for syphilis infection.'),
  ('Pregnancy Test (Urine/Serum β-hCG)', 'pregnancy', (select id from test_categories where slug='serology'), 2000, 'Use early morning urine for best accuracy.', '30 minutes', true, 'Detects pregnancy hormone in urine or blood.'),
  ('C-Reactive Protein (CRP)', 'crp', (select id from test_categories where slug='serology'), 3000, 'No special preparation required.', '1-2 hours', true, 'Measures inflammation levels in the body.'),
  ('Rheumatoid Factor (RF)', 'rf', (select id from test_categories where slug='serology'), 2500, 'No special preparation required.', '1-2 hours', true, 'Screening test for rheumatoid arthritis.'),
  ('ASO Titre', 'aso', (select id from test_categories where slug='serology'), 2500, 'No special preparation required.', '1-2 hours', true, 'Detects antibodies from streptococcal infections.');

-- Hormones & Fertility
insert into tests (name, slug, category_id, price, preparation, turnaround, home_collection_ok, description) values
  ('Thyroid Function (TSH, T3, T4)', 'thyroid', (select id from test_categories where slug='hormones'), 8000, 'Early morning sample preferred. Inform staff of thyroid medication.', '24-48 hours', true, 'Comprehensive thyroid hormone panel.'),
  ('Reproductive Hormones Panel', 'reproductive', (select id from test_categories where slug='hormones'), 15000, 'Early morning sample. Women: day 2-5 of cycle or as directed.', '24-48 hours', false, 'FSH, LH, prolactin, oestradiol, progesterone, testosterone.'),
  ('Prolactin', 'prolactin', (select id from test_categories where slug='hormones'), 4000, 'Fasting recommended. Avoid stress before sample.', '24-48 hours', false, 'Measures prolactin hormone level.'),
  ('Testosterone', 'testosterone', (select id from test_categories where slug='hormones'), 4000, 'Early morning fasting sample.', '24-48 hours', false, 'Measures testosterone level.'),
  ('PSA (Prostate Specific Antigen)', 'psa', (select id from test_categories where slug='hormones'), 4000, 'No ejaculation 48 hours before test. No recent prostate exam.', '24-48 hours', true, 'Screening test for prostate conditions.');

-- Ultrasound
insert into tests (name, slug, category_id, price, preparation, turnaround, home_collection_ok, description) values
  ('Abdominal Ultrasound', 'abd-us', (select id from test_categories where slug='ultrasound'), 7000, 'Fasting for 6-8 hours. Drink 4-6 glasses of water 1 hour before.', 'Same day', false, 'Imaging of liver, kidneys, spleen, gallbladder and pancreas.'),
  ('Pelvic Ultrasound', 'pelvic-us', (select id from test_categories where slug='ultrasound'), 7000, 'Full bladder required. Drink 4-6 glasses of water 1 hour before.', 'Same day', false, 'Imaging of pelvic organs.'),
  ('Obstetric Ultrasound', 'obs-us', (select id from test_categories where slug='ultrasound'), 8000, 'Full bladder may be required for early pregnancy.', 'Same day', false, 'Pregnancy scan to assess fetal development.'),
  ('Breast Ultrasound', 'breast-us', (select id from test_categories where slug='ultrasound'), 7000, 'No special preparation required.', 'Same day', false, 'Imaging of breast tissue for lumps and abnormalities.'),
  ('Thyroid Ultrasound', 'thyroid-us', (select id from test_categories where slug='ultrasound'), 7000, 'No special preparation required.', 'Same day', false, 'Imaging of the thyroid gland.'),
  ('Prostate Ultrasound', 'prostate-us', (select id from test_categories where slug='ultrasound'), 8000, 'Full bladder required.', 'Same day', false, 'Imaging of the prostate gland.');

-- ═══════════ PACKAGES ═══════════
insert into packages (name, slug, description, price, audience, preparation, turnaround) values
  ('Basic Health Screen', 'basic-screen', 'Essential health check covering blood count, blood sugar, malaria and urinalysis.', 6000, 'everyone', 'Fasting for 8-10 hours recommended.', '4-6 hours'),
  ('Comprehensive Health Screen', 'comprehensive-screen', 'Thorough health assessment including blood count, organ function, lipids and infections.', 25000, 'everyone', 'Fasting for 10-12 hours required.', '24-48 hours'),
  ('Pre-Marital Package', 'pre-marital', 'Complete screening recommended before marriage: genotype, blood group, infections, fertility.', 20000, 'couples', 'Fasting for 8 hours recommended.', '24-48 hours'),
  ('Antenatal Package', 'antenatal', 'Standard antenatal screening for expectant mothers.', 18000, 'women', 'Fasting for 8 hours recommended.', '24-48 hours'),
  ('Diabetes Screen', 'diabetes-screen', 'Comprehensive diabetes risk assessment.', 10000, 'everyone', 'Fasting for 10-12 hours required.', '4-6 hours'),
  ('Cardiac Risk Screen', 'cardiac-screen', 'Heart health assessment including lipids and cardiac markers.', 15000, 'everyone', 'Fasting for 10-12 hours required.', '24-48 hours'),
  ('STI Screen', 'sti-screen', 'Confidential screening for common sexually transmitted infections.', 12000, 'everyone', 'No special preparation required.', '24-48 hours'),
  ('Executive Health Check', 'executive', 'Premium comprehensive screening for professionals.', 45000, 'everyone', 'Fasting for 10-12 hours required.', '48-72 hours'),
  ('Well Woman Package', 'well-woman', 'Comprehensive health assessment designed for women.', 30000, 'women', 'Fasting for 10-12 hours required.', '48-72 hours');

-- ═══════════ DEFAULT SETTINGS ═══════════
insert into settings (key, value) values
  ('payment_instructions', '"Send payment to the following account:\n\nBank: OPay\nPhone: 08038260161\nName: Suncare Medical Diagnostics\n\nAfter payment, upload your receipt on this website or bring it to the laboratory."'::jsonb),
  ('payment_recipient', '{"name": "Suncare Medical Diagnostics", "phone": "08038260161", "bank": "OPay"}'::jsonb),
  ('payment_enabled', 'true'::jsonb),
  ('home_collection_enabled', 'true'::jsonb),
  ('home_collection_base_fee', '1000'::jsonb),
  ('chat_response_time', '"Our personnel typically respond within 1–2 hours during working hours."'::jsonb),
  ('ai_disclaimer', '"This AI health assistant provides general health information only. It does not diagnose, prescribe medication or replace professional medical advice. Always consult a qualified healthcare provider for personal medical decisions. In an emergency, go to the nearest hospital or call emergency services."'::jsonb),
  ('lab_about', '"Suncare Medical Diagnostics is a modern medical laboratory, ultrasound and blood banking centre at 68 Old Agbor Road (Idijie Junction), Uromi, Esan North-East, Edo State, Nigeria. Open Monday–Saturday 8:00 AM – 7:00 PM."'::jsonb);

-- ═══════════ APPOINTMENT CONFIG (Mon-Sat, 8AM-6PM, 30-min slots, 5 per slot) ═══════════
insert into appointment_config (day_of_week, start_time, end_time, slot_minutes, max_per_slot) values
  (1, '08:00', '18:00', 30, 5),
  (2, '08:00', '18:00', 30, 5),
  (3, '08:00', '18:00', 30, 5),
  (4, '08:00', '18:00', 30, 5),
  (5, '08:00', '18:00', 30, 5),
  (6, '08:00', '16:00', 30, 5);

-- ═══════════ SERVICE AREAS (Uromi and surroundings) ═══════════
insert into service_areas (name, landmarks, extra_fee, notes) values
  ('Uromi Central', ARRAY['Idijie Junction', 'Eguare', 'Old Agbor Road', 'Ubiaja Road Junction', 'Main Market', 'Osi Park'], 500, 'Within Uromi town centre.'),
  ('Uromi Extension', ARRAY['Federal Poly Road', 'Secretariat', 'Eguare Extension', 'Uwessan', 'Uwalor'], 1000, 'Extended Uromi areas.'),
  ('Ubiaja', ARRAY['Ubiaja Main Town', 'Ubiaja Hospital Area'], 2000, 'Subject to availability. Advance booking required.'),
  ('Ekpoma', ARRAY['AAU Campus', 'Ekpoma Main Town'], 2500, 'Subject to availability. Advance booking required.');

-- ═══════════ STORAGE BUCKETS (run separately in Supabase Dashboard) ═══════════
-- Create these buckets manually in Supabase Storage:
-- 1. "receipts" (private) — for payment receipt uploads
-- 2. "results" (private) — for laboratory result files
-- 3. "avatars" (public) — for profile photos
-- 4. "chat-attachments" (private) — for chat file attachments
