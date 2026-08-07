require('dotenv').config();
const app = require('./src/app');

const setupCronJobs = require('./cronJobs');

const PORT = process.env.PORT || 5000;

setupCronJobs();

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Admin Dashboard: http://localhost:${PORT}/admin`);
  console.log(`API URL: http://localhost:${PORT}/api`);
});
