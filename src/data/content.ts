/**
 * Single source of truth for every word on the site.
 * Career data verified against LinkedIn, Sep 2026.
 *
 * ┌─ UNVERIFIED — needs Nithees to confirm before this ships ────────────────┐
 * │ Anything marked NEEDS_CONFIRM below is either inferred or missing.       │
 * │ Nothing in this file should be a number nobody can stand behind.         │
 * └─────────────────────────────────────────────────────────────────────────┘
 */

export const PROFILE = {
  name: 'Nithees Balaji Mohan',
  short: 'Nithees',
  initials: 'NBM',
  role: 'Senior DevOps Engineer',
  company: 'Tata Consultancy Services',
  client: 'Allianz Technology',
  location: 'Bangkok, Thailand',
  timezone: 'Asia/Bangkok',
  tzLabel: 'UTC+7',
  email: 'nitheesbalaji@gmail.com',
  github: 'https://github.com/nitheesb',
  githubUser: 'nitheesb',
  linkedin: 'https://www.linkedin.com/in/nithees-balaji',
  resume: '/resume.pdf',
  site: 'https://nithees.vercel.app',
  available: true,
  availableFor: 'consulting, contract & senior platform roles',

  /** Sep 2016 — years of experience is computed, so it never goes stale. */
  careerStart: '2016-09-01',

  headline: 'I keep production boring — and cloud bills smaller.',
  /** Shorter variant: the full headline wraps to four lines at 390px. */
  headlineShort: 'I keep production boring.',

  /**
   * The proof line. This is the most important sentence on the site — it is the
   * whole pitch in one mono line, directly under the headline.
   * Every claim here must be one Nithees can defend in an interview.
   */
  proof: [
    '10 yrs',
    'led DevOps at Rabbit Care 3.5 yrs',
    '−18% GCP spend',
    '−30% incident response',
  ],

  /**
   * The lede says what he DOES. It deliberately does not repeat the job title,
   * which already appears in the eyebrow above it.
   */
  lede:
    'I take platforms from click-ops and surprise invoices to GitOps, autoscaling and a Terraform state you can actually trust. Ten years of it, most recently across two insurance businesses in Bangkok.',
  ledeShort: 'Kubernetes, Terraform and cloud spend that goes down instead of up.',

  seoDescription:
    'Nithees Balaji Mohan — Senior DevOps Engineer in Bangkok. Kubernetes, Terraform, GCP/AWS cost optimization and CI/CD for teams that need production to stay boring.',
} as const;

/* ─────────────────────────────────────────────────────────────────────────────
   THE LEDGER
   Four numbers, presented as a cost report rather than as gradient tiles.
   All four come from Nithees' own published claims (LinkedIn + prior site).
   ──────────────────────────────────────────────────────────────────────────── */

export type LedgerRow = {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  label: string;
  detail: string;
  /** Normalized 0..1 sparkline. Higher = better outcome, so cost trends invert. */
  trend: number[];
};

export const LEDGER: LedgerRow[] = [
  {
    value: 18,
    prefix: '−',
    suffix: '%',
    label: 'GCP spend',
    detail: 'Sustained reduction at Rabbit Care, no reliability traded away',
    trend: [1, 0.94, 0.9, 0.72, 0.66, 0.44, 0.3, 0.24, 0.2],
  },
  {
    value: 30,
    prefix: '−',
    suffix: '%',
    label: 'Incident response time',
    detail: 'Faster detection and a runbook the on-call rotation could follow',
    trend: [1, 0.92, 0.88, 0.7, 0.62, 0.48, 0.36, 0.3, 0.26],
  },
  {
    value: 60,
    prefix: '−',
    suffix: '%',
    label: 'Deployment errors',
    detail: 'After standardising pipelines and moving scanning to PR time at Brikl',
    trend: [1, 0.9, 0.86, 0.64, 0.55, 0.4, 0.3, 0.22, 0.18],
  },
  {
    value: 96.9,
    suffix: '%',
    decimals: 1,
    label: 'Uptime held',
    detail: 'Across the platform through migration and peak load',
    trend: [0.86, 0.9, 0.84, 0.94, 0.92, 0.97, 0.95, 0.99, 1],
  },
];

/* ─────────────────────────────────────────────────────────────────────────────
   ROLES
   ──────────────────────────────────────────────────────────────────────────── */

export type Role = {
  id: string;
  company: string;
  title: string;
  /** Promotions and client names — shown, never hidden. */
  sub?: string;
  start: string;
  end: string | null;
  /** One axis for every row: duration. "NOW" only for the current role. */
  badge: string;
  location: string;
  summary: string;
  stack: string[];
  /** Months, for the proportional tenure bar. */
  months: number;
  current?: boolean;
};

export const ROLES: Role[] = [
  {
    id: 'tcs',
    company: 'Tata Consultancy Services',
    title: 'Senior DevOps Engineer',
    sub: 'Client: Allianz Technology',
    start: 'Aug 2026',
    end: null,
    badge: 'NOW',
    location: 'Bangkok, Thailand',
    summary:
      'Platform engineering for a global insurer. Kubernetes workloads, hardened delivery pipelines, and Gen-AI tooling folded into how software actually gets shipped.',
    stack: ['Kubernetes', 'Terraform', 'Gen AI', 'Platform Engineering'],
    months: 2,
    current: true,
  },
  {
    id: 'rabbitcare',
    company: 'Rabbit Care',
    // The promotion is the strongest seniority signal on the page. It leads.
    title: 'DevOps Team Lead',
    sub: 'Promoted from Senior DevOps Engineer, Nov 2024',
    start: 'Mar 2023',
    end: 'Jul 2026',
    badge: '3 yrs 5 mos',
    location: 'Bangkok, Thailand',
    summary:
      "Led the GKE migration for Thailand's largest insurance marketplace, then built the automation to keep it cheap: rightsizing policies, tested DR protocols, and an incident process the team could follow at 3am.",
    stack: ['GKE', 'Terraform', 'Helm', 'FinOps', 'ArgoCD'],
    months: 41,
  },
  {
    id: 'brikl',
    company: 'Brikl',
    title: 'DevOps Engineer',
    start: 'May 2022',
    end: 'Jan 2023',
    badge: '9 mos',
    location: 'Bangkok, Thailand',
    summary:
      'Built AWS landing zones in Terraform and standardised GitHub Actions pipelines with SAST/DAST gates in front of production — deployment errors down 60%.',
    stack: ['AWS', 'GitHub Actions', 'SAST/DAST'],
    months: 9,
  },
  {
    id: 'intertrust',
    company: 'Intertrust',
    title: 'DevOps Engineer',
    sub: 'ExpressPlay DRM',
    start: 'Aug 2021',
    end: 'Apr 2022',
    badge: '9 mos',
    location: 'Bangkok, Thailand',
    summary:
      'Terraform-driven environment spin-up and teardown across multiple production services, plus deployment and support of resilient REST microservices.',
    stack: ['AWS', 'Terraform', 'REST'],
    months: 9,
  },
  {
    id: 'byjus',
    company: "BYJU'S",
    title: 'DevOps Engineer',
    start: 'Dec 2020',
    end: 'Aug 2021',
    badge: '9 mos',
    location: 'Bengaluru, India',
    summary:
      'ECS container workloads at edtech scale, with GCP replicas of key production services standing by for disaster readiness.',
    stack: ['AWS ECS', 'GCP DR'],
    months: 9,
  },
  {
    id: 'binfex',
    company: 'Binfex Technology Solutions',
    title: 'DevOps Engineer',
    start: 'Sep 2016',
    end: 'Dec 2020',
    badge: '4 yrs 4 mos',
    location: 'India',
    summary:
      'Designed highly-available Jenkins pipelines across cloud and on-prem, with Nagios and Splunk monitoring behind zero-downtime operations.',
    stack: ['Jenkins', 'Nagios', 'Splunk'],
    months: 52,
  },
];

/** Two-line status. "Now" stays small; "most recently" carries the story. */
export const STATUS = {
  now: {
    label: 'NOW',
    text: 'Tata Consultancy Services → Allianz Technology',
    detail: 'Platform engineering + Gen-AI tooling',
  },
  prev: {
    label: 'MOST RECENTLY',
    text: "Led DevOps at Thailand's largest insurance marketplace",
    detail: 'Rabbit Care · DevOps Team Lead · 3 yrs 5 mos',
  },
} as const;

/* ─────────────────────────────────────────────────────────────────────────────
   CASE STUDIES
   ──────────────────────────────────────────────────────────────────────────── */

export type CaseStudy = {
  id: string;
  company: string;
  title: string;
  headline: string;
  problem: string;
  approach: string[];
  outcome: { metric: string; label: string }[];
  stack: string[];
  featured?: boolean;
};

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'gke-migration',
    company: 'Rabbit Care',
    title: 'Moving an insurance marketplace onto GKE',
    headline: 'Migrated the platform, then took 18% off the bill',
    problem:
      "A growing insurance marketplace was running on infrastructure provisioned by hand and grown by accident. Scaling meant filing a ticket, cost was nobody's job, and disaster recovery was a document rather than a tested procedure.",
    approach: [
      'Codified the entire target state in Terraform modules before moving a single workload, so the new platform was reproducible from day one.',
      'Migrated service by service behind traffic splitting, keeping the old path warm until each service proved itself under real load.',
      'Automated rightsizing against real utilisation instead of the numbers people guessed at provisioning time.',
      'Wrote and rehearsed DR protocols, so failover became a drill rather than a theory.',
    ],
    outcome: [
      { metric: '−18%', label: 'GCP monthly spend' },
      { metric: '96.9%', label: 'Uptime sustained' },
      { metric: '−30%', label: 'Incident response time' },
      // NEEDS_CONFIRM: a fourth outcome belongs here. "Zero downtime during the
      // migration" would be the strongest claim on the page — but only if it is
      // true. Ask Nithees before adding it. Do not ship an invented number.
    ],
    stack: ['GKE', 'Terraform', 'Helm', 'ArgoCD', 'Prometheus'],
    featured: true,
  },
  {
    id: 'landing-zones',
    company: 'Brikl',
    title: 'Security gates in front of production, without slowing anyone down',
    headline: 'Deployment errors down 60%',
    problem:
      'Microservices were shipping through pipelines each team had built their own way. Security scanning happened after deployment, if at all, and every new service meant re-solving AWS account structure from scratch.',
    approach: [
      'Built AWS landing zones in Terraform, so a new environment arrived with guardrails already attached.',
      'Standardised every service onto one GitHub Actions pipeline shape with required testing gates.',
      'Embedded SAST and DAST scanning in the pipeline, so vulnerabilities surfaced at PR time rather than in production.',
      'Shipped monitoring and alerting from the same template, so observability arrived with the service.',
    ],
    outcome: [
      { metric: '−60%', label: 'Deployment errors' },
      { metric: 'PR-time', label: 'Vulnerability detection' },
    ],
    stack: ['AWS', 'Terraform', 'GitHub Actions', 'SAST/DAST'],
  },
];

/* ─────────────────────────────────────────────────────────────────────────────
   STACK
   Years, not self-graded percentages. A hiring manager reads "8 yrs · GKE/EKS/AKS"
   and believes it; a 97% skill bar is the most-mocked element in the genre.
   ──────────────────────────────────────────────────────────────────────────── */

export type SkillGroup = { group: string; items: { name: string; note: string }[] };

export const SKILLS: SkillGroup[] = [
  {
    group: 'Orchestration',
    items: [
      { name: 'Kubernetes', note: '8 yrs · GKE / EKS / AKS' },
      { name: 'Docker', note: '9 yrs · multi-stage, rootless' },
      { name: 'Helm', note: 'charts, operators, GitOps' },
    ],
  },
  {
    group: 'Cloud',
    items: [
      { name: 'Google Cloud', note: '7 yrs · daily driver' },
      { name: 'AWS', note: '9 yrs · multi-account' },
      { name: 'Azure', note: '4 yrs · AKS, hybrid' },
    ],
  },
  {
    group: 'Infrastructure as Code',
    items: [
      { name: 'Terraform', note: '8 yrs · modules, state at scale' },
      { name: 'ArgoCD', note: 'GitOps, app-of-apps' },
      { name: 'Ansible', note: '6 yrs · playbooks, AWX' },
    ],
  },
  {
    group: 'Observability',
    items: [
      { name: 'Prometheus', note: 'PromQL, SLOs, federation' },
      { name: 'Grafana', note: 'dashboards, Loki, Tempo' },
      { name: 'ELK / NewRelic', note: 'log pipelines, APM' },
    ],
  },
  {
    group: 'Languages',
    items: [
      { name: 'Python', note: 'automation, Boto3, FastAPI' },
      { name: 'Go', note: 'CLI tools, controllers' },
      { name: 'Bash', note: '9 yrs · daily driver' },
    ],
  },
];

/* ─────────────────────────────────────────────────────────────────────────────
   HIRED FOR
   Four, not six. CI/CD, DevSecOps and Kubernetes overlapped enough that six
   read like an agency menu rather than a person.
   ──────────────────────────────────────────────────────────────────────────── */

export type Service = { id: string; n: string; title: string; body: string; tags: string[] };

export const SERVICES: Service[] = [
  {
    id: 'platform',
    n: '01',
    title: 'Platform & Kubernetes',
    body: 'Cluster zero to production-grade, or an existing cluster made boring. Hardening, Helm, autoscaling, multi-cloud architecture, and the runbook your on-call rotation needs at 3am.',
    tags: ['GKE / EKS / AKS', 'Hardening', 'Autoscaling', 'DR'],
  },
  {
    id: 'finops',
    n: '02',
    title: 'Cloud cost (FinOps)',
    body: 'Find the spend nobody owns. Rightsizing against real utilisation, spot and commitment strategy, budget alerts that fire before the invoice does — without quietly trading away reliability.',
    tags: ['Rightsizing', 'Spot', 'Commitments', 'Budgets'],
  },
  {
    id: 'delivery',
    n: '03',
    title: 'Delivery & security gates',
    body: 'Commit to production in minutes, not afternoons. GitOps with ArgoCD, canary releases, SAST/DAST at PR time, and secrets handled the way an auditor would want to see.',
    tags: ['ArgoCD', 'Canary', 'SAST/DAST', 'Secrets'],
  },
  {
    id: 'genai',
    n: '04',
    title: 'Gen AI for platform teams',
    body: 'Putting LLMs where they earn their keep in delivery — incident summarisation, runbook retrieval, IaC review in the PR flow — with the guardrails and cost controls to match.',
    tags: ['LLM tooling', 'Runbooks', 'Guardrails'],
  },
];

export const PHILOSOPHY = [
  {
    title: 'Immutable over patched',
    body: 'Servers are replaced, never hand-fixed. If it is not in version control it does not exist, and drift stops being something you discover during an outage.',
  },
  {
    title: 'Security shifts left',
    body: 'Scanning, compliance and policy belong in the pipeline. Catching it at PR time costs an hour; catching it in production costs a weekend.',
  },
  {
    title: 'Observability first',
    body: 'You cannot improve what you cannot see. Instrument for the four golden signals before you need them, not while the incident channel is filling up.',
  },
];

/* ─────────────────────────────────────────────────────────────────────────────
   NEEDS_CONFIRM — facts a DevOps hiring manager looks for and will not find.
   Each of these is one mono line on the page. All of them need Nithees to
   supply the real value; none of them may be guessed.
   ──────────────────────────────────────────────────────────────────────────── */

export type Credential = { label: string; value: string | null };

export const CREDENTIALS: Credential[] = [
  { label: 'Certifications', value: null }, // CKA / CKS / GCP Professional / Terraform Associate / AWS SA?
  { label: 'Team size led', value: null }, // "led a team of N" at Rabbit Care
  { label: 'Cloud spend managed', value: null }, // "18% of what?" — an order of magnitude is enough
  { label: 'Work authorisation', value: null }, // Bangkok hiring managers check this first
  { label: 'Languages', value: null }, // English / Thai / Tamil
  { label: 'Gen-AI, concretely', value: null }, // one shipped thing, or the shape of it under NDA
];

/** Only render credentials that have been filled in. */
export const filledCredentials = () => CREDENTIALS.filter((c) => c.value !== null);

/* ─────────────────────────────────────────────────────────────────────────────
   HERO GALLERY
   Files live in public/photos/. The headshot is the resting frame; the other
   two are one swipe away. Order matters.
   ──────────────────────────────────────────────────────────────────────────── */

export type Photo = { src: string; alt: string; caption: string; placeholder: string };

export const PHOTOS: Photo[] = [
  {
    src: '/photos/headshot.jpg',
    alt: 'Nithees Balaji Mohan, studio portrait',
    caption: 'Bangkok, 2026',
    placeholder: 'headshot.jpg',
  },
  {
    src: '/photos/lounge.jpg',
    alt: 'Nithees seated in a red and white pod chair',
    caption: 'Off-call',
    placeholder: 'lounge.jpg',
  },
  {
    src: '/photos/standing.jpg',
    alt: 'Nithees standing beside a marble wall',
    caption: 'On-site',
    placeholder: 'standing.jpg',
  },
];

export const NAV = [
  { label: 'Proof', href: '#ledger' },
  { label: 'Case studies', href: '#cases' },
  { label: 'Experience', href: '#work' },
  { label: 'Stack', href: '#stack' },
  { label: 'Hired for', href: '#services' },
];
