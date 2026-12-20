import 'dotenv/config';
import connectDB from './src/config/db.js';
import app from './src/app.js';

const PORT = process.env.PORT || 5001;

try {
  await connectDB();
} catch (error) {
  console.error(`Failed to start server: ${error.message}`);
  process.exit(1);
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT} (Listening on 0.0.0.0 for local network & mobile devices)`);
});
