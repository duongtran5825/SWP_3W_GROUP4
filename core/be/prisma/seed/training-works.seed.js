import { seedDemoOpenClasses } from './training-open-classes.seed.js';
import { seedAdminEnrollments, seedSupportRequests } from './support-requests.seed.js';
import { seedSampleTrainingWorks } from './training-samples.seed.js';

/** Seed demo classes, support records, enrollments, and training work. */
export async function seedTrainingWorks() {
  await seedDemoOpenClasses();
  await seedAdminEnrollments();
  await seedSupportRequests();
  await seedSampleTrainingWorks();
}
