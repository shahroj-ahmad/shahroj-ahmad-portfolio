# Shahroj Ahmad Portfolio

A dark, responsive AI/ML portfolio built with React, TypeScript, Vite, React Three Fiber, Drei, and Framer Motion.

## Getting started

```sh
npm install
npm run dev
```

Create a production build with `npm run build`, then preview it with `npm run preview`.

## Editing content

Edit `src/data/profile.ts` to update the biography, contact URLs, skills, project cards, journey entries, and certificates. Personal details not supplied are intentionally placeholders. No work history, certificates, repository URLs, or demos are invented.

Add project images to `public/projects/`, certificates to `public/certificates/`, and a resume to `public/resume/`. When a real resume is supplied, link it from the navigation and hero. The contact form validates fields locally and opens a prefilled email only after `profile.email` is set; no backend submission is claimed.

## Deployment

The production output is `dist/`. Deploy it to any static host that supports Vite builds. Configure the build command as `npm run build` and the output directory as `dist`.
