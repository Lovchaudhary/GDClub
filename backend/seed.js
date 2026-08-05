/**
 * GSAC database seeder — fills MongoDB with a complete demo dataset:
 * users (admins + members with testimonials), events, projects,
 * discussions and knowledge-hub blog posts.
 *
 * Run:  npm run seed
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Event = require('./models/Event');
const Project = require('./models/Project');
const Discussion = require('./models/Discussion');
const BlogPost = require('./models/BlogPost');
const Application = require('./models/Application');

const daysFromNow = d => new Date(Date.now() + d * 24 * 60 * 60 * 1000);

const seed = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes('<')) {
    console.error('❌ Set a real MONGODB_URI in backend/.env first (Atlas connection string).');
    process.exit(1);
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log(`Connected to ${mongoose.connection.host}/${mongoose.connection.name}`);

  // ── wipe ──────────────────────────────────────────────
  await Promise.all([
    User.deleteMany({}),
    Event.deleteMany({}),
    Project.deleteMany({}),
    Discussion.deleteMany({}),
    BlogPost.deleteMany({}),
    Application.deleteMany({}),
  ]);
  console.log('Cleared existing collections');

  // ── users ─────────────────────────────────────────────
  const usersData = [
    { collegeId: 'ADMIN001', password: 'admin@gsac2025', name: 'Hunar', role: 'admin', batch: '2025',
      bio: 'Google Student Ambassador 2025 | Founder of GSAC', skills: ['Leadership', 'Web Development', 'Cloud Computing'],
      testimonial: 'Founding GSAC taught me that the fastest way to learn is to build with others.' },
    { collegeId: 'ADMIN002', password: 'admin@gsac2025', name: 'Lov Chaudhary', role: 'admin', batch: '2025',
      bio: 'Google Student Ambassador 2025 | Co-Founder of GSAC', skills: ['AI/ML', 'Full Stack Development', 'Open Source'],
      testimonial: 'GSAC turned classroom theory into shipped projects. That changes everything.' },
    { collegeId: 'CS2025001', password: 'member123', name: 'Krishna Acharya', role: 'member', batch: '2025',
      bio: 'Passionate developer and open-source contributor', skills: ['Python', 'React', 'Machine Learning'],
      testimonial: 'From my first pull request to mentoring juniors — GSAC has been my launchpad.' },
    { collegeId: 'CS2025002', password: 'member123', name: 'Ananya Sharma', role: 'member', batch: '2026',
      bio: 'Frontend enthusiast exploring design systems', skills: ['JavaScript', 'Figma', 'CSS'],
      testimonial: 'The weekly workshops gave me confidence to build my own portfolio from scratch.' },
    { collegeId: 'CS2025003', password: 'member123', name: 'Rohan Verma', role: 'member', batch: '2026',
      bio: 'Backend developer, loves databases and APIs', skills: ['Node.js', 'MongoDB', 'Docker'],
      testimonial: 'Hackathon nights at GSAC are the best memories of my college life.' },
    { collegeId: 'CS2025004', password: 'member123', name: 'Priya Patel', role: 'member', batch: '2027',
      bio: 'Aspiring GSoC contributor', skills: ['C++', 'Git', 'Open Source'],
      testimonial: 'The GSoC guidance track helped me pick an org and write a real proposal.' },
    { collegeId: 'CS2025005', password: 'member123', name: 'Aditya Singh', role: 'member', batch: '2027',
      bio: 'Cloud and DevOps learner', skills: ['GCP', 'Kubernetes', 'Linux'],
      testimonial: 'Learning Google Cloud with peers made a hard topic actually fun.' },
    { collegeId: 'CS2025006', password: 'member123', name: 'Sneha Gupta', role: 'member', batch: '2026',
      bio: 'ML researcher in the making', skills: ['TensorFlow', 'Python', 'Statistics'],
      testimonial: 'I presented my first tech talk at GSAC — terrifying, then thrilling.' },
  ];

  const users = [];
  for (const u of usersData) {
    const user = new User(u);
    await user.save(); // save() so the pre-save bcrypt hook runs
    users.push(user);
  }
  const [admin, admin2, krishna, ananya, rohan] = users;
  console.log(`Seeded ${users.length} users`);

  // ── events ────────────────────────────────────────────
  const events = await Event.insertMany([
    { title: 'Google Cloud Study Jam', description: 'Hands-on labs covering Compute Engine, Cloud Run and BigQuery. Earn Google Cloud skill badges while you learn.',
      date: daysFromNow(14), type: 'upcoming', venue: 'Seminar Hall A', tags: ['cloud', 'workshop'], createdBy: admin._id,
      images: ['https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80'] },
    { title: 'GSAC Hackathon 2026', description: '24-hour build sprint. Teams of four, real problem statements, mentors on the floor all night.',
      date: daysFromNow(30), type: 'upcoming', venue: 'Innovation Lab', tags: ['hackathon'], createdBy: admin._id,
      images: ['https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80'] },
    { title: 'GSoC Proposal Bootcamp', description: 'Week-long mentorship on choosing organizations, reading codebases and writing winning proposals.',
      date: daysFromNow(7), type: 'upcoming', venue: 'Room 204', tags: ['gsoc', 'open-source'], createdBy: admin2._id,
      images: ['https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80'] },
    { title: 'Intro to Gemini API Workshop', description: 'Build your first AI-powered app with the Gemini API — prompt design, function calling and streaming.',
      date: daysFromNow(2), endDate: daysFromNow(3), type: 'ongoing', venue: 'CS Lab 3', tags: ['ai', 'workshop'], createdBy: admin._id,
      images: ['https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80'] },
    { title: 'Git & GitHub Zero to Hero', description: 'From init to rebase — version control fundamentals every developer needs, with live exercises.',
      date: daysFromNow(-20), type: 'past', venue: 'Seminar Hall B', tags: ['git', 'workshop'], createdBy: admin2._id,
      images: ['https://images.unsplash.com/photo-1556075798-4825dfaaf498?auto=format&fit=crop&w=1200&q=80'] },
    { title: 'Tech Talk: Life at a Startup', description: 'Alumni panel on shipping fast, wearing many hats and choosing your first job wisely.',
      date: daysFromNow(-45), type: 'past', venue: 'Auditorium', tags: ['tech-talk', 'career'], createdBy: admin._id,
      images: ['https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1200&q=80'] },
    { title: 'Smart India Hackathon Prep', description: 'Problem-statement deep dives and team formation for SIH 2025 finalists.',
      date: daysFromNow(-70), type: 'past', venue: 'Innovation Lab', tags: ['hackathon', 'sih'], createdBy: admin2._id,
      images: ['https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80'] },
    { title: 'Open Source Sprint Night', description: 'An evening dedicated to first pull requests — good-first-issues, maintainer etiquette and pizza.',
      date: daysFromNow(-10), type: 'past', venue: 'CS Lab 1', tags: ['open-source'], createdBy: admin._id,
      images: ['https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80'] },
  ]);
  console.log(`Seeded ${events.length} events`);

  // ── projects ──────────────────────────────────────────
  const projectsData = [
    { title: 'Campus Connect', description: 'A student super-app: mess menus, timetables, lost & found and club announcements in one place. Built with React Native and Firebase.',
      status: 'in-progress', techStack: ['React Native', 'Firebase', 'Node.js'], progress: 65,
      members: [krishna._id, ananya._id], maxMembers: 6, createdBy: admin._id, githubUrl: 'https://github.com/gsac/campus-connect' },
    { title: 'GSAC Website', description: 'The very site you are looking at — MERN stack with a royal editorial design system and React Bits animations.',
      status: 'in-progress', techStack: ['MongoDB', 'Express', 'React', 'Node.js'], progress: 80,
      members: [rohan._id], maxMembers: 5, createdBy: admin._id, githubUrl: 'https://github.com/gsac/website' },
    { title: 'AttendEase', description: 'Face-recognition attendance system for classrooms using OpenCV and a FastAPI backend.',
      status: 'planning', techStack: ['Python', 'OpenCV', 'FastAPI'], progress: 15,
      members: [], maxMembers: 4, createdBy: admin2._id },
    { title: 'EcoTrack', description: 'IoT dashboard tracking campus energy and water usage with live charts and anomaly alerts.',
      status: 'review', techStack: ['ESP32', 'MQTT', 'Grafana', 'InfluxDB'], progress: 90,
      members: [krishna._id], maxMembers: 4, createdBy: admin2._id },
    { title: 'PlacementPrep AI', description: 'Mock-interview bot with Gemini: DSA hints, behavioural rounds and resume feedback.',
      status: 'completed', techStack: ['Gemini API', 'Next.js', 'PostgreSQL'], progress: 100,
      members: [ananya._id, rohan._id], maxMembers: 6, createdBy: admin._id, githubUrl: 'https://github.com/gsac/placement-prep' },
  ];
  const projects = [];
  for (const p of projectsData) {
    const project = await Project.create(p);
    await Discussion.create({
      project: project._id,
      messages: project.members.length
        ? [{ sender: admin._id, content: `Welcome to the ${project.title} discussion! Standups every Friday 6pm.` }]
        : [],
    });
    projects.push(project);
  }
  console.log(`Seeded ${projects.length} projects (+ discussion threads)`);

  // ── knowledge hub posts ───────────────────────────────
  const posts = await BlogPost.insertMany([
    { title: 'The Complete GSoC Roadmap for Beginners', category: 'gsoc', tags: ['gsoc', 'open-source', 'roadmap'], createdBy: admin._id,
      coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
      content: 'Google Summer of Code can feel intimidating, but the path is well-trodden. Start in December: pick two or three organizations whose product you actually use. Read their contribution guide, set up the dev environment, and fix one small bug before February. Your proposal should show three things — you understand the codebase, you have a realistic timeline, and you communicate clearly. In this guide we break down each phase month by month, with links to past accepted proposals and a checklist you can copy.' },
    { title: 'Free Google Cloud Credits Every Student Should Claim', category: 'opportunities', tags: ['cloud', 'credits'], createdBy: admin2._id,
      coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
      content: 'Between the GitHub Student Developer Pack, Google Cloud skill badges and the Arcade program, a student can access hundreds of dollars in cloud credits without a credit card. Here is exactly where to sign up, what each program includes, and how our members used them to host real projects for free.' },
    { title: 'DSA Resources That Actually Work', category: 'resources', tags: ['dsa', 'interviews'], createdBy: admin._id,
      coverImage: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=1200&q=80',
      content: 'Skip the 40-hour playlists. Our seniors who cracked top product companies converged on the same short list: one structured course for concepts, one curated sheet of 150 problems, and daily contests for speed. This post lists them in order, with advice on when to move from topic-wise practice to timed mocks.' },
    { title: 'How to Read a Large Codebase Without Drowning', category: 'learning', tags: ['open-source', 'skills'], createdBy: admin2._id,
      coverImage: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1200&q=80',
      content: 'Every new contributor hits the same wall: ten thousand files and no map. The trick is to trace one feature end to end — find the entry point, follow a request through the layers, and write down the path as you go. We walk through this method on a real open-source project, with the exact grep and debugger workflow.' },
    { title: 'Research Internships in India: The Definitive List', category: 'opportunities', tags: ['internships', 'research'], createdBy: admin._id,
      coverImage: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=80',
      content: 'IAS SRFP, IIT summer fellowships, IISc, ISRO, and international programs like MITACS and DAAD-WISE — deadlines cluster between October and February. This post tracks every major program with eligibility, stipend and application tips from members who got in.' },
    { title: 'Why Every Project Needs a README Before Code', category: 'general', tags: ['best-practices'], createdBy: admin2._id,
      coverImage: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80',
      content: 'Writing the README first forces you to define the problem, the user and the scope before you write a line of code. It is the cheapest design tool that exists. Here is the four-section template GSAC uses for every club project, and why it kills scope creep.' },
  ]);
  console.log(`Seeded ${posts.length} knowledge hub posts`);

  console.log('\n✅ Database seeded successfully!\n');
  console.log('Logins:');
  console.log('  Admin  → ADMIN001 / admin@gsac2025');
  console.log('  Member → CS2025001 / member123');
  await mongoose.disconnect();
  process.exit(0);
};

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
