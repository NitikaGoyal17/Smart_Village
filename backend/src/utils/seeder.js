// src/utils/seeder.js
// Run:  node src/utils/seeder.js           → seed all
// Run:  node src/utils/seeder.js --destroy  → wipe all

const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const mongoose      = require('mongoose');
const User          = require('../models/User');
const Complaint     = require('../models/Complaint');
const Infrastructure= require('../models/Infrastructure');
const Scheme        = require('../models/Scheme');
const VillageData   = require('../models/VillageData');
const logger        = require('./logger');

// ── Seed data ──────────────────────────────────────────────────

const users = [
  { name:'Admin Kumar',    username:'admin',    email:'admin@smartvillage.gov.in',    password:'Admin@123', role:'admin',    phone:'9876543210', village:'Ludhiana HQ',  district:'Ludhiana', state:'Punjab' },
  { name:'Gurpreet Singh', username:'sarpanch', email:'sarpanch@smartvillage.gov.in', password:'Sarpa@123', role:'sarpanch', phone:'9871234567', village:'Main Village', district:'Ludhiana', state:'Punjab' },
  { name:'Ajay Officer',   username:'officer1', email:'officer@smartvillage.gov.in',  password:'Offic@123', role:'officer',  phone:'9865432109', village:'Sector-A',     district:'Ludhiana', state:'Punjab' },
  { name:'Ramesh Verma',   username:'villager', email:'rverma@gmail.com',             password:'Villa@123', role:'villager', phone:'9754321098', village:'Sector-B',     district:'Ludhiana', state:'Punjab' },
  { name:'Priya Devi',     username:'priya_d',  email:'priya@gmail.com',              password:'Villa@123', role:'villager', phone:'9643210987', village:'Sector-A',     district:'Ludhiana', state:'Punjab' },
];

const infrastructureItems = [
  { name:'Main Overhead Water Tank', type:'Water Supply',  village:'Main Village', status:'Operational', condition:'Good',  coveragePercent:74, capacity:'2,00,000 L', currentLevel:72, householdsCovered:3100, totalHouseholds:3240, yearBuilt:2018, fundingSource:'JJM', details:[{key:'Source',value:'Underground Borewell'},{key:'Supply Hours',value:'5 AM – 9 AM'},{key:'Pending Connections',value:'140'}] },
  { name:'Zone A Electricity Grid',  type:'Electricity',   village:'Sector-A',    status:'Operational', condition:'Good',  coveragePercent:92, capacity:'500 kVA',    householdsCovered:3210, totalHouseholds:3240, yearBuilt:2015, details:[{key:'Supply Hours',value:'18 hrs/day'},{key:'Load Shedding',value:'11 PM – 5 AM'},{key:'Connections',value:'3210'}] },
  { name:'SH-42 Road Stretch',       type:'Roads',         village:'Sector-B',    status:'Partial',     condition:'Fair',  coveragePercent:61, capacity:'4-Lane',     yearBuilt:2012, fundingSource:'PMGSY', details:[{key:'Total Length',value:'48 km'},{key:'Pucca',value:'34 km'},{key:'Kaccha',value:'14 km'},{key:'Under Repair',value:'3 km'}] },
  { name:'Govt. Primary School',     type:'Schools',       village:'Main Village',status:'Operational', condition:'Good',  coveragePercent:88, householdsCovered:1840,yearBuilt:1995, details:[{key:'Students',value:'1,840'},{key:'Teachers',value:'48'},{key:'Classrooms',value:'72'},{key:'Mid-day Meal',value:'Available'}] },
  { name:'Primary Health Centre-A',  type:'Health Centres',village:'Sector-A',   status:'Operational', condition:'Good',  coveragePercent:79, householdsCovered:3240,yearBuilt:2008, details:[{key:'Doctors',value:'6'},{key:'Nurses',value:'18'},{key:'Beds',value:'30'},{key:'Ambulance',value:'1'}] },
  { name:'Community Drain Network',  type:'Sanitation',    village:'Main Village',status:'Partial',     condition:'Fair',  coveragePercent:68, details:[{key:'ODF Status',value:'Achieved 2023'},{key:'Toilets',value:'3,100 HH'},{key:'Drain Coverage',value:'68%'},{key:'Open Drains',value:'14 km remaining'}] },
  { name:'BharatNet Fiber Node',     type:'Internet / Telecom',village:'Main Village',status:'Partial',condition:'Fair',  coveragePercent:55, details:[{key:'Jio Coverage',value:'85%'},{key:'Airtel Coverage',value:'78%'},{key:'BSNL Landline',value:'340'},{key:'BharatNet',value:'Phase-2 pending'}] },
  { name:'Zone-E Street Lights',     type:'Street Lights', village:'Sector-E',   status:'Offline',     condition:'Poor',  coveragePercent:40, details:[{key:'Total Lights',value:'420'},{key:'LED',value:'380'},{key:'Faulty',value:'40'},{key:'Solar',value:'60'},{key:'ETA',value:'28 Mar 2026'}] },
  { name:'Village Green Park',       type:'Community Buildings',village:'Main Village',status:'Operational',condition:'Good',coveragePercent:90,details:[{key:'Parks',value:'3'},{key:'Trees Planted',value:'2,800'},{key:'Ponds',value:'2'},{key:'Open Gym',value:'1'}] },
];

const schemes = [
  { title:'Pradhan Mantri Awas Yojana (PMAY-G)', shortName:'PMAY-G', description:'Financial assistance up to ₹1.2 lakh for construction of pucca houses to eligible rural BPL households.', category:'Housing', ministry:'Ministry of Rural Development', level:'Central', status:'Active', benefitAmount:'₹1,20,000', applicationUrl:'pmayg.nic.in', isHighlighted:true, benefits:['₹1.2 lakh subsidy','Free toilets under SBM','MGNREGS labour support'], documents:['Aadhaar','BPL Certificate','Bank Passbook','Land Documents'], eligibility:'BPL households without pucca house', tags:['housing','rural','BPL'] },
  { title:'Jal Jeevan Mission', shortName:'JJM', description:'Safe and adequate piped drinking water supply to every rural household. Functional Household Tap Connection by 2024.', category:'Water', ministry:'Ministry of Jal Shakti', level:'Central', status:'Active', benefitAmount:'Free tap connection', applicationUrl:'jaljeevanmission.gov.in', isHighlighted:true, benefits:['Free tap water connection','Water quality testing','Community water management'], documents:['Aadhaar','Household proof'], tags:['water','drinking water'] },
  { title:'Saubhagya Scheme (PMGSY)', shortName:'Saubhagya', description:'Free electricity connections to all un-electrified households. BPL families get connection + 5 LED bulbs + fan.', category:'Electricity', ministry:'Ministry of Power', level:'Central', status:'Active', benefitAmount:'Free connection + equipment', applicationUrl:'saubhagya.gov.in', benefits:['Free meter and wiring','5 LED bulbs + 1 fan','Mobile charging point'], documents:['Aadhaar','BPL Card'], tags:['electricity','free'] },
  { title:'PM Kisan Samman Nidhi', shortName:'PM-Kisan', description:'₹6,000 per year direct income support to farmer families in 3 equal instalments of ₹2,000 directly to bank accounts.', category:'Agriculture', ministry:'Ministry of Agriculture', level:'Central', status:'Active', benefitAmount:'₹6,000/year', applicationUrl:'pmkisan.gov.in', isHighlighted:true, benefits:['₹2000 per 4 months','Direct bank transfer','No intermediaries'], documents:['Aadhaar','Land Records','Bank Account'], eligibility:'All small and marginal farmer families', tags:['farming','income support'] },
  { title:'Ayushman Bharat — PMJAY', shortName:'AB-PMJAY', description:'Health insurance coverage of ₹5 lakh per family per year for secondary and tertiary care hospitalisation.', category:'Health', ministry:'Ministry of Health', level:'Central', status:'Active', benefitAmount:'₹5 lakh/year insurance', applicationUrl:'pmjay.gov.in', isHighlighted:true, benefits:['₹5 lakh health cover','Cashless treatment','1350+ medical procedures'], documents:['Aadhaar','Ration Card'], tags:['health','insurance'] },
  { title:'Samagra Shiksha Abhiyan', shortName:'SSA', description:'Integrated school education from pre-primary to Class 12 including infrastructure, free textbooks, mid-day meals and teacher training.', category:'Education', ministry:'Ministry of Education', level:'Central', status:'Active', benefitAmount:'Free education + books + meals', applicationUrl:'samagra.gov.in', benefits:['Free textbooks','Mid-day meal','Uniforms','Scholarships'], tags:['education','schools'] },
  { title:'PM Shram Yogi Maandhan', shortName:'PM-SYM', description:'Pension scheme for unorganised sector workers aged 18–40. Monthly pension of ₹3,000 after age 60.', category:'Social Security', ministry:'Ministry of Labour', level:'Central', status:'Active', benefitAmount:'₹3,000/month pension', applicationUrl:'maandhan.in', benefits:['₹3000 monthly pension','Government co-contributes','Family pension on death'], documents:['Aadhaar','Savings Bank Account'], eligibility:'Unorganised workers aged 18–40 with income < ₹15,000/month', tags:['pension','labour'] },
  { title:'Pradhan Mantri Gram Sadak Yojana', shortName:'PMGSY', description:'All-weather road connectivity to unconnected habitations with population above 250 in plain areas.', category:'Roads', ministry:'Ministry of Rural Development', level:'Central', status:'Active', benefitAmount:'Road infrastructure', applicationUrl:'pmgsy.nic.in', benefits:['All-weather road','Bridge construction','Connectivity to market'], tags:['roads','rural connectivity'] },
];

// Generate realistic complaint records
const generateComplaints = () => {
  const categories = ['Water Supply','Electricity','Road Damage','Sanitation / Drainage','School / Education','Health Centre','Street Lights','Other'];
  const priorities  = ['Low','Medium','High','Critical'];
  const statuses    = ['Pending','Acknowledged','In Progress','Resolved','Rejected'];
  const villages    = ['Sector-A','Sector-B','Sector-C','Sector-D','Main Village'];
  const names       = ['Ramesh Kumar','Priya Devi','Anil Singh','Sunita Verma','Mohan Lal','Kavita Rani','Suresh Patel','Geeta Sharma','Rajesh Gupta','Meena Bai'];

  return Array.from({ length: 30 }, (_, i) => {
    const cat      = categories[i % categories.length];
    const status   = statuses[i % statuses.length];
    const daysAgo  = Math.floor(Math.random() * 90);
    const created  = new Date(Date.now() - daysAgo * 86400000);
    const resolved = status === 'Resolved' ? new Date(created.getTime() + Math.random() * 7 * 86400000) : undefined;

    return {
      name:        names[i % names.length],
      phone:       `9${String(800000000 + i).padStart(9,'0')}`,
      village:     villages[i % villages.length],
      category:    cat,
      title:       `${cat} issue in ${villages[i % villages.length]}`,
      description: `There is a serious problem with ${cat.toLowerCase()} in our area. It has been affecting ${(i+1)*10} households for the past ${daysAgo} days. Immediate attention is required from the concerned authority.`,
      priority:    priorities[i % priorities.length],
      status,
      resolvedAt:  resolved,
      resolutionNote: resolved ? 'Issue has been resolved by the concerned department.' : undefined,
      createdAt:   created,

    };
  });
};

// Generate VillageData time series (last 30 days)
const generateVillageSnapshots = () =>
  Array.from({ length: 30 }, (_, i) => ({
    village:               'Main Village',
    recordedAt:            new Date(Date.now() - (29 - i) * 86400000),
    population:            14820,
    households:            3240,
    maleCount:             7600,
    femaleCount:           7220,
    literacyRate:          78,
    waterTankLevel:        40 + Math.round(Math.random() * 50),
    waterSupplyHours:      4 + Math.round(Math.random() * 3),
    householdsWithTap:     3100,
    electricityHours:      16 + Math.round(Math.random() * 4),
    loadSheddingHours:     8 - Math.round(Math.random() * 4),
    householdsElectrified: 3210,
    solarPanelsInstalled:  60,
    totalRoadKm:           48,
    puccaRoadKm:           34,
    kacchaRoadKm:          14,
    phcCount:              2,
    doctorsAvailable:      4 + Math.round(Math.random() * 2),
    immunizationRate:      82,
    schoolCount:           4,
    totalStudents:         1840,
    teacherCount:          48,
    dropoutRate:           4.2,
    odfStatus:             true,
    householdsWithToilet:  3200,
    drainCoverageKm:       18,
    cultivatedLandHa:      480,
    mainCrops:             ['Wheat','Rice','Cotton'],
    irrigatedLandHa:       320,
  }));

// ── Runner ─────────────────────────────────────────────────────
const run = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/smart_village_db');
  logger.info('Connected to MongoDB');

  if (process.argv.includes('--destroy')) {
    await Promise.all([
      User.deleteMany(), Complaint.deleteMany(),
      Infrastructure.deleteMany(), Scheme.deleteMany(), VillageData.deleteMany(),
    ]);
    logger.info('🗑️  All collections cleared');
    process.exit(0);
  }

  // Seed
  await Promise.all([
    User.deleteMany(), Complaint.deleteMany(),
    Infrastructure.deleteMany(), Scheme.deleteMany(), VillageData.deleteMany(),
  ]);

  const createdUsers = await User.create(users);
  const adminId = createdUsers[0]._id;

  await Infrastructure.create(infrastructureItems.map(i => ({ ...i, createdBy: adminId })));
  await Scheme.create(schemes.map(s => ({ ...s, createdBy: adminId })));
  await VillageData.create(generateVillageSnapshots());

  // Complaints need complaintId auto-generated one-by-one
  for (const c of generateComplaints()) {
    await Complaint.create(c);
  }

  logger.info(`✅ Seeded: ${users.length} users, 30 complaints, ${infrastructureItems.length} infra items, ${schemes.length} schemes, 30 village snapshots`);
  process.exit(0);
};

run().catch(err => { logger.error(err); process.exit(1); });
