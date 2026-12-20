import 'dotenv/config';
import mongoose from 'mongoose';
import University from './src/models/university.model.js';
import College from './src/models/college.model.js';
import Course from './src/models/course.model.js';
import Exam from './src/models/Exam.js';
import Scholarship from './src/models/scholarship.model.js';
import Career from './src/models/career.model.js';

const IMG = [
  'https://images.unsplash.com/photo-1562774053-701939374585?w=900&q=80',
  'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=900&q=80',
  'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=900&q=80',
  'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=900&q=80',
  'https://images.unsplash.com/photo-1607237138185-eedd9c632b0b?w=900&q=80',
  'https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?w=900&q=80',
  'https://images.unsplash.com/photo-1571260899304-425eee4c7efc?w=900&q=80',
  'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=900&q=80',
  'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=900&q=80',
  'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=900&q=80',
];

const universities = [
  { name: 'Gujarat Technological University', shortName: 'GTU', category: 'State University', universityType: 'Public', establishedYear: 2007, accreditation: 'NAAC A', officialWebsite: 'https://www.gtu.ac.in', description: 'Premier technical university in Gujarat offering engineering, pharmacy, and management programs.', coverImage: IMG[0], logo: IMG[0] },
  { name: 'Delhi University', shortName: 'DU', category: 'Central University', universityType: 'Public', establishedYear: 1922, accreditation: 'NAAC A++', officialWebsite: 'https://www.du.ac.in', description: 'One of India’s oldest and most prestigious central universities.', coverImage: IMG[1], logo: IMG[1] },
  { name: 'Nirma University', shortName: 'NU', category: 'Private University', universityType: 'Private', establishedYear: 2003, accreditation: 'NAAC A+', officialWebsite: 'https://nirmauni.ac.in', description: 'Leading private university in Ahmedabad known for engineering, law, and management.', coverImage: IMG[2], logo: IMG[2] },
  { name: 'Savitribai Phule Pune University', shortName: 'SPPU', category: 'State University', universityType: 'Public', establishedYear: 1949, accreditation: 'NAAC A+', officialWebsite: 'https://www.unipune.ac.in', description: 'Known as the Oxford of the East with rich academic heritage.', coverImage: IMG[3], logo: IMG[3] },
  { name: 'VIT University', shortName: 'VIT', category: 'Deemed University', universityType: 'Private', establishedYear: 1984, accreditation: 'NAAC A++', officialWebsite: 'https://vit.ac.in', description: 'Top-ranked private technical institution with strong global placements.', coverImage: IMG[4], logo: IMG[4] },
  { name: 'Mumbai University', shortName: 'MU', category: 'State University', universityType: 'Public', establishedYear: 1857, accreditation: 'NAAC A++', officialWebsite: 'https://mu.ac.in', description: 'Historic university in Mumbai offering diverse undergraduate and postgraduate programs.', coverImage: IMG[5], logo: IMG[5] },
  { name: 'Manipal Academy of Higher Education', shortName: 'MAHE', category: 'Deemed University', universityType: 'Private', establishedYear: 1953, accreditation: 'NAAC A++', officialWebsite: 'https://manipal.edu', description: 'Internationally recognized university for medical, engineering, and design studies.', coverImage: IMG[6], logo: IMG[6] },
  { name: 'Banaras Hindu University', shortName: 'BHU', category: 'Central University', universityType: 'Public', establishedYear: 1916, accreditation: 'NAAC A', officialWebsite: 'https://www.bhu.ac.in', description: 'One of the largest residential universities in Asia.', coverImage: IMG[7], logo: IMG[7] },
  { name: 'Symbiosis International University', shortName: 'SIU', category: 'Deemed University', universityType: 'Private', establishedYear: 1971, accreditation: 'NAAC A++', officialWebsite: 'https://www.siu.edu.in', description: 'Renowned for management, law, and international student programs.', coverImage: IMG[8], logo: IMG[8] },
  { name: 'Indira Gandhi National Open University', shortName: 'IGNOU', category: 'Open University', universityType: 'Public', establishedYear: 1985, accreditation: 'NAAC A++', officialWebsite: 'https://www.ignou.ac.in', description: 'Largest distance and open learning university in India.', coverImage: IMG[9], logo: IMG[9] },
];

const colleges = [
  { name: 'IIT Bombay', category: 'Engineering', collegeType: 'Government', establishedYear: 1958, location: { city: 'Mumbai', state: 'Maharashtra', country: 'India' }, description: 'Premier engineering and research institute in India.', website: 'https://www.iitb.ac.in', image: IMG[0] },
  { name: 'IIM Ahmedabad', category: 'Management', collegeType: 'Autonomous', establishedYear: 1961, location: { city: 'Ahmedabad', state: 'Gujarat', country: 'India' }, description: 'Top business school in India known for global leadership programs.', website: 'https://www.iima.ac.in', image: IMG[1] },
  { name: 'AIIMS New Delhi', category: 'Medical', collegeType: 'Government', establishedYear: 1956, location: { city: 'New Delhi', state: 'Delhi', country: 'India' }, description: 'India’s top medical research and teaching institution.', website: 'https://www.aiims.edu', image: IMG[2] },
  { name: 'NIT Surat (SVNIT)', category: 'Engineering', collegeType: 'Government', establishedYear: 1961, location: { city: 'Surat', state: 'Gujarat', country: 'India' }, description: 'National Institute of Technology in Surat with strong placements.', website: 'https://www.svnit.ac.in', image: IMG[3] },
  { name: 'LD College of Engineering', category: 'Engineering', collegeType: 'Government', establishedYear: 1948, location: { city: 'Ahmedabad', state: 'Gujarat', country: 'India' }, description: 'Historic government engineering college in Ahmedabad.', website: 'https://ldce.ac.in', image: IMG[4] },
  { name: 'DAIICT Gandhinagar', category: 'Information Technology', collegeType: 'Private', establishedYear: 2001, location: { city: 'Gandhinagar', state: 'Gujarat', country: 'India' }, description: 'Specialized institute for ICT and computer science education.', website: 'https://www.daiict.ac.in', image: IMG[5] },
  { name: 'BITS Pilani', category: 'Engineering', collegeType: 'Private', establishedYear: 1964, location: { city: 'Pilani', state: 'Rajasthan', country: 'India' }, description: 'Renowned private institute for engineering and sciences.', website: 'https://www.bits-pilani.ac.in', image: IMG[6] },
  { name: 'SRCC Delhi', category: 'Commerce', collegeType: 'Government', establishedYear: 1926, location: { city: 'New Delhi', state: 'Delhi', country: 'India' }, description: 'Top commerce and economics college under Delhi University.', website: 'https://www.srcc.edu', image: IMG[7] },
  { name: 'NLSIU Bengaluru', category: 'Law', collegeType: 'Autonomous', establishedYear: 1986, location: { city: 'Bengaluru', state: 'Karnataka', country: 'India' }, description: 'India’s premier national law university.', website: 'https://www.nls.ac.in', image: IMG[8] },
  { name: 'NID Ahmedabad', category: 'Design', collegeType: 'Autonomous', establishedYear: 1961, location: { city: 'Ahmedabad', state: 'Gujarat', country: 'India' }, description: 'Internationally acclaimed design institute in Ahmedabad.', website: 'https://www.nid.edu', image: IMG[9] },
];

const courses = [
  { name: 'B.Tech CS', fullName: 'Bachelor of Technology in Computer Science', stream: 'Engineering', level: 'UG', duration: '4 Years', fees: 450000, careerOptions: 'Software Engineer, AI Engineer, Full Stack Developer', description: 'Comprehensive undergraduate degree in computing and software engineering.' },
  { name: 'MBBS', fullName: 'Bachelor of Medicine and Bachelor of Surgery', stream: 'Medical', level: 'UG', duration: '5.5 Years', fees: 800000, careerOptions: 'Doctor, Surgeon, Medical Researcher', description: 'Core medical qualification for aspiring doctors.' },
  { name: 'MBA', fullName: 'Master of Business Administration', stream: 'Management', level: 'PG', duration: '2 Years', fees: 600000, careerOptions: 'Product Manager, Consultant, Finance Manager', description: 'Postgraduate management degree for leadership careers.' },
  { name: 'BCA', fullName: 'Bachelor of Computer Applications', stream: 'Information Technology', level: 'UG', duration: '3 Years', fees: 180000, careerOptions: 'Web Developer, System Analyst, App Developer', description: 'Industry-focused IT degree covering programming and databases.' },
  { name: 'MCA', fullName: 'Master of Computer Applications', stream: 'Information Technology', level: 'PG', duration: '2 Years', fees: 240000, careerOptions: 'Cloud Architect, Backend Engineer, Data Engineer', description: 'Advanced postgraduate degree in software development.' },
  { name: 'B.Com (Hons)', fullName: 'Bachelor of Commerce Honours', stream: 'Commerce', level: 'UG', duration: '3 Years', fees: 120000, careerOptions: 'Chartered Accountant, Auditor, Financial Analyst', description: 'Specialized degree in accounting, finance, and economics.' },
  { name: 'B.Pharm', fullName: 'Bachelor of Pharmacy', stream: 'Pharmacy', level: 'UG', duration: '4 Years', fees: 320000, careerOptions: 'Pharmacist, Clinical Research Associate', description: 'Professional degree in pharmaceutical sciences.' },
  { name: 'LLB', fullName: 'Bachelor of Laws', stream: 'Law', level: 'UG', duration: '3 Years', fees: 220000, careerOptions: 'Advocate, Corporate Lawyer, Legal Advisor', description: 'Foundation law degree for legal practice and judiciary.' },
  { name: 'B.Des', fullName: 'Bachelor of Design', stream: 'Design', level: 'UG', duration: '4 Years', fees: 520000, careerOptions: 'UI/UX Designer, Product Designer, Graphic Designer', description: 'Creative undergraduate program in visual and product design.' },
  { name: 'M.Tech AI', fullName: 'Master of Technology in Artificial Intelligence', stream: 'Engineering', level: 'PG', duration: '2 Years', fees: 350000, careerOptions: 'ML Engineer, Data Scientist, Research Scientist', description: 'Specialized postgraduate degree in AI and machine learning.' },
];

const exams = [
  { name: 'JEE Main', shortName: 'JEE', conductingBody: 'NTA', stream: 'Engineering', level: 'UG', examType: 'National Level', description: 'National entrance exam for NITs, IIITs, and engineering colleges.' },
  { name: 'NEET UG', shortName: 'NEET', conductingBody: 'NTA', stream: 'Medical', level: 'UG', examType: 'National Level', description: 'Single national entrance exam for MBBS and BDS admissions.' },
  { name: 'CAT', shortName: 'CAT', conductingBody: 'IIMs', stream: 'Management', level: 'PG', examType: 'National Level', description: 'Premier MBA entrance exam for IIMs and top B-schools.' },
  { name: 'GATE', shortName: 'GATE', conductingBody: 'IITs / IISc', stream: 'Engineering', level: 'PG', examType: 'National Level', description: 'Graduate aptitude test for M.Tech admissions and PSU jobs.' },
  { name: 'CLAT', shortName: 'CLAT', conductingBody: 'Consortium of NLUs', stream: 'Law', level: 'UG', examType: 'National Level', description: 'Entrance exam for admission to National Law Universities.' },
  { name: 'GUJCET', shortName: 'GUJCET', conductingBody: 'GSEB', stream: 'Engineering', level: 'UG', examType: 'State Level', description: 'Gujarat state entrance test for engineering and pharmacy.' },
  { name: 'CUET UG', shortName: 'CUET', conductingBody: 'NTA', stream: 'Arts & Humanities', level: 'UG', examType: 'National Level', description: 'Common University Entrance Test for central universities.' },
  { name: 'BITSAT', shortName: 'BITSAT', conductingBody: 'BITS Pilani', stream: 'Engineering', level: 'UG', examType: 'University Level', description: 'Online entrance exam for BITS Pilani campuses.' },
  { name: 'NID DAT', shortName: 'NID', conductingBody: 'NID', stream: 'Design', level: 'UG', examType: 'Institute Level', description: 'Design aptitude test for B.Des and M.Des programs.' },
  { name: 'GPAT', shortName: 'GPAT', conductingBody: 'NBEMS', stream: 'Pharmacy', level: 'PG', examType: 'National Level', description: 'National entrance test for M.Pharm admissions.' },
];

const scholarships = [
  { name: 'Digital Gujarat Scholarship', provider: 'Govt of Gujarat', type: 'State Based', amount: '₹50,000', amountType: 'Per Year', description: 'State scholarship for SC/ST/OBC and EBC students of Gujarat.' },
  { name: 'MYSY Scholarship', provider: 'Govt of Gujarat', type: 'Merit Based', amount: '₹2,00,000', amountType: 'Per Year', description: 'Mukhyamantri Yuva Swavalamban Yojana for meritorious students.' },
  { name: 'National Scholarship Portal (NSP)', provider: 'Govt of India', type: 'Government', amount: '₹75,000', amountType: 'Per Year', description: 'Central government merit-cum-means scholarship scheme.' },
  { name: 'Reliance Foundation Scholarship', provider: 'Reliance Foundation', type: 'Private', amount: '₹2,00,000', amountType: 'Full Course', description: 'Supports bright undergraduate students across India.' },
  { name: 'Tata Trusts Scholarship', provider: 'Tata Trusts', type: 'Need Based', amount: '₹1,00,000', amountType: 'One Time', description: 'Financial aid for higher education in India and abroad.' },
  { name: 'AICTE Pragati Scholarship', provider: 'AICTE', type: 'Merit Based', amount: '₹50,000', amountType: 'Per Year', description: 'Encouraging girl students to pursue technical education.' },
  { name: 'HDFC Badhte Kadam', provider: 'HDFC Bank', type: 'Need Based', amount: '₹1,00,000', amountType: 'Per Year', description: 'Helps underprivileged students continue their studies.' },
  { name: 'INSPIRE Scholarship', provider: 'DST India', type: 'Merit Based', amount: '₹80,000', amountType: 'Per Year', description: 'For top 1% science students pursuing B.Sc / M.Sc.' },
  { name: 'Aditya Birla Scholarship', provider: 'Aditya Birla Group', type: 'College Specific', amount: '₹1,80,000', amountType: 'Per Year', description: 'Awarded to top students at IITs, IIMs, and NLUs.' },
  { name: 'Kotak Kanya Scholarship', provider: 'Kotak Education Foundation', type: 'Need Based', amount: '₹1,50,000', amountType: 'Per Year', description: 'Scholarship for meritorious girl students pursuing graduation.' },
];

const careers = [
  { name: 'Software Engineer', stream: 'Engineering', averageSalary: '8 - 25 LPA', salaryMin: 8, salaryMax: 25, salaryUnit: 'LPA', growthLevel: 'Very High', skills: ['JavaScript', 'React', 'Node.js', 'SQL'], shortDescription: 'Design, build, and maintain scalable software systems.' },
  { name: 'Data Scientist', stream: 'Information Technology', averageSalary: '10 - 28 LPA', salaryMin: 10, salaryMax: 28, salaryUnit: 'LPA', growthLevel: 'Very High', skills: ['Python', 'Machine Learning', 'Statistics'], shortDescription: 'Extract insights from complex data using ML models.' },
  { name: 'Doctor (MBBS)', stream: 'Medical', averageSalary: '8 - 30 LPA', salaryMin: 8, salaryMax: 30, salaryUnit: 'LPA', growthLevel: 'High', skills: ['Clinical Diagnosis', 'Patient Care', 'Anatomy'], shortDescription: 'Diagnose and treat patients in hospitals and clinics.' },
  { name: 'Product Manager', stream: 'Management', averageSalary: '12 - 35 LPA', salaryMin: 12, salaryMax: 35, salaryUnit: 'LPA', growthLevel: 'High', skills: ['Strategy', 'UX', 'Analytics', 'Agile'], shortDescription: 'Lead product vision, roadmap, and cross-functional teams.' },
  { name: 'UI/UX Designer', stream: 'Design', averageSalary: '6 - 20 LPA', salaryMin: 6, salaryMax: 20, salaryUnit: 'LPA', growthLevel: 'High', skills: ['Figma', 'User Research', 'Prototyping'], shortDescription: 'Craft intuitive and engaging digital product experiences.' },
  { name: 'Chartered Accountant', stream: 'Commerce', averageSalary: '9 - 24 LPA', salaryMin: 9, salaryMax: 24, salaryUnit: 'LPA', growthLevel: 'High', skills: ['Accounting', 'Taxation', 'Auditing'], shortDescription: 'Manage financial audits, taxation, and corporate finance.' },
  { name: 'Corporate Lawyer', stream: 'Law', averageSalary: '8 - 25 LPA', salaryMin: 8, salaryMax: 25, salaryUnit: 'LPA', growthLevel: 'Moderate', skills: ['Legal Drafting', 'Negotiation', 'Compliance'], shortDescription: 'Advise businesses on contracts, mergers, and legal risk.' },
  { name: 'AI/ML Engineer', stream: 'Engineering', averageSalary: '12 - 40 LPA', salaryMin: 12, salaryMax: 40, salaryUnit: 'LPA', growthLevel: 'Very High', skills: ['PyTorch', 'Deep Learning', 'LLMs'], shortDescription: 'Build intelligent systems powered by modern AI models.' },
  { name: 'Cybersecurity Analyst', stream: 'Information Technology', averageSalary: '7 - 22 LPA', salaryMin: 7, salaryMax: 22, salaryUnit: 'LPA', growthLevel: 'Very High', skills: ['Networking', 'Ethical Hacking', 'SIEM'], shortDescription: 'Protect systems, networks, and cloud data from threats.' },
  { name: 'Pharmacist', stream: 'Pharmacy', averageSalary: '4 - 12 LPA', salaryMin: 4, salaryMax: 12, salaryUnit: 'LPA', growthLevel: 'Moderate', skills: ['Pharmacology', 'Quality Control', 'Clinical Knowledge'], shortDescription: 'Dispense medications and support pharmaceutical research.' },
];

async function upsertMany(Model, items, keyField = 'name') {
  for (const item of items) {
    await Model.findOneAndUpdate(
      { [keyField]: item[keyField] },
      { $set: item },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }
}

async function run() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error('MONGO_URI is not set in Backend/.env');
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log('Connected to MongoDB Atlas');

  await upsertMany(University, universities);
  console.log('Seeded 10 Universities');

  await upsertMany(College, colleges);
  console.log('Seeded 10 Colleges');

  await upsertMany(Course, courses);
  console.log('Seeded 10 Courses');

  await upsertMany(Exam, exams);
  console.log('Seeded 10 Exams');

  await upsertMany(Scholarship, scholarships);
  console.log('Seeded 10 Scholarships');

  await upsertMany(Career, careers);
  console.log('Seeded 10 Careers');

  await mongoose.disconnect();
  console.log('Done! All 60 sample records seeded successfully.');
}

run().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
