# QuickSpeak

**QuickSpeak** is a browser-based English speaking practice tool designed to help learners reduce hesitation during spontaneous speaking.

It was developed as a Grade 9 MYP Digital Design project. The final version uses a scaffold-fading practice structure, microphone recording, audio-based hesitation analysis, retry comparison, and cloud progress storage.

## Purpose

Some English learners understand vocabulary and grammar but still hesitate when speaking spontaneously because they need extra time to retrieve words, organise ideas, or mentally translate.

QuickSpeak is designed to reduce this dependence on preparation by gradually removing language support across three speaking stages.

## Practice Structure

Each topic contains three related but different speaking questions.

### 1. Full Support

Users receive:

- sentence starters
- useful vocabulary
- a speaking question

### 2. Reduced Support

Sentence starters are removed.

Users receive:

- vocabulary support
- a new related question

### 3. Independent

All language support is removed.

Users answer a new related question independently.

This structure prevents users from simply memorising one response while still allowing support to fade gradually.

## Topics

QuickSpeak v1.0 contains **8 speaking topics** and **24 speaking prompts**.

Topics include:

- School Life
- Hobbies
- Technology
- Daily Life
- Travel
- Food & Culture
- Future Plans
- Environment

Each topic contains three speaking stages.

## Speaking Practice

Before each response, users receive a **5-second preparation period**.

Users then record their answer using their microphone.

A response must be at least **20 seconds long** before the user can continue.

After recording, users can:

- listen to their recording
- view hesitation analysis
- retry the same question
- compare two attempts
- continue to the next stage

## Fluency Analysis

QuickSpeak uses the browser's audio data to analyse hesitation patterns.

The final version measures four indicators:

### Response Start

The amount of time between the start of recording and the first detected speech.

### Long Pauses

The number of internal pauses lasting at least **1.5 seconds**.

### Longest Pause

The duration of the longest detected internal pause.

### Pause Ratio

The percentage of speaking time spent in noticeable pauses lasting at least **0.3 seconds**.

Very short natural gaps between sounds and words are ignored.

The analysis is based on microphone audio level rather than grammar, pronunciation, or semantic evaluation.

## Retry Comparison

After completing a valid response, users can retry the same question.

QuickSpeak compares **Attempt 1** and **Attempt 2** using:

- Response Start
- Long Pauses
- Longest Pause
- Pause Ratio

This allows users to see whether the second response contains fewer or shorter hesitations.

## Accounts and Progress

QuickSpeak uses **Supabase** for cloud-based user data.

The application supports:

- account registration
- sign in
- completed topic storage
- current stage storage
- resuming an unfinished topic
- progress persistence after refreshing or signing in again

Supabase Row Level Security is used so authenticated users can only access their own progress records.

## Technologies Used

- HTML
- CSS
- JavaScript
- MediaRecorder API
- Web Audio API
- Supabase Authentication
- Supabase PostgreSQL Database
- Supabase Row Level Security
- Python local HTTP server for development

## Project Files

```text
QuickSpeak/
│
├── index.html
├── style.css
├── script.js
├── data.js
├── supabase-schema.sql
└── README.md
```

### `index.html`

Contains the main interface structure and application screens.

### `style.css`

Controls the visual design, layout, responsive behaviour, and retro editorial interface.

### `script.js`

Contains the application logic, including:

- authentication
- topic selection
- stage progression
- microphone recording
- recording validation
- hesitation analysis
- retry comparison
- cloud progress saving
- resume functionality

### `data.js`

Stores the structured topic data, including:

- topic names
- difficulty levels
- speaking questions
- sentence starters
- vocabulary

### `supabase-schema.sql`

Creates the Supabase progress table and Row Level Security policies used by the application.

## Local Setup

### 1. Create a Supabase project

Create a project in Supabase.

### 2. Create the database structure

Open the Supabase SQL Editor and run:

```text
supabase-schema.sql
```

### 3. Enable authentication

Make sure Email authentication is enabled.

### 4. Configure the local redirect URL

Add:

```text
http://localhost:8000
```

to the allowed redirect URLs if required.

### 5. Add the Supabase project information

In `script.js`, replace the placeholder values with the project's public Supabase configuration:

```javascript
const SUPABASE_URL =
  "https://noghltajeozyxhppcpsv.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_EuWNTaG-9J2w7ay6cKN0Ng_BZJFzi_D";
```

Never place a `service_role` key or secret key in browser code.

### 6. Start the local server

From the project folder, run:

```bash
python3 -m http.server 8000
```

### 7. Open QuickSpeak

Open:

```text
http://localhost:8000
```

in a supported browser.

## Development Process

QuickSpeak was developed through multiple prototype versions.

### v0.1 — Core Functional Prototype

Created the basic application structure, including:

- authentication
- topic selection
- three speaking stages
- microphone recording
- playback
- Supabase completion saving

### v0.2 — Speaking Practice Logic

Added:

- different questions for each support stage
- microphone permission checking
- minimum 20-second speaking validation
- stronger stage progression logic

### v0.3 — Progress and Resume

Added:

- current-stage cloud storage
- unfinished-session resume
- persistent user progress

### v0.4 — Visual Redesign

Redesigned the interface using a retro editorial visual style and improved the hierarchy between:

- topics
- questions
- language support
- recording
- progress
- completion

### v0.5 — Fluency Analysis

Added audio-based hesitation analysis and retry comparison.

An experimental filler-word detector was also tested using browser speech recognition. Testing showed that speech recognition frequently removed fillers such as "um" and "uh" before the transcript reached the application, making the results unreliable.

The filler-word feature was therefore removed.

An early Silence Ratio measure was also revised after testing showed that very short natural gaps in speech were incorrectly counted as silence.

The final version instead uses **Pause Ratio**, which only counts pauses lasting at least 0.3 seconds.

### v1.0 — Final Prototype

The final version includes:

- 8 topics
- 24 speaking prompts
- three-stage scaffold fading
- microphone recording
- minimum speaking-time validation
- audio playback
- hesitation analysis
- retry comparison
- Supabase authentication
- cloud progress
- resume functionality
- final visual design
- error handling
- final functional testing

## Limitations

QuickSpeak is a prototype speaking-practice tool rather than a professional speech assessment system.

It does not evaluate:

- grammar accuracy
- vocabulary quality
- pronunciation accuracy
- speaking content
- argument quality

Pause detection is based on microphone audio amplitude, so unusually quiet speech or background noise may affect results.

The purpose of the analysis is to support self-reflection and repeated speaking practice rather than to provide a formal fluency score.

## Version

**QuickSpeak v1.0 — Final Prototype**