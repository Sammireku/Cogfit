import JSZip from 'jszip';
import {
  GODOT_PROJECT_CONFIG,
  GLOBAL_STATE_MANAGER_GDSCRIPT,
  STROOP_GAME_GDSCRIPT,
  DUAL_NBACK_GAME_GDSCRIPT,
  UI_THEME_MANAGER_GDSCRIPT,
  ONBOARDING_CONTROLLER_GDSCRIPT,
  LAYOUT_HIERARCHY_TEXT,
} from '../data/godotCode';

export async function downloadGodotProjectZip(): Promise<void> {
  const zip = new JSZip();

  // Root files
  zip.file('project.godot', GODOT_PROJECT_CONFIG);
  zip.file(
    'README.md',
    `# Cogfit - Adaptive Cognitive Brain Training Engine (Godot 4.x)

This is a complete, modular cross-platform brain training framework designed for Godot Engine 4.x (GDScript).

## Project Overview
- **Target Engine:** Godot Engine 4.x (4.0 - 4.3+)
- **Base Canvas:** 1080x1920 (Portrait) with canvas_items stretch mode & expand aspect ratio
- **Supported Age Brackets (5-yr increments):** 5-10, 11-16, 17-22, 23-28, 29-34, 35-40, 41-46, 47-52, 53-58, 59-64, 65+
- **Included Micro-Games:** Stroop Effect Processing Speed, Adaptive Memory Grid, Dual N-Back Working Memory

## Directory Structure
- \`project.godot\` - Engine window, stretch, and autoload settings
- \`scripts/GlobalStateManager.gd\` - Dynamic difficulty singleton & 5-yr age bracket manager
- \`scripts/UIThemeManager.gd\` - Dynamic theme resource manager
- \`scripts/OnboardingController.gd\` - Multi-step age bracket setup controller
- \`scripts/StroopGame.gd\` - Fully responsive Stroop Effect mini-game GDScript
- \`scripts/DualNBackGame.gd\` - Modular Dual N-Back memory variant mini-game GDScript
- \`docs/LayoutBlueprint.txt\` - Control Node hierarchy and responsive layout anchoring blueprint

## How to Run
1. Open Godot Engine 4.x.
2. Click **Import** and select the \`project.godot\` file in this folder.
3. Run the project (F5) or build for iOS / Android / Web / Desktop!
`
  );

  // Scripts folder
  const scriptsFolder = zip.folder('scripts');
  if (scriptsFolder) {
    scriptsFolder.file('GlobalStateManager.gd', GLOBAL_STATE_MANAGER_GDSCRIPT);
    scriptsFolder.file('UIThemeManager.gd', UI_THEME_MANAGER_GDSCRIPT);
    scriptsFolder.file('OnboardingController.gd', ONBOARDING_CONTROLLER_GDSCRIPT);
    scriptsFolder.file('StroopGame.gd', STROOP_GAME_GDSCRIPT);
    scriptsFolder.file('DualNBackGame.gd', DUAL_NBACK_GAME_GDSCRIPT);
  }

  // Docs folder
  const docsFolder = zip.folder('docs');
  if (docsFolder) {
    docsFolder.file('LayoutBlueprint.txt', LAYOUT_HIERARCHY_TEXT);
  }

  // Generate SVG icon
  const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <rect width="128" height="128" rx="28" fill="#0F172A"/>
  <path d="M64 24C41.9 24 24 41.9 24 64s17.9 40 40 40 40-17.9 40-40S86.1 24 64 24zm0 68c-15.5 0-28-12.5-28-28s12.5-28 28-28 28 12.5 28 28-12.5 28-28 28z" fill="#3B82F6"/>
  <circle cx="64" cy="64" r="14" fill="#10B981"/>
</svg>`;
  zip.file('icon.svg', iconSvg);

  // Generate zip file and trigger browser download
  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'Cogfit_Godot4_BrainTrainingEngine.zip';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
