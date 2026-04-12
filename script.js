/* ════════════════════════════════════════
   STATE & CONSTANTS
════════════════════════════════════════ */
let state = {
  name:'', age:'', weight:65, height:175, skill:'Beginner', groqKey:'',
  vinScore:0, streak:0, sessions:0, lastForm:null, formHistory:[],
  bodyType:'Average', fitnessLevel:'Moderate', trainingExperience:'none',
  injuries:'', sport:'Cricket', goal:'technique', theme:'dark',
  // ── Para Athlete Fields ──
  isParaAthlete: false,
  paraCategory: '',        // 'Physical Impairment' | 'Visual Impairment' | 'Hearing Impairment' | 'Intellectual Disability'
  paraClassification: '',  // e.g. T54, B1, WC1
  paraEquipment: '',       // e.g. 'Wheelchair', 'Prosthetic leg'
  // ── Recovery (AI-generated plan) ──
  recoveryPlan: null        // { mindpoints, isChronic, timeline, exercises, diet }
};

let obStep = 1;
const SPORT_ICONS = {
  'Cricket':'🏏','Football':'⚽','Basketball':'🏀','Tennis':'🎾','Badminton':'🏸',
  'Hockey':'🏑','Athletics':'🏃‍♂️','Swimming':'🏊','Gym':'🏋️',
  'Wheelchair Cricket':'♿🏏','Para-Athletics':'♿🏃','Boccia':'♿🎯',
  'Blind Cricket':'♿🏏','Sitting Volleyball':'♿🏐','Para-Swimming':'♿🏊',
  'Goalball':'♿⚽','Para-Badminton':'♿🏸','Wheelchair Basketball':'♿🏀'
};
const PARA_SPORTS = ['Wheelchair Cricket','Para-Athletics','Boccia','Blind Cricket','Sitting Volleyball','Para-Swimming','Goalball','Para-Badminton','Wheelchair Basketball'];

// Video / pose state
let selectedVideoFile = null;
let currentFocus = 'overall';
let lastAnalysisText = '';
let lastAngleData = [];
let poseInstance = null;

/* ════════════════════════════════════════
   IDEAL ANGLES — Mainstream + Para Sports
════════════════════════════════════════ */
const IDEAL_ANGLES = {
  Cricket: [
    { key:'rightElbow',   label:'Bat-Arm Elbow',     min:85,  max:135, side:'R' },
    { key:'leftElbow',    label:'Front-Arm Elbow',   min:80,  max:130, side:'L' },
    { key:'rightKnee',    label:'Back Knee',          min:110, max:155, side:'R' },
    { key:'leftKnee',     label:'Front Knee',         min:125, max:165, side:'L' },
    { key:'hipRotation',  label:'Hip Rotation',       min:25,  max:60,  side:'—' },
    { key:'shoulderTilt', label:'Shoulder Tilt',      min:5,   max:20,  side:'—' },
  ],
  Football: [
    { key:'rightKnee',    label:'Kicking Knee',       min:140, max:175, side:'R' },
    { key:'leftKnee',     label:'Plant Leg Knee',     min:135, max:170, side:'L' },
    { key:'rightElbow',   label:'Arm Elbow',          min:80,  max:130, side:'R' },
    { key:'hipRotation',  label:'Hip Flexion',        min:45,  max:85,  side:'—' },
    { key:'shoulderTilt', label:'Trunk Lean',         min:10,  max:30,  side:'—' },
  ],
  Basketball: [
    { key:'rightElbow',   label:'Shooting Elbow',     min:85,  max:100, side:'R' },
    { key:'rightKnee',    label:'Shooting-Side Knee', min:90,  max:130, side:'R' },
    { key:'leftKnee',     label:'Off-Side Knee',      min:90,  max:135, side:'L' },
    { key:'hipRotation',  label:'Hip Square',         min:5,   max:20,  side:'—' },
    { key:'shoulderTilt', label:'Shoulder Level',     min:0,   max:15,  side:'—' },
  ],
  Tennis: [
    { key:'rightElbow',   label:'Racket-Arm Elbow',   min:100, max:165, side:'R' },
    { key:'leftElbow',    label:'Guide-Arm Elbow',    min:80,  max:140, side:'L' },
    { key:'rightKnee',    label:'Lead Knee',          min:120, max:160, side:'R' },
    { key:'hipRotation',  label:'Hip Rotation',       min:30,  max:65,  side:'—' },
    { key:'shoulderTilt', label:'Shoulder Tilt',      min:5,   max:25,  side:'—' },
  ],
  Badminton: [
    { key:'rightElbow',   label:'Racket Elbow',       min:100, max:160, side:'R' },
    { key:'rightKnee',    label:'Lead Knee',          min:120, max:165, side:'R' },
    { key:'leftKnee',     label:'Back Knee',          min:115, max:160, side:'L' },
    { key:'hipRotation',  label:'Hip Rotation',       min:25,  max:55,  side:'—' },
    { key:'shoulderTilt', label:'Trunk Tilt',         min:5,   max:20,  side:'—' },
  ],
  Gym: [
    { key:'rightElbow',   label:'Right Elbow',        min:60,  max:180, side:'R' },
    { key:'leftElbow',    label:'Left Elbow',         min:60,  max:180, side:'L' },
    { key:'rightKnee',    label:'Right Knee',         min:70,  max:180, side:'R' },
    { key:'leftKnee',     label:'Left Knee',          min:70,  max:180, side:'L' },
    { key:'hipRotation',  label:'Hip Hinge',          min:30,  max:90,  side:'—' },
    { key:'shoulderTilt', label:'Shoulder Level',     min:0,   max:15,  side:'—' },
  ],
  // ── PARA SPORTS — Adapted angle benchmarks ──
  'Wheelchair Cricket': [
    // Seated position: knee angles not applicable for mobility, trunk + arms critical
    { key:'rightElbow',   label:'Bat-Arm Elbow',      min:75, max:130, side:'R' },
    { key:'leftElbow',    label:'Guide-Arm Elbow',    min:70, max:125, side:'L' },
    { key:'hipRotation',  label:'Trunk Rotation',     min:30, max:75,  side:'—' },
    { key:'shoulderTilt', label:'Shoulder Tilt',      min:5,  max:25,  side:'—' },
    // Note: knee angles reflect seated flex position — not performance angles
    { key:'rightKnee',    label:'Seat Position Flex', min:80, max:110, side:'R' },
    { key:'leftKnee',     label:'Foot Rest Position', min:80, max:110, side:'L' },
  ],
  'Wheelchair Basketball': [
    { key:'rightElbow',   label:'Shooting Elbow',     min:80, max:100, side:'R' },
    { key:'leftElbow',    label:'Support Arm',        min:90, max:130, side:'L' },
    { key:'hipRotation',  label:'Trunk Lean',         min:10, max:45,  side:'—' },
    { key:'shoulderTilt', label:'Shoulder Square',    min:0,  max:20,  side:'—' },
    { key:'rightKnee',    label:'Seat Flex (R)',       min:75, max:105, side:'R' },
    { key:'leftKnee',     label:'Seat Flex (L)',       min:75, max:105, side:'L' },
  ],
  'Para-Athletics': [
    // Blade runner / prosthetic sprinting — different mechanics
    { key:'rightElbow',   label:'Drive Arm Elbow',    min:85,  max:110, side:'R' },
    { key:'leftElbow',    label:'Drive Arm Elbow',    min:85,  max:110, side:'L' },
    { key:'rightKnee',    label:'Drive Knee',         min:100, max:150, side:'R' },
    { key:'leftKnee',     label:'Recovery Knee',      min:120, max:165, side:'L' },
    { key:'hipRotation',  label:'Hip Extension',      min:20,  max:55,  side:'—' },
    { key:'shoulderTilt', label:'Forward Lean',       min:5,   max:20,  side:'—' },
  ],
  'Sitting Volleyball': [
    { key:'rightElbow',   label:'Spike Arm Elbow',    min:90,  max:160, side:'R' },
    { key:'leftElbow',    label:'Support Arm',        min:100, max:155, side:'L' },
    { key:'hipRotation',  label:'Trunk Rotation',     min:15,  max:50,  side:'—' },
    { key:'shoulderTilt', label:'Shoulder Rotation',  min:10,  max:35,  side:'—' },
    { key:'rightKnee',    label:'Sit Position (R)',   min:75,  max:115, side:'R' },
    { key:'leftKnee',     label:'Sit Position (L)',   min:75,  max:115, side:'L' },
  ],
  'Para-Badminton': [
    { key:'rightElbow',   label:'Racket Elbow',       min:95, max:155, side:'R' },
    { key:'leftElbow',    label:'Balance Arm',        min:85, max:140, side:'L' },
    { key:'hipRotation',  label:'Hip Rotation',       min:20, max:55,  side:'—' },
    { key:'shoulderTilt', label:'Trunk Tilt',         min:5,  max:22,  side:'—' },
    { key:'rightKnee',    label:'Support Knee',       min:110, max:165, side:'R' },
    { key:'leftKnee',     label:'Pivot Knee',         min:115, max:165, side:'L' },
  ],
  'Para-Swimming': [
    { key:'rightElbow',   label:'Pull-Phase Elbow',   min:90, max:140, side:'R' },
    { key:'leftElbow',    label:'Recovery Elbow',     min:85, max:145, side:'L' },
    { key:'hipRotation',  label:'Body Roll',          min:25, max:55,  side:'—' },
    { key:'shoulderTilt', label:'Shoulder Entry',     min:10, max:30,  side:'—' },
    { key:'rightKnee',    label:'Kick Amplitude (R)', min:155, max:175, side:'R' },
    { key:'leftKnee',     label:'Kick Amplitude (L)', min:155, max:175, side:'L' },
  ],
  'Boccia': [
    { key:'rightElbow',   label:'Throwing Elbow',     min:80, max:160, side:'R' },
    { key:'leftElbow',    label:'Support Arm',        min:85, max:150, side:'L' },
    { key:'hipRotation',  label:'Trunk Rotation',     min:10, max:45,  side:'—' },
    { key:'shoulderTilt', label:'Release Angle',      min:0,  max:30,  side:'—' },
    { key:'rightKnee',    label:'Seat Position (R)',  min:70, max:110, side:'R' },
    { key:'leftKnee',     label:'Seat Position (L)',  min:70, max:110, side:'L' },
  ],
  'Blind Cricket': [
    // Similar to cricket but coach focuses on consistency rather than visual tracking cues
    { key:'rightElbow',   label:'Bat-Arm Elbow',      min:80, max:138, side:'R' },
    { key:'leftElbow',    label:'Front-Arm Elbow',    min:78, max:133, side:'L' },
    { key:'rightKnee',    label:'Back Knee',          min:108, max:158, side:'R' },
    { key:'leftKnee',     label:'Front Knee',         min:120, max:168, side:'L' },
    { key:'hipRotation',  label:'Hip Rotation',       min:22, max:65,  side:'—' },
    { key:'shoulderTilt', label:'Sound-Track Align',  min:0,  max:15,  side:'—' },
  ],
  'Goalball': [
    { key:'rightElbow',   label:'Throwing Elbow',     min:85, max:175, side:'R' },
    { key:'leftElbow',    label:'Balance Arm',        min:80, max:165, side:'L' },
    { key:'rightKnee',    label:'Throwing Knee',      min:100, max:165, side:'R' },
    { key:'leftKnee',     label:'Plant Leg Knee',     min:120, max:170, side:'L' },
    { key:'hipRotation',  label:'Hip Drive',          min:20, max:60,  side:'—' },
    { key:'shoulderTilt', label:'Release Lean',       min:10, max:35,  side:'—' },
  ],
};
// Fallbacks
['Hockey','Athletics','Swimming'].forEach(s => { IDEAL_ANGLES[s] = IDEAL_ANGLES.Cricket; });

/* MediaPipe landmark indices */
const LM = {
  LEFT_SHOULDER:11, LEFT_ELBOW:13, LEFT_WRIST:15,
  RIGHT_SHOULDER:12, RIGHT_ELBOW:14, RIGHT_WRIST:16,
  LEFT_HIP:23, LEFT_KNEE:25, LEFT_ANKLE:27,
  RIGHT_HIP:24, RIGHT_KNEE:26, RIGHT_ANKLE:28,
};

/* ════════════════════════════════════════
   PARA DATA
════════════════════════════════════════ */
const PARA_GUIDE = {
  'Physical Impairment': {
    summary: 'Vinetra adapts joint angle benchmarks to account for prosthetics, limb differences, and mobility impairments. Drills are selected to avoid exercises requiring the affected limb.',
    keyPoints: ['Angle benchmarks calibrated for your specific sport class','Drills modified to work with or without assistive devices','Strength focus on compensatory muscle groups','Rest and compression protocols for residual limbs'],
    pathway: 'T/F Classification (Track/Field) → State Para Championships → National Para Games → Paralympic Trials → Paris/LA Games',
    classificationNote: 'Classes T11-T64 cover track; F11-F64 for field. Your letter+number combination determines competition category and the angle benchmarks we use.',
  },
  'Visual Impairment': {
    summary: 'For visually impaired athletes, coaching emphasises proprioception, auditory cues, tactile feedback, and muscle memory over visual tracking.',
    keyPoints: ['Audio-cue based coaching language in AI responses','Guide runner / caller coordination drills','Tactile ball markers for cricket and goalball','Spatial awareness and boundary orientation exercises'],
    pathway: 'B1/B2/B3 Classification → State Blind Games → National Blind Sports Association → IPC Trials',
    classificationNote: 'B1 = totally blind, B2 = light perception only, B3 = some functional vision. Each has separate competition categories.',
  },
  'Hearing Impairment': {
    summary: 'Deaf and hard-of-hearing athletes compete in Deaflympics alongside standard para events. Coaching adapts to visual communication and eliminating audio-dependent cues.',
    keyPoints: ['Visual signals replace whistle/audio cues in drill descriptions','Sign language compatible coaching format','Vibration feedback training for rhythm-based sports','Strong focus on visual reaction time'],
    pathway: 'State Deaf Sports Association → National Deaf Games → Deaflympics Trials → International Deaflympics',
    classificationNote: 'Minimum 55dB hearing loss required for Deaflympic eligibility. No sub-classes — athletes compete together.',
  },
  'Intellectual Disability': {
    summary: 'Athletes with intellectual disabilities compete in Special Olympics, INAS events, and Paralympic IQ categories. Coaching focuses on simplified cue systems and repetitive drill structures.',
    keyPoints: ['Simple 1-2 step drill instructions','High repetition low complexity training blocks','Positive reinforcement and milestone tracking','Routine-based training schedules'],
    pathway: 'Special Olympics State → Special Olympics National → INAS World Championships → Paralympic IQ Classes',
    classificationNote: 'II1 class covers athletes with intellectual disability. Special Olympics has open participation with no minimum classification.',
  },
};

const PARA_NUTRITION_NOTES = {
  'Physical Impairment': 'Wheelchair users have lower caloric needs due to reduced muscle mass below injury level — reduce calorie estimate by 15-20%. Increase protein to 2.0g/kg for residual limb health. Calcium and Vitamin D are critical for bone density. Watch for pressure sore risk — ensure adequate zinc and Vitamin C intake.',
  'Visual Impairment': 'Standard caloric needs apply. Prioritise foods rich in Vitamin A (carrots, sweet potato) to support remaining vision. Antioxidants (berries, leafy greens) protect retinal cells. Guide runners have higher caloric needs — adjust if training involves extended runs.',
  'Hearing Impairment': 'No major caloric adjustments needed. Standard sport nutrition applies. If using hearing aids, be aware that dehydration can affect their performance. Stay well hydrated, especially in hot climates.',
  'Intellectual Disability': 'Standard nutrition guidelines apply. Focus on simple meal prep and consistent routine. Avoid complex supplement protocols — prioritise whole food sources. Support from a family member or carer for meal planning is recommended.',
};

const PARA_RECOVERY_NOTES = {
  'Physical Impairment': 'Wheelchair athletes: 15-min pressure relief stretches after every session. Inspect residual limb/prosthetic socket for skin breakdown. Shoulder overuse is the primary injury risk — include rotator cuff exercises 3x/week. Cold compress on shoulder joints after upper-body sessions.',
  'Visual Impairment': 'Standard recovery applies. Ensure training area is clearly marked to prevent post-session navigation injuries. Use tactile/textured mats to delineate rest zones. Guide runner recovery is equally important — include their rest in your plan.',
  'Hearing Impairment': 'Recovery protocols are identical to hearing athletes. If swimming, monitor ear canal health closely — use ear plugs and dry thoroughly. Vestibular balance exercises (single-leg stands, balance boards) are especially beneficial.',
  'Intellectual Disability': 'Establish a fixed post-training recovery routine — same sequence every time. Use visual schedules if helpful. Rest is critical: overstimulation and under-recovery can impact behaviour and training motivation.',
};

/* ════════════════════════════════════════
   MOCK LEADERBOARD DATA (includes para)
════════════════════════════════════════ */
const LB_MOCK = [
  {name:'Rahul K.',sport:'Cricket',score:91,level:'Elite',isPara:false},
  {name:'Priya S.',sport:'Cricket',score:84,level:'Pro',isPara:false},
  {name:'Aryan M.',sport:'Cricket',score:79,level:'Pro',isPara:false},
  {name:'Sneha T.',sport:'Cricket',score:72,level:'Amateur',isPara:false},
  {name:'Dev R.',sport:'Cricket',score:65,level:'Amateur',isPara:false},
];
const LB_PARA_MOCK = [
  {name:'Deepa M.',sport:'Wheelchair Cricket',score:88,level:'Elite',isPara:true,paraCategory:'Physical Impairment',classification:'WC1'},
  {name:'Ravi K.',sport:'Para-Athletics',score:82,level:'Pro',isPara:true,paraCategory:'Physical Impairment',classification:'T54'},
  {name:'Anjali S.',sport:'Blind Cricket',score:76,level:'Pro',isPara:true,paraCategory:'Visual Impairment',classification:'B2'},
  {name:'Mohit D.',sport:'Boccia',score:70,level:'Amateur',isPara:true,paraCategory:'Physical Impairment',classification:'BC3'},
  {name:'Pooja R.',sport:'Sitting Volleyball',score:64,level:'Amateur',isPara:true,paraCategory:'Physical Impairment',classification:'VS1'},
];

/* ════════════════════════════════════════
   NEWS DATA (includes para section)
════════════════════════════════════════ */
const NEWS_DATA = [
  {type:'news',tag:'Breaking',title:'ICC Champions Trophy 2025 Final: India vs Pakistan Showdown',desc:'The highly anticipated final between arch-rivals India and Pakistan is set to take place in Dubai. Both teams have shown exceptional form throughout the tournament.',date:'Feb 22, 2026',source:'ESPN Cricinfo',link:'https://www.espncricinfo.com',featured:true},
  {type:'news',tag:'Cricket',title:'IPL 2026 Auction: Record-Breaking Bids Expected',desc:'The upcoming IPL mega auction promises to break all previous records with franchises looking to build winning squads for the new season.',date:'Feb 21, 2026',source:'BCCI',link:'https://www.iplt20.com'},
  {type:'news',tag:'Football',title:'FIFA Club World Cup 2025: Semi-Final Fixtures Announced',desc:'The expanded 32-team Club World Cup enters its knockout stages with exciting matchups featuring top clubs.',date:'Feb 20, 2026',source:'FIFA',link:'https://www.fifa.com'},
  {type:'news',tag:'Olympics',title:'LA 2028 Olympics: Cricket Added to Program',desc:'The IOC has confirmed the addition of cricket, squash, and flag football to the Los Angeles 2028 Games.',date:'Feb 19, 2026',source:'Olympics.com',link:'https://olympics.com'},
  {type:'events',tag:'Event',title:'Khelo India Youth Games 2026 - National Sports Festival',desc:'India\'s biggest youth sports event featuring 25+ disciplines. Athletes aged 14-21 can compete at state and national levels.',date:'Mar 15-25, 2026',source:'Sports Authority of India',link:'https://kheloindia.gov.in',hasApply:true},
  {type:'events',tag:'Event',title:'Asian Games 2026 - Aichi-Nagoya, Japan',desc:'The 20th edition of the Asian Games features over 40 sports. Qualification trials happening across all Asian nations.',date:'Sep 19 - Oct 4, 2026',source:'Olympic Council of Asia',link:'https://www.ocasia.org',hasApply:true},
  {type:'opportunities',tag:'Opportunity',title:'TOPS Scheme - Olympic Athlete Support Program',desc:'Elite athletes can apply for Target Olympic Podium Scheme. Funding up to ₹10 lakhs annually for training, equipment, and international exposure.',date:'Rolling Applications',source:'Ministry of Sports',link:'https://topscheme.gov.in',hasApply:true},
  {type:'opportunities',tag:'Opportunity',title:'Cricket Academy Trials - Delhi Cricket Association',desc:'Open trials for U-19 and Senior state teams. All equipment provided. Selected players get monthly allowance and coaching.',date:'Mar 5-7, 2026',source:'DDCA',link:'https://www.ddcacricket.com',hasApply:true},
  {type:'opportunities',tag:'Opportunity',title:'Sports Scholarship - Reliance Foundation',desc:'Full scholarships for talented athletes aged 12-21. Covers training, education, accommodation, and monthly stipend.',date:'Apply by Apr 1, 2026',source:'Reliance Foundation',link:'https://www.reliancefoundation.org',hasApply:true},
  // ── PARA NEWS ──
  {type:'para',tag:'Para',title:'Paralympic Committee of India: 2026 Selection Trials Open',desc:'PCI announces trials for Asian Para Games 2026 across all 10 eligible sports including wheelchair cricket, para-athletics, and boccia. Open to all classified athletes.',date:'Feb 20, 2026',source:'Paralympic Committee of India',link:'https://www.paralympic.in',featured:true,hasApply:true,paraApply:true},
  {type:'para',tag:'Para',title:'Khelo India Para Games 2026: Registration Open',desc:'India\'s first standalone para-sports championship under the Khelo India umbrella. Events across 12 para sports. State teams eligible for national funding.',date:'Apr 10-18, 2026',source:'Sports Authority of India',link:'https://kheloindia.gov.in',hasApply:true,paraApply:true},
  {type:'para',tag:'Para',title:'Deepa Malik Foundation: Para Coaching Camps Nationwide',desc:'Free residential coaching camps across 15 cities for athletes with physical disabilities. Includes biomechanics testing, strength conditioning, and classification support.',date:'Mar 1 - Apr 30, 2026',source:'Deepa Malik Foundation',link:'https://www.deepamalikfoundation.org',hasApply:true,paraApply:true},
  {type:'para',tag:'Para',title:'Paralympic Scholarship: JSW Sports Foundation',desc:'JSW Sports Foundation opens applications for their Para Athlete Excellence Programme. Covers training, equipment (including wheelchairs and prosthetics), and international travel.',date:'Apply by Mar 15, 2026',source:'JSW Sports Foundation',link:'https://www.jswsports.com/para',hasApply:true,paraApply:true},
  {type:'para',tag:'Para',title:'National Wheelchair Cricket League 2026: Teams Recruiting',desc:'Franchise-based wheelchair cricket league launching this year. 8 city teams looking for players across all WC1/WC2 classifications. Trials in Mumbai, Delhi, Bengaluru.',date:'Trials: Feb 28, 2026',source:'Cricket Association for the Blind & Wheel',link:'https://www.google.com/search?q=wheelchair+cricket+india+2026',hasApply:true,paraApply:true},
  {type:'para',tag:'Para',title:'Prosthetics & Assistive Tech Subsidy: Revised Policy 2026',desc:'Government of India revises the ADIP scheme — athletes can now claim up to ₹25,000 for sports-specific prosthetics and ₹50,000 for competition wheelchairs.',date:'Feb 15, 2026',source:'Ministry of Social Justice & Empowerment',link:'https://socialjustice.nic.in'},
];

/* ════════════════════════════════════════
   EQUIPMENT DATA (includes para gear)
════════════════════════════════════════ */
const EQUIPMENT = [
  {name:'SG Cricket Bat - English Willow',price:'₹2,999–₹15,000',type:'online',icon:'🏏',link:'https://www.amazon.in/s?k=SG+english+willow+cricket+bat',category:'Cricket'},
  {name:'SS Ton Cricket Bat',price:'₹3,500–₹25,000',type:'online',icon:'🏏',link:'https://www.amazon.in/s?k=SS+Ton+cricket+bat',category:'Cricket'},
  {name:'SG Batting Gloves',price:'₹599–₹2,500',type:'online',icon:'🧤',link:'https://www.amazon.in/s?k=SG+batting+gloves',category:'Cricket'},
  {name:'Cricket Batting Pads',price:'₹899–₹4,000',type:'online',icon:'🦵',link:'https://www.amazon.in/s?k=cricket+batting+pads+SG',category:'Cricket'},
  {name:'Cricket Helmet - Masuri/SG',price:'₹1,200–₹5,000',type:'online',icon:'⛑️',link:'https://www.amazon.in/s?k=cricket+helmet+masuri',category:'Cricket'},
  {name:'Resistance Bands Set',price:'₹299–₹999',type:'online',icon:'💪',link:'https://www.amazon.in/s?k=resistance+bands+set',category:'Fitness'},
  {name:'Foam Roller',price:'₹499–₹1,500',type:'online',icon:'🧘',link:'https://www.amazon.in/s?k=foam+roller+for+muscles',category:'Fitness'},
  {name:'Agility Ladder',price:'₹399–₹1,200',type:'online',icon:'🪜',link:'https://www.amazon.in/s?k=agility+ladder+training',category:'Fitness'},
  {name:'Whey Protein - Optimum Nutrition',price:'₹2,500–₹5,500',type:'online',icon:'🥛',link:'https://www.amazon.in/s?k=optimum+nutrition+whey+protein',category:'Nutrition'},
  {name:'BCAA Supplements',price:'₹899–₹2,000',type:'online',icon:'💊',link:'https://www.amazon.in/s?k=BCAA+supplements',category:'Nutrition'},
  {name:'Cricket Spikes - Adidas/Nike',price:'₹3,000–₹12,000',type:'online',icon:'👟',link:'https://www.amazon.in/s?k=cricket+spike+shoes+adidas',category:'Footwear'},
  {name:'Training Shoes - Decathlon',price:'₹1,499–₹3,500',type:'online',icon:'👟',link:'https://www.decathlon.in/search?Ntt=training+shoes',category:'Footwear'},
  {name:'Fitness Band - Mi/Boat',price:'₹1,500–₹4,000',type:'online',icon:'⌚',link:'https://www.amazon.in/s?k=mi+band+fitness+tracker',category:'Wearables'},
  {name:'Smart Watch - Fire-Boltt',price:'₹1,999–₹5,000',type:'online',icon:'⌚',link:'https://www.amazon.in/s?k=fire+boltt+smartwatch',category:'Wearables'},
  {name:'Decathlon - All India Stores',price:'Sports equipment',type:'offline',icon:'🏬',link:'https://www.decathlon.in/store-finder',category:'Store'},
  {name:'National Cricket Academy',price:'Elite training',type:'offline',icon:'🎓',link:'https://www.google.com/maps/search/national+cricket+academy+bangalore',category:'Academy'},
  // ── PARA EQUIPMENT ──
  {name:'Sports Wheelchair - Quickie / TiLite',price:'₹45,000–₹1,50,000',type:'para',icon:'♿',link:'https://www.amazon.in/s?k=sports+wheelchair+lightweight',category:'Para Mobility'},
  {name:'Running Blade Prosthetic - Ossur Flex-Foot',price:'Contact provider',type:'para',icon:'🦾',link:'https://www.ossur.com/en-in/prosthetics/feet/blade',category:'Para Mobility'},
  {name:'Wheelchair Batting Gloves (Padded Grip)',price:'₹799–₹2,200',type:'para',icon:'🧤',link:'https://www.amazon.in/s?k=wheelchair+batting+gloves',category:'Para Cricket'},
  {name:'Para Cricket Ball (Bell Ball)',price:'₹350–₹800',type:'para',icon:'🏏',link:'https://www.amazon.in/s?k=bell+cricket+ball+blind',category:'Para Cricket'},
  {name:'Boccia Balls Set (BC1-BC4)',price:'₹4,500–₹12,000',type:'para',icon:'🎯',link:'https://www.amazon.in/s?k=boccia+ball+set',category:'Boccia'},
  {name:'Sitting Volleyball (Soft Touch)',price:'₹1,200–₹3,500',type:'para',icon:'🏐',link:'https://www.amazon.in/s?k=sitting+volleyball',category:'Para Volleyball'},
  {name:'Goalball (Bell Inside)',price:'₹2,500–₹6,000',type:'para',icon:'⚽',link:'https://www.amazon.in/s?k=goalball+blind',category:'Goalball'},
  {name:'Eyeshades (Goalball / Blind Cricket)',price:'₹500–₹1,500',type:'para',icon:'🕶️',link:'https://www.amazon.in/s?k=sports+eyeshade+blindfold',category:'Para Visual'},
  {name:'Wheelchair Gloves (Anti-Blister)',price:'₹399–₹1,200',type:'para',icon:'🧤',link:'https://www.amazon.in/s?k=wheelchair+sport+gloves',category:'Para Mobility'},
  {name:'Para-Athletics Throwing Frame',price:'₹8,000–₹25,000',type:'para',icon:'🏟️',link:'https://www.google.com/search?q=para+athletics+throwing+frame+india',category:'Para Athletics'},
  {name:'SAI ADIP Scheme - Subsidy Application',price:'Up to ₹25,000 subsidy',type:'para',icon:'🏛️',link:'https://socialjustice.nic.in/adip',category:'Para Subsidy'},
  {name:'Decathlon Para Sports Section',price:'Adaptive gear',type:'offline',icon:'🏬',link:'https://www.decathlon.in/store-finder',category:'Store'},
];

/* ════════════════════════════════════════
   MENTOR CONNECT DATA
════════════════════════════════════════ */
const MENTOR_PROS = [
  {name:'Anil Sharma',sport:'Cricket',role:'Elite Match Referee',price:'₹1,499 / 30 min',mode:'Video call',rating:4.9,slotsToday:3,isOnline:true,expYears:15,creds:'ICC Level-3 · Ranji Trophy'},
  {name:'Priya Menon',sport:'Cricket',role:'Batting Technique Judge',price:'₹1,199 / 30 min',mode:'Video + clips',rating:4.8,slotsToday:2,isOnline:true,expYears:10,creds:'Ex-India A · NCA Coach'},
  {name:'Rahul Desai',sport:'Strength & Conditioning',role:'Load Management Mentor',price:'₹999 / 30 min',mode:'Video call',rating:4.7,slotsToday:5,isOnline:false,expYears:12,creds:'CSCS · IPL S&C Coach'},
  {name:'Dr. Kavya Rao',sport:'Sports Medicine',role:'Injury Risk Judge',price:'₹1,799 / 45 min',mode:'Video + reports',rating:4.9,slotsToday:1,isOnline:true,expYears:11,creds:'MD Sports Med · BCCI Panel'}
];

const MENTOR_REQUESTS = [
  {athlete:'Rahul K.',sport:'Cricket',goal:'Fix head position & backlift',message:'Can we review my last 3 net sessions? I keep falling over on drives.',status:'pending',timeLabel:'Today · 7:30 PM'},
  {athlete:'Sneha T.',sport:'Cricket',goal:'Match temperament',message:'Need help planning pre-match routine for night games.',status:'confirmed',timeLabel:'Tomorrow · 6:00 PM'}
];

const MENTOR_PLAYERS = [
  {athlete:'Priya S.',sport:'Cricket',sessions:12,avgScore:82,consistency:78,risk:'low'},
  {athlete:'Aryan M.',sport:'Cricket',sessions:9,avgScore:75,consistency:62,risk:'med'},
  {athlete:'Dev R.',sport:'Cricket',sessions:5,avgScore:68,consistency:48,risk:'high'}
];

/* ════════════════════════════════════════
   THEME
════════════════════════════════════════ */
function toggleTheme() {
  const html = document.documentElement;
  const sun = document.getElementById('theme-icon-sun');
  const moon = document.getElementById('theme-icon-moon');
  if (html.getAttribute('data-theme') === 'light') {
    html.removeAttribute('data-theme'); state.theme = 'dark';
    sun.style.display = 'none'; moon.style.display = 'block'; toast('Dark mode 🌙');
  } else {
    html.setAttribute('data-theme', 'light'); state.theme = 'light';
    sun.style.display = 'block'; moon.style.display = 'none'; toast('Light mode ☀️');
  }
  saveState();
}
function applyTheme() {
  const html = document.documentElement;
  const sun = document.getElementById('theme-icon-sun');
  const moon = document.getElementById('theme-icon-moon');
  if (state.theme === 'light') { html.setAttribute('data-theme','light'); if(sun)sun.style.display='block'; if(moon)moon.style.display='none'; }
  else { html.removeAttribute('data-theme'); if(sun)sun.style.display='none'; if(moon)moon.style.display='block'; }
}

/* ════════════════════════════════════════
   INIT
════════════════════════════════════════ */
function init() {
  const saved = localStorage.getItem('vinetra_v4');
  if (saved) {
    state = { ...state, ...JSON.parse(saved) };
    document.getElementById('onboarding').classList.add('hidden');
    renderDashboard(); renderNutrition(); renderRecovery(); renderDrills();
    updateProfileBtn(); updateSportPill(); applyTheme();
    renderQuickChips(); renderParaGuide();
    applyParaUI();
  }
  renderMarket('online'); renderLeaderboard('week'); renderNews('news');
}
function saveState() { localStorage.setItem('vinetra_v4', JSON.stringify(state)); }
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

/* ════════════════════════════════════════
   PARA UI HELPERS
════════════════════════════════════════ */
function isParaSport(sport) { return PARA_SPORTS.includes(sport); }

function applyParaUI() {
  const isPara = state.isParaAthlete || isParaSport(state.sport);
  // Dashboard banner
  const banner = document.getElementById('para-dashboard-banner');
  if (banner) banner.style.display = isPara ? 'block' : 'none';
  if (isPara && state.paraCategory) {
    const badge = document.getElementById('para-category-badge');
    const infoText = document.getElementById('para-info-text');
    if (badge) badge.textContent = '♿ ' + state.paraCategory + (state.paraClassification ? ' · ' + state.paraClassification : '');
    if (infoText) infoText.textContent = 'Coaching, angle benchmarks and drills are adapted for your classification.';
  }
  // Sport pill
  const pill = document.getElementById('sport-pill');
  const profileBtn = document.getElementById('profile-btn');
  if (pill) { pill.classList.toggle('para-mode', isPara); }
  if (profileBtn) { profileBtn.classList.toggle('para-mode', isPara); }
  // Coach tab
  const paraTab = document.getElementById('ctab-para');
  if (paraTab) paraTab.style.display = isPara ? 'inline-block' : 'none';
  // Analyze notice
  const paraNotice = document.getElementById('para-angle-notice');
  if (paraNotice) paraNotice.style.display = isPara ? 'block' : 'none';
  // Para nutrition/recovery cards
  const paraNutCard = document.getElementById('para-nutrition-card');
  const paraRecCard = document.getElementById('para-recovery-card');
  if (paraNutCard) paraNutCard.style.display = isPara ? 'block' : 'none';
  if (paraRecCard) paraRecCard.style.display = isPara ? 'block' : 'none';
}

/* ════════════════════════════════════════
   ONBOARDING
════════════════════════════════════════ */
function selectOption(field, value, el) {
  el.parentElement.querySelectorAll('.option-card').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected'); state[field] = value;
}
function selectSport(sport, el) {
  document.querySelectorAll('.sport-card').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected'); state.sport = sport;
  if (isParaSport(sport)) {
    state.isParaAthlete = true;
    toast('♿ Para sport selected — adaptive coaching enabled');
  }
}
function selectGoal(goal, el) {
  document.querySelectorAll('.goal-card').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected'); state.goal = goal;
}
function selectParaCategory(category, el) {
  document.querySelectorAll('.para-card').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected');
  state.paraCategory = category;
  state.isParaAthlete = true;
  document.getElementById('classification-field').classList.add('show');
}
function skipParaStep() {
  state.isParaAthlete = false;
  state.paraCategory = '';
  state.paraClassification = '';
  state.paraEquipment = '';
  document.querySelectorAll('.para-card').forEach(c => c.classList.remove('selected'));
  document.getElementById('classification-field').classList.remove('show');
  nextStep(4);
}
function updateProgress() {
  for (let i = 1; i <= 5; i++) {
    const p = document.getElementById('prog-' + i);
    if (!p) continue;
    p.classList.remove('active','done');
    if (i < obStep) p.classList.add('done');
    else if (i === obStep) p.classList.add('active');
  }
}
function showStep(step) {
  document.querySelectorAll('.ob-step').forEach(s => s.classList.remove('active'));
  document.getElementById('ob-step-' + step).classList.add('active');
  obStep = step; updateProgress();
}
function nextStep(current) {
  if (current === 1) {
    const name = document.getElementById('ob-name').value.trim();
    if (!name) { toast('Please enter your name'); return; }
    state.name = name; state.age = document.getElementById('ob-age').value || '';
    state.weight = parseFloat(document.getElementById('ob-weight').value) || 65;
    state.height = parseFloat(document.getElementById('ob-height').value) || 175;
  }
  if (current === 2) {
    state.trainingExperience = document.getElementById('ob-experience').value;
    state.injuries = document.getElementById('ob-injuries').value.trim();
  }
  if (current === 3) { state.skill = document.getElementById('ob-skill').value; }
  if (current === 4) {
    // Save para fields if filled
    const classEl = document.getElementById('ob-classification');
    const equipEl = document.getElementById('ob-equipment');
    if (classEl) state.paraClassification = classEl.value.trim();
    if (equipEl) state.paraEquipment = equipEl.value.trim();
  }
  showStep(current + 1);
}
function prevStep(current) { showStep(current - 1); }
function completeOnboarding() {
  const key = document.getElementById('ob-groq-key').value.trim();
  if (key) state.groqKey = key;
  saveState();
  document.getElementById('onboarding').classList.add('hidden');
  renderDashboard(); renderNutrition(); renderRecovery(); renderDrills();
  updateProfileBtn(); updateSportPill(); renderQuickChips(); renderParaGuide(); applyParaUI();
  const paraMsg = state.isParaAthlete ? ' ♿ Para coaching is active.' : '';
  toast('Welcome, ' + state.name + ' ' + (SPORT_ICONS[state.sport] || '🎯') + paraMsg);
}

/* ════════════════════════════════════════
   PROFILE
════════════════════════════════════════ */
function updateSportPill() {
  const pill = document.getElementById('sport-pill');
  if (pill) pill.textContent = (SPORT_ICONS[state.sport] || '🎯') + ' ' + state.sport;
}
function openProfile() {
  ['name','age','weight','height'].forEach(f => document.getElementById('pr-'+f).value = state[f] || '');
  document.getElementById('pr-bodyType').value = state.bodyType || 'Average';
  document.getElementById('pr-fitnessLevel').value = state.fitnessLevel || 'Moderate';
  document.getElementById('pr-sport').value = state.sport || 'Cricket';
  document.getElementById('pr-skill').value = state.skill;
  document.getElementById('pr-goal').value = state.goal || 'technique';
  document.getElementById('pr-groq-key').value = state.groqKey || '';
  document.getElementById('pr-paraCategory').value = state.paraCategory || '';
  document.getElementById('pr-classification').value = state.paraClassification || '';
  document.getElementById('pr-paraEquipment').value = state.paraEquipment || '';
  document.getElementById('profile-overlay').classList.remove('hidden');
}
function closeProfile() { document.getElementById('profile-overlay').classList.add('hidden'); }
function updateProfile() {
  state.name = document.getElementById('pr-name').value.trim() || state.name;
  state.age = document.getElementById('pr-age').value || state.age;
  state.weight = parseFloat(document.getElementById('pr-weight').value) || state.weight;
  state.height = parseFloat(document.getElementById('pr-height').value) || state.height;
  state.bodyType = document.getElementById('pr-bodyType').value;
  state.fitnessLevel = document.getElementById('pr-fitnessLevel').value;
  state.sport = document.getElementById('pr-sport').value;
  state.skill = document.getElementById('pr-skill').value;
  state.goal = document.getElementById('pr-goal').value;
  state.paraCategory = document.getElementById('pr-paraCategory').value;
  state.paraClassification = document.getElementById('pr-classification').value.trim();
  state.paraEquipment = document.getElementById('pr-paraEquipment').value.trim();
  state.isParaAthlete = !!state.paraCategory || isParaSport(state.sport);
  const key = document.getElementById('pr-groq-key').value.trim();
  if (key) state.groqKey = key;
  saveState(); closeProfile(); renderDashboard(); renderNutrition(); renderRecovery(); renderDrills();
  updateProfileBtn(); updateSportPill(); renderQuickChips(); renderParaGuide(); applyParaUI();
  toast('Profile updated ✓');
}
function updateProfileBtn() {
  const btn = document.getElementById('profile-btn');
  btn.textContent = state.name ? state.name.charAt(0).toUpperCase() : 'A';
}
function resetApp() {
  if (confirm('Reset all data?')) { localStorage.removeItem('vinetra_v4'); location.reload(); }
}

/* ════════════════════════════════════════
   NAVIGATION
════════════════════════════════════════ */
function switchScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('screen-' + id).classList.add('active');
  const navEl = document.getElementById('nav-' + id);
  if (navEl) navEl.classList.add('active');
  if (id === 'coach') checkApiKey();
  if (id === 'recovery' && typeof initRecoveryScreen === 'function') initRecoveryScreen();
}
function switchCoachTab(tab) {
  ['chat','nutrition','recovery','drills','mentor','para'].forEach(t => {
    const el = document.getElementById('tab-' + t);
    const btn = document.getElementById('ctab-' + t);
    if (el) el.style.display = (t === tab) ? 'block' : 'none';
    if (btn) btn.classList.toggle('active', t === tab);
  });
  if (tab === 'mentor') renderMentorConnect();
}

/* ════════════════════════════════════════
   MENTOR CONNECT
════════════════════════════════════════ */
function renderMentorConnect() {
  renderMentorAthletes();
  showMentorMode('athlete');
}
function showMentorMode(mode) {
  const athleteView = document.getElementById('mentor-athlete-view');
  const coachView = document.getElementById('mentor-coach-view');
  const btnAth = document.getElementById('mentor-mode-athlete');
  const btnCoach = document.getElementById('mentor-mode-coach');
  if (!athleteView || !coachView) return;
  const isAthlete = mode === 'athlete';
  athleteView.style.display = isAthlete ? 'block' : 'none';
  coachView.style.display = isAthlete ? 'none' : 'block';
  if (btnAth) btnAth.classList.toggle('active', isAthlete);
  if (btnCoach) btnCoach.classList.toggle('active', !isAthlete);
  if (!isAthlete) renderMentorCoaches();
}
function renderMentorAthletes() {
  const listEl = document.getElementById('mentor-athlete-list');
  if (!listEl) return;
  listEl.innerHTML = MENTOR_PROS.map(m => {
    const initials = (m.name || '').split(' ').filter(Boolean).map(p => p[0]).join('').slice(0,2).toUpperCase();
    const statusLabel = m.isOnline ? 'Online' : 'Offline';
    const slots = (m.slotsToday != null) ? `${m.slotsToday} slots today` : 'Limited slots';
    return `<div class="mentor-card">
      <div class="mentor-avatar">${initials || 'M'}</div>
      <div class="mentor-main">
        <div class="mentor-name">${escapeHtml(m.name)}</div>
        <div class="mentor-meta">${escapeHtml(m.role)} · ${escapeHtml(m.sport)}</div>
        <div class="mentor-row">
          <div class="mentor-status"><span class="mentor-dot ${m.isOnline?'online':''}"></span>${statusLabel} · ${slots}</div>
          <div class="mentor-price">${escapeHtml(m.price)}</div>
        </div>
        <div class="mentor-row" style="margin-top:6px;justify-content:space-between;">
          <div class="mentor-meta" style="text-transform:none;">${escapeHtml(m.mode)} · ${m.expYears||0} yrs · ${escapeHtml(m.creds||'')}</div>
          <button class="mentor-connect-btn" onclick="toast('Demo: connect with ${escapeHtml(m.name)}')">Connect call</button>
        </div>
      </div>
    </div>`;
  }).join('');
}
function renderMentorCoaches() {
  const reqEl = document.getElementById('mentor-requests');
  const playersEl = document.getElementById('mentor-players');
  if (reqEl) {
    reqEl.innerHTML = MENTOR_REQUESTS.map(r => {
      const statusClass = r.status === 'confirmed' ? 'confirmed' : 'pending';
      const statusLabel = r.status === 'confirmed' ? 'Confirmed' : 'Pending';
      return `<div class="mentor-request-card">
        <div class="mentor-req-header">
          <div>
            <div class="mentor-req-name">${escapeHtml(r.athlete)}</div>
            <div class="mentor-req-meta">${escapeHtml(r.sport)} · ${escapeHtml(r.goal||'')}</div>
          </div>
          <span class="mentor-status-pill ${statusClass}">${statusLabel}</span>
        </div>
        <div class="mentor-req-meta">${escapeHtml(r.timeLabel||'')}</div>
        <div class="mentor-req-body">${escapeHtml(r.message||'')}</div>
      </div>`;
    }).join('');
  }
  if (playersEl) {
    playersEl.innerHTML = MENTOR_PLAYERS.map(p => {
      const riskClass = p.risk === 'high' ? 'high' : p.risk === 'med' ? 'med' : 'low';
      const riskLabel = p.risk === 'high' ? 'High' : p.risk === 'med' ? 'Medium' : 'Low';
      const avg = Math.max(0, Math.min(100, p.avgScore||0));
      const cons = Math.max(0, Math.min(100, p.consistency||0));
      return `<div class="mentor-player-card" onclick="openMentorPlayer('${escapeJs(p.athlete)}')" title="Click to open detailed aspect progress">
        <div class="mentor-player-header">
          <div>
            <div class="mentor-player-name">${escapeHtml(p.athlete)}</div>
            <div class="mentor-player-meta">${escapeHtml(p.sport)} · ${p.sessions||0} sessions</div>
          </div>
          <div class="mentor-risk-pill ${riskClass}"><span>Risk</span><span>${riskLabel}</span></div>
        </div>
        <div class="mentor-metric-row">
          <div class="mentor-metric-label"><span>Avg form</span><span>${avg}/100</span></div>
          <div class="mentor-metric-bar"><div class="mentor-metric-fill" style="width:${avg}%;"></div></div>
        </div>
        <div class="mentor-metric-row">
          <div class="mentor-metric-label"><span>Consistency</span><span>${cons}%</span></div>
          <div class="mentor-metric-bar"><div class="mentor-metric-fill" style="width:${cons}%;"></div></div>
        </div>
        <div class="mentor-player-meta" style="margin-top:8px;">Click to view aspect progress →</div>
      </div>`;
    }).join('');
  }
}

let mpCurrent = null;
let mpAspectKey = 'balance';
const MP_ASPECTS = [
  { key: 'balance', label: 'Balance' },
  { key: 'footwork', label: 'Footwork' },
  { key: 'swing', label: 'Swing' },
  { key: 'follow', label: 'Follow Through' }
];

function escapeJs(s) {
  return String(s || '').replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/"/g,'\\"');
}

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function seededRand(seed) {
  // xorshift32
  let x = seed || 123456789;
  return function() {
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    return ((x >>> 0) / 4294967296);
  };
}
function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

function getMentorPlayerBase(name) {
  return MENTOR_PLAYERS.find(p => p.athlete === name) || null;
}

function getMentorHistory(name) {
  const base = getMentorPlayerBase(name);
  const seed = hashSeed(name + '::vinetra');
  const rnd = seededRand(seed);
  const points = Math.max(6, Math.min(14, base?.sessions || 10));
  const start = clamp((base?.avgScore || 70) - 10 + Math.floor(rnd()*6), 35, 90);
  const trend = (rnd() - 0.35) * 12; // slight upward bias
  const keys = ['balance','footwork','swing','follow'];
  const hist = {};
  keys.forEach(k => hist[k] = []);
  for (let i = 0; i < points; i++) {
    const t = i / Math.max(1, points - 1);
    const noise = (rnd() - 0.5) * 10;
    const baseVal = clamp(start + trend * t + noise, 25, 97);
    hist.balance.push(clamp(baseVal + (rnd()-0.5)*6, 20, 100));
    hist.footwork.push(clamp(baseVal + (rnd()-0.5)*6, 20, 100));
    hist.swing.push(clamp(baseVal + (rnd()-0.5)*6, 20, 100));
    hist.follow.push(clamp(baseVal + (rnd()-0.5)*6, 20, 100));
  }
  return { hist, points };
}

function openMentorPlayer(name) {
  mpCurrent = name;
  mpAspectKey = 'balance';
  const overlay = document.getElementById('mentor-player-overlay');
  if (!overlay) return;
  overlay.classList.remove('hidden');
  renderMentorPlayerOverlay();
}
function closeMentorPlayer() {
  const overlay = document.getElementById('mentor-player-overlay');
  if (overlay) overlay.classList.add('hidden');
}

function renderMentorPlayerOverlay() {
  if (!mpCurrent) return;
  const base = getMentorPlayerBase(mpCurrent);
  const { hist, points } = getMentorHistory(mpCurrent);
  const mpName = document.getElementById('mp-name');
  const mpMeta = document.getElementById('mp-meta');
  if (mpName) mpName.textContent = mpCurrent;
  if (mpMeta) mpMeta.textContent = `${base?.sport || 'Sport'} · ${base?.sessions || points} sessions · Avg form ${base?.avgScore || '—'}/100`;

  const aspectsEl = document.getElementById('mp-aspects');
  if (aspectsEl) {
    aspectsEl.innerHTML = MP_ASPECTS.map(a => {
      const arr = hist[a.key] || [];
      const last = Math.round(arr[arr.length - 1] || 0);
      const prev = Math.round(arr[arr.length - 2] ?? arr[arr.length - 1] ?? 0);
      const delta = last - prev;
      const deltaClass = delta >= 0 ? 'up' : 'down';
      const active = a.key === mpAspectKey ? 'active' : '';
      const sign = delta >= 0 ? '+' : '';
      return `<div class="mp-aspect ${active}" onclick="selectMpAspect('${a.key}')">
        <div class="mp-aspect-top">
          <div class="mp-aspect-name">${a.label}</div>
          <div class="mp-aspect-delta ${deltaClass}">${sign}${delta} pts</div>
        </div>
        <div class="mentor-metric-bar"><div class="mentor-metric-fill" style="width:${clamp(last,0,100)}%;"></div></div>
      </div>`;
    }).join('');
  }

  renderMpSparkline(hist[mpAspectKey] || []);
  const left = document.getElementById('mp-trend-left');
  const right = document.getElementById('mp-trend-right');
  if (left) left.textContent = `Older · ${MP_ASPECTS.find(a=>a.key===mpAspectKey)?.label || 'Aspect'}`;
  if (right) right.textContent = `Latest · ${Math.round((hist[mpAspectKey]||[]).slice(-1)[0] || 0)}/100`;
}

function selectMpAspect(key) {
  mpAspectKey = key;
  renderMentorPlayerOverlay();
}

function renderMpSparkline(arr) {
  const line = document.getElementById('mp-line');
  if (!line) return;
  if (!arr || arr.length < 2) { line.setAttribute('points', ''); return; }
  const w = 300, h = 44, pad = 4;
  const min = Math.min(...arr), max = Math.max(...arr);
  const span = Math.max(1, max - min);
  const pts = arr.map((v, i) => {
    const x = (i / (arr.length - 1)) * (w - pad*2) + pad;
    const y = (1 - ((v - min) / span)) * (h - pad*2) + pad;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  line.setAttribute('points', pts);
}

/* ════════════════════════════════════════
   RECOVERY TAB
════════════════════════════════════════ */
const RECOVERY_LOGS_KEY = 'vinetra_recovery_logs';

function initRecoveryScreen() {
  const dateInp = document.getElementById('rec-log-date');
  if (dateInp) {
    const today = new Date().toISOString().slice(0, 10);
    dateInp.value = today;
  }
  renderRecoveryProgress();
  if (state.recoveryPlan) {
    document.getElementById('rec-plan-wrap').classList.add('show');
    renderRecoveryPlanCards();
  }
}

function generateRecoveryPlan() {
  if (!state.groqKey) { toast('Add your Groq API key in Profile first 🔑'); return; }
  const injuryType = document.getElementById('rec-injury-type').value.trim();
  if (!injuryType) { toast('Please describe the injury type'); return; }
  const severity = document.getElementById('rec-severity').value;
  const daysSince = document.getElementById('rec-days-since').value.trim();
  const preexisting = document.getElementById('rec-preexisting').value.trim();
  const context = document.getElementById('rec-context').value.trim();
  const btn = document.getElementById('rec-generate-btn');
  const statusEl = document.getElementById('rec-generate-status');
  btn.disabled = true;
  statusEl.style.display = 'block';
  statusEl.textContent = 'Generating recovery plan…';
  const userPrompt = `Injury: ${injuryType}. Severity: ${severity}. Days since injury: ${daysSince || 'not specified'}. Pre-existing: ${preexisting || 'none'}. Context: ${context || 'none'}.`;
  const systemPrompt = `You are an expert sports physiotherapist and recovery coach. Generate a structured recovery plan. Reply with ONLY a valid JSON object (no markdown, no extra text) with this exact structure:
{
  "mindpoints": ["point1", "point2", "point3", "point4", "point5"],
  "isChronic": false,
  "timeline": [
    { "phaseName": "Phase 1 name", "duration": "e.g. 1-2 weeks", "description": "what to do" },
    { "phaseName": "Phase 2 name", "duration": "duration", "description": "what to do" },
    { "phaseName": "Phase 3 name", "duration": "duration", "description": "what to do" }
  ],
  "exercises": [
    { "phase": "Phase 1", "name": "Exercise name", "sets": "2", "reps": "10", "frequency": "daily", "duration": "30 sec", "caution": "optional warning" }
  ],
  "diet": {
    "calories": "e.g. 2200 kcal",
    "protein": "e.g. 120g",
    "eat": ["food1", "food2", "..."],
    "avoid": ["food1", "..."],
    "mealPlan": "Brief daily meal plan text or list",
    "hydration": "Hydration advice",
    "supplements": ["supplement1", "supplement2"]
  }
}
mindpoints: 5 key things to keep in mind (rest cues, warning signs, when to see a doctor, etc.). For chronic injuries set isChronic true and add a management-focused timeline. exercises: include sets, reps, frequency, duration, and caution notes; group by phase.`;
  fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + state.groqKey },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }],
      max_tokens: 2400,
      temperature: 0.4
    })
  })
    .then(res => res.json())
    .then(data => {
      btn.disabled = false;
      statusEl.style.display = 'none';
      const raw = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      if (!raw) { toast('No response from API'); return; }
      const parsed = parseRecoveryPlanResponse(raw);
      if (parsed) {
        state.recoveryPlan = parsed;
        saveState();
        document.getElementById('rec-plan-wrap').classList.add('show');
        renderRecoveryPlanCards();
        toast('Recovery plan generated ✓');
      } else {
        statusEl.style.display = 'block';
        statusEl.textContent = 'Could not parse plan. Try again or check response.';
        toast('Parse error — try again');
      }
    })
    .catch(err => {
      btn.disabled = false;
      statusEl.style.display = 'block';
      statusEl.textContent = 'Error: ' + (err.message || 'Network error');
      toast('API error — check key & connection');
    });
}

function parseRecoveryPlanResponse(raw) {
  let str = raw.trim();
  const codeMatch = str.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeMatch) str = codeMatch[1].trim();
  try {
    return JSON.parse(str);
  } catch (_) {
    return null;
  }
}

function renderRecoveryPlanCards() {
  const p = state.recoveryPlan;
  if (!p) return;
  const mindpointsEl = document.getElementById('rec-mindpoints');
  const timelineEl = document.getElementById('rec-timeline');
  const timelineChronicEl = document.getElementById('rec-timeline-chronic');
  const exercisesEl = document.getElementById('rec-exercises');
  const dietEl = document.getElementById('rec-diet');
  if (mindpointsEl) mindpointsEl.innerHTML = (p.mindpoints || []).map(m => `<div class="rec-mindpoint">${escapeHtml(m)}</div>`).join('');
  if (timelineChronicEl) timelineChronicEl.style.display = p.isChronic ? 'block' : 'none';
  if (timelineEl) timelineEl.innerHTML = (p.timeline || []).map(ph => `<div class="rec-phase ${p.isChronic ? 'management' : ''}"><div class="rec-phase-title">${escapeHtml(ph.phaseName)} · ${escapeHtml(ph.duration || '')}</div><div class="rec-phase-desc">${escapeHtml(ph.description || '')}</div></div>`).join('');
  if (exercisesEl) exercisesEl.innerHTML = (p.exercises || []).map(ex => `<div class="rec-exercise"><div class="rec-ex-name">${escapeHtml(ex.name)} <span class="tag">${escapeHtml(ex.phase || '')}</span></div><div class="rec-ex-meta">Sets: ${escapeHtml(ex.sets || '—')} · Reps: ${escapeHtml(ex.reps || '—')} · ${escapeHtml(ex.frequency || '')} · ${escapeHtml(ex.duration || '')}</div>${ex.caution ? `<div class="rec-ex-caution">⚠ ${escapeHtml(ex.caution)}</div>` : ''}</div>`).join('');
  const d = p.diet || {};
  if (dietEl) dietEl.innerHTML = `
    <div class="rec-diet-block"><div class="rec-diet-label">Daily calories & protein</div><div class="rec-diet-val">${escapeHtml(d.calories || '—')} · Protein: ${escapeHtml(d.protein || '—')}</div></div>
    <div class="rec-diet-block"><div class="rec-diet-label">Anti-inflammatory / eat</div><div class="rec-diet-val">${Array.isArray(d.eat) ? d.eat.join(', ') : (d.eat || '—')}</div></div>
    <div class="rec-diet-block"><div class="rec-diet-label">Avoid</div><div class="rec-diet-val">${Array.isArray(d.avoid) ? d.avoid.join(', ') : (d.avoid || '—')}</div></div>
    <div class="rec-diet-block"><div class="rec-diet-label">Meal plan</div><div class="rec-diet-val">${escapeHtml(d.mealPlan || '—')}</div></div>
    <div class="rec-diet-block"><div class="rec-diet-label">Hydration</div><div class="rec-diet-val">${escapeHtml(d.hydration || '—')}</div></div>
    <div class="rec-diet-block"><div class="rec-diet-label">Supplements</div><div class="rec-diet-val">${Array.isArray(d.supplements) ? d.supplements.join(', ') : (d.supplements || '—')}</div></div>
  `;
}

function escapeHtml(s) {
  if (s == null) return '';
  const div = document.createElement('div');
  div.textContent = s;
  return div.innerHTML;
}

function loadRecoveryLogs() {
  try {
    const raw = localStorage.getItem(RECOVERY_LOGS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (_) { return []; }
}

function saveRecoveryLogs(logs) {
  localStorage.setItem(RECOVERY_LOGS_KEY, JSON.stringify(logs));
}

function addRecoveryLog() {
  const dateEl = document.getElementById('rec-log-date');
  const painEl = document.getElementById('rec-log-pain');
  const exercisesEl = document.getElementById('rec-log-exercises');
  const notesEl = document.getElementById('rec-log-notes');
  const date = (dateEl && dateEl.value) || new Date().toISOString().slice(0, 10);
  const pain = Math.min(10, Math.max(1, parseInt(painEl && painEl.value, 10) || 5));
  const exercises = (exercisesEl && exercisesEl.value) || '';
  const notes = (notesEl && notesEl.value) || '';
  let logs = loadRecoveryLogs();
  const existing = logs.findIndex(l => l.date === date);
  if (existing >= 0) logs[existing] = { date, pain, exercises, notes };
  else logs.push({ date, pain, exercises, notes });
  logs.sort((a, b) => b.date.localeCompare(a.date));
  logs = logs.slice(0, 30);
  saveRecoveryLogs(logs);
  renderRecoveryProgress();
  if (painEl) painEl.value = '';
  if (exercisesEl) exercisesEl.value = '';
  if (notesEl) notesEl.value = '';
  toast('Log saved ✓');
}

function renderRecoveryProgress() {
  const listEl = document.getElementById('rec-log-list');
  if (!listEl) return;
  const logs = loadRecoveryLogs().slice(0, 30);
  if (logs.length === 0) { listEl.innerHTML = '<div style="font-size:0.82rem;color:var(--text-muted);">No logs yet. Add one above.</div>'; return; }
  listEl.innerHTML = logs.map(l => {
    const painClass = l.pain <= 3 ? 'pain-low' : l.pain <= 6 ? 'pain-mid' : 'pain-high';
    const detail = [l.exercises, l.notes].filter(Boolean).join(' · ') || '—';
    const dateLabel = l.date === new Date().toISOString().slice(0, 10) ? 'Today' : l.date;
    return `<div class="rec-progress-log"><div class="rec-log-date">${escapeHtml(dateLabel)}</div><div class="rec-log-pain ${painClass}">${l.pain}</div><div class="rec-log-detail">${escapeHtml(detail)}</div></div>`;
  }).join('');
}

/* ════════════════════════════════════════
   PARA GUIDE RENDER
════════════════════════════════════════ */
function renderParaGuide() {
  const cat = state.paraCategory;
  if (!cat || !PARA_GUIDE[cat]) return;
  const guide = PARA_GUIDE[cat];
  const content = document.getElementById('para-guide-content');
  const pathway = document.getElementById('para-pathway-content');
  const classGuide = document.getElementById('para-classification-guide');
  if (!content) return;
  content.innerHTML = `
    <div style="font-size:0.82rem;color:var(--text-dim);line-height:1.7;margin-bottom:12px;">${guide.summary}</div>
    ${guide.keyPoints.map(p => `<div class="recovery-row" style="border-color:var(--para-dim);margin-bottom:6px;"><div class="rec-num" style="background:var(--para-subtle);border-color:var(--para-dim);color:var(--para);">♿</div><div class="rec-desc">${p}</div></div>`).join('')}`;
  if (pathway) pathway.innerHTML = `<div style="font-size:0.82rem;color:var(--text-dim);line-height:1.8;">${guide.pathway.split('→').map((s,i,a) => `<span style="color:var(--text)">${s.trim()}</span>${i < a.length-1 ? ' <span style="color:var(--para)">→</span> ' : ''}`).join('')}</div>`;
  if (classGuide) classGuide.innerHTML = `<div style="font-size:0.82rem;color:var(--text-dim);line-height:1.7;">${guide.classificationNote}</div>${state.paraClassification ? `<div style="margin-top:10px;" class="para-badge-inline">Your class: ${state.paraClassification}</div>` : '<div style="font-size:0.75rem;color:var(--text-muted);margin-top:8px;">Add your classification in Profile to see sport-specific angle benchmarks.</div>'}`;
}

/* ════════════════════════════════════════
   QUICK CHIPS (sport-aware + para-aware)
════════════════════════════════════════ */
function renderQuickChips() {
  const el = document.getElementById('quick-chips');
  if (!el) return;
  const s = state.sport || 'Cricket';
  const isPara = state.isParaAthlete || isParaSport(s);
  const generalChips = [
    { label: 'Batting grip', q: `How do I improve my batting grip as a ${state.skill} player?` },
    { label: 'Match day nutrition', q: 'Give me a detailed pre-match nutrition plan for my sport.' },
    { label: 'Footwork drills', q: 'What footwork drills should I do to improve my movement?' },
    { label: 'Common mistakes', q: `What are the most common mistakes for ${state.skill} ${s} players?` },
    { label: 'Warmup routine', q: `Give me a 10-minute pre-training warmup routine for ${s}` },
  ];
  const paraChips = [
    { label: '♿ Para drills', q: `Give me 5 specific para drills for ${s} adapted for ${state.paraCategory || 'para athletes'} at ${state.skill} level` },
    { label: '♿ Classification', q: `Explain the Paralympic classification system for ${s} and what class ${state.paraClassification || 'athletes'} typically compete in` },
    { label: '♿ Pathway', q: `What is the pathway from grassroots to Paralympics for ${s} in India?` },
    { label: '♿ Equipment advice', q: `What equipment should a ${state.paraCategory || 'para'} athlete use for ${s}? Include brands available in India.` },
  ];
  const chips = isPara ? [...generalChips, ...paraChips] : generalChips;
  el.innerHTML = chips.map(c => `<div class="chip" onclick="quickAsk('${c.q.replace(/'/g,"\\'")}')"> ${c.label}</div>`).join('');
}

/* ════════════════════════════════════════
   DASHBOARD
════════════════════════════════════════ */
function renderDashboard() {
  if (state.name) document.getElementById('greeting').textContent = 'Hey, ' + state.name + ' 👋';
  animateScore(state.vinScore);
  document.getElementById('streak-display').textContent = state.streak;
  document.getElementById('stat-sessions').textContent = state.sessions;
  document.getElementById('stat-form').textContent = state.lastForm !== null ? state.lastForm : '—';
  const formC = state.lastForm !== null ? Math.round(state.lastForm * 0.6) : 0;
  const streakC = state.streak * 2;
  document.getElementById('bd-form').textContent = state.lastForm !== null ? formC : '—';
  document.getElementById('bd-streak').textContent = '+' + streakC;
  document.getElementById('bd-consistency').textContent = state.sessions > 0 ? Math.min(state.sessions * 5, 40) + '%' : '—';
  const batting = state.vinScore;
  const consistency = Math.min(state.sessions * 10, 100);
  const fitness = Math.min(state.streak * 8, 100);
  const skillLabelEl = document.getElementById('skill-label-1');
  if (skillLabelEl) {
    const labelMap = {'Wheelchair Cricket':'Bat Technique','Para-Athletics':'Sprint Form','Boccia':'Throw Accuracy','Blind Cricket':'Bat Technique','Sitting Volleyball':'Spike Form','Para-Badminton':'Smash Form','Wheelchair Basketball':'Shooting Form','Goalball':'Throw Form','Para-Swimming':'Stroke Form'};
    skillLabelEl.textContent = labelMap[state.sport] || 'Technique';
  }
  setTimeout(() => {
    document.getElementById('fill-bat').style.width = batting + '%';
    document.getElementById('fill-con').style.width = consistency + '%';
    document.getElementById('fill-fit').style.width = fitness + '%';
    document.getElementById('prog-bat').textContent = batting + '%';
    document.getElementById('prog-con').textContent = consistency + '%';
    document.getElementById('prog-fit').textContent = fitness + '%';
  }, 300);
}
function animateScore(target) {
  const arc = document.getElementById('score-arc');
  const display = document.getElementById('score-display');
  const c = 2 * Math.PI * 68;
  const offset = c - (target / 100) * c;
  setTimeout(() => {
    arc.style.strokeDasharray = c; arc.style.strokeDashoffset = offset;
    let count = 0; const step = target / 60;
    const timer = setInterval(() => {
      count = Math.min(count + step, target);
      display.textContent = Math.round(count);
      if (count >= target) clearInterval(timer);
    }, 16);
  }, 200);
  const badge = document.getElementById('level-badge');
  if (target < 25) badge.textContent = '⚡ Rookie';
  else if (target < 50) badge.textContent = '🥉 Amateur';
  else if (target < 75) badge.textContent = '🥈 Pro';
  else badge.textContent = '🏆 Elite';
}
function calcVinScore(f, s) { return Math.min(Math.round(f * 0.6 + s * 2), 100); }
function simulateSession() {
  const score = parseInt(document.getElementById('sim-score').value);
  if (isNaN(score) || score < 0 || score > 100) { toast('Enter 0–100'); return; }
  state.lastForm = score; state.sessions++; state.streak++;
  state.vinScore = calcVinScore(score, state.streak);
  state.formHistory.push({ date: new Date().toISOString(), score });
  saveState(); renderDashboard(); renderLeaderboard('week');
  toast(score >= 80 ? '🔥 Excellent form!' : score >= 60 ? '👍 Good session!' : '⚠️ Check Coach tab for tips');
}
function getLevel(s) { if(s<25)return'Rookie'; if(s<50)return'Amateur'; if(s<75)return'Pro'; return'Elite'; }

/* ════════════════════════════════════════
   VIDEO UPLOAD & DRAG-DROP
════════════════════════════════════════ */
function handleDragOver(e) { e.preventDefault(); document.getElementById('upload-zone').classList.add('dragover'); }
function handleDragLeave(e) { document.getElementById('upload-zone').classList.remove('dragover'); }
function handleDrop(e) {
  e.preventDefault(); document.getElementById('upload-zone').classList.remove('dragover');
  const files = e.dataTransfer.files;
  if (files.length > 0 && files[0].type.startsWith('video/')) processVideoFile(files[0]);
  else toast('Please drop a video file');
}
function handleVideoSelect(e) { const f = e.target.files[0]; if (f) processVideoFile(f); }
function processVideoFile(file) {
  if (file.size > 50 * 1024 * 1024) { toast('File too large. Max 50MB'); return; }
  selectedVideoFile = file;
  const url = URL.createObjectURL(file);
  const player = document.getElementById('preview-player');
  player.src = url;
  document.getElementById('vp-filename').textContent = file.name;
  document.getElementById('video-preview').style.display = 'block';
  document.getElementById('analysis-options').style.display = 'block';
  document.getElementById('analysis-result').classList.remove('show');
  document.getElementById('pose-frames-section').style.display = 'none';
  toast('Video loaded · ' + file.name);
}
function clearVideo() {
  selectedVideoFile = null;
  const player = document.getElementById('preview-player');
  if (player.src) { URL.revokeObjectURL(player.src); player.src = ''; }
  document.getElementById('video-preview').style.display = 'none';
  document.getElementById('analysis-options').style.display = 'none';
  document.getElementById('analysis-result').classList.remove('show');
  document.getElementById('analysis-progress').classList.remove('show');
  document.getElementById('pose-frames-section').style.display = 'none';
  document.getElementById('video-input').value = '';
}
function setFocus(focus, el) {
  document.querySelectorAll('#analysis-options .chip').forEach(c => { c.style.borderColor=''; c.style.color=''; c.style.background=''; });
  el.style.borderColor='var(--green-dim)'; el.style.color='var(--green)'; el.style.background='var(--green-subtle)';
  currentFocus = focus;
}

/* ════════════════════════════════════════
   ANGLE MATH
════════════════════════════════════════ */
function calculateAngle(A, B, C) {
  const radians = Math.atan2(C.y - B.y, C.x - B.x) - Math.atan2(A.y - B.y, A.x - B.x);
  let angle = Math.abs(radians * 180 / Math.PI);
  if (angle > 180) angle = 360 - angle;
  return Math.round(angle);
}
function extractAnglesFromLandmarks(lm) {
  return {
    rightElbow: calculateAngle(lm[LM.RIGHT_SHOULDER], lm[LM.RIGHT_ELBOW], lm[LM.RIGHT_WRIST]),
    leftElbow:  calculateAngle(lm[LM.LEFT_SHOULDER],  lm[LM.LEFT_ELBOW],  lm[LM.LEFT_WRIST]),
    rightKnee:  calculateAngle(lm[LM.RIGHT_HIP],  lm[LM.RIGHT_KNEE], lm[LM.RIGHT_ANKLE]),
    leftKnee:   calculateAngle(lm[LM.LEFT_HIP],   lm[LM.LEFT_KNEE],  lm[LM.LEFT_ANKLE]),
    hipRotation:  calculateAngle(lm[LM.LEFT_SHOULDER], lm[LM.LEFT_HIP], lm[LM.RIGHT_HIP]),
    shoulderTilt: calculateAngle(lm[LM.LEFT_SHOULDER], lm[LM.RIGHT_SHOULDER], { x: lm[LM.RIGHT_SHOULDER].x + 0.1, y: lm[LM.RIGHT_SHOULDER].y, z: 0 }),
  };
}
function averageAngles(anglesList) {
  if (!anglesList.length) return null;
  const keys = Object.keys(anglesList[0]);
  const avg = {};
  keys.forEach(k => { avg[k] = Math.round(anglesList.reduce((s, a) => s + a[k], 0) / anglesList.length); });
  return avg;
}
function getIdealRange(key) {
  const sport = state.sport || 'Cricket';
  const ideals = IDEAL_ANGLES[sport] || IDEAL_ANGLES.Cricket;
  return ideals.find(a => a.key === key) || null;
}
function getAngleStatus(key, value) {
  const ideal = getIdealRange(key);
  if (!ideal) return 'neutral';
  if (value >= ideal.min && value <= ideal.max) return 'good';
  const deviation = Math.min(Math.abs(value - ideal.min), Math.abs(value - ideal.max));
  return deviation < 15 ? 'warn' : 'bad';
}

/* ════════════════════════════════════════
   POSE ANNOTATION CANVAS
════════════════════════════════════════ */
function drawPoseAnnotations(canvas, ctx, landmarks, angles) {
  const W = canvas.width, H = canvas.height;
  const px = lm => ({ x: lm.x * W, y: lm.y * H });
  const connections = [
    [LM.LEFT_SHOULDER,LM.LEFT_ELBOW],[LM.LEFT_ELBOW,LM.LEFT_WRIST],
    [LM.RIGHT_SHOULDER,LM.RIGHT_ELBOW],[LM.RIGHT_ELBOW,LM.RIGHT_WRIST],
    [LM.LEFT_SHOULDER,LM.RIGHT_SHOULDER],
    [LM.LEFT_HIP,LM.LEFT_KNEE],[LM.LEFT_KNEE,LM.LEFT_ANKLE],
    [LM.RIGHT_HIP,LM.RIGHT_KNEE],[LM.RIGHT_KNEE,LM.RIGHT_ANKLE],
    [LM.LEFT_HIP,LM.RIGHT_HIP],[LM.LEFT_SHOULDER,LM.LEFT_HIP],[LM.RIGHT_SHOULDER,LM.RIGHT_HIP],
  ];
  ctx.lineWidth = Math.max(2, W / 300);
  connections.forEach(([a,b]) => {
    if (!landmarks[a] || !landmarks[b]) return;
    const pA = px(landmarks[a]), pB = px(landmarks[b]);
    ctx.beginPath(); ctx.moveTo(pA.x, pA.y); ctx.lineTo(pB.x, pB.y);
    ctx.strokeStyle = 'rgba(0,230,118,0.75)'; ctx.stroke();
  });
  const jointMap = [
    {lm:LM.RIGHT_ELBOW,key:'rightElbow',label:'R.Elbow'},
    {lm:LM.LEFT_ELBOW,key:'leftElbow',label:'L.Elbow'},
    {lm:LM.RIGHT_KNEE,key:'rightKnee',label:'R.Knee'},
    {lm:LM.LEFT_KNEE,key:'leftKnee',label:'L.Knee'},
    {lm:LM.LEFT_HIP,key:'hipRotation',label:'Hip'},
    {lm:LM.LEFT_SHOULDER,key:'shoulderTilt',label:'Shoulder'},
  ];
  const fontSize = Math.max(10, Math.round(W / 60));
  const dotR = Math.max(6, Math.round(W / 120));
  const pad = Math.max(4, Math.round(W / 200));
  jointMap.forEach(({lm:lmIdx,key,label}) => {
    if (!landmarks[lmIdx]) return;
    const p = px(landmarks[lmIdx]);
    const angle = angles[key];
    if (angle === undefined) return;
    const status = getAngleStatus(key, angle);
    const color = status==='good'?'#00E676':status==='warn'?'#FFCA28':'#FF5252';
    ctx.beginPath(); ctx.arc(p.x, p.y, dotR+3, 0, 2*Math.PI);
    ctx.fillStyle = color+'33'; ctx.fill();
    ctx.beginPath(); ctx.arc(p.x, p.y, dotR, 0, 2*Math.PI);
    ctx.fillStyle = color; ctx.fill();
    const text = `${label}: ${angle}°`;
    ctx.font = `bold ${fontSize}px 'Courier New', monospace`;
    const tw = ctx.measureText(text).width;
    const bw = tw + pad*3, bh = fontSize + pad*2;
    let bx = p.x + dotR + 4, by = p.y - bh/2;
    if (bx+bw>W) bx = p.x - bw - dotR - 4;
    if (by<0) by=0; if (by+bh>H) by=H-bh;
    ctx.fillStyle='rgba(6,9,8,0.82)';
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 4); ctx.fill();
    ctx.fillStyle=color; ctx.fillText(text, bx+pad, by+fontSize+pad*0.5);
  });
  return canvas.toDataURL('image/jpeg', 0.88).split(',')[1];
}

/* ════════════════════════════════════════
   MEDIAPIPE POSE
════════════════════════════════════════ */
function initPose() {
  return new Promise((resolve, reject) => {
    if (!window.Pose) { reject(new Error('MediaPipe Pose not loaded.')); return; }
    const pose = new Pose({ locateFile: file => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}` });
    pose.setOptions({ modelComplexity:1, smoothLandmarks:true, enableSegmentation:false, minDetectionConfidence:0.45, minTrackingConfidence:0.45 });
    pose.initialize().then(() => resolve(pose)).catch(reject);
  });
}
async function extractFramesWithPose(videoURL) {
  const video = document.createElement('video');
  video.src = videoURL; video.muted = true; video.playsInline = true;
  video.style.cssText = 'position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;';
  document.body.appendChild(video);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  await new Promise((res,rej) => { video.onloadeddata = res; video.onerror = () => rej(new Error('Video load failed')); video.load(); });
  const duration = video.duration;
  if (!duration || !isFinite(duration)) throw new Error('Cannot read video duration');
  canvas.width = video.videoWidth; canvas.height = video.videoHeight;
  const timestamps = [0.2, 0.4, 0.6, 0.8];
  const LABELS = ['20% — Setup','40% — Backlift','60% — Impact','80% — Follow-Through'];
  const frameResults = [];
  for (let i=0; i<timestamps.length; i++) {
    await new Promise(res => { video.currentTime = duration * timestamps[i]; video.onseeked = res; });
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const rawFrame = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
    let landmarks = null; let annotatedFrame = rawFrame;
    try { landmarks = await runPoseOnCanvas(canvas); } catch(e) { console.warn('Pose failed for frame',i,e); }
    let angles = null;
    if (landmarks) {
      angles = extractAnglesFromLandmarks(landmarks);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      annotatedFrame = drawPoseAnnotations(canvas, ctx, landmarks, angles);
    }
    frameResults.push({ label:LABELS[i], rawFrame, annotatedFrame, angles, poseDetected:!!landmarks });
  }
  document.body.removeChild(video);
  return frameResults;
}
function runPoseOnCanvas(canvas) {
  return new Promise(async (resolve, reject) => {
    if (!poseInstance) {
      try { poseInstance = await initPose(); } catch(e) { reject(e); return; }
    }
    let resolved = false;
    const timeout = setTimeout(() => { if (!resolved) { resolved=true; reject(new Error('Pose timeout')); }}, 8000);
    poseInstance.onResults(results => {
      clearTimeout(timeout);
      if (!resolved) { resolved=true; if (results.poseLandmarks) resolve(results.poseLandmarks); else reject(new Error('No landmarks')); }
    });
    try { await poseInstance.send({ image: canvas }); }
    catch(e) { clearTimeout(timeout); if (!resolved) { resolved=true; reject(e); } }
  });
}

/* ════════════════════════════════════════
   RENDER POSE FRAMES + ANGLE TABLE
════════════════════════════════════════ */
function renderPoseFrames(frameResults) {
  const grid = document.getElementById('pose-frames-grid');
  grid.innerHTML = '';
  frameResults.forEach(fr => {
    const card = document.createElement('div'); card.className = 'pose-frame-card';
    const img = document.createElement('img'); img.src = 'data:image/jpeg;base64,' + fr.annotatedFrame;
    const label = document.createElement('div'); label.className = 'pose-frame-label';
    label.textContent = (fr.poseDetected ? '✓ ' : '⚠ ') + fr.label;
    card.appendChild(img); card.appendChild(label); grid.appendChild(card);
  });
}
function renderAngleTable(avgAngles) {
  const sport = state.sport || 'Cricket';
  const ideals = IDEAL_ANGLES[sport] || IDEAL_ANGLES.Cricket;
  const tbody = document.getElementById('angle-table-body');
  const statusList = document.getElementById('angle-status-list');
  tbody.innerHTML = ''; statusList.innerHTML = '';
  ideals.forEach(def => {
    const val = avgAngles[def.key]; if (val === undefined) return;
    const status = getAngleStatus(def.key, val);
    const ideal = getIdealRange(def.key);
    const tr = document.createElement('tr');
    tr.innerHTML = `<td style="font-weight:600;color:var(--text);">${def.label}</td><td><span class="angle-val ${status}">${val}°</span></td><td style="font-family:'DM Mono',monospace;font-size:0.72rem;color:var(--text-muted);">${ideal.min}°–${ideal.max}°</td><td><span class="angle-badge ${status}">${status==='good'?'IDEAL':status==='warn'?'CLOSE':'FIX'}</span></td>`;
    tbody.appendChild(tr);
    if (status !== 'good') {
      const row = document.createElement('div'); row.className = 'pose-status-row';
      const dot = document.createElement('div'); dot.className = 'pose-status-dot'; dot.style.background = status==='warn'?'var(--amber)':'var(--red)';
      const text = document.createElement('div'); text.className = 'pose-status-text';
      const deviation = val < ideal.min ? `${ideal.min-val}° too low` : `${val-ideal.max}° too high`;
      text.textContent = `${def.label}: ${deviation} — needs correction`;
      const angleSpan = document.createElement('span'); angleSpan.className = `pose-status-angle angle-val ${status}`; angleSpan.textContent = val + '°';
      row.appendChild(dot); row.appendChild(text); row.appendChild(angleSpan); statusList.appendChild(row);
    }
  });
  if (statusList.children.length === 0) {
    statusList.innerHTML = '<div class="pose-status-row"><div class="pose-status-dot" style="background:var(--green)"></div><div class="pose-status-text" style="color:var(--green);font-weight:600;">All measured joints are within ideal ranges ✓</div></div>';
  }
}

/* ════════════════════════════════════════
   ANALYZE VIDEO — MAIN PIPELINE
════════════════════════════════════════ */
function setProgressStep(id, stepState) {
  const el = document.getElementById(id); el.classList.remove('done','active');
  if (stepState==='done') { el.classList.add('done'); el.querySelector('.ps-dot').textContent='✓'; }
  else if (stepState==='active') el.classList.add('active');
}
async function analyzeVideo() {
  if (!selectedVideoFile) { toast('Please upload a video first'); return; }
  if (!state.groqKey) { toast('Add your Groq API key in profile settings 🔑'); switchScreen('coach'); return; }
  const btn = document.getElementById('analyze-btn');
  btn.disabled = true; btn.textContent = 'Analyzing…';
  const progress = document.getElementById('analysis-progress');
  progress.classList.add('show');
  document.getElementById('analysis-result').classList.remove('show');
  document.getElementById('pose-frames-section').style.display = 'none';
  ['ps-upload','ps-pose','ps-angles','ps-analyze','ps-score'].forEach((id,i) => { const el=document.getElementById(id); el.classList.remove('done','active'); el.querySelector('.ps-dot').textContent=i+1; });
  const videoURL = URL.createObjectURL(selectedVideoFile);
  try {
    setProgressStep('ps-upload','active'); await new Promise(r=>setTimeout(r,400)); setProgressStep('ps-upload','done');
    setProgressStep('ps-pose','active');
    let frameResults; let poseWorked = true;
    try { frameResults = await extractFramesWithPose(videoURL); }
    catch(poseErr) { poseWorked=false; frameResults = await extractRawFrames(videoURL); toast('⚠ Pose detection unavailable — using frame-only analysis'); }
    setProgressStep('ps-pose','done');
    setProgressStep('ps-angles','active');
    const allAngles = frameResults.map(f=>f.angles).filter(Boolean);
    const avgAngles = allAngles.length > 0 ? averageAngles(allAngles) : null;
    lastAngleData = avgAngles;
    await new Promise(r=>setTimeout(r,300)); setProgressStep('ps-angles','done');
    renderPoseFrames(frameResults);
    if (avgAngles) renderAngleTable(avgAngles);
    document.getElementById('pose-frames-section').style.display = 'block';
    setProgressStep('ps-analyze','active');
    const analysisText = await callGroqVision(frameResults, avgAngles, state.groqKey);
    lastAnalysisText = analysisText; setProgressStep('ps-analyze','done');
    setProgressStep('ps-score','active');
    const parsed = parseAnalysisResponse(analysisText);
    renderAnalysisResult(parsed); setProgressStep('ps-score','done');
    URL.revokeObjectURL(videoURL);
    setTimeout(() => progress.classList.remove('show'), 800);
  } catch(err) {
    URL.revokeObjectURL(videoURL); progress.classList.remove('show');
    toast('Analysis failed: ' + err.message); console.error(err);
  } finally {
    btn.disabled = false;
    btn.innerHTML = `<svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707-.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/></svg> Analyze Form with AI + Angles`;
  }
}
function extractRawFrames(videoURL) {
  return new Promise((resolve,reject) => {
    const video = document.createElement('video'); video.src=videoURL; video.muted=true; video.playsInline=true;
    video.style.cssText='position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;';
    document.body.appendChild(video);
    const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d');
    const LABELS=['20% — Setup','40% — Backlift','60% — Impact','80% — Follow-Through'];
    video.addEventListener('loadeddata', async () => {
      try {
        canvas.width=video.videoWidth; canvas.height=video.videoHeight;
        const results=[];
        for(let i=0;i<4;i++){
          await new Promise(res=>{video.currentTime=video.duration*[0.2,0.4,0.6,0.8][i];video.onseeked=res;});
          ctx.drawImage(video,0,0);
          const b64=canvas.toDataURL('image/jpeg',0.8).split(',')[1];
          results.push({label:LABELS[i],rawFrame:b64,annotatedFrame:b64,angles:null,poseDetected:false});
        }
        document.body.removeChild(video); resolve(results);
      } catch(e) { document.body.removeChild(video); reject(e); }
    });
    video.load();
  });
}

/* ════════════════════════════════════════
   GROQ VISION — Para-aware prompt
════════════════════════════════════════ */
async function callGroqVision(frameResults, avgAngles, apiKey) {
  const focusMap = { overall:'overall form, stance, balance, swing and footwork', stance:'stance and balance', footwork:'footwork and movement', arm:'arm/bat swing', follow:'follow-through' };
  const focusDesc = focusMap[currentFocus] || focusMap.overall;
  const context = document.getElementById('analysis-note').value.trim();
  const sport = state.sport;
  const ideals = IDEAL_ANGLES[sport] || IDEAL_ANGLES.Cricket;
  const isPara = state.isParaAthlete || isParaSport(sport);
  const paraContext = isPara ? `\n\nPARA ATHLETE CONTEXT:\nDisability category: ${state.paraCategory || 'Para athlete'}\nClassification: ${state.paraClassification || 'Not specified'}\nAssistive equipment: ${state.paraEquipment || 'Not specified'}\nIMPORTANT: Adapt ALL feedback to account for this athlete's disability. Do not suggest movements or corrections that require full use of the impaired limb or ability. Focus on compensatory techniques and adaptive form.` : '';
  let angleSummaryStr = '';
  if (avgAngles) {
    angleSummaryStr = '\n\nMEASURED JOINT ANGLES (MediaPipe Pose — averaged over 4 frames):\n';
    ideals.forEach(def => {
      const val = avgAngles[def.key]; if (val === undefined) return;
      const status = getAngleStatus(def.key, val);
      const flag = status==='good'?'✓ IDEAL':status==='warn'?'⚠ CLOSE':'✗ NEEDS FIX';
      angleSummaryStr += `  • ${def.label}: ${val}° (ideal: ${def.min}°–${def.max}°) [${flag}]\n`;
    });
    angleSummaryStr += '\nFocus your feedback specifically on angles marked NEEDS FIX and CLOSE.\n';
  }
  const prompt = `You are an elite ${sport} biomechanics performance analyst${isPara ? ' specialising in para-sport' : ''}.

Athlete: ${state.skill} level, ${state.bodyType} build, ${state.fitnessLevel} fitness.
${context ? 'Athlete note: ' + context : ''}
Focus area: ${focusDesc}
${paraContext}
${angleSummaryStr}

Analyze the technique shown in these sequential video frames.
${avgAngles ? 'The joint angle measurements above are EXACT values from MediaPipe Pose detection — reference them directly in your feedback.' : ''}
${isPara ? 'All drills and corrections must be achievable with the athlete\'s disability and equipment.' : ''}

Respond ONLY in valid JSON:
{"balance":<0-100>,"footwork":<0-100>,"swing":<0-100>,"followThrough":<0-100>,"overall":<0-100>,"confidence":"high"|"medium"|"low","verdict":"<one-line evaluation>","matchImpact":"<match impact>","strengths":["<strength>","<strength>","<strength>"],"issues":["<issue with angle data>","<issue>","<issue>"],"drills":["<drill>","<drill>","<drill>"]}`;
  const content = [{ type:'text', text:prompt }];
  frameResults.forEach(fr => { content.push({ type:'image_url', image_url:{ url:`data:image/jpeg;base64,${fr.annotatedFrame}`, detail:'low' } }); });
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method:'POST',
    headers:{'Content-Type':'application/json','Authorization':'Bearer '+apiKey},
    body:JSON.stringify({ model:'meta-llama/llama-4-scout-17b-16e-instruct', messages:[{role:'user',content}], max_tokens:1200, temperature:0.35 })
  });
  if (!res.ok) { const e=await res.json(); throw new Error(e.error?.message||'Groq API error'); }
  const data = await res.json();
  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new Error('No analysis returned');
  return text;
}

/* ════════════════════════════════════════
   PARSE & RENDER RESULT
════════════════════════════════════════ */
function parseAnalysisResponse(text) {
  const cleaned = text.replace(/```json|```/g,'').trim();
  try { return JSON.parse(cleaned); }
  catch(e) { return { balance:60,footwork:60,swing:60,followThrough:60,overall:60,confidence:'medium',verdict:'Partial analysis — try again.',matchImpact:'Limited data.',strengths:['Analysis captured'],issues:['Response format issue'],drills:['Re-run analysis'] }; }
}
function renderAnalysisResult(data) {
  const score = Math.max(0, Math.min(100, data.overall||0));
  document.getElementById('ar-score-num').textContent = score;
  document.getElementById('ar-verdict').textContent = data.verdict;
  document.getElementById('score-balance').textContent = data.balance+'%';
  document.getElementById('score-footwork').textContent = data.footwork+'%';
  document.getElementById('score-swing').textContent = data.swing+'%';
  document.getElementById('score-follow').textContent = data.followThrough+'%';
  setTimeout(() => {
    document.getElementById('fill-balance').style.width = data.balance+'%';
    document.getElementById('fill-footwork').style.width = data.footwork+'%';
    document.getElementById('fill-swing').style.width = data.swing+'%';
    document.getElementById('fill-follow').style.width = data.followThrough+'%';
  }, 100);
  const previous = state.lastForm||0; const delta = score-previous;
  toast('Session Score: '+score+' · '+(delta>0?'+'+delta+' improvement 🔥':delta<0?delta+' drop ⚠️':'No change'));
  document.getElementById('ar-strengths').innerHTML = data.strengths.map(s=>`<div class="ar-item"><span class="ar-item-icon">✅</span><span>${s}</span></div>`).join('');
  document.getElementById('ar-issues').innerHTML = data.issues.map(s=>`<div class="ar-item"><span class="ar-item-icon">⚠️</span><span>${s}</span></div>`).join('');
  document.getElementById('ar-drills').innerHTML = data.drills.map(s=>`<div class="ar-item"><span class="ar-item-icon">🏋️</span><span>${s}</span></div>`).join('');
  if (data.matchImpact) document.getElementById('ar-drills').insertAdjacentHTML('beforeend',`<div class="ar-item"><span class="ar-item-icon">🏟️</span><span>${data.matchImpact}</span></div>`);
  document.getElementById('confidence-badge').textContent = 'Confidence: '+data.confidence.toUpperCase();
  document.getElementById('analysis-result').classList.add('show');
}
function saveAndChatAnalysis() {
  const score = parseInt(document.getElementById('ar-score-num').textContent)||0;
  state.lastForm=score; state.sessions++; state.streak++;
  state.vinScore=calcVinScore(score,state.streak);
  state.formHistory.push({date:new Date().toISOString(),score});
  saveState(); renderDashboard(); renderLeaderboard('week');
  let angleContext = '';
  if (lastAngleData) {
    const sport=state.sport||'Cricket'; const ideals=IDEAL_ANGLES[sport]||IDEAL_ANGLES.Cricket;
    const badAngles=ideals.filter(def=>{const val=lastAngleData[def.key];return val!==undefined&&getAngleStatus(def.key,val)!=='good';});
    if (badAngles.length>0) angleContext='\n\nMy measured angles that need fixing:\n'+badAngles.map(def=>{const val=lastAngleData[def.key];return `• ${def.label}: ${val}° (ideal: ${def.min}°–${def.max}°)`;}).join('\n');
  }
  const paraNote = (state.isParaAthlete||isParaSport(state.sport)) ? `\n\nNote: I am a para athlete (${state.paraCategory||state.sport}${state.paraClassification?' · '+state.paraClassification:''}).` : '';
  const followUp = `I just completed my form analysis. My overall score was ${score}/100.${angleContext}${paraNote}\n\nBased on these exact measurements, what are the 3 most important corrections I should make in my next training session, and give me one specific drill for each?`;
  switchScreen('coach'); switchCoachTab('chat');
  setTimeout(() => { addMsg(followUp,'user'); sendMsgWithText(followUp); }, 300);
  toast('Session saved! Asking coach with angle data…');
}

/* ════════════════════════════════════════
   COACH CHAT — Para-aware system prompt
════════════════════════════════════════ */
function checkApiKey() { document.getElementById('api-notice').style.display = state.groqKey ? 'none' : 'block'; }
function saveApiKey() {
  const key=document.getElementById('api-key-inp').value.trim();
  if (!key) return; state.groqKey=key; saveState(); checkApiKey(); toast('API key saved ✓');
}
function quickAsk(q) { document.getElementById('chat-inp').value=q; switchCoachTab('chat'); switchScreen('coach'); sendMsg(); }

async function sendMsg() {
  const inp = document.getElementById('chat-inp');
  const msg = inp.value.trim(); if (!msg) return;
  inp.value = ''; await sendMsgWithText(msg);
}
async function sendMsgWithText(msg) {
  if (!state.groqKey) { toast('Add your Groq API key'); checkApiKey(); return; }
  const sendBtn = document.querySelector('.send-btn');
  addMsg(msg,'user'); if (sendBtn) sendBtn.disabled=true;
  const typing = addTyping();
  const isPara = state.isParaAthlete || isParaSport(state.sport);
  const paraSystemNote = isPara ? `\n\nPARA ATHLETE: ${state.paraCategory||'Para athlete'}. Classification: ${state.paraClassification||'not specified'}. Equipment: ${state.paraEquipment||'not specified'}. Always adapt ALL advice to this athlete's specific disability. Never suggest movements requiring full use of the impaired limb/ability. Recommend adaptive alternatives. Mention relevant para-sport pathways and resources when appropriate.` : '';
  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method:'POST',
      headers:{'Content-Type':'application/json','Authorization':'Bearer '+state.groqKey},
      body:JSON.stringify({
        model:'llama-3.3-70b-versatile',
        messages:[{
          role:'system',
          content:`You are an elite ${state.sport} coach${isPara?' specialising in para-sport':''} with access to precise joint angle measurements from MediaPipe Pose analysis. Give specific, actionable advice in under 200 words, referencing exact angles when relevant. Athlete: ${state.name||'Athlete'}, ${state.skill} level, ${state.bodyType} build, ${state.fitnessLevel} fitness, goal: ${state.goal}.${paraSystemNote} End with one motivational line.`
        },{role:'user',content:msg}],
        max_tokens:450, temperature:0.7,
      })
    });
    const data = await res.json();
    typing.remove(); if (sendBtn) sendBtn.disabled=false;
    if (!res.ok) { addMsg('⚠️ '+(data.error?.message||'API error'),'ai'); return; }
    const aiText = data.choices?.[0]?.message?.content;
    if (aiText) addMsg(aiText,'ai'); else addMsg('⚠️ No response generated.','ai');
  } catch(err) {
    typing.remove(); if (sendBtn) sendBtn.disabled=false;
    addMsg('⚠️ Network error. Check your Groq API key.','ai');
  }
}
function addMsg(text, role) {
  const area=document.getElementById('chat-area');
  const div=document.createElement('div'); div.className='msg '+role;
  if (role==='ai') { const formatted=text.replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>').replace(/\n/g,'<br>'); div.innerHTML=`<div class="msg-hdr">Vinetra Coach</div>${formatted}`; }
  else { div.textContent=text; }
  area.appendChild(div); area.scrollTop=area.scrollHeight; return div;
}
function addTyping() {
  const area=document.getElementById('chat-area');
  const div=document.createElement('div'); div.className='msg typing';
  div.innerHTML='<div class="typing-dots"><span></span><span></span><span></span></div>';
  area.appendChild(div); area.scrollTop=area.scrollHeight; return div;
}

/* ════════════════════════════════════════
   NUTRITION (para-aware)
════════════════════════════════════════ */
function renderNutrition() {
  const w = state.weight||65;
  const isPara = state.isParaAthlete||isParaSport(state.sport);
  // Wheelchair users need ~15-20% fewer calories
  const calMultiplier = (isPara && state.paraCategory==='Physical Impairment') ? 0.82 : 1.0;
  const calories = Math.round((w * 35 + (state.skill==='Beginner'||state.skill==='Intermediate'?200:400)) * calMultiplier);
  const protein = Math.round(w * (isPara ? 2.0 : 1.8));
  const carbs = Math.round(w * 5);
  const water = Math.round(w * 0.04 * 10) / 10;
  document.getElementById('nut-profile-note').textContent = `Based on: ${w}kg · ${state.skill} · ${state.sport}${isPara?' · Para-adapted':''}`;
  document.getElementById('nut-grid').innerHTML = `
    <div class="nut-card"><div class="nut-emoji">🔥</div><div class="nut-val">${calories}</div><div class="nut-label">kcal / day</div></div>
    <div class="nut-card"><div class="nut-emoji">🥩</div><div class="nut-val">${protein}g</div><div class="nut-label">Protein</div></div>
    <div class="nut-card"><div class="nut-emoji">🍚</div><div class="nut-val">${carbs}g</div><div class="nut-label">Carbs</div></div>
    <div class="nut-card"><div class="nut-emoji">💧</div><div class="nut-val">${water}L</div><div class="nut-label">Water</div></div>`;
  const meals = [
    {time:'7:00 AM',food:'Oats + banana + 2 boiled eggs + 1 glass milk'},
    {time:'10:00 AM',food:'Almonds + 1 apple or seasonal fruit'},
    {time:'1:00 PM',food:'Dal + 2 rotis + rice + curd + salad'},
    {time:'3:30 PM',food:'Pre-training: banana + peanut butter toast'},
    {time:'Post-Train',food:'Whey protein or paneer + electrolytes'},
    {time:'8:00 PM',food:'Grilled chicken/paneer + vegetables + 1 roti'},
  ];
  document.getElementById('meal-list').innerHTML = meals.map(m=>`<div class="meal-row"><div class="meal-time">${m.time}</div><div class="meal-text">${m.food}</div></div>`).join('');
  document.getElementById('hydration-info').innerHTML = `Drink <strong style="color:var(--green)">${water}L</strong> daily. During training: 500ml before, 250ml every 20 mins, 500ml after. Add electrolytes on match day.`;
  // Para-specific nutrition notes
  const paraNutNotes = document.getElementById('para-nutrition-notes');
  if (paraNutNotes && isPara && state.paraCategory) {
    paraNutNotes.innerHTML = PARA_NUTRITION_NOTES[state.paraCategory] || '';
  }
}

/* ════════════════════════════════════════
   RECOVERY (para-aware)
════════════════════════════════════════ */
function renderRecovery() {
  const isPara = state.isParaAthlete || isParaSport(state.sport);
  const steps = [
    {title:'Cool-Down Stretch (10 min)',desc:'Hamstrings, hip flexors, shoulder rotations. Hold 30 sec each.'},
    {title:'Cold Water Therapy',desc:'Soak feet and calves (or affected limb) for 10 minutes after heavy sessions.'},
    {title:'Protein within 30 mins',desc:'Eat 25–30g protein within 30 minutes of training.'},
    {title:'Foam Rolling (5 min)',desc:'Roll quads, hamstrings, and upper back. Focus on tight spots.'},
    {title:'Sleep 8+ hours',desc:'Growth hormone releases during deep sleep. This is when you get stronger.'},
  ];
  document.getElementById('recovery-list').innerHTML = steps.map((s,i)=>`<div class="recovery-row"><div class="rec-num">${i+1}</div><div><div class="rec-title">${s.title}</div><div class="rec-desc">${s.desc}</div></div></div>`).join('');
  document.getElementById('sleep-info').innerHTML = `<strong style="color:var(--text)">Target: 8–9 hours.</strong> Sleep before midnight. Avoid screens 1 hour before bed. Sleep 30 minutes extra the night before a match.`;
  document.getElementById('injury-info').innerHTML = `<strong style="color:var(--red)">Watch for:</strong> Sharp elbow pain, lower back stiffness, knee pain. If pain persists beyond 2 days — rest. Apply RICE: Rest, Ice, Compress, Elevate.`;
  const paraRecNotes = document.getElementById('para-recovery-notes');
  if (paraRecNotes && isPara && state.paraCategory) {
    paraRecNotes.innerHTML = PARA_RECOVERY_NOTES[state.paraCategory] || '';
  }
}

/* ════════════════════════════════════════
   DRILLS (para-aware)
════════════════════════════════════════ */
function renderDrills() {
  const sport = state.sport || 'Cricket';
  const isPara = isParaSport(sport);
  const drillMap = {
    Beginner:[
      {name:'Shadow Batting',desc:'15 mins daily in front of mirror. Watch elbow, head position, follow-through.',time:'15 min'},
      {name:'Grip Strengthening',desc:'Squeeze tennis ball 3×20 reps each hand.',time:'10 min'},
      {name:'Tee Batting',desc:'Hit 50 balls off a cone/tee. Focus on contact point and timing.',time:'20 min'},
      {name:'Straight Drive (Wall)',desc:'Stand 2ft from wall, practice straight drives stopping at wall.',time:'10 min'},
    ],
    Intermediate:[
      {name:'Throwdown Session',desc:'Partner throws from 10m. Play late, watch ball onto bat. 100 balls.',time:'30 min'},
      {name:'Target Batting',desc:'Place cones in gaps. Only score when ball passes between cones.',time:'20 min'},
      {name:'Pull Shot Drill',desc:'Short-pitch throwdowns to right hip. Focus on weight transfer.',time:'15 min'},
      {name:'Running Between Wickets',desc:'Sprint drills: quick singles, calling, backing up.',time:'20 min'},
    ],
    Advanced:[
      {name:'Net Analysis',desc:'Film yourself batting, review every 20 balls, make one adjustment, repeat.',time:'45 min'},
      {name:'Decision Drill',desc:'Bowler randomises line/length. Call shot type before ball is released.',time:'30 min'},
      {name:'Pressure Batting',desc:'20 runs in 10 balls in nets. Match-like pressure.',time:'20 min'},
      {name:'Weak Zone',desc:'Identify weakest zone and dedicate 80% of session to it.',time:'40 min'},
    ],
    Professional:[
      {name:'Video Analysis',desc:'Compare shots to international batters. One technical fix per week only.',time:'60 min'},
      {name:'Power Training',desc:'Medicine ball rotational throws, box jumps, single-leg squats.',time:'30 min'},
      {name:'Match Simulation',desc:'Full net session treating every ball as a match scenario.',time:'60 min'},
      {name:'Mental Rehearsal',desc:'Visualise specific match scenarios for 10 mins daily.',time:'10 min'},
    ],
  };
  // Para sport drill overrides
  const paradrillMap = {
    'Wheelchair Cricket': [
      {name:'Wheelchair Shadow Batting',desc:'Seated shadow batting — focus on trunk rotation and arm swing from wheelchair position. 15 mins daily.',time:'15 min'},
      {name:'Upper Body Resistance Training',desc:'Band-assisted shoulder press, bicep curls, rotator cuff exercises. 3×15 reps.',time:'20 min'},
      {name:'Wheelchair Manoeuvre Drills',desc:'Quick direction changes, turning radius reduction — essential for fielding and calling.',time:'15 min'},
      {name:'Tee Batting (Seated)',desc:'50 balls off a modified tee. Focus on contact angle from seated height.',time:'20 min'},
    ],
    'Para-Athletics': [
      {name:'Blade Cadence Drills',desc:'Short sprint intervals focusing on blade turnover rate. 10×20m.',time:'20 min'},
      {name:'Arm Drive Training',desc:'Upper body drive mechanics on stationary trainer. High elbow, compact swing.',time:'15 min'},
      {name:'Start Position Drill',desc:'Explosive start from blocks or push-start position × 20 reps.',time:'20 min'},
      {name:'Core Stabilisation',desc:'Seated core rotations, planks, dead bugs. Essential for blade running mechanics.',time:'15 min'},
    ],
    'Boccia':[
      {name:'Target Accuracy Drill',desc:'10 balls to a jack at 6m, repeat at 8m and 10m. Track accuracy %.',time:'20 min'},
      {name:'End Zone Strategy',desc:'Partner game — practice clustering balls around jack.',time:'25 min'},
      {name:'Ramp Technique',desc:'Ramp-assisted users practice targeting angle adjustments.',time:'15 min'},
      {name:'Grip Strength',desc:'Squeeze soft ball 3×20 reps each hand.',time:'10 min'},
    ],
    'Blind Cricket':[
      {name:'Sound-Based Batting',desc:'Listen for bell in ball — swing ONLY on sound. 50 deliveries.',time:'20 min'},
      {name:'Caller Communication',desc:'Fielder-caller practice: 5 different call-and-run scenarios × 10.',time:'15 min'},
      {name:'Proprioception Stance',desc:'Stand without visual reference — feel weight distribution through feet daily.',time:'10 min'},
      {name:'Tactile Boundary Awareness',desc:'Walk the boundary with a guide — build spatial map of field.',time:'15 min'},
    ],
    'Sitting Volleyball':[
      {name:'Floor Movement Drill',desc:'Side shuffle in sitting position across court — lateral movement speed.',time:'15 min'},
      {name:'Spike Training',desc:'Partner toss, seated spike practice × 50 attempts.',time:'20 min'},
      {name:'Core Rotation',desc:'Seated core twists with medicine ball 3×20.',time:'15 min'},
      {name:'Serve Accuracy',desc:'Target zones marked on opposite side — 30 serves, track accuracy.',time:'20 min'},
    ],
    'Para-Swimming':[
      {name:'Catch and Pull Phase',desc:'Focus on arm entry and catch mechanics using pull buoy. 8×50m.',time:'20 min'},
      {name:'Kick Board Drills',desc:'Adapted kick using functional leg/arm. 6×25m.',time:'15 min'},
      {name:'Rotation Timing',desc:'Body roll drills — count strokes per length, aim to reduce.',time:'15 min'},
      {name:'Starts and Turns',desc:'10 competition starts from your classification-specific start position.',time:'15 min'},
    ],
    'Goalball':[
      {name:'Throwing Accuracy',desc:'10 throws at each corner + centre. Track hit rate.',time:'20 min'},
      {name:'Dive Block',desc:'Defensive positioning — lie down dive technique × 20.',time:'15 min'},
      {name:'Sound Tracking',desc:'Eye mask on, partner rolls ball — block using only sound.',time:'20 min'},
      {name:'Arm Strength',desc:'Overhead medicine ball throws, shoulder press 3×12.',time:'15 min'},
    ],
    'Para-Badminton':[
      {name:'Net Play (SL/WH)',desc:'Short game at net — controlled drops and net shots from playing position.',time:'15 min'},
      {name:'Clear Shots',desc:'Partner feed — practice baseline clears from sport-specific stance.',time:'20 min'},
      {name:'Footwork Adapted',desc:'Modified footwork patterns based on classification (SL/SS/WH/SU).',time:'15 min'},
      {name:'Smash Accuracy',desc:'30 shuttle smashes to marked zones. Track accuracy.',time:'20 min'},
    ],
    'Wheelchair Basketball':[
      {name:'Chair-Integrated Dribble',desc:'Low dribble while manoeuvring wheelchair through cone course.',time:'15 min'},
      {name:'Shooting Form',desc:'50 free throws. Focus on elbow alignment and release point from seated.',time:'20 min'},
      {name:'Pick and Roll',desc:'2-man wheelchair pick-and-roll drill × 20.',time:'20 min'},
      {name:'Defensive Slide',desc:'Lateral wheelchair slides across the key — 4×width×10.',time:'15 min'},
    ],
  };
  const level = state.skill || 'Beginner';
  const drills = isPara ? (paradrillMap[sport] || drillMap[level]) : (drillMap[level] || drillMap['Beginner']);
  const title = isPara ? `♿ Adaptive Drills · ${sport} · ${level}` : `Recommended Drills · ${level}`;
  document.getElementById('drills-title').textContent = title;
  document.getElementById('drills-list').innerHTML = drills.map(d=>`<div class="recovery-row"><div class="rec-num">🏋️</div><div><div class="rec-title">${d.name} <span class="tag">${d.time}</span></div><div class="rec-desc">${d.desc}</div></div></div>`).join('');
}
function generateAIDrills() {
  const isPara = state.isParaAthlete || isParaSport(state.sport);
  const q = isPara
    ? `Give me 5 specific adaptive ${state.sport} drills for a ${state.skill} level para athlete with ${state.paraCategory||'physical impairment'} (${state.paraClassification||'not classified'}). Each drill must be achievable with ${state.paraEquipment||'their assistive equipment'}.`
    : `Give me 5 specific ${state.sport} drills tailored for a ${state.skill} level player that I can practice at home`;
  quickAsk(q);
}

/* ════════════════════════════════════════
   MARKET
════════════════════════════════════════ */
let currentMarketType='online', currentMarketCategory='all';
function renderMarket(type, category='all') {
  currentMarketType=type; currentMarketCategory=category;
  let items = EQUIPMENT.filter(e=>e.type===type);
  if (category!=='all') items=items.filter(e=>e.category===category);
  if (!items.length) {
    document.getElementById('equip-grid').innerHTML=`<div class="card" style="text-align:center;padding:30px;"><div style="font-size:2rem;margin-bottom:10px;">🔍</div><div style="font-family:'Poppins',sans-serif;font-weight:600;">No items found</div></div>`;
    return;
  }
  document.getElementById('equip-grid').innerHTML = items.map(e=>`<div class="equip-card"><div class="equip-icon" style="${e.type==='para'?'background:var(--para-subtle);':''}">${e.icon}</div><div class="equip-info"><div class="equip-name">${e.name}</div><div class="equip-price" style="${e.type==='para'?'color:var(--para);':''}">${e.price}</div><div class="equip-type">${e.type==='online'?'🌐 Online':e.type==='para'?'♿ Para Gear':'📍 '+e.category}</div></div><button class="equip-cta" style="${e.type==='para'?'border-color:var(--para-dim);color:var(--para);':''}" onclick="window.open('${e.link}','_blank')">${e.type==='online'?'Buy Now':'View'}</button></div>`).join('');
}
function filterMarket(type) {
  document.getElementById('tog-online').classList.toggle('active',type==='online');
  document.getElementById('tog-offline').classList.toggle('active',type==='offline');
  document.getElementById('tog-para-equip').classList.toggle('active',type==='para');
  const chips = document.getElementById('category-chips');
  if (type==='offline') {
    chips.innerHTML=`<div class="chip active" onclick="filterCategory('all',this)">All</div><div class="chip" onclick="filterCategory('Store',this)">🏬 Stores</div><div class="chip" onclick="filterCategory('Academy',this)">🎓 Academies</div>`;
  } else if (type==='para') {
    chips.innerHTML=`<div class="chip active" onclick="filterCategory('all',this)">All</div><div class="chip" onclick="filterCategory('Para Mobility',this)">♿ Mobility</div><div class="chip" onclick="filterCategory('Para Cricket',this)">🏏 Para Cricket</div><div class="chip" onclick="filterCategory('Boccia',this)">🎯 Boccia</div><div class="chip" onclick="filterCategory('Para Athletics',this)">🏃 Athletics</div><div class="chip" onclick="filterCategory('Para Subsidy',this)">🏛️ Subsidies</div>`;
  } else {
    chips.innerHTML=`<div class="chip active" onclick="filterCategory('all',this)">All</div><div class="chip" onclick="filterCategory('Cricket',this)">🏏 Cricket</div><div class="chip" onclick="filterCategory('Fitness',this)">💪 Fitness</div><div class="chip" onclick="filterCategory('Nutrition',this)">🥛 Nutrition</div><div class="chip" onclick="filterCategory('Footwear',this)">👟 Footwear</div><div class="chip" onclick="filterCategory('Wearables',this)">⌚ Wearables</div>`;
  }
  renderMarket(type,'all');
}
function filterCategory(category, el) {
  document.querySelectorAll('#category-chips .chip').forEach(c=>c.classList.remove('active'));
  if (el) el.classList.add('active'); renderMarket(currentMarketType, category);
}

/* ════════════════════════════════════════
   LEADERBOARD (with para filter)
════════════════════════════════════════ */
function renderLeaderboard(filter='week') {
  let entries = [...LB_MOCK];
  if (state.name && state.vinScore>0) entries.push({name:state.name+' (You)',sport:state.sport||'Cricket',score:state.vinScore,level:getLevel(state.vinScore),isYou:true,isPara:state.isParaAthlete||isParaSport(state.sport),paraCategory:state.paraCategory});
  if (filter==='para') {
    let paraEntries = [...LB_PARA_MOCK];
    if (state.name && state.vinScore>0 && (state.isParaAthlete||isParaSport(state.sport))) {
      paraEntries.push({name:state.name+' (You)',sport:state.sport,score:state.vinScore,level:getLevel(state.vinScore),isYou:true,isPara:true,paraCategory:state.paraCategory,classification:state.paraClassification});
    }
    paraEntries.sort((a,b)=>b.score-a.score);
    const rowHtml = (e,i) => `<div class="lb-row ${e.isYou?'you':''} para-row"><div class="lb-rank">${i===0?'🥇':i===1?'🥈':i===2?'🥉':'#'+(i+1)}</div><div class="lb-avatar" style="border-color:var(--para-dim);color:var(--para);">${e.name.charAt(0)}</div><div class="lb-info"><div class="lb-name">♿ ${e.name}</div><div class="lb-sport">${e.sport}${e.classification?' · '+e.classification:''}${e.paraCategory?' · '+e.paraCategory.split(' ')[0]:''}</div></div><div class="lb-score" style="color:var(--para);">${e.score}</div></div>`;
    const lbEl=document.getElementById('lb-list'); if(lbEl)lbEl.innerHTML=paraEntries.map(rowHtml).join('');
    const dashEl=document.getElementById('dashboard-lb-list'); if(dashEl)dashEl.innerHTML=paraEntries.slice(0,5).map(rowHtml).join('');
    const yourRank=paraEntries.findIndex(e=>e.isYou);
    const rankTxt=yourRank>=0?'#'+(yourRank+1)+' of '+paraEntries.length:'Log a session to rank';
    ['your-rank-txt','dashboard-your-rank-txt'].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent=rankTxt;});
    ['your-score-txt','dashboard-your-score-txt'].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent=state.vinScore||'—';});
    return;
  }
  entries.sort((a,b)=>b.score-a.score);
  const rowHtml = (e,i) => `<div class="lb-row ${e.isYou?'you':''}"><div class="lb-rank">${i===0?'🥇':i===1?'🥈':i===2?'🥉':'#'+(i+1)}</div><div class="lb-avatar">${e.name.charAt(0)}</div><div class="lb-info"><div class="lb-name">${e.name}</div><div class="lb-sport">${e.sport} · ${e.level}</div></div><div class="lb-score">${e.score}</div></div>`;
  const lbEl=document.getElementById('lb-list'); if(lbEl)lbEl.innerHTML=entries.map(rowHtml).join('');
  const dashEl=document.getElementById('dashboard-lb-list'); if(dashEl)dashEl.innerHTML=entries.slice(0,5).map(rowHtml).join('');
  const yourRank=entries.findIndex(e=>e.isYou);
  const rankTxt=yourRank>=0?'#'+(yourRank+1)+' of '+entries.length:'Log a session to rank';
  ['your-rank-txt','dashboard-your-rank-txt'].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent=rankTxt;});
  ['your-score-txt','dashboard-your-score-txt'].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent=state.vinScore||'—';});
}
function toggleLB(btn, filter) { document.querySelectorAll('#screen-leaderboard .lb-tog').forEach(b=>b.classList.remove('active')); btn.classList.add('active'); renderLeaderboard(filter); }
function toggleLBDashboard(btn, filter) { document.querySelectorAll('#screen-dashboard .lb-tog').forEach(b=>b.classList.remove('active')); if(btn)btn.classList.add('active'); renderLeaderboard(filter); }

/* ════════════════════════════════════════
   NEWS (with para filter)
════════════════════════════════════════ */
function renderNews(filter='news') {
  const items = NEWS_DATA.filter(n=>n.type===filter);
  document.getElementById('news-list').innerHTML = items.map(item => {
    const isPara = item.type==='para';
    const tagClass = item.type==='events'?'event':item.type==='opportunities'?'opportunity':item.type==='para'?'para':'';
    const applyBtnClass = item.paraApply?'btn-apply para-apply':'btn-apply';
    return `<div class="news-card ${item.featured&&!isPara?'news-featured':''} ${item.featured&&isPara?'news-para-featured':''}"><div class="news-card-shine"></div><span class="news-tag ${tagClass}">${item.tag}</span><div class="news-title">${item.title}</div><div class="news-desc">${item.desc}</div><div class="news-meta"><span class="news-date">📅 ${item.date}</span><span class="news-source">via ${item.source}</span></div><div class="news-actions"><button class="btn-read" onclick="window.open('${item.link}','_blank')">Read More →</button>${item.hasApply?`<button class="${applyBtnClass}" onclick="window.open('${item.link}','_blank')">Apply Now</button>`:''}</div></div>`;
  }).join('');
}
function filterNews(type) {
  ['tog-news','tog-events','tog-opportunities','tog-para-news'].forEach(id=>{
    const el=document.getElementById(id); if(el)el.classList.remove('active');
  });
  const map={'news':'tog-news','events':'tog-events','opportunities':'tog-opportunities','para':'tog-para-news'};
  const activeEl=document.getElementById(map[type]); if(activeEl)activeEl.classList.add('active');
  renderNews(type);
}

/* ════════════════════════════════════════
   SHARE
════════════════════════════════════════ */
function shareWithFriends() {
  const paraNote = (state.isParaAthlete||isParaSport(state.sport)) ? ' 🏅 Para athlete' : '';
  const text = `I'm training with Vinetra.AI!${paraNote} My VinScore is ${state.vinScore}/100 in ${state.sport||'Cricket'}. Now with real joint angle analysis + para-athlete support 🎯`;
  if (navigator.share) navigator.share({title:'Vinetra.AI',text,url:window.location.href}).then(()=>toast('Shared! 🎉')).catch(()=>copyToClipboard(text));
  else copyToClipboard(text);
}
function copyToClipboard(text) {
  if (navigator.clipboard) navigator.clipboard.writeText(text).then(()=>toast('Link copied 📋'));
  else toast('Copy link from address bar');
}

/* ════════════════════════════════════════
   BOOT
════════════════════════════════════════ */
init();

