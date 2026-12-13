---
title: Zob Connect HRMS (freelance)
short: Zob Connect HRMS
featured: false
freelance: true
order: 9
role: Full-stack developer (freelance)
when: Aug to Oct 2026
flow: [Join, KYC, Attend, Leave, Approve]
diagram: [Onboarding, KYC check, Attendance, Leave, Approvals]
outcome: Live on Google Play.
plain: "An HR app for joining, attendance, leave and approvals. Staff use it on their phones in English or one of 9 Indian languages, and HR runs it from a web admin. I worked on it as a freelance full-stack developer, and it is live on Google Play."
summary: "An HR app live on Google Play. A React admin, a React Native (Expo) mobile app and a Node.js / Express / PostgreSQL API cover onboarding, attendance, leave and approvals, in 10 languages."
stack: [React, React Native (Expo), Node.js, Express, PostgreSQL, Expo EAS]
link: https://play.google.com/store/apps/details?id=com.sdcomputronix.ziphrmsmobile
metrics:
  - { value: "~200", label: "API endpoints" }
  - { value: "10", label: "languages (English + 9 Indian)" }
  - { value: "2K+", label: "employees at the company it was built for" }
  - { value: "Live", label: "on Google Play" }
card:
  title: "HR app for phones and web"
  before: "No single place for HR work"
  after: "One app, 10 languages"
  nums: [["~200", "API endpoints"], ["10", "languages"]]
tldr:
  - ["Built", "Worked as a freelance full-stack developer on the web admin, the phone app and the API."]
  - ["Result", "Live on Google Play for a company with 2K+ employees, with ~200 API endpoints and 10 languages."]
usedBy: "HR teams and their staff"
---

## The problem
HR work needed one place: onboarding, attendance, leave and approvals.

HR works from a web admin, and staff use a phone app. Both run in 10 languages: English and 9 Indian languages.

## How it works
Three parts share one API.

HR uses a web admin built in React. Staff use a mobile app built in React Native (Expo). Both talk to a Node.js, Express and PostgreSQL API with ~200 endpoints.

### What I built and worked on
- **Access by role, in layers (RBAC).** Each user sees and does only what their role allows.
- **Logs that show any tampering (tamper-evident audit logs).** An edit to a past entry can be detected.
- **Safe logins across browser tabs.** Login cookies that page scripts cannot read (HttpOnly), plus the Web Locks API, which lets open tabs coordinate.
- **Offer letters and identity checks (KYC).** Offer-letter workflows and KYC controls.
- **Face and location checks.** I worked on face verification (liveness, ONNX) and attendance limited to a set area (GPS geofencing).

I also owned the Android release, through Expo EAS and the Play Console.

## Result
The app is live on Google Play.

It has ~200 API endpoints and works in 10 languages: English and 9 Indian languages.
