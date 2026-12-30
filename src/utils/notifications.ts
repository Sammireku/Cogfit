/**
 * Web Notifications API Client for CogFit Brain Training
 * Reminds users to complete their 4-level daily training during their peak cognitive hours.
 */

export type NotificationStatus = 'granted' | 'denied' | 'default' | 'unsupported';

const STORAGE_KEY_ENABLED = 'cogfit_notifications_enabled';
const STORAGE_KEY_HOUR = 'cogfit_notification_hour';
const STORAGE_KEY_LAST_SENT = 'cogfit_notification_last_sent';
const STORAGE_KEY_PROACTIVE_LAST_SENT = 'cogfit_proactive_alert_last_sent';
const STORAGE_KEY_QUIET_HOURS_ENABLED = 'cogfit_quiet_hours_enabled';
const STORAGE_KEY_QUIET_HOURS_START = 'cogfit_quiet_hours_start';
const STORAGE_KEY_QUIET_HOURS_END = 'cogfit_quiet_hours_end';

export interface QuietHoursConfig {
  enabled: boolean;
  startHour: number; // e.g. 22 for 10 PM
  endHour: number;   // e.g. 8 for 8 AM
}

/**
 * Returns whether notifications should be suppressed due to quiet / sleep hours
 */
export function getQuietHoursConfig(): QuietHoursConfig {
  try {
    const enabled = localStorage.getItem(STORAGE_KEY_QUIET_HOURS_ENABLED) !== 'false'; // default true
    const startHour = parseInt(localStorage.getItem(STORAGE_KEY_QUIET_HOURS_START) || '22', 10);
    const endHour = parseInt(localStorage.getItem(STORAGE_KEY_QUIET_HOURS_END) || '8', 10);
    return { enabled, startHour, endHour };
  } catch {
    return { enabled: true, startHour: 22, endHour: 8 };
  }
}

export function setQuietHoursConfig(config: QuietHoursConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY_QUIET_HOURS_ENABLED, String(config.enabled));
    localStorage.setItem(STORAGE_KEY_QUIET_HOURS_START, String(config.startHour));
    localStorage.setItem(STORAGE_KEY_QUIET_HOURS_END, String(config.endHour));
  } catch {
    // Ignore storage quota
  }
}

/**
 * Evaluates whether current system time falls within the configured quiet hours
 */
export function isWithinQuietHours(): boolean {
  const config = getQuietHoursConfig();
  if (!config.enabled) return false;

  const currentHour = new Date().getHours();
  // Case 1: Overnight span (e.g. 22:00 to 08:00)
  if (config.startHour > config.endHour) {
    return currentHour >= config.startHour || currentHour < config.endHour;
  }
  // Case 2: Same-day span (e.g. 13:00 to 15:00)
  return currentHour >= config.startHour && currentHour < config.endHour;
}

export interface CognitiveTargetRecommendation {
  regionKey: 'pfc' | 'temporal' | 'parietal' | 'occipital' | 'frontoparietal' | 'wernicke';
  regionName: string;
  circuitName: string;
  gameId: 'stroop' | 'memory' | 'nback' | 'speedmatch' | 'taskswitcher' | 'taskmatrix' | 'wordsynapse';
  gameTitle: string;
  icon: string;
  domain: string;
  neurotransmitter: string;
}

export const COGNITIVE_REGION_TARGETS: Record<string, CognitiveTargetRecommendation> = {
  pfc: {
    regionKey: 'pfc',
    regionName: 'Prefrontal Cortex (PFC)',
    circuitName: 'Dorsolateral Prefrontal & Anterior Cingulate Circuit',
    gameId: 'stroop',
    gameTitle: 'Stroop Color Clash',
    icon: '🎯',
    domain: 'Inhibitory Control & Executive Focus',
    neurotransmitter: 'Dopamine & Norepinephrine',
  },
  temporal: {
    regionKey: 'temporal',
    regionName: 'Medial Temporal Lobe & Hippocampus',
    circuitName: 'Hippocampal Memory Formation Axis',
    gameId: 'memory',
    gameTitle: 'Memory Matrix Grid',
    icon: '🧩',
    domain: 'Visuospatial Working Memory',
    neurotransmitter: 'Acetylcholine',
  },
  parietal: {
    regionKey: 'parietal',
    regionName: 'Intraparietal Sulcus (IPS)',
    circuitName: 'Posterior Parietal Spatial Attention Circuit',
    gameId: 'nback',
    gameTitle: 'Dual N-Back',
    icon: '⚡',
    domain: 'Working Memory Manipulation & Mental Rotation',
    neurotransmitter: 'Glutamate',
  },
  occipital: {
    regionKey: 'occipital',
    regionName: 'Occipital Visual Cortex (V1/V2)',
    circuitName: 'Primary & Secondary Visual Processing Tract',
    gameId: 'speedmatch',
    gameTitle: 'Speed Match',
    icon: '👁️',
    domain: 'Visual Processing Speed & Rapid Discrimination',
    neurotransmitter: 'Glutamate',
  },
  frontoparietal: {
    regionKey: 'frontoparietal',
    regionName: 'Frontoparietal Attentional Network',
    circuitName: 'Central Executive Network (CEN)',
    gameId: 'taskmatrix',
    gameTitle: 'Dual Task Matrix',
    icon: '🔀',
    domain: 'Task Switching & Operation Span',
    neurotransmitter: 'Dopamine',
  },
  wernicke: {
    regionKey: 'wernicke',
    regionName: "Temporal-Parietal Wernicke's Axis",
    circuitName: "Arcuate Fasciculus Language & Fluency Tract",
    gameId: 'wordsynapse',
    gameTitle: 'Word Synapse',
    icon: '💬',
    domain: 'Lexical Retrieval Speed & Verbal Fluency',
    neurotransmitter: 'Serotonin & Acetylcholine',
  },
};

/**
 * Identifies the specific underperforming brain region based on BPI dip and trial telemetry
 */
export function identifyUnderperformingBrainRegion(
  currentBPI: number,
  sevenDayAverage: number = 695,
  history: Array<{ isCorrect: boolean; reactionTimeMs: number }> = [],
  levelScores?: Record<string, { score: number; accuracy: number; passed: boolean }>
): {
  recommendation: CognitiveTargetRecommendation;
  delta: number;
  fatigueSeverity: 'mild' | 'moderate' | 'critical';
} {
  const delta = Math.max(0, sevenDayAverage - currentBPI);
  const fatigueSeverity: 'mild' | 'moderate' | 'critical' =
    delta >= 80 ? 'critical' : delta >= 40 ? 'moderate' : 'mild';

  // 1. Check recent trial error patterns if available
  if (history.length >= 4) {
    const recentTrials = history.slice(-8);
    const avgLatency = recentTrials.reduce((sum, t) => sum + t.reactionTimeMs, 0) / recentTrials.length;
    const errors = recentTrials.filter((t) => !t.isCorrect).length;

    // High latency with errors -> Prefrontal fatigue
    if (avgLatency > 520 && errors >= 2) {
      return { recommendation: COGNITIVE_REGION_TARGETS.pfc, delta, fatigueSeverity };
    }
    // High latency but accurate -> Occipital processing slowdown
    if (avgLatency > 550 && errors <= 1) {
      return { recommendation: COGNITIVE_REGION_TARGETS.occipital, delta, fatigueSeverity };
    }
    // Many errors regardless of speed -> Parietal working memory overload
    if (errors >= 3) {
      return { recommendation: COGNITIVE_REGION_TARGETS.parietal, delta, fatigueSeverity };
    }
  }

  // 2. Check daily level scores if available
  if (levelScores) {
    const level1 = levelScores['1']; // Stroop (PFC)
    const level2 = levelScores['2']; // Switcher (Frontoparietal)
    const level3 = levelScores['3']; // Matrix (IPS/Parietal)

    if (level1 && !level1.passed) {
      return { recommendation: COGNITIVE_REGION_TARGETS.pfc, delta, fatigueSeverity };
    }
    if (level2 && !level2.passed) {
      return { recommendation: COGNITIVE_REGION_TARGETS.frontoparietal, delta, fatigueSeverity };
    }
    if (level3 && !level3.passed) {
      return { recommendation: COGNITIVE_REGION_TARGETS.parietal, delta, fatigueSeverity };
    }
  }

  // 3. Clinical rotation based on delta magnitude
  if (delta > 60) {
    return { recommendation: COGNITIVE_REGION_TARGETS.pfc, delta, fatigueSeverity };
  } else if (delta > 30) {
    return { recommendation: COGNITIVE_REGION_TARGETS.temporal, delta, fatigueSeverity };
  } else {
    return { recommendation: COGNITIVE_REGION_TARGETS.occipital, delta, fatigueSeverity };
  }
}

export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getNotificationPermission(): NotificationStatus {
  if (!isNotificationSupported()) return 'unsupported';
  return Notification.permission as NotificationStatus;
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!isNotificationSupported()) return false;
  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      localStorage.setItem(STORAGE_KEY_ENABLED, 'true');
      return true;
    }
  } catch (err) {
    console.warn('Error requesting notification permission:', err);
  }
  return false;
}

export function areNotificationsEnabled(): boolean {
  if (!isNotificationSupported()) return false;
  return Notification.permission === 'granted' && localStorage.getItem(STORAGE_KEY_ENABLED) === 'true';
}

export function setNotificationsEnabled(enabled: boolean): void {
  localStorage.setItem(STORAGE_KEY_ENABLED, enabled ? 'true' : 'false');
}

export function getPreferredNotificationHour(): number {
  const saved = localStorage.getItem(STORAGE_KEY_HOUR);
  return saved !== null ? parseInt(saved, 10) : 10; // Default: 10:00 AM (typical morning focus peak)
}

export function setPreferredNotificationHour(hour: number): void {
  localStorage.setItem(STORAGE_KEY_HOUR, String(hour));
}

/**
 * Triggers a real browser Web Notification
 */
export function sendLocalPushNotification(
  title: string,
  options?: {
    body?: string;
    icon?: string;
    tag?: string;
    data?: any;
  }
): boolean {
  if (!isNotificationSupported() || Notification.permission !== 'granted') {
    return false;
  }

  try {
    const defaultIcon = '/pwa-192x192.png';
    const notif = new Notification(title, {
      body: options?.body || 'Your brain training awaits! Maintain your daily streak.',
      icon: options?.icon || defaultIcon,
      tag: options?.tag || 'cogfit-daily-reminder',
      badge: defaultIcon,
      requireInteraction: false,
      data: options?.data,
    });

    notif.onclick = () => {
      window.focus();
      notif.close();
    };

    if (options?.tag?.includes('scheduled')) {
      localStorage.setItem(STORAGE_KEY_LAST_SENT, new Date().toISOString().split('T')[0]);
    }
    return true;
  } catch (err) {
    console.error('Failed to trigger Web Notification:', err);
    return false;
  }
}

/**
 * Dispatches an Arcade Duel invitation notification to a household member
 */
export function sendArcadeDuelInvite(
  challengerName: string,
  opponentName: string,
  gameTitle: string,
  targetScore: number
): boolean {
  return sendLocalPushNotification(`⚔️ Arcade Duel: ${challengerName} challenges you!`, {
    body: `${challengerName} set a score of ${targetScore} PTS in ${gameTitle}. Switch profiles to accept the challenge! 🔥`,
    tag: `cogfit-duel-${Date.now()}`,
  });
}

/**
 * Dispatches a test notification immediately so users can experience the prompt
 */
export function triggerTestNotification(peakHourLabel: string = '10:00 AM'): boolean {
  return sendLocalPushNotification('🧠 Peak Neuro-Window Active!', {
    body: `Your executive attention is peaking around ${peakHourLabel}. Complete today's 4-level training to extend your streak! 🔥`,
    tag: 'cogfit-test-notification-' + Date.now(),
  });
}

/**
 * Checks if a daily reminder should be fired based on the current hour and peak schedule
 */
export function checkAndTriggerDailyReminder(peakHour: number = 10): boolean {
  if (!areNotificationsEnabled()) return false;
  if (isWithinQuietHours()) return false; // Respect quiet/sleep hours

  const todayStr = new Date().toISOString().split('T')[0];
  const lastSent = localStorage.getItem(STORAGE_KEY_LAST_SENT);
  if (lastSent === todayStr) {
    // Already sent today
    return false;
  }

  const currentHour = new Date().getHours();
  // Fire if current hour matches peak hour or user is active during that window
  if (currentHour >= peakHour && currentHour < peakHour + 2) {
    const success = sendLocalPushNotification('⚡ Daily Brain Circuit Time', {
      body: `It is your peak cognitive hour (${peakHour}:00)! Tackle today's 4 levels (Stroop, Switcher, Matrix & Co-Op).`,
      tag: 'cogfit-scheduled-' + todayStr,
    });
    if (success) {
      localStorage.setItem(STORAGE_KEY_LAST_SENT, todayStr);
    }
    return success;
  }

  return false;
}

/**
 * Dispatches a proactive alert notification when BPI trend is declining,
 * suggesting specific game modules that target the underperforming brain region.
 */
export function sendProactiveBpiAlertNotification(
  recommendation: CognitiveTargetRecommendation,
  deltaBPI: number
): boolean {
  const title = `📉 Cognitive Dip Detected (-${deltaBPI} BPI)`;
  const body = `Target: ${recommendation.regionName} (${recommendation.domain}). Try ${recommendation.icon} ${recommendation.gameTitle} to stimulate neuroplastic recovery! 🧠`;

  return sendLocalPushNotification(title, {
    body,
    tag: `cogfit-proactive-bpi-dip-${Date.now()}`,
    data: {
      action: 'launch_game',
      gameId: recommendation.gameId,
      regionKey: recommendation.regionKey,
    },
  });
}

/**
 * Checks if user's BPI trend is declining and fires a proactive reminder with the targeted game
 */
export function checkAndTriggerProactiveBpiReminder(
  currentBPI: number,
  sevenDayAverage: number = 695,
  history: Array<{ isCorrect: boolean; reactionTimeMs: number }> = [],
  levelScores?: Record<string, { score: number; accuracy: number; passed: boolean }>
): boolean {
  if (!areNotificationsEnabled()) return false;
  if (isWithinQuietHours()) return false; // Suppress during quiet sleep hours

  // Only fire if current BPI is below rolling average
  if (currentBPI >= sevenDayAverage) return false;

  const todayStr = new Date().toISOString().split('T')[0];
  const lastSent = localStorage.getItem(STORAGE_KEY_PROACTIVE_LAST_SENT);
  if (lastSent === todayStr) {
    // Limit proactive dips to once per calendar day to avoid notification fatigue
    return false;
  }

  const { recommendation, delta } = identifyUnderperformingBrainRegion(
    currentBPI,
    sevenDayAverage,
    history,
    levelScores
  );

  const sent = sendProactiveBpiAlertNotification(recommendation, delta);
  if (sent) {
    localStorage.setItem(STORAGE_KEY_PROACTIVE_LAST_SENT, todayStr);
  }
  return sent;
}

/**
 * Manually triggers a proactive BPI reminder for immediate user evaluation and testing
 */
export function triggerTestProactiveBpiReminder(
  simulatedRegionKey?: keyof typeof COGNITIVE_REGION_TARGETS
): boolean {
  const target = simulatedRegionKey
    ? COGNITIVE_REGION_TARGETS[simulatedRegionKey] || COGNITIVE_REGION_TARGETS.pfc
    : COGNITIVE_REGION_TARGETS.pfc;

  return sendProactiveBpiAlertNotification(target, 45);
}

