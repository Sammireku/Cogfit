# CogFit 🧠 — Adaptive Neuroplasticity & Cognitive Performance Engine

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL-black?logo=three.js&logoColor=white)](https://threejs.org/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-12-FF0055?logo=framer&logoColor=white)](https://www.framer.com/motion/)
[![Firebase](https://img.shields.io/badge/Firebase-Firestore-FFCA28?logo=firebase&logoColor=black)](https://firebase.google.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

> **CogFit** is a clinical-grade, cross-platform cognitive assessment and brain training engine. Built with React 19, Three.js, Framer Motion, and Web Audio, CogFit mirrors Godot 4 GDScript psychometric architectures to calibrate speed, accuracy, and executive function across multi-age brackets (5-year increments) using real-time **Brain Performance Index (BPI)** telemetry.

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Cognitive Training Modules](#-cognitive-training-modules)
- [Scientific & Psychometric Model](#-scientific--psychometric-model)
  - [Brain Performance Index (BPI) Formulation](#brain-performance-index-bpi-formulation)
  - [Age-Bracket Normative Calibration](#age-bracket-normative-calibration)
  - [Proactive Cognitive Fatigue Reminders](#proactive-cognitive-fatigue-reminders)
- [Interactive 3D Synaptic Brain Model](#-interactive-3d-synaptic-brain-model)
- [Household Multi-User & Arcade Duels](#-household-multi-user--arcade-duels)
- [Binaural Audio Engine & Focus Reset](#-binaural-audio-engine--focus-reset)
- [Architecture & Directory Structure](#-architecture--directory-structure)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Running the Development Server](#running-the-development-server)
  - [Building for Production](#building-for-production)
- [Themes & Accessibility](#-themes--accessibility)
- [Environment Variables](#-environment-variables)
- [License](#-license)

---

## 🌟 Overview

Traditional brain-training applications rely on arbitrary difficulty spikes or static timers. **CogFit** applies neuroscientific psychometrics to model real-time cognitive state:

1. **Precision Latency & Inhibition Tracking:** Measures millisecond-precise reaction times and decision errors against age-normed baselines.
2. **Dynamic Circadian Forecasting:** Analyzes ultradian cognitive rhythms to compute peak performance windows.
3. **Proactive Intervention:** Automatically detects baseline dips in BPI, pinpoints the underperforming anatomical region (e.g., Prefrontal Cortex vs. Hippocampus), and recommends targeted remediation exercises.
4. **Godot 4 Parity:** Game algorithms and difficulty formulas strictly reflect Godot GDScript blueprints, allowing cross-platform interoperability.

---

## ✨ Key Features

- **4-Level Daily Adaptive Progression:** Daily curated training circuit consisting of Stroop Interference, Mental Switcher, Logic Matrix, and Co-Op challenges.
- **3D Synaptic Brain Map (Three.js/WebGL):** Real-time 3D anatomical brain model highlighting active cortical regions with dynamic glowing synaptic pathway animations.
- **Proactive BPI Dip Web Notifications:** Browser push alerts that automatically detect mental fatigue and suggest specific recovery modules before cognitive performance deteriorates.
- **Circadian Peak Cognitive Forecast:** 24-hour chronobiological heatmap predicting optimal executive attention windows.
- **Household Arcade Duels:** Local competitive 1-round challenges between family profiles with asynchronous invite notifications.
- **Framer Motion Fluid Navigation:** Hardware-accelerated page transitions between Today, Roadmap, Arcade, and Clinical Insights tabs.
- **Binaural Audio Synthesis:** Real-time dual-oscillator Web Audio API generating Alpha (10 Hz), Theta (6 Hz), and Gamma (40 Hz) waves.
- **Vagal Tone Focus Reset:** Integrated 4-7-8 and box-breathing biofeedback pacer with animated lung expansion graphics.
- **Multi-Profile & Cloud Sync:** Offline-first local persistence with optional Firebase Firestore sync and role-based household profiles.

---

## 🎮 Cognitive Training Modules

| Module | Primary Cognitive Domain | Anatomical Brain Region | Key Metric |
| :--- | :--- | :--- | :--- |
| **Stroop Color Clash** | Inhibitory Control & Selective Attention | Dorsolateral Prefrontal Cortex (dlPFC) & Anterior Cingulate Cortex (ACC) | Stroop Interference Effect (ms) |
| **Memory Grid Matrix** | Visuospatial Working Memory | Hippocampus & Medial Temporal Lobe | Span Capacity & Sequence Recall |
| **Dual N-Back** | High-Load Multi-Modal Working Memory | Frontoparietal Attentional Network | N-Level Accuracy (Auditory + Visual) |
| **Task Switcher** | Cognitive Flexibility & Rule Shifting | Prefrontal Cortex & Basal Ganglia | Task-Switch Latency Cost |
| **Task Matrix** | Fluid Reasoning & Inductive Logic | Parietal Lobes & dlPFC | Matrix Completion Velocity |
| **Speed Match** | Perceptual Processing Speed | Visual Cortex & Occipital Networks | Millisecond Decision Latency |
| **Spatial Orientation**| Mental Rotation & Spatial Manipulation | Posterior Parietal Cortex | Angular Rotation Accuracy |
| **Word Synapse** | Semantic Memory & Verbal Fluency | Temporal-Parietal Junction (TPJ) & Wernicke’s | Associative Retrieval Speed |
| **Parent-Child Co-Op**| Shared Attention & Socio-Cognitive Synchronization | Mirror Neuron System & Social Brain Network | Asymmetric Communication Delay |
| **Kids Brain Zone** | Foundational Visual Memory & Matching | Early Developmental Cortical Circuits | Gamified Multi-Tier Accuracy |

---

## 🔬 Scientific & Psychometric Model

### Brain Performance Index (BPI) Formulation

The **Brain Performance Index (BPI)** is a standardized metric scaled from **0 to 1000** (clinical baseline: 700). It is updated continuously across all trial sessions using a weighted multi-factor formula:

$$\text{Trial BPI} = \left( \text{Base} \times \text{Accuracy} \right) + \text{SpeedBonus} - \text{LatencyPenalty} + \text{StreakMultiplier}$$

Where:
- $\text{Accuracy} = \frac{\text{Correct Trials}}{\text{Total Trials}}$
- $\text{Latency Penalty}$ applies when reaction time exceeds the normative age-bracket median.
- $\text{Stability Score}$ measures intra-individual variance in latency across trials (cognitive jitter).

### Age-Bracket Normative Calibration

Reaction velocity naturally shifts across the human lifespan. CogFit calibrates trial scoring against 5-year normative brackets:

```
[6–9y]   Junior Foundation   (Baseline: ~650ms)
[10–14y] Early Adolescent    (Baseline: ~520ms)
[15–19y] Adolescent Peak    (Baseline: ~430ms)
[20–29y] Prime Cognitive     (Baseline: ~390ms)
[30–39y] Adult Executive     (Baseline: ~420ms)
[40–49y] Mature Stability    (Baseline: ~460ms)
[50–59y] Master Executive    (Baseline: ~510ms)
[60–69y] Senior Plasticity   (Baseline: ~570ms)
[70y+]   Wisdom Maintenance  (Baseline: ~640ms)
```

### Proactive Cognitive Fatigue Reminders

When a user's BPI drops **below their 7-day rolling average**, `identifyUnderperformingBrainRegion()` parses historical errors and latency to diagnose the depleted circuit:

- **High Stroop Latency/Errors** $\rightarrow$ Prefrontal Cortex (dlPFC) fatigue $\rightarrow$ Suggests **Stroop Color Clash** or **Focus Reset**.
- **Working Memory Lapses** $\rightarrow$ Temporal / Hippocampal fatigue $\rightarrow$ Suggests **Memory Grid Matrix**.
- **Task Switch Cost Spikes** $\rightarrow$ Basal Ganglia / Frontoparietal fatigue $\rightarrow$ Suggests **Task Switcher**.

The Web Notifications API dispatches an actionable push notification directly to the user's desktop or mobile device.

---

## 🧠 Interactive 3D Synaptic Brain Model

Rendered via Three.js in a dedicated WebGL canvas:
- **Anatomical Segmentation:** Interactive lobes (Frontal, Parietal, Temporal, Occipital, Cerebellum, Brainstem).
- **Synaptic Pulse Animations:** Upon game completion, dynamic glowing particle pulses travel along neural splines between corresponding brain regions.
- **Orbit Controls:** Full 360° touch and mouse rotation, zoom, and regional inspection.

---

## ⚔️ Household Multi-User & Arcade Duels

CogFit is designed for living rooms, families, and shared tablets:
- **Instant Profile Switcher:** Switch between family members (Parent, Child, Teen, Senior) without logging out.
- **Arcade Duels:** Challenge any household member to beat your single-round score in any game. Sends a local notification invite to the challenger.
- **Household Leaderboards:** Compare BPI progress, daily streaks, and game trophies side-by-side.

---

## 🎧 Binaural Audio Engine & Focus Reset

- **Real-Time Synthesis:** Runs on the HTML5 `AudioContext` with dual sine wave oscillators.
  - **Alpha (10 Hz):** Flow state, calm alert cognition.
  - **Theta (6 Hz):** Meditation, memory consolidation, and deep relaxation.
  - **Gamma (40 Hz):** High-level cognitive problem solving and hyper-focus.
- **Focus Reset Guide:** Guided breathing timer targeting vagal nerve stimulation:
  - 4-second Inhale (Sympathetic moderation)
  - 7-second Hold (Oxygen saturation)
  - 8-second Exhale (Parasympathetic vagal activation)

---

## 📂 Architecture & Directory Structure

```
├── src/
│   ├── components/
│   │   ├── ArcadeDuelManager.tsx          # Household 1-round duel challenges
│   │   ├── BpiFatigueAlert.tsx            # Visual alert for BPI baseline dips
│   │   ├── BpiHeatmap.tsx                 # 30-day activity & intensity heatmap
│   │   ├── BpiProgressionChart.tsx        # Longitudinal SVG performance curve
│   │   ├── BrainRoadmap.tsx               # Lifespan cognitive progression tree
│   │   ├── BrainWellnessSuite.tsx         # Clinical domain diagnostic suite
│   │   ├── DailyStreakBadge.tsx           # Streak counter with freeze tokens
│   │   ├── DualNBackSimulator.tsx         # 2-back visual/auditory task
│   │   ├── FocusResetMeditationModal.tsx  # Biofeedback breathing pacer
│   │   ├── GlobalLeaderboard.tsx          # Global & cohort leaderboards
│   │   ├── Header.tsx                     # Top bar, profile avatar, theme selector
│   │   ├── KidsBrainZone.tsx              # Simplified children's games
│   │   ├── MemoryGridSimulator.tsx        # Spatial matrix memory task
│   │   ├── MultiUserProfileModal.tsx      # Household profile manager
│   │   ├── ParentChildCoopGame.tsx        # Asymmetric cooperative two-player game
│   │   ├── PeakCognitiveHoursForecast.tsx # 24h circadian chronobiology AI
│   │   ├── SpatialOrientationSimulator.tsx# 3D mental rotation simulator
│   │   ├── SpeedMatchSimulator.tsx        # Perceptual processing speed game
│   │   ├── StroopGameSimulator.tsx        # Stroop inhibitory control game
│   │   ├── SynapticBrain3D.tsx            # Three.js 3D brain visualization
│   │   ├── TaskMatrixSimulator.tsx        # Inductive reasoning matrix game
│   │   ├── TaskSwitcherSimulator.tsx      # Cognitive flexibility task switcher
│   │   └── WordSynapseSimulator.tsx       # Semantic associative fluency
│   ├── context/
│   │   └── AuthContext.tsx                # Firebase auth state & profile context
│   ├── data/
│   │   └── profiles.ts                    # Age bracket calibrations & default tiers
│   ├── types/
│   │   ├── godot.ts                       # Godot GDScript psychometric interfaces
│   │   └── multiuser.ts                   # User accounts, duels, and streaks
│   ├── utils/
│   │   ├── audioEngine.ts                 # Web Audio API binaural beats generator
│   │   ├── haptics.ts                     # Web Vibration API tactile feedback
│   │   └── notifications.ts               # Web Notifications API & proactive reminders
│   ├── App.tsx                            # Root application orchestrator
│   └── main.tsx                           # Application entry point
├── public/                                # Static icons and sound assets
├── index.html                             # Single page HTML entry
├── vite.config.ts                         # Vite configuration
└── tsconfig.json                          # TypeScript configuration
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** `>= 18.0.0`
- **npm** or **bun** / **yarn** / **pnpm**

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/cogfit.git
   cd cogfit
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   ```bash
   cp .env.example .env
   ```
   *(Optional: fill in Firebase credentials if cloud persistence is desired).*

### Running the Development Server

```bash
npm run dev
```

The application will start at `http://localhost:3000`.

### Building for Production

```bash
npm run build
```

To preview the production build locally:
```bash
npm run preview
```

To check for TypeScript compiler errors:
```bash
npm run lint
```

---

## 🎨 Themes & Accessibility

CogFit includes three built-in perceptual themes:

1. **Neumorphic Cyber (Default):** Deep midnight slate (`#0b0f19`) with cyan, violet, and amber neuro-luminescent accents.
2. **High-Contrast Neuro-Accessibility:** Monochromatic stark white background with pure black typography, thick border outlines, and yellow accents (`WCAG AAA` compliant).
3. **Playful Junior:** Warm sky blue and pastel cream tones with rounded typography designed for young children and classroom environments.

---

## ⚙️ Environment Variables

A template is provided in `.env.example`:

| Variable | Description |
| :--- | :--- |
| `VITE_FIREBASE_API_KEY` | *(Optional)* Firebase API key for cloud synchronization |
| `VITE_FIREBASE_AUTH_DOMAIN` | *(Optional)* Firebase Auth domain |
| `VITE_FIREBASE_PROJECT_ID` | *(Optional)* Firebase project identifier |
| `VITE_FIREBASE_STORAGE_BUCKET`| *(Optional)* Cloud storage bucket |
| `VITE_FIREBASE_APP_ID` | *(Optional)* Firebase application ID |

*Note: CogFit works 100% offline using `localStorage` if no Firebase credentials are provided.*

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
