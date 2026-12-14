// Sig codes: practice approximating Kroll-style sig entry. Real Kroll sig codes are configured per pharmacy.
export const SIG = [
 ['T','TAB','tablet'],['C','CAP','capsule'],['PO','','by mouth'],['SL','','under the tongue'],['INH','','inhale'],['PUFF','PFF','puff(s)'],['GTT','GTTS','drop(s)'],
 ['TOP','APP','apply topically'],['INJ','','inject'],['SC','SUBQ','subcutaneously (under the skin)'],['ML','','millilitre(s) (mL)'],['SPR','','spray(s)'],['EN','IEN','in each nostril'],
 ['OU','','in both eyes'],['OS','','in the left eye'],['OD (eye)','','in the right eye (careful: on a tablet sig OD = once daily)'],
 ['QD','OD','once daily'],['BID','','twice daily'],['TID','','three times daily'],['QID','','four times daily'],['QAM','','every morning'],['QPM','','every evening'],['QHS','HS','at bedtime'],
 ['Q4H','','every 4 hours'],['Q6H','','every 6 hours'],['Q8H','','every 8 hours'],['Q4-6H','','every 4 to 6 hours'],['QW','Q1W','once weekly'],['PRN','','as needed'],
 ['AC','','before meals'],['PC','','after meals'],['WF','CC','with food'],['UD','','as directed'],['F7D','','for 7 days (F#D days, F#W weeks)'],['IM','','into the muscle'],['AD','','right ear'],['AS','','left ear'],['AU','','both ears'],['QO WEEK','','every other week'],['Q5MIN','','every 5 minutes'],['MAX','','do not exceed (max per day)'],
];
// canonical synonyms
export const SYN = {TAB:'T',TABS:'T',TABLET:'T',TABLETS:'T',CAP:'C',CAPS:'C',CAPSULE:'C',OD:'QD',DAILY:'QD',ONCE:'QD',HS:'QHS',CC:'WF',SUBQ:'SC',SQ:'SC',PFF:'PUFF',PUFFS:'PUFF',GTTS:'GTT',APP:'TOP',IEN:'EN',Q1W:'QW',WEEKLY:'QW','Q24H':'QD','Q12H':'BID',ORALLY:'PO',INHALE:'INH',DROP:'GTT',DROPS:'GTT',SPRAY:'SPR',SPRAYS:'SPR',UNIT:'UNITS',U:'UNITS'};
// Cases follow Omid's KROLL_RULES.md. Auth = total incl. repeats; Disp = this fill; DS = days supply this fill.
export const SIGQ = [
 {rx:'Metformin 500 mg tabs. 1 tab PO once daily for 3 weeks. Qty 21, 1 repeat.',sig:'1T PO QD F3W',meaning:'Take 1 tablet by mouth once daily for 3 weeks',auth:'42',disp:'21',ds:'21',calc:'21 tabs ÷ 1/day = 21 days. Auth = 21 × (1 fill + 1 repeat) = 42.'},
 {rx:'Atorvastatin 20 mg. 1 tab PO daily. Mitte 30, refills x5.',sig:'1T PO QD',meaning:'Take 1 tablet by mouth once daily',auth:'180',disp:'30',ds:'30',calc:'30 ÷ 1/day = 30 days. Auth = 30 × 6 fills = 180.'},
 {rx:'Amoxicillin 500 mg caps. 1 cap PO TID x 10 days. Qty 30, no repeats.',sig:'1C PO TID F10D',meaning:'Take 1 capsule by mouth three times daily for 10 days',auth:'30',disp:'30',ds:'10',calc:'3 caps/day × 10 days = 30. DS 10.'},
 {rx:'Prednisone 5 mg. 2 tabs PO daily x 7 days. Qty 14.',sig:'2T PO QD F7D',meaning:'Take 2 tablets by mouth once daily for 7 days',auth:'14',disp:'14',ds:'7',calc:'2/day × 7 = 14 tabs.'},
 {rx:'Escitalopram (Cipralex) 10 mg caps. 1 cap every morning. May dispense 90 caps every 85 days. Auth 360.',sig:'1C PO QAM (MAY DISPENSE 90 CAPS EVERY 85 DAYS)',meaning:'Take 1 capsule by mouth every morning (may dispense 90 caps every 85 days)',auth:'360',disp:'90',ds:'85',calc:'Explicit interval → use it exactly: DS 85, keep the wording verbatim in SIG.'},
 {rx:'Acetaminophen 500 mg. 1-2 tabs PO Q4-6H PRN pain, max 8 tabs/day. Qty 40.',sig:'1-2T PO Q4-6H PRN MAX 8T/DAY',meaning:'Take 1 to 2 tablets by mouth every 4 to 6 hours as needed. Maximum 8 tablets per day',auth:'40',disp:'40',ds:'5',calc:'PRN → use MAX dose: 40 ÷ 8/day = 5 days.'},
 {rx:'Nitroglycerin 0.3 mg SL tabs. 1 tab SL Q5MIN PRN chest pain, max 3 doses. Qty 100.',sig:'1T SL Q5MIN PRN MAX 3 DOSES',meaning:'Dissolve 1 tablet under the tongue every 5 minutes as needed for chest pain. Maximum 3 doses',auth:'100',disp:'100',ds:'33',calc:'Max 3 tabs/day → 100 ÷ 3 = 33 days (round down).'},
 {rx:'Latanoprost 0.005% 2.5 mL bottle. 1 drop both eyes QHS. Qty 1 bottle, 2 repeats.',sig:'1 GTT OU QHS',meaning:'Instill 1 drop into both eyes at bedtime',auth:'7.5',disp:'2.5',ds:'25',calc:'2.5 mL × 20 drops/mL = 50 drops ÷ 2 drops/day (both eyes) = 25 days. Auth 2.5 × 3 = 7.5 mL.'},
 {rx:'Ciprofloxacin/dexamethasone ear drops 7.5 mL. 4 drops in right ear BID x 7 days.',sig:'4 GTT AD BID F7D',meaning:'Instill 4 drops into the right ear twice daily for 7 days',auth:'7.5',disp:'7.5',ds:'7',calc:'Need 8 drops/day × 7 = 56 drops (~2.8 mL); course length 7 days limits DS.'},
 {rx:'Fluticasone nasal (Flonase) 120-spray bottle. 2 sprays each nostril once daily. 1 bottle, 1 repeat.',sig:'2 SPR EN QD',meaning:'Use 2 sprays in each nostril once daily',auth:'2',disp:'1',ds:'30',calc:'2 sprays × 2 nostrils = 4/day. 120 ÷ 4 = 30 days. Auth 2 bottles.'},
 {rx:'Salbutamol HFA 100 mcg, 200 doses. 2 puffs Q4-6H PRN, max 8 puffs/day. 1 inhaler.',sig:'2 PUFF INH Q4-6H PRN MAX 8 PUFFS/DAY',meaning:'Inhale 2 puffs every 4 to 6 hours as needed. Maximum 8 puffs per day',auth:'1',disp:'1',ds:'25',calc:'Max 8/day → 200 ÷ 8 = 25 days.'},
 {rx:'Lantus SoloSTAR pens (box of 5 × 3 mL = 15 mL, 100 U/mL). 20 units SC BID.',sig:'INJ 20 UNITS SC BID',meaning:'Inject 20 units subcutaneously twice daily',auth:'15',disp:'15',ds:'37',calc:'15 mL × 100 U/mL = 1500 U ÷ (20 U × 2/day = 40) = 37.5 → 37 days. Auth/Disp in mL.'},
 {rx:'NovoRapid vial 10 mL (100 U/mL). Inject SC as directed (sliding scale). No max given.',sig:'INJ SC UD',meaning:'Inject subcutaneously as directed',auth:'10',disp:'10',ds:'30',calc:'Insulin UD with no max dose → 30 days per vial (rule exception).'},
 {rx:'Humira 40 mg/0.4 mL pens. 1 pen SC every other week. Box of 2 pens, 5 repeats.',sig:'INJ 1 PEN (40 MG) SC QO WEEK',meaning:'Inject 1 pen (40 mg) subcutaneously every other week',auth:'12',disp:'2',ds:'28',calc:'Quantities in devices: 2 pens × 14 days = 28 days. Auth 2 × 6 fills = 12 pens.'},
 {rx:'Ozempic 1 mg-dose pen (4 doses per pen). Inject 1 mg SC once weekly. 1 pen.',sig:'INJ 1 MG SC QW',meaning:'Inject 1 mg subcutaneously once weekly',auth:'1',disp:'1',ds:'28',calc:'1 pen = 4 weekly doses → 28 days. (If pen strength/config unknown: ask, don\'t guess.)'},
 {rx:'Shingrix vaccine 0.5 mL. 2 doses IM at 0 and 2-6 months.',sig:'INJ 0.5 ML IM AT 0 AND 2 TO 6 MONTHS',meaning:'Inject 0.5 mL into the muscle at 0 and 2 to 6 months',auth:'2',disp:'1',ds:'1',calc:'Vaccines: Auth = total doses (2), Disp 1, DS 1.'},
 {rx:'Hepatitis B vaccine (Engerix-B) 1 mL. 3 doses IM at 0, 1 and 6 months.',sig:'INJ 1 ML IM AT 0, 1 AND 6 MONTHS',meaning:'Inject 1 mL into the muscle at 0, 1 and 6 months',auth:'3',disp:'1',ds:'1',calc:'Auth 3 doses, Disp 1, DS 1. Verify dose volume.'},
 {rx:'Yaz (28-day pack). 1 tab PO daily. 3 packs, 3 repeats.',sig:'1T PO QD',meaning:'Take 1 tablet by mouth once daily',auth:'336',disp:'84',ds:'84',calc:'28-day pack = 28 days; 3 packs = 84 tabs/84 days. Auth 84 × 4 = 336.'},
 {rx:'Mirvala 21 (21-day pack). 1 tab PO daily x 21 days then 7 days off. 3 packs.',sig:'1T PO QD F21D THEN 7 DAYS OFF',meaning:'Take 1 tablet by mouth once daily for 21 days, then stop for 7 days',auth:'63',disp:'63',ds:'84',calc:'21 tabs/pack but DS 28/pack: 3 packs → Disp 63, DS 84 (don\'t add 7 more).'},
 {rx:'Hydrocortisone 1% cream 30 g. Apply thinly BID x 14 days.',sig:'APP BID F14D',meaning:'Apply thinly to the affected area twice daily for 14 days',auth:'30',disp:'30',ds:'14',calc:'Topical: course duration = DS 14.'},
 {rx:'Lorazepam 1 mg SL. 1 tab SL TID PRN anxiety. Qty 30.',sig:'1T SL TID PRN',meaning:'Dissolve 1 tablet under the tongue three times daily as needed',auth:'30',disp:'30',ds:'10',calc:'Max 3/day → 30 ÷ 3 = 10 days.'},
 {rx:'Azithromycin 250 mg. 2 tabs day 1, then 1 tab daily x 4 days. Qty 6.',sig:'2T PO DAY 1 THEN 1T PO QD F4D',meaning:'Take 2 tablets by mouth on day 1, then 1 tablet once daily for 4 days',auth:'6',disp:'6',ds:'5',calc:'2 + 4 = 6 tabs over 5 days.'},
 {rx:'Chlorhexidine 0.12% oral rinse 473 mL. 15 mL rinse x 30 sec BID, spit.',sig:'15 ML RINSE BID',meaning:'Rinse and swish 15 mL for 30 seconds twice daily, then spit',auth:'473',disp:'473',ds:'15',calc:'30 mL/day → 473 ÷ 30 = 15.7 → 15 days.'},
 {rx:'Sumatriptan 50 mg. 1 tab at onset, may repeat in 2 h, max 4 tabs/day. Qty 6.',sig:'1T PO PRN MAY REPEAT IN 2H MAX 4T/DAY',meaning:'Take 1 tablet by mouth at migraine onset; may repeat in 2 hours. Maximum 4 tablets per day',auth:'6',disp:'6',ds:'1',calc:'Max 4/day → 6 ÷ 4 = 1.5 → 1 day (PRN uses max dose).'},
];
export const SIGRULES = [
 ['Answer format','Kroll SIG → Meaning (patient label) → Auth (total incl. repeats) → Disp (this fill) → Days Supply (this fill).'],
 ['Durations','FXD = for X days, FXW = for X weeks: F3D, F7D, F3W.'],
 ['PRN / variable','Days supply uses the MAXIMUM daily dose.'],
 ['Explicit interval','"May dispense 90 caps every 85 days" → DS 85; copy wording verbatim into SIG and Meaning.'],
 ['Drops & sprays','~20 drops/mL. Count one vs both eyes/ears/nostrils. Use the real package (5 mL, 10 mL, 120/140 sprays).'],
 ['Injectables','Name device + strength: INJ 1 PEN (40 MG) SC QO WEEK. Count devices (pens, syringes, vials), not mg. Single-use leftovers: "Discard any unused portion".'],
 ['Insulin','10 mL vial; 15 mL cartridge/pen box; usually 100 U/mL (verify). DS = (mL × U/mL) ÷ (U/dose × doses/day), round down. UD with no max → 30 days per vial/box.'],
 ['Vaccines','SIG with schedule (AT 0, 1 AND 6 MONTHS). Auth = total doses, Disp 1, DS 1.'],
 ['Birth control','28-day pack = 28 days. 21-day pack = 21 tabs but DS 28. 3 × 21-packs → Disp 63, DS 84.'],
 ['Meaning verbs','Take (oral), Apply (topical), Unwrap and insert (suppositories), Inject, Instill (eye/ear/nasal drops), Rinse and swish / gargle (mouthwash). SL = Dissolve under the tongue.'],
 ['Never guess','Missing package size, side, concentration or pack type → ask the pharmacist/prescriber.'],
];
export const SCEN = [
 {id:'phone-refill',cat:'Phone',title:'Patient calls for a refill',setup:'Ring ring! A patient says: "Hi, I need my blood pressure pills refilled."',steps:[
  {q:'How do you answer the phone?',o:[['"Good morning, [Pharmacy name], this is Omid, how can I help you?"',2,'Name the pharmacy and yourself: professional and confirms they called the right place.'],['"Pharmacy."',0,'Too short; patient can\'t confirm who they reached.'],['"Hold please." (immediately)',0,'Ask first: "May I place you on a brief hold?"']]},
  {q:'What do you ask first?',o:[['Full name and date of birth',2,'Two identifiers before discussing any health info (privacy).'],['"Which pill is it, the white one?"',0,'Identify the patient first.'],['Their home address only',1,'Address helps but name + DOB is the standard pair.']]},
  {q:'Profile shows 0 refills left on amlodipine. What now?',o:[['Offer to fax/request a renewal from their prescriber and tell them we\'ll call when ready',2,'Correct; set expectations (offices can take 24-72 h). Pharmacist may also assess an emergency supply/renewal.'],['Fill it anyway',0,'Never dispense without a valid Rx/authorization.'],['Tell them to book a doctor appointment and hang up',1,'Helpful but we can request the renewal for them.']]},
  {q:'Before ending the call:',o:[['Confirm pickup vs delivery, phone number, and ask if they need anything else',2,'Closes the loop and prevents a second call.'],['Just hang up',0,'Always close politely.']]}],
  keys:['Name + date of birth','Which medication / Rx number','Pickup time or delivery?','Best callback number','Any changes in meds or allergies? (flag to pharmacist)']},
 {id:'insurer-reject',cat:'Insurance',title:'Third-party claim rejected',setup:'You submit a claim in Kroll and it comes back: "Coverage expired / patient not eligible."',steps:[
  {q:'First step?',o:[['Ask the patient for their current insurance card (carrier, group, ID, relationship, DOB) and re-check entry',2,'Most rejections are data errors: wrong ID, dependent code, or old plan.'],['Tell the patient they have no coverage',0,'Don\'t assume; verify first.'],['Override the rejection code yourself',0,'Intervention/override codes are a pharmacist decision.']]},
  {q:'Info looks right. You call the insurer\'s pharmacy help line. What do you have ready?',o:[['Pharmacy provider number, patient ID/group, DIN, date of service, the rejection code',2,'Insurers ask these immediately; it keeps the call short.'],['Only the patient\'s name',0,'Not enough to look up a claim.']]},
  {q:'Insurer says the drug needs Special Authorization (prior approval).',o:[['Tell the patient the prescriber must submit an SA form; offer to fax the form to the doctor; let the pharmacist discuss cash price or alternatives',2,'Correct workflow. The pharmacist handles therapeutic alternatives.'],['Suggest they switch to another drug yourself',0,'Clinical substitution = pharmacist/prescriber.']]}],
  keys:['Carrier name, group #, ID #, dependent code','Is this the primary or secondary plan? (coordination of benefits)','Rejection code + message','Provincial plan eligibility (e.g. Alberta Blue Cross / Pharmacare)']},
 {id:'doctor-fax',cat:'Doctor office',title:'Faxing a refill request to a doctor\'s office',setup:'A patient\'s levothyroxine has no refills. You prepare a renewal request.',steps:[
  {q:'What must the fax include?',o:[['Patient name, DOB, drug/strength/sig, last fill, quantity requested, pharmacy name/phone/fax, signature line for prescriber',2,'Complete info gets a fast, signed reply.'],['Just "Please refill" and patient name',0,'Office can\'t act on incomplete requests.']]},
  {q:'The office calls back with a verbal order.',o:[['Transfer to the pharmacist; verbal orders are taken by a pharmacist',2,'Assistants generally cannot accept verbal prescriptions.'],['Write it down yourself and fill',0,'Out of scope.']]}],
  keys:['Prescriber name + office fax','Patient identifiers','Exact drug, strength, sig, quantity','Urgency (patient runs out on __)']},
 {id:'dropoff',cat:'In person',title:'New prescription drop-off',setup:'A patient hands you a new paper prescription for amoxicillin for their child.',steps:[
  {q:'What do you check/ask?',o:[['Patient name, DOB, address/phone, allergies (especially penicillin), insurance, weight for kids, wait or come back?',2,'These are the core intake questions.'],['Nothing, just put it in the queue',0,'Missing allergies/insurance causes delays and risk.']]},
  {q:'Parent asks "Is it OK with her Tylenol?"',o:[['"Great question, let me get the pharmacist to go over that with you."',2,'Drug interaction questions → pharmacist.'],['"Yeah, should be fine."',0,'Clinical advice is outside assistant scope.']]},
  {q:'The Rx looks altered (quantity overwritten).',o:[['Politely tell the patient it needs review and alert the pharmacist privately',2,'Possible forgery = pharmacist handles; stay calm and non-accusatory.'],['Accuse the patient',0,'Never confront; safety first.']]}],
  keys:['Any allergies?','Insurance card?','Is this the first time taking this med?','Will you wait or pick up later?','For children: current weight']},
 {id:'pickup',cat:'In person',title:'Refill pickup at the counter',setup:'"I\'m here to pick up for Maria Lopez."',steps:[
  {q:'Before handing over the bag:',o:[['Confirm name + DOB (or address), and check that the bag matches the person',2,'Prevents wrong-patient errors.'],['Hand over the first "Lopez" bag',0,'Common error source.']]},
  {q:'It\'s her first fill of a new drug.',o:[['Offer pharmacist counselling before completing the sale',2,'New medications require pharmacist counselling.'],['Skip it, she\'s in a hurry',0,'Counselling is required; offer it.']]},
  {q:'Pickup person is a friend, not Maria.',o:[['Follow store policy: confirm patient\'s identifiers and that the patient authorized pickup; share only what\'s needed',2,'Privacy: minimum necessary info.'],['Read the whole med list aloud to verify',0,'Privacy breach.']]}],
  keys:['Name + DOB','Any questions for the pharmacist?','Are you the patient or picking up for someone?']},
 {id:'otc',cat:'OTC',title:'OTC question: cough & cold',setup:'"What should I take for my cough? I\'m on blood pressure pills."',steps:[
  {q:'Your best response:',o:[['"Our pharmacist can recommend something safe with your BP medicine. One moment, I\'ll get them."',2,'Decongestants can raise BP; recommending = pharmacist.'],['Hand them a decongestant',0,'Pseudoephedrine can raise BP.'],['"Just take whatever."',0,'Never.']]},
  {q:'While waiting, what can you gather for the pharmacist?',o:[['Symptoms, how long, other meds/conditions, age, allergies',2,'Speeds up the pharmacist\'s assessment.'],['Their credit card',0,'Not yet!']]}],
  keys:['Who is it for? Age?','What symptoms and for how long?','Other medications or conditions?','Allergies?','Pregnant or breastfeeding?']},
 {id:'angry',cat:'Difficult',title:'Angry customer: "Why isn\'t it ready?!"',setup:'A patient is upset: they waited 40 minutes and the Rx needs a doctor authorization.',steps:[
  {q:'First thing you do:',o:[['Stay calm, listen, acknowledge: "I\'m sorry for the wait, I understand that\'s frustrating."',2,'Acknowledgment lowers tension (LEAP: Listen, Empathize, Apologize, Plan).'],['Explain it\'s not your fault',0,'Sounds defensive.'],['Ignore and serve the next person',0,'Escalates the situation.']]},
  {q:'Then:',o:[['Explain the next step and a realistic time; offer a call when ready; involve pharmacist/manager if needed',2,'Clear plan + realistic timeline.'],['Promise it in 5 minutes',0,'Over-promising backfires.']]}],
  keys:['"I understand."','"Here\'s what I can do..."','"Would you like a call when it\'s ready?"']},
 {id:'privacy',cat:'Privacy',title:'Caller asks about a family member\'s meds',setup:'"Hi, I\'m John\'s wife. What medications is he on?"',steps:[
  {q:'Your response:',o:[['Politely explain you can\'t share health info without the patient\'s consent; offer to have John call or come in, or check if he\'s authorized her on file',2,'Provincial privacy law (e.g. Alberta HIA) protects health info.'],['Read the list, she\'s his wife',0,'Privacy breach.']]}],
  keys:['Verify identity','Check documented authorization','Share minimum necessary']},
 {id:'transfer',cat:'Transfers',title:'Transfer in from another pharmacy',setup:'A new patient wants their prescriptions transferred from another pharmacy.',steps:[
  {q:'What do you collect?',o:[['Patient name, DOB, phone, old pharmacy name/phone, which meds (or all), insurance, allergies',2,'Everything needed to request the transfer.'],['Just the old pharmacy name',0,'Incomplete.']]},
  {q:'The other pharmacy is on the line ready to give the transfer.',o:[['Pass to the pharmacist (pharmacist-to-pharmacist transfers; rules for controlled drugs differ)',2,'Transfers are received by pharmacists (and some narcotics cannot be transferred).'],['Take it yourself',0,'Out of scope in most provinces.']]}],
  keys:['Old pharmacy name + phone','Which medications?','When do you need them?']},
 {id:'email',cat:'Email',title:'Email from a patient asking about side effects',setup:'An email: "My new pills make me dizzy. Should I stop them?"',steps:[
  {q:'Best handling:',o:[['Forward/flag to the pharmacist; reply (if policy allows) that the pharmacist will contact them, and if severe to seek urgent care',2,'Clinical question → pharmacist. Safety-net for urgent symptoms.'],['Reply "Stop them."',0,'Clinical advice; dangerous.']]}],
  keys:['Patient identifiers','Best callback number','Which medication']},
 {id:'early',cat:'Controlled',title:'Early refill of a controlled drug',setup:'A patient wants their lorazepam 10 days early because they\'re going on a trip.',steps:[
  {q:'What do you do?',o:[['Note the reason, then let the pharmacist decide',2,'Early refills of controlled/targeted substances need pharmacist judgment.'],['Fill it, they have a trip',0,'Not your decision.'],['Refuse rudely',0,'Stay professional.']]}],
  keys:['Reason and travel dates','Remaining supply']},
 {id:'delivery',cat:'Phone',title:'Calling a patient: Rx ready / missed pickup',setup:'You need to call a patient whose Rx has been waiting 7 days.',steps:[
  {q:'Voicemail picks up. What do you say?',o:[['"Hi, this is Omid from [Pharmacy] calling for [first name]. Please call us back at [number]."',2,'No drug names or health details on voicemail.'],['"Your HIV medication is ready."',0,'Never disclose drug info on voicemail.']]}],
  keys:['Confirm you\'re speaking with the patient before details']},
 {id:'vaccine',cat:'Phone',title:'Caller asks for a flu shot',setup:'"Do you do flu shots? Can I come now?"',steps:[
  {q:'Best response:',o:[['Explain availability/booking process, ask eligibility basics (age, health card), book per policy; clinical screening is done by the pharmacist',2,'You can book; the pharmacist screens.'],['Tell them whether they\'re allergic-safe',0,'Clinical screening = pharmacist.']]}],
  keys:['Name, DOB, phone, health card #','Preferred date/time']},
];
export const PHRASES = [
 ['Answering the phone','Good morning, thank you for calling [Pharmacy name], this is Omid speaking. How can I help you?'],
 ['Identify patient','May I have the patient\'s full name and date of birth, please?'],
 ['Hold','Would you mind if I place you on a brief hold while I check that for you?'],
 ['Back from hold','Thank you for holding. I have that information for you.'],
 ['Refer to pharmacist','That\'s a great question for our pharmacist. Let me get them for you.'],
 ['Ask allergies','Do you have any allergies to medications?'],
 ['Insurance','Do you have any drug coverage or insurance? May I see your card?'],
 ['Wait time','It will be ready in about twenty minutes. Would you like to wait or come back?'],
 ['Doctor renewal','There are no refills left, so we\'ll send a request to your doctor. We\'ll call you when it\'s ready.'],
 ['Calling insurer','Hi, I\'m calling from [Pharmacy], provider number [number], regarding a rejected claim for a patient.'],
 ['Calling doctor office','Hi, this is Omid calling from [Pharmacy]. I\'m following up on a renewal request we faxed for a patient.'],
 ['Spell it','Could you please spell that for me?'],
 ['Read back','Just to confirm, I have... Is that correct?'],
 ['Empathy','I\'m sorry for the wait. I understand that\'s frustrating.'],
 ['Plan','Here\'s what I can do for you right now.'],
 ['Privacy','For privacy reasons, I\'m not able to share that information without the patient\'s consent.'],
 ['Voicemail','Hi, this is Omid from [Pharmacy] calling for [first name]. Please call us back at [number]. Thank you.'],
 ['Counselling offer','This is a new medication. Our pharmacist would like to go over it with you before you go.'],
 ['Closing','Is there anything else I can help you with today? Have a great day.'],
 ['Transfer request','Which pharmacy were you using before, and which medications would you like transferred?'],
];
