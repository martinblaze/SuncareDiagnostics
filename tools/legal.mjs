// Privacy Policy and Terms of Use. Written to describe what this website and patient portal
// actually do. Have the laboratory (and ideally a Nigerian data-protection adviser) review
// before launch, and bump LEGAL_UPDATED whenever the text changes.
import { SITE } from './data.mjs';

export const LEGAL_UPDATED = '18 December 2026';
const contactLine = `call or WhatsApp ${SITE.phones[0][0]} (other lines: ${SITE.phones.slice(1).map((p) => p[0]).join(', ')}), or visit us at ${SITE.street} (${SITE.landmark}), ${SITE.city}, ${SITE.region}${SITE.email ? `, or email ${SITE.email}` : ''}`;

export const PRIVACY = [
  ['Who we are', [
    `${SITE.name} ("Suncare", "we", "us") is a medical laboratory at ${SITE.street} (${SITE.landmark}), ${SITE.city}, ${SITE.region}, Nigeria. We are the data controller for the personal information described here.`,
    `This policy explains what we collect through this website, the patient portal and the admin system our staff use, why we collect it, and the rights you have under the Nigeria Data Protection Act 2023 (NDPA).`,
  ]],
  ['What we collect', [
    '<b>Account details:</b> your full name, phone number, email address and a password (stored only in scrambled, hashed form). We give you a patient number such as SMD-000123.',
    '<b>Bookings:</b> the tests or packages you choose, your appointment date and time, whether you are coming in or asked for home collection, the collection address and landmarks you give us, and any notes you add.',
    '<b>Payments:</b> the amount due, payment status and any payment receipt you upload.',
    '<b>Health information:</b> your laboratory and ultrasound results and the details needed to produce them. This is sensitive personal data, and we treat it with extra care.',
    '<b>Messages:</b> what you write to our staff in live chat or to the AI health assistant.',
    '<b>Notifications:</b> if you allow browser notifications, a technical address your browser gives us to deliver them.',
    '<b>Website visits:</b> an anonymous count of which pages are viewed, the website you came from (site name only), your device type and a random visitor number kept in your browser. We do not record your IP address, use advertising cookies or try to identify you. If your browser sends a "Do Not Track" or "Global Privacy Control" signal, we do not count your visit at all.',
  ]],
  ['Why we use it', [
    'To create and run your account, book and manage your appointments, collect samples, carry out your tests and give you your results.',
    'To confirm payments, answer your questions and send you updates about your bookings and results.',
    'To keep accurate medical laboratory records, meet our professional and legal obligations, and maintain quality.',
    'To understand, in aggregate, how the website is used so we can improve it.',
    'We do not sell your information, and we do not use your health information for advertising.',
  ]],
  ['Our legal basis', [
    'We process your health information on the basis of your <b>explicit consent</b>, which you give when you create an account or book online, and because it is needed to provide the healthcare service you ask for. Other details are processed to perform our service to you (a contract), to meet legal obligations, and, for anonymous website statistics, our legitimate interest in running a useful website.',
    'You can withdraw consent at any time (see "Your rights"). Withdrawing does not affect processing already carried out, and we may still need to keep some records where the law or professional rules require it.',
  ]],
  ['Who we share it with', [
    'Your information is seen only by Suncare staff who need it for their role: reception, laboratory scientists, accounts and administrators.',
    'We share results only with you, or with someone you have authorised, such as the doctor who referred you.',
    'We use trusted service providers to run the system: <b>Supabase</b> (secure database, sign-in and file storage), <b>GitHub Pages</b> (website hosting) and <b>Google</b> (the Gemini model behind the AI health assistant, and the map on our contact page). These providers may store or process data on servers outside Nigeria. Where they do, we rely on the safeguards the NDPA allows, such as contractual protections and the providers\' security standards.',
    'If you message us on WhatsApp, Facebook or TikTok, that conversation is also handled under those platforms\' own privacy terms.',
    'We may disclose information where the law requires it, or to protect someone\'s life in an emergency.',
  ]],
  ['The AI health assistant', [
    'The assistant gives general health information only. It does not diagnose, prescribe or interpret your personal results. Do not share information in it that you would not want processed by our AI provider. What you type is sent to Google\'s Gemini service to produce a reply.',
  ]],
  ['How long we keep it', [
    'We keep laboratory records, results and booking history for as long as professional rules for medical laboratories and Nigerian law require, and no longer than we need them. Account details are kept while your account is open. Anonymous website statistics are kept only in aggregate-friendly form and can be deleted at any time.',
    'When information is no longer needed, we delete it or make it anonymous.',
  ]],
  ['How we protect it', [
    'Access to the database is controlled by role, so a patient can see only their own records and staff see only what their role allows. Connections are encrypted, passwords are hashed and receipts and results are stored privately.',
    'Please keep your password private and sign out on shared devices. Tell us immediately if you think someone else has used your account.',
  ]],
  ['Children', [
    'Patients under 18 should be registered and booked by a parent or guardian, who gives consent on the child\'s behalf.',
  ]],
  ['Your rights', [
    'Under the NDPA you can ask us to: give you a copy of your information; correct anything that is wrong; delete information we no longer have a reason to keep; restrict or object to some processing; give your information to you in a portable format; and withdraw your consent.',
    `To make a request, ${contactLine}. We may ask you to confirm your identity first, and we will respond within the time the law allows.`,
    'If you are unhappy with how we handle your information, you can complain to the <b>Nigeria Data Protection Commission (NDPC)</b> at ndpc.gov.ng.',
  ]],
  ['Changes to this policy', [
    `We will post any changes on this page and update the date below. If a change materially affects how we use your health information, we will tell you in the patient portal.`,
  ]],
];

export const TERMS = [
  ['About these terms', [
    `These terms apply when you use the ${SITE.name} website and patient portal. By creating an account or booking online you agree to them. Please also read our <a href="privacy.html">Privacy Policy</a>.`,
  ]],
  ['Not medical advice', [
    'Information on this website, and from the AI health assistant, is general and educational. It does not replace advice from a qualified doctor. Laboratory and ultrasound results support, and do not replace, the judgement of a qualified clinician.',
    'In an emergency, go to the nearest hospital immediately.',
  ]],
  ['Your account', [
    'Give accurate details and keep them up to date, because we use them to identify you and your samples. Keep your password private. You are responsible for activity on your account until you tell us it has been misused.',
    'A parent or guardian must create and manage the account of anyone under 18.',
  ]],
  ['Bookings and appointments', [
    `Online bookings are requests until the laboratory confirms them. The lab is open ${SITE.hours.days}, ${SITE.hours.open} to ${SITE.hours.close}. Appointment times may occasionally move, and we will tell you if they do.`,
    'Follow any preparation instructions, such as fasting, so your results are reliable. If you cannot attend, contact us as early as possible to reschedule or cancel.',
    'Home sample collection is available in the service areas shown when you book, may carry an extra fee, and is subject to staff availability.',
  ]],
  ['Prices and payment', [
    'Prices shown on the website or in the portal are set by the laboratory and may change. The price that applies is the one confirmed when your booking is accepted. Where an item says "price on request", the lab will confirm it before you pay.',
    'Pay only into the account shown in the portal\'s payment instructions, and upload your receipt so we can verify it. Questions about refunds are handled by the laboratory case by case.',
  ]],
  ['Results', [
    'Results are released to you, or to someone you have authorised, in person, through the portal, or by the contact method you choose. Turnaround times are estimates. Some tests, such as cultures, take longer.',
  ]],
  ['Acceptable use', [
    'Do not misuse the website or portal: do not try to access other people\'s information, upload harmful files, or interfere with the service.',
  ]],
  ['Liability', [
    'We work hard to keep the website accurate and available, but it is provided as it is, and we cannot guarantee it will always be error-free or uninterrupted. Nothing in these terms limits any right you have under Nigerian consumer or healthcare law.',
  ]],
  ['Changes and governing law', [
    'We may update these terms and will post the new version here with a new date. These terms are governed by the laws of the Federal Republic of Nigeria.',
    `Questions? ${contactLine.charAt(0).toUpperCase() + contactLine.slice(1)}.`,
  ]],
];
