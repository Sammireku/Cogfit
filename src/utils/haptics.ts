/**
 * Haptic Feedback Engine using the HTML5 Vibration API
 * Provides tactile confirmation for neuro-divergent accessibility,
 * high-contrast tactile feedback, and sensory game responses.
 */

export type HapticFeedbackType = 
  | 'tap'        // Gentle 12ms tick for button/tile touch
  | 'selection'  // 20ms crisp tap for game choice
  | 'correct'    // Two-stage affirmative pulse [25ms, 30ms, 35ms]
  | 'error'      // Firm error vibration [70ms, 40ms, 70ms]
  | 'timeout'    // Warning buzz [100ms]
  | 'levelUp'    // Celebratory victory pattern [40ms, 30ms, 50ms, 30ms, 90ms]
  | 'coopSync';  // Duo synchronized pulse [50ms, 50ms, 100ms]

export const triggerHaptic = (type: HapticFeedbackType = 'tap'): boolean => {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }

  // Check if navigator.vibrate is available
  if (!('vibrate' in navigator) || typeof navigator.vibrate !== 'function') {
    return false;
  }

  try {
    switch (type) {
      case 'tap':
        return navigator.vibrate(12);
      case 'selection':
        return navigator.vibrate(22);
      case 'correct':
        return navigator.vibrate([25, 25, 35]);
      case 'error':
        return navigator.vibrate([70, 40, 70]);
      case 'timeout':
        return navigator.vibrate([110, 50, 110]);
      case 'levelUp':
        return navigator.vibrate([40, 30, 50, 30, 100]);
      case 'coopSync':
        return navigator.vibrate([45, 30, 45, 30, 90]);
      default:
        return navigator.vibrate(15);
    }
  } catch (err) {
    // Graceful fallback for non-supported browsers or privacy sandboxes
    return false;
  }
};
