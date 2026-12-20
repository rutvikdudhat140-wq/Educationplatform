import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import userRoutes from './routes/user.routes.js';
import adminRoutes from './routes/admin.routes.js';
import collegeRoutes from './routes/college.routes.js';
import courseRoutes from './routes/course.routes.js';
import cutoffRoutes from './routes/cutoff.routes.js';
import careerRoutes from './routes/career.routes.js';
import universityRoutes from './routes/university.routes.js';
import admissionRoutes from './routes/admission.routes.js';
import adminAdmissionRoutes from './routes/adminAdmission.routes.js';
import universityApplicationRoutes from './routes/universityApplication.routes.js';
import examRoutes from './routes/examRoutes.js';
import examSessionRoutes from './routes/examSessionRoutes.js';
import examDateRoutes from './routes/examDateRoutes.js';
import examEligibilityRoutes from './routes/examEligibilityRoutes.js';
import examPreparationRoutes from './routes/examPreparationRoutes.js';
import predictionRoutes from './routes/prediction.routes.js';
import examPatternRoutes from './routes/exam-patternRoutes.js';
import reviewRoutes from './routes/review.routes.js';
import rankingRoutes from './routes/ranking.routes.js';
import counsellingRoutes from './routes/counselling.routes.js';
import adminCounsellingRoutes from './routes/adminCounselling.routes.js';
import recommendationRoutes from './routes/recommendation.routes.js';
import scholarshipRoutes from './routes/scholarship.routes.js';
import adminScholarshipRoutes from './routes/adminScholarship.routes.js';
import educationLoanRoutes from './routes/educationLoanRoutes.js';
import onlineCourseRoutes from './routes/onlineCourse.routes.js';
import certificateRoutes from './routes/certificate.routes.js';
import adminOnlineCourseRoutes from './routes/adminOnlineCourse.routes.js';
import educationUpdateRoutes from './routes/educationUpdate.routes.js';
import educationAlertRoutes from './routes/educationAlert.routes.js';
import adminEducationUpdateRoutes from './routes/adminEducationUpdate.routes.js';
import questionRoutes from './routes/question.routes.js';
import adminQuestionRoutes from './routes/adminQuestion.routes.js';
import {
  buildRouter as buildExamResourceRouter,
  resourceTypeFromMount,
} from './routes/examResourceRoutes.js';

const EXAM_RESOURCE_MOUNTS = [
  '/api/exam-syllabus',
  '/api/exam-sample-paper',
  '/api/exam-mock-test',
  '/api/exam-faq',
];

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.resolve(__dirname, '../uploads');

const allowedOrigins = (
  process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://localhost:5174'
)
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const app = express();
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));

app.get('/api/health', (req, res) => {
  res.json({ success: true, status: 'ok' });
});

app.use('/api/user', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/college', collegeRoutes);
app.use('/api/colleges', collegeRoutes);
app.use('/api/course', courseRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/cutoffs', cutoffRoutes);
app.use('/api/career', careerRoutes);
app.use('/api/careers', careerRoutes);
app.use('/api/university', universityRoutes);
app.use('/api/admissions', admissionRoutes);
app.use('/api/admin/admissions', adminAdmissionRoutes);
app.use('/api/university-applications', universityApplicationRoutes);
app.use('/api/exam', examRoutes);
app.use('/api/exam-session', examSessionRoutes);
app.use('/api/exam-date', examDateRoutes);
app.use('/api/exam-eligibility', examEligibilityRoutes);
app.use('/api/exam-preparation', examPreparationRoutes);
app.use('/api', predictionRoutes);
app.use('/api/exam-pattern', examPatternRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/rankings', rankingRoutes);
app.use('/api/counselling', counsellingRoutes);
app.use('/api/admin/counselling', adminCounsellingRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/scholarships', scholarshipRoutes);
app.use('/api/admin', adminScholarshipRoutes);
app.use('/api/education-loan', educationLoanRoutes);
app.use('/api/online-courses', onlineCourseRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/admin', adminOnlineCourseRoutes);
app.use('/api', educationUpdateRoutes);
app.use('/api', educationAlertRoutes);
app.use('/api/admin', adminEducationUpdateRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/admin', adminQuestionRoutes);

for (const mount of EXAM_RESOURCE_MOUNTS) {
  app.use(mount, buildExamResourceRouter(mount, resourceTypeFromMount(mount)));
}

// Central error handler so unhandled route errors return JSON instead of HTML.
app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
});

export default app;
