export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  type: string;
  salary: string;
  description: string;
  postedBy: string;
  createdAt: string;
}

export interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  seekerName: string;
  seekerEmail: string;
  seekerPhone: string;
  resumeName: string;
  status: 'Pending' | 'Reviewing' | 'Accepted' | 'Rejected';
  appliedAt: string;
}

export interface User {
  name: string;
  email: string;
  role: 'hr' | 'seeker';
  phone?: string;
}

export const INITIAL_JOBS: Job[] = [
  {
    id: "job-1",
    title: "Senior Frontend Engineer",
    company: "PixelCraft Studios",
    location: "San Francisco, CA (Hybrid)",
    type: "Full-time",
    salary: "$140,000 - $180,000",
    description: "We are seeking a talented Senior Frontend Engineer with expert-level knowledge of React, Next.js, and modern CSS architectures. In this role, you will lead the development of our flagship design platform, collaborate closely with UI/UX designers, and optimize performance for complex user interfaces. You will have a direct impact on the technical direction of our frontend systems.",
    postedBy: "hr@pixelcraft.com",
    createdAt: "2026-07-10"
  },
  {
    id: "job-2",
    title: "Product Designer (UI/UX)",
    company: "Vortex Labs",
    location: "Remote (US/Canada)",
    type: "Full-time",
    salary: "$110,000 - $140,000",
    description: "Vortex Labs is looking for a Product Designer to design beautiful, intuitive, and high-performance interfaces for our SaaS analytical platform. You will be responsible for user research, wireframing, high-fidelity UI design, and building prototypes. A strong portfolio showing clean typography, responsive grids, and design systems is required.",
    postedBy: "hr@vortex.io",
    createdAt: "2026-07-12"
  },
  {
    id: "job-3",
    title: "Staff Full Stack Developer",
    company: "Nova Finance",
    location: "New York, NY",
    type: "Full-time",
    salary: "$180,000 - $220,000",
    description: "Join our core engineering team to build secure, scalable, and high-throughput financial infrastructure. You will work with Node.js, TypeScript, PostgreSQL, and AWS, alongside our modern Next.js admin portals. Strong system design capabilities, database optimization skills, and security-first mindset are essential.",
    postedBy: "hr@novafinance.com",
    createdAt: "2026-07-13"
  },
  {
    id: "job-4",
    title: "DevOps Engineer",
    company: "CloudScale Systems",
    location: "Remote (Global)",
    type: "Contract",
    salary: "$90 - $120 / hour",
    description: "We are seeking a DevOps Engineer to help manage and scale our Kubernetes-based infrastructure. You will write clean Terraform configurations, manage CI/CD pipelines in GitHub Actions, and improve our monitoring and alerting setups. Experience with AWS, Docker, Kubernetes, and Prometheus is highly desirable.",
    postedBy: "hr@cloudscale.net",
    createdAt: "2026-07-14"
  }
];

export const INITIAL_APPLICATIONS: Application[] = [
  {
    id: "app-1",
    jobId: "job-1",
    jobTitle: "Senior Frontend Engineer",
    company: "PixelCraft Studios",
    seekerName: "John Doe",
    seekerEmail: "john@seeker.com",
    seekerPhone: "+1 (555) 019-2834",
    resumeName: "john_doe_resume.pdf",
    status: "Pending",
    appliedAt: "2026-07-14"
  }
];

// Helper functions for client-side storage mock
export function getStoredJobs(): Job[] {
  if (typeof window === 'undefined') return INITIAL_JOBS;
  const stored = localStorage.getItem('hirelens_jobs');
  if (!stored) {
    localStorage.setItem('hirelens_jobs', JSON.stringify(INITIAL_JOBS));
    return INITIAL_JOBS;
  }
  return JSON.parse(stored);
}

export function saveJob(job: Omit<Job, 'id' | 'createdAt'>): Job {
  const jobs = getStoredJobs();
  const newJob: Job = {
    ...job,
    id: `job-${Date.now()}`,
    createdAt: new Date().toISOString().split('T')[0]
  };
  jobs.unshift(newJob);
  localStorage.setItem('hirelens_jobs', JSON.stringify(jobs));
  return newJob;
}

export function getStoredApplications(): Application[] {
  if (typeof window === 'undefined') return INITIAL_APPLICATIONS;
  const stored = localStorage.getItem('hirelens_applications');
  if (!stored) {
    localStorage.setItem('hirelens_applications', JSON.stringify(INITIAL_APPLICATIONS));
    return INITIAL_APPLICATIONS;
  }
  return JSON.parse(stored);
}

export function saveApplication(app: Omit<Application, 'id' | 'status' | 'appliedAt'>): Application {
  const apps = getStoredApplications();
  const newApp: Application = {
    ...app,
    id: `app-${Date.now()}`,
    status: 'Pending',
    appliedAt: new Date().toISOString().split('T')[0]
  };
  apps.unshift(newApp);
  localStorage.setItem('hirelens_applications', JSON.stringify(apps));
  return newApp;
}

export function getCurrentUser(): User | null {
  if (typeof window === 'undefined') return null;
  const stored = localStorage.getItem('hirelens_user');
  return stored ? JSON.parse(stored) : null;
}

export function setCurrentUser(user: User | null): void {
  if (typeof window === 'undefined') return;
  if (user) {
    localStorage.setItem('hirelens_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('hirelens_user');
  }
}
