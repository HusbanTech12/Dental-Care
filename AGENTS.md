# AGENTS.md

## Project
Dental clinic website "Dental Care" built with **Next.js 14+** and **Tailwind CSS** (TypeScript, `.tsx`).
The site uses scroll-scrubbing video sections: scrolling with the mouse wheel advances a video frame by frame (no audio), using pre-extracted frame images.

## Directory Structure
Project root is `dental-clinic/`. This is a Next.js App Router project. Static assets are served from `public/`. Video frames live under `public/video/` as optimized WebP files so they can be loaded in the browser at `/video/frames_video_one/frame_0001.webp` (and the same pattern for videos two, three, and four).

```
dental-clinic/
├── public/
│   └── video/
│       ├── frames_video_one/
│       │   ├── frame_0001.webp
│       │   ├── frame_0002.webp
│       │   └── ...
│       ├── frames_video_two/
│       │   ├── frame_0001.webp
│       │   ├── frame_0002.webp
│       │   └── ...
│       ├── frames_video_three/
│       │   ├── frame_0001.webp
│       │   ├── frame_0002.webp
│       │   └── ...
│       └── frames_video_four/
│           ├── frame_0001.webp
│           ├── frame_0002.webp
│           └── ...
├── src/
│   ├── app/
│   │   ├── favicon.ico
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   └── components/
├── video1.mp4
├── video2.mp4
├── video3.mp4
├── video4.mp4
├── next.config.ts
├── package.json
├── tsconfig.json
└── AGENTS.md
```

## Rules
- Use Next.js 14+ and Tailwind CSS for everything. Output React components as TypeScript (`.tsx`).
- Components live in `src/components/`.
- Frame folders are `public/video/frames_video_one`, `public/video/frames_video_two`, `public/video/frames_video_three`, `public/video/frames_video_four`.
- Frame files are optimized WebP: `frame_0001.webp`, `frame_0002.webp`, and so on.
- Browser URLs for frames are `/video/frames_video_one/frame_0001.webp`, `/video/frames_video_two/...`, `/video/frames_video_three/...`, and `/video/frames_video_four/...`.
- Proper folder structure is critical for web loading and Next.js implementation.
- `next.config.ts` already accepts WebP via `images.formats: ["image/webp", "image/avif"]`.
- Video scrubbing loads WebP frames (`frameExtension` default is `webp`).

## Step 6 of 17: Optimize Frames for Web (Batch Compression)
Optimization reduces a video's frames from large PNG totals to compact WebP, critical for fast web loading.
Step 6 is complete for this project: all four frame folders were converted to WebP at quality 75, original PNG files were removed, and frames now load from `/video/frames_video_*/frame_XXXX.webp`.
Verify results: each folder should stay well below the 300-500MB target. Test frame loading speed: frames should load instantly with no lag.

```powershell
# Windows (this machine): ffmpeg is available and was used for conversion
# Convert Video 1 PNG frames to WebP quality 75
cd public/video/frames_video_one/
Get-ChildItem *.png | ForEach-Object {
  ffmpeg -y -i $_.Name -c:v libwebp -quality 75 ($_.BaseName + ".webp")
}
Remove-Item *.png  # Remove original PNG files after WebP files exist

# Repeat for Video 2, Video 3 and Video 4
cd ../frames_video_two/; Get-ChildItem *.png | ForEach-Object { ffmpeg -y -i $_.Name -c:v libwebp -quality 75 ($_.BaseName + ".webp") }; Remove-Item *.png
cd ../frames_video_three/; Get-ChildItem *.png | ForEach-Object { ffmpeg -y -i $_.Name -c:v libwebp -quality 75 ($_.BaseName + ".webp") }; Remove-Item *.png
cd ../frames_video_four/; Get-ChildItem *.png | ForEach-Object { ffmpeg -y -i $_.Name -c:v libwebp -quality 75 ($_.BaseName + ".webp") }; Remove-Item *.png
```

```bash
# Install ImageMagick
brew install imagemagick  # Mac
# or download from: imagemagick.org
# Windows: winget install ImageMagick.ImageMagick

# Compress Video 1 frames (50% quality, webp conversion)
cd public/video/frames_video_one/
mogrify -quality 75 -strip *.png

# Convert PNG to WebP for better compression
mogrify -format webp -quality 75 *.png
rm *.png  # Remove original PNG files

# Repeat for Video 2, Video 3 and Video 4
cd ../frames_video_two/ && mogrify -quality 75 -strip *.png && mogrify -format webp -quality 75 *.png && rm *.png
cd ../frames_video_three/ && mogrify -quality 75 -strip *.png && mogrify -format webp -quality 75 *.png && rm *.png
cd ../frames_video_four/ && mogrify -quality 75 -strip *.png && mogrify -format webp -quality 75 *.png && rm *.png
```

- Option A (PNG Compression): use mogrify to reduce PNG quality from 100% to 75%
- Option B (WebP Conversion): convert PNG to WebP for 40-60% size reduction. This project uses Option B.

## Build Steps and Prompts
Follow these in order. Each prompt is the exact task description for that component.

### Step 6 of 17: Optimize Frames for Web
Convert every PNG frame in `public/video/frames_video_one`, `public/video/frames_video_two`, `public/video/frames_video_three`, and `public/video/frames_video_four` to WebP quality 75. Remove the original PNG files after the WebP files exist. Keep Next.js serving frames at `/video/frames_video_one/frame_0001.webp` and the same pattern for videos two, three, and four. Point the video scrubber at `.webp` frames. Confirm `next.config.ts` accepts WebP.

### Step 7 of 17: Design Prompt: Video Section 1 with Gradient Overlay

> **Output:** Complete React component with video scroll scrubbing
> **Stack:** Next.js 14+, Tailwind CSS, React Hooks

**Design Prompt**

```text
You are a senior Full-Stack Web Developer specializing in Next.js and Tailwind CSS for medical/dental clinic websites. Build a full-width hero video section for "Dental Care" dental clinic using Next.js 14+ and Tailwind CSS. Display the first clinic walkthrough video (Reception to treatment corridor) in responsive 16:9 aspect ratio filling viewport width. Implement smooth mouse wheel scrolling functionality that scrubs through video frames - when users scroll, video advances frame-by-frame without audio, creating cinematic parallax effect. At bottom 15% of video container, layer white gradient overlay (bottom-to-transparent, 85% opacity) using `bg-gradient-to-t from-white/85 to-transparent`. Within white section, add text overlay: "Dental Care - Professional Dental Care" and descriptor "Your journey to perfect smiles starts here." Use Tailwind text utilities for responsive typography, ensure overlay text readable with proper contrast. Video lazy-loaded and performance-optimized. Include subtle scroll indicator/arrow at bottom guiding user interaction. Component accepts props: videoFramePath, totalFrames, overlayTitle, overlayDescription. Use React useState for frame tracking, useEffect for scroll listener. Implement Intersection Observer for lazy loading. Export as default React component.
```

Save output as: `src/components/VideoSection1.tsx`. Install dependencies if needed: `npm install intersection-observer`.

### Step 8 of 17: Design Prompt: Video Section 2 - Results Gallery Showcase

> **Output:** React component with identical styling to Section 1
> **Focus:** Gallery narrative and professional results display

**Design Prompt**

```text
You are a senior Full-Stack Web Developer specializing in Next.js and Tailwind CSS for medical/dental clinic websites. Build second full-width video section showcasing dental clinic waiting lounge video (Waiting lounge) using Next.js 14+ and Tailwind CSS. Maintain same 16:9 responsive video container and implement identical mouse wheel scrolling frame-scrubbing - users scroll to navigate through video frames smoothly without audio. Apply same white gradient overlay at bottom 15% (85% opacity, `from-white/85 to-transparent`) containing text: "See Our Smile Transformations - Before & After Results" with supporting message "Join hundreds of satisfied patients who achieved their dream smiles." Ensure consistent styling with Section 1 using Tailwind utilities for spacing, typography, responsiveness. Overlay text positioned clearly within white gradient with proper padding and color contrast. Include subtle visual separation between sections using Tailwind margin and divider utilities. Create separate component accepting props: videoFramePath, totalFrames, overlayTitle, overlayDescription. Use identical scroll scrubbing logic as Section 1. Export as default React component for easy composition into main page layout.
```

### Step 9 of 17: Design Prompt: Video Section 3 - Clinic Continuity Flow

> **Output:** React component with consistent design system
> **Key:** Reusable gradient overlay component

**Design Prompt**

```text
You are a senior Full-Stack Web Developer specializing in Next.js and Tailwind CSS for medical/dental clinic websites. Build third full-width video section displaying clinic imaging room video (Imaging room) using Next.js 14+ and Tailwind CSS. Replicate 16:9 responsive video container with identical mouse wheel scrolling frame-scrubbing interaction - scroll to advance through video frames without audio. Apply consistent white gradient overlay at bottom 15% (85% opacity, `from-white/85 to-transparent`) with descriptive text: "Professional Clinic Design - Built for Your Comfort" and subtext "Every space designed for your peace of mind." Match design and interaction patterns from Sections 1 and 2 using Tailwind CSS for visual consistency. Ensure overlay text maintains readability with appropriate typography sizing, line height, color contrast. Add proper spacing and visual breathing room between sections using Tailwind spacing scale (gap, py, px utilities). Create reusable VideoOverlay child component for the white gradient section (accepts text, description props) to reduce code duplication. Main component exports as VideoSection3 accepting videoFramePath, totalFrames props. Implement scroll scrubbing using same state management pattern as previous sections. Export both components (VideoSection3 and VideoOverlay).
```

### Step 10 of 17: Design Prompt: Video Section 4 - Chairside Treatment

> **Output:** React component with identical styling to Sections 1-3
> **Focus:** Treatment chair narrative and professional chairside care

**Design Prompt**

```text
You are a senior Full-Stack Web Developer specializing in Next.js and Tailwind CSS for medical/dental clinic websites. Build fourth full-width video section showcasing dental clinic chairside treatment video (Treatment chair) using Next.js 14+ and Tailwind CSS. Display frames from `/video/frames_video_four` with totalFrames 300. Maintain same 16:9 responsive video container and implement identical mouse wheel scrolling frame-scrubbing - users scroll to navigate through video frames smoothly without audio. Apply same white gradient overlay at bottom 15% (85% opacity, `from-white/85 to-transparent`) containing text: "Expert Chairside Care - Gentle, Precise Treatment" with supporting message "Watch our team deliver comfortable care at every visit." Ensure consistent styling with Sections 1, 2, and 3 using Tailwind utilities for spacing, typography, responsiveness. Overlay text positioned clearly within white gradient with proper padding and color contrast. Include subtle visual separation between sections using Tailwind margin and divider utilities. Create separate component accepting props: videoFramePath, totalFrames, overlayTitle, overlayDescription. Use identical scroll scrubbing logic as Section 1. Export as default React component for easy composition into main page layout.
```

Save output as: `src/components/VideoSection4.tsx`.

### Step 11 of 17: Design Prompt: Multi-Section Layout & Navigation

> **Output:** Main page layout with all sections + additional business areas
> **Includes:** Nav, 4 videos, map, booking form, about, services

**Design Prompt**

```text
You are a senior Full-Stack Web Developer building complete Next.js 14+ and Tailwind CSS website for "Dental Care" dental clinic. Create fully responsive multi-section main page (pages/index.tsx or app/page.tsx) combining: (1) Four video hero sections - Section 1: Reception to treatment corridor, Section 2: Waiting lounge, Section 3: Imaging room, Section 4: Treatment chair; (2) Location & Map Section - embed Google Maps showing clinic location with address and contact info in responsive 16:9 container; (3) Appointment Booking Form - clean contact form with fields: name (text), email (email), phone (tel), preferred date (date picker), preferred time (time picker) using Tailwind form utilities, client-side validation, success/error messaging; (4) About Us Section - clinic story, mission statement, doctor credentials, team introduction (use placeholder images); (5) Services/Treatments Menu - grid layout (2-3 columns on desktop, 1 on mobile) showcasing dental services with icons and brief descriptions. Implement smooth Next.js Link navigation between sections, Tailwind scroll-behavior utilities, consistent color palette (white, soft blues #0284c7, teal #06b6d4, neutral tones). Use sticky header/navbar with clinic branding, navigation links to all sections, responsive hamburger menu for mobile. Optimize performance using Next.js Image component for all images, lazy-loading for sections, dynamic imports. Create as single cohesive page with proper spacing, visual hierarchy, professional medical aesthetic. Export as main page component (default export).
```

### Step 12 of 17: Build Navigation & Header Component

> **Component:** Sticky navbar with clinic branding and smooth navigation

**Navigation Component Prompt**

```text
Create a sticky React navigation component for "Dental Care" dental clinic website using Next.js and Tailwind CSS. Component features: (1) Clinic logo/branding on left with teal color (#06b6d4); (2) Navigation links - "Home", "Videos", "Gallery", "About Us", "Services", "Book Appointment" with smooth scroll-to-section functionality; (3) Desktop: horizontal menu layout; (4) Mobile: hamburger menu icon that toggles vertical menu; (5) Sticky positioning at top with subtle shadow and semi-transparent backdrop blur; (6) Active link highlighting based on scroll position; (7) CTA button "Book Appointment" in teal with hover effects. Use Next.js Link for routing, Tailwind CSS for styling and responsive design. Implement smooth scroll behavior with useEffect hook tracking scroll position. Accept props: sections (array of section ids). Export as Navigation component.
```

### Step 13 of 17: Build Appointment Booking Form Component

> **Features:** Form validation, email integration, success messaging

**Booking Form Component Prompt**

```text
Create a professional appointment booking form React component for "Dental Care" dental clinic using Next.js, Tailwind CSS, and React Hook Form. Form includes fields: (1) Full Name (text input, required, min 2 chars); (2) Email (email input, required, valid format); (3) Phone (tel input, required, 10 digits); (4) Preferred Service (select dropdown: "Cleaning", "Whitening", "Restoration", "Consultation", "Other"); (5) Preferred Date (date picker, minimum date = today, maximum date = 60 days); (6) Preferred Time (time input, business hours 9AM-6PM); (7) Message (textarea, optional, max 300 chars). Styling: light teal background (#f0f9ff), Tailwind form utilities, proper spacing, labels above inputs. Features: (1) Real-time validation with error messages; (2) Submit button (teal #06b6d4 color, disabled during submission); (3) Success message after submission ("Thank you! We'll contact you soon"); (4) Integration with EmailJS or API endpoint for sending form data; (5) Reset form after successful submission; (6) Responsive design (full width on mobile, max-width 600px on desktop). Export as BookingForm component with props: onSubmit (callback function).
```

### Step 14 of 17: Build Location Map Section Component

> **Tool:** Google Maps Embed API
> **Alternative:** Mapbox or Leaflet if Google Maps limited

**Location Map Component Prompt**

```text
Create a location and contact information component for "Dental Care" dental clinic using Next.js, Tailwind CSS, and Google Maps Embed API. Component features: (1) Embedded Google Map showing clinic location (Vadodara, Gujarat) in responsive 16:9 container with max-height 500px; (2) Contact information card to left/right of map (responsive: stacked on mobile, side-by-side on desktop); (3) Contact details: clinic name "Dental Care", full address with street/city/zip, phone number (clickable tel: link), email (clickable mailto: link), business hours (Mon-Fri 9AM-6PM, Sat 10AM-4PM, Sun Closed), location description; (4) Styling: Tailwind CSS with teal accents (#06b6d4), professional medical aesthetic, subtle shadows; (5) "Get Directions" button opening Google Maps in new tab; (6) Optional: testimonial or clinic badge. Use Next.js Image for any graphics. No dependencies needed beyond Tailwind. Export as LocationSection component with props: address, phone, email, hours, mapEmbedUrl. Include pre-configured Google Maps embed URL as default prop.
```

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
