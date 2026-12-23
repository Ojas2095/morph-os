# MorphOS 🌌

![Built at MLH AI Hackfest](https://img.shields.io/badge/Built%20at-MLH%20AI%20Hackfest-4f46e5?style=for-the-badge) ![Next.js](https://img.shields.io/badge/Next.js-16+-black?style=for-the-badge&logo=next.js) ![Three.js](https://img.shields.io/badge/Three.js-WebGL-white?style=for-the-badge&logo=three.js) ![Framer Motion](https://img.shields.io/badge/Framer_Motion-Physics-blue?style=for-the-badge&logo=framer)

> **MorphOS isn't an app—it's an ecosystem dynamically rendered by Artificial Intelligence.**

MorphOS is a fully immersive, browser-based Generative Operating System. Built exclusively for the **MLH AI Hackfest**, it acts as a spatial sandbox where standard software paradigms are replaced by real-time AI compiling. You don't "download" apps in MorphOS; you think them into existence.

---

## 🏆 The Flex (Why this is next-gen)

MorphOS breaks the fourth wall of traditional Hackathon projects by implementing pure multimodality and operating systems architecture into the browser:

- 👁️ **Morph Vision (Multimodal Drag-and-Drop):** Drag a screenshot or UI sketch from your real computer directly onto the MorphOS desktop. The OS intercepts the file, passes the visual data to Gemini Vision, and instantly compiles an interactive window replicating the design.
- 🧠 **Sentient WebGL Core (Adaptive Ecology):** MorphOS doesn't use static wallpapers. The background is a custom mathematical GLSL shader (Liquid Plasma) that dynamically changes its geometric topography and neon bloom colors *to match the specific app Gemini creates for you*.
- 🔊 **Native Haptic Audio UI:** We bypassed external audio files and built a custom `AudioContext` synthesizer that generates deep baseline boots, glassy dock clicks, and high-tech compiling hums mathematically in the browser.
- 💻 **The Neural IDE Subsystem:** MorphOS comes with "Native OS Apps" (Explorer, Settings). But the crown jewel is the **Code Editor**. Clicking "View Source" on any generated widget opens a native IDE window showing the HTML and JS that Gemini wrote. Edit it, press **Run Changes**, and the app updates.

## ⚙️ Core Architecture

- **Window Manager:** A custom-built windowing engine leveraging `framer-motion` for macOS-style spring physics, dynamic edge snapping (fullscreen, left/right splits), and z-index ordering.
- **The Magnifying Dock:** Apple VisionOS-inspired floating dock that scales dynamically based on continuous mouse-position tracking.
- **File System Persistence:** A `useFileSystem` bridge tying the OS natively to `localStorage`, allowing users to permanently "bookmark" AI-generated code trees to their desktop.
- **Vocal Recognition:** Integration with the native Web Speech API in the Command Bar for hands-free app generation via voice.

---

## 🛠️ Tech Stack
- **Framework:** Next.js 16 (App Router) + React 19
- **UI & Animations:** Tailwind CSS, Framer Motion, Lucide React
- **3D Engine:** Three.js, React Three Fiber, React Three Drei, GLSL Shaders, PostProcessing Bloom
- **AI Brain:** Google Gemini (2.5 Flash by default, set `GEMINI_MODEL` to change it)

---

## 🚀 Running Locally

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Ojas2095/morph-os.git
   cd morph-os
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure the Neural Kernel:**
   Create a `.env.local` file in the root directory and add your Google Gemini API key:
   ```env
   GEMINI_API_KEY=your_genai_api_key_here
   ```
   You can also skip this and paste a key into **System Settings** inside MorphOS. It is kept in your browser and sent only to this app's own `/api/generate` route.

4. **Boot the OS:**
   ```bash
   npm run dev
   ```
   Navigate to `http://localhost:3000` and watch the cinematic bootloader initialize.

## 🔒 Generated code is sandboxed

Apps run in an iframe with `sandbox="allow-scripts"` and no access to the page around them, so generated code can't read your saved API key. The trade-off is that generated apps can't use `localStorage`.

---

## 💡 The Prompt

*Built with passion for the MLH AI Hackfest 2026.*
