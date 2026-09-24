export const GODOT_PROJECT_CONFIG = `; ==============================================================================
; CogniShift Brain Training Engine - Godot Engine 4.x Configuration (project.godot)
; Target Platform: iOS, Android, Web/HTML5, Desktop (Windows, macOS, Linux)
; Base Canvas Resolution: 1080x1920 (Portrait)
; ==============================================================================

config_version=5

[application]

config/name="CogniShift - Adaptive Cognitive Engine"
config/description="Modular cross-platform brain training framework with dynamic profile themes and adaptive difficulty scaling."
run/main_scene="res://scenes/MainHub.tscn"
config/features=PackedStringArray("4.3", "Forward Plus")
config/icon="res://icon.svg"

[autoload]

GlobalStateManager="*res://scripts/GlobalStateManager.gd"

[display]

window/size/viewport_width=1080
window/size/viewport_height=1920
window/size/mode=0
window/size/resizable=true
window/size/borderless=false

; --- CROSS-PLATFORM WINDOW STRETCHING & ASPECT RATIO ---
; Mode "canvas_items" scales 2D vector primitives and Control UI nodes proportionally.
; Aspect "expand" expands the viewport margins on wide desktop or non-9:16 displays
; without pillarboxing or stretching core game elements.
window/stretch/mode="canvas_items"
window/stretch/aspect="expand"
window/stretch/scale=1.0

window/handheld/orientation=1 ; Portrait orientation (0=landscape, 1=portrait, 6=sensor_portrait)

[rendering]

textures/vram_compression/import_s3tc_bptc=true
textures/vram_compression/import_etc2_astc=true
environment/defaults/default_clear_color=Color(0.06, 0.09, 0.16, 1) ; Dark fallback theme background
gui/theme/lcd_subpixel_layout=1

[input_devices]

pointing/emulate_touch_from_mouse=true
pointing/emulate_mouse_from_touch=true

[gui]

theme/custom_font_size=24
`;

export const GLOBAL_STATE_MANAGER_GDSCRIPT = `# ==============================================================================
# GlobalStateManager.gd
# Centralized Autoload Singleton for Adaptive Cognitive State & Profile Management
# Godot 4.x (GDScript 2.0)
# ==============================================================================
class_name GlobalStateManager
extends Node

# --- SIGNALS ---
signal profile_changed(new_profile_type: int)
signal difficulty_updated(new_tier: int, current_bpi: float)
signal score_updated(points_added: int, current_streak: int)
signal trial_recorded(is_correct: bool, reaction_time_ms: float)
signal theme_applied(theme_dict: Dictionary)

# --- ENUMS ---
enum ProfileType {
	KIDS,    # Ages 5-12
	ADULTS,  # Ages 13-60
	SENIORS  # Ages 61+
}

enum ThemeType {
	BRIGHT_GAMIFIED, # Kids
	DARK_MINIMALIST, # Adults
	HIGH_CONTRAST    # Seniors
}

# --- CONSTANTS ---
const MAX_HISTORY_TRIALS: int = 20
const MIN_DIFFICULTY_TIER: int = 1
const MAX_DIFFICULTY_TIER: int = 10

# --- PROFILE PARAMETERS DICTIONARY ---
# Defines state mapping, timer durations, grid sizes, and styling for all 3 profiles.
var PROFILE_CONFIGS: Dictionary = {
	ProfileType.KIDS: {
		"profile_name": "Kids (Ages 5-12)",
		"theme_type": ThemeType.BRIGHT_GAMIFIED,
		"bg_color": Color("#FFF9E6"),
		"card_color": Color("#FFFFFF"),
		"primary_color": Color("#FF5252"),
		"accent_color": Color("#FFD700"),
		"text_color": Color("#2C3E50"),
		"border_color": Color("#FFB74D"),
		"grid_size": 3,               # 3x3 grids for memory games
		"stroop_time_limit": 3.5,     # 3.5 seconds countdown
		"stroop_colors": [
			Color("#E74C3C"), Color("#3498DB"), Color("#2ECC71"), Color("#F1C40F")
		],
		"n_back_level": 1,            # Simple N=1 memory logic
		"font_size_large": 42,
		"font_size_medium": 28,
		"font_size_small": 20,
		"corner_radius": 24,
		"failure_tolerance_window": 4, # Gentle difficulty drop threshold
		"reward_star_multiplier": 1.5
	},
	ProfileType.ADULTS: {
		"profile_name": "Adults (Ages 13-60)",
		"theme_type": ThemeType.DARK_MINIMALIST,
		"bg_color": Color("#0F172A"),
		"card_color": Color("#1E293B"),
		"primary_color": Color("#3B82F6"),
		"accent_color": Color("#10B981"),
		"text_color": Color("#F8FAFC"),
		"border_color": Color("#334155"),
		"grid_size": 6,               # 6x6 high difficulty grid
		"stroop_time_limit": 1.2,     # Aggressive 1.2s timer requirement
		"stroop_colors": [
			Color("#EF4444"), Color("#3B82F6"), Color("#10B981"), Color("#F59E0B"),
			Color("#8B5CF6"), Color("#EC4899"), Color("#06B6D4"), Color("#84CC16")
		],
		"n_back_level": 3,            # High cognitive load N=3 memory
		"font_size_large": 36,
		"font_size_medium": 24,
		"font_size_small": 16,
		"corner_radius": 12,
		"failure_tolerance_window": 2, # Strict difficulty adjustment
		"reward_star_multiplier": 1.0
	},
	ProfileType.SENIORS: {
		"profile_name": "Seniors (Ages 61+)",
		"theme_type": ThemeType.HIGH_CONTRAST,
		"bg_color": Color("#FAFAFA"),
		"card_color": Color("#FFFFFF"),
		"primary_color": Color("#0055FF"),
		"accent_color": Color("#D97706"),
		"text_color": Color("#000000"),
		"border_color": Color("#000000"),
		"grid_size": 4,               # 4x4 balanced accessible grid
		"stroop_time_limit": 4.5,     # Extended 4.5s timer for relaxed progression
		"stroop_colors": [
			Color("#0000FF"), Color("#CC0000"), Color("#008000"), Color("#B8860B")
		],
		"n_back_level": 1,
		"font_size_large": 48,        # Large accessible typography
		"font_size_medium": 32,
		"font_size_small": 22,
		"corner_radius": 16,
		"failure_tolerance_window": 3,
		"reward_star_multiplier": 1.2
	}
}

# --- ACTIVE STATE VARIABLES ---
var active_profile: ProfileType = ProfileType.ADULTS
var current_difficulty_tier: int = 5
var brain_performance_index: float = 650.0 # Baseline BPI scale 0 - 1000
var total_score: int = 0
var current_streak: int = 0

# Rolling performance metrics window for dynamic difficulty evaluation
var trial_history: Array[Dictionary] = []
var consecutive_successes: int = 0
var consecutive_failures: int = 0

# --- LIFECYCLE ---
func _ready() -> void:
	# Set up default profile based on saved user settings or fallback to Adults
	set_user_profile(ProfileType.ADULTS)
	print("[GlobalStateManager] Initialized. Active Profile: ", get_active_profile_name())

# --- PROFILE REGISTRATION & MANAGEMENT ---
func set_user_profile(profile_type: ProfileType) -> void:
	active_profile = profile_type
	consecutive_successes = 0
	consecutive_failures = 0
	
	# Reset baseline difficulty tier according to profile default
	match active_profile:
		ProfileType.KIDS:
			current_difficulty_tier = 2
		ProfileType.ADULTS:
			current_difficulty_tier = 5
		ProfileType.SENIORS:
			current_difficulty_tier = 3

	var current_theme: Dictionary = get_active_theme_config()
	emit_signal("profile_changed", active_profile)
	emit_signal("theme_applied", current_theme)
	emit_signal("difficulty_updated", current_difficulty_tier, brain_performance_index)

func get_active_profile_name() -> String:
	return PROFILE_CONFIGS[active_profile]["profile_name"]

func get_active_theme_config() -> Dictionary:
	return PROFILE_CONFIGS[active_profile]

# Dynamic Getters for Game Modules
func get_current_grid_size() -> int:
	var base_grid: int = PROFILE_CONFIGS[active_profile]["grid_size"]
	# Slightly increase grid size at very high difficulty tiers
	if current_difficulty_tier >= 8:
		return base_grid + 1
	return base_grid

func get_current_time_limit() -> float:
	var base_time: float = PROFILE_CONFIGS[active_profile]["stroop_time_limit"]
	# Scale time limit dynamically based on difficulty tier:
	# Higher difficulty tier reduces target time limit by up to 30%
	var time_modifier: float = 1.0 - (float(current_difficulty_tier - 5) * 0.05)
	time_modifier = clampf(time_modifier, 0.6, 1.5)
	return maxf(0.8, base_time * time_modifier)

func get_current_stroop_colors() -> Array:
	return PROFILE_CONFIGS[active_profile]["stroop_colors"]

# --- DYNAMIC DIFFICULTY SCALING ALGORITHM ---
# Evaluates reaction latency and accuracy over rolling trial windows.
# Increases difficulty tier if success rate > 90% over 3+ consecutive rounds.
# Drops difficulty tier if latency or error spikes occur.
func record_trial(is_correct: bool, reaction_time_ms: float) -> void:
	var trial_data: Dictionary = {
		"is_correct": is_correct,
		"latency_ms": reaction_time_ms,
		"difficulty_tier": current_difficulty_tier,
		"profile": active_profile,
		"timestamp": Time.get_ticks_msec()
	}
	
	trial_history.append(trial_data)
	if trial_history.size() > MAX_HISTORY_TRIALS:
		trial_history.pop_front()

	# Score & Streak tracking
	if is_correct:
		current_streak += 1
		consecutive_successes += 1
		consecutive_failures = 0
		var speed_bonus: int = max(10, int(2000.0 - reaction_time_ms) / 10)
		var points: int = int((100 + speed_bonus) * PROFILE_CONFIGS[active_profile]["reward_star_multiplier"])
		total_score += points
		emit_signal("score_updated", points, current_streak)
	else:
		current_streak = 0
		consecutive_failures += 1
		consecutive_successes = 0
		emit_signal("score_updated", 0, 0)

	_evaluate_adaptive_difficulty(reaction_time_ms)
	_calculate_brain_performance_index()
	emit_signal("trial_recorded", is_correct, reaction_time_ms)

func _evaluate_adaptive_difficulty(last_latency_ms: float) -> void:
	var recent_window_size: int = min(5, trial_history.size())
	if recent_window_size < 3:
		return # Need at least 3 trials to evaluate scaling

	var correct_count: int = 0
	var total_latency: float = 0.0
	
	for i in range(trial_history.size() - recent_window_size, trial_history.size()):
		var t: Dictionary = trial_history[i]
		if t["is_correct"]:
			correct_count += 1
		total_latency += t["latency_ms"]

	var success_rate: float = float(correct_count) / float(recent_window_size)
	var avg_latency: float = total_latency / float(recent_window_size)
	var target_time_ms: float = get_current_time_limit() * 1000.0

	# --- SCALING UP CONDITION ---
	# Success rate >= 90% (e.g. 5/5 or 3/3) AND user reacts significantly faster than limit
	if success_rate >= 0.90 and consecutive_successes >= 3 and avg_latency < (target_time_ms * 0.75):
		if current_difficulty_tier < MAX_DIFFICULTY_TIER:
			current_difficulty_tier += 1
			consecutive_successes = 0
			print("[AdaptiveEngine] UPGRADED Difficulty Tier to: ", current_difficulty_tier)
			emit_signal("difficulty_updated", current_difficulty_tier, brain_performance_index)

	# --- SCALING DOWN CONDITION ---
	# Severe latency spike (1.8x limit) or multiple consecutive failures exceeding profile tolerance
	var max_allowed_failures: int = PROFILE_CONFIGS[active_profile]["failure_tolerance_window"]
	var is_latency_spike: bool = (last_latency_ms > target_time_ms * 1.8)
	
	if consecutive_failures >= max_allowed_failures or (success_rate < 0.5 and is_latency_spike):
		if current_difficulty_tier > MIN_DIFFICULTY_TIER:
			current_difficulty_tier -= 1
			consecutive_failures = 0
			print("[AdaptiveEngine] REDUCED Difficulty Tier to: ", current_difficulty_tier)
			emit_signal("difficulty_updated", current_difficulty_tier, brain_performance_index)

func _calculate_brain_performance_index() -> void:
	if trial_history.is_empty():
		return

	var total_correct: int = 0
	var total_lat: float = 0.0
	for t in trial_history:
		if t["is_correct"]:
			total_correct += 1
		total_lat += t["latency_ms"]

	var overall_accuracy: float = float(total_correct) / float(trial_history.size())
	var overall_avg_latency: float = total_lat / float(trial_history.size())

	# BPI Formula: Accuracy (50%) + Reaction Speed Score (30%) + Difficulty Weight (20%)
	var accuracy_score: float = overall_accuracy * 500.0
	var speed_score: float = clampf((2000.0 - overall_avg_latency) / 2000.0, 0.0, 1.0) * 300.0
	var difficulty_score: float = (float(current_difficulty_tier) / float(MAX_DIFFICULTY_TIER)) * 200.0

	brain_performance_index = clampf(accuracy_score + speed_score + difficulty_score, 100.0, 1000.0)
`;

export const STROOP_GAME_GDSCRIPT = `# ==============================================================================
# StroopGame.gd
# Modular Responsive Processing Speed Mini-Game (Stroop Effect Test)
# Godot 4.x (GDScript 2.0)
# ==============================================================================
class_name StroopGame
extends Control

# --- SIGNALS ---
signal game_completed(final_score: int, accuracy_pct: float)

# --- COLOR DICTIONARY FOR DISPLAY TEXT & HEX CODES ---
const COLOR_NAME_MAP: Dictionary = {
	"RED": Color("#EF4444"),
	"BLUE": Color("#3B82F6"),
	"GREEN": Color("#10B981"),
	"YELLOW": Color("#F59E0B"),
	"PURPLE": Color("#8B5CF6"),
	"ORANGE": Color("#F97316"),
	"CYAN": Color("#06B6D4"),
	"MAGENTA": Color("#EC4899")
}

# --- NODE REFERENCES ---
@onready var background_rect: ColorRect = $BackgroundRect
@onready var main_margin: MarginContainer = $SafeMarginContainer
@onready var header_box: HBoxContainer = $SafeMarginContainer/MainLayout/HeaderBox
@onready var profile_label: Label = $SafeMarginContainer/MainLayout/HeaderBox/ProfileLabel
@onready var bpi_label: Label = $SafeMarginContainer/MainLayout/HeaderBox/BPILabel
@onready var score_label: Label = $SafeMarginContainer/MainLayout/HeaderBox/ScoreLabel

@onready var prompt_card: PanelContainer = $SafeMarginContainer/MainLayout/ContentContainer/AspectRatioContainer/PromptCard
@onready var instruction_label: Label = $SafeMarginContainer/MainLayout/ContentContainer/AspectRatioContainer/PromptCard/VBox/InstructionLabel
@onready var stimulus_label: Label = $SafeMarginContainer/MainLayout/ContentContainer/AspectRatioContainer/PromptCard/VBox/StimulusLabel
@onready var timer_bar: ProgressBar = $SafeMarginContainer/MainLayout/ContentContainer/AspectRatioContainer/PromptCard/VBox/TimerBar

@onready var button_grid: GridContainer = $SafeMarginContainer/MainLayout/ContentContainer/AspectRatioContainer/PromptCard/VBox/ButtonGrid
@onready var feedback_label: Label = $SafeMarginContainer/MainLayout/FeedbackLabel

# --- STATE VARIABLES ---
var current_target_color_name: String = ""
var current_target_color_val: Color = Color.WHITE
var current_display_text: String = ""
var stimulus_start_time_ms: float = 0.0
var trial_time_limit: float = 3.0
var time_remaining: float = 3.0
var is_active: bool = false

# --- LIFECYCLE METHOD ---
func _ready() -> void:
	_apply_safe_area_insets()
	_connect_global_signals()
	_apply_profile_theme()
	start_new_round()

func _process(delta: float) -> void:
	if not is_active:
		return

	time_remaining -= delta
	timer_bar.value = (time_remaining / trial_time_limit) * 100.0

	# Countdown expired -> Record timeout failure
	if time_remaining <= 0.0:
		_handle_answer_selected("", true)

# --- CONFIGURATION & SIGNAL BINDINGS ---
func _connect_global_signals() -> void:
	# Bind to GlobalStateManager signals for dynamic runtime state synchronization
	GlobalStateManager.profile_changed.connect(_on_global_profile_changed)
	GlobalStateManager.difficulty_updated.connect(_on_global_difficulty_updated)
	GlobalStateManager.score_updated.connect(_on_global_score_updated)

func _apply_profile_theme() -> void:
	var theme_cfg: Dictionary = GlobalStateManager.get_active_theme_config()
	trial_time_limit = GlobalStateManager.get_time_limit()
	
	# Programmatic visual theme styling (No external textures needed)
	background_rect.color = theme_cfg["bg_color"]
	
	# Dynamic font sizes
	profile_label.text = "PROFILE: " + theme_cfg["profile_name"].to_upper()
	profile_label.add_theme_color_override("font_color", theme_cfg["primary_color"])
	profile_label.add_theme_font_size_override("font_size", theme_cfg["font_size_small"])

	score_label.add_theme_color_override("font_color", theme_cfg["text_color"])
	score_label.add_theme_font_size_override("font_size", theme_cfg["font_size_small"])

	bpi_label.text = "BPI: %d | TIER %d" % [int(GlobalStateManager.brain_performance_index), GlobalStateManager.current_difficulty_tier]
	bpi_label.add_theme_color_override("font_color", theme_cfg["accent_color"])
	bpi_label.add_theme_font_size_override("font_size", theme_cfg["font_size_small"])

	instruction_label.text = "Tap the button matching the INK COLOR of the word!"
	instruction_label.add_theme_color_override("font_color", theme_cfg["text_color"])
	instruction_label.add_theme_font_size_override("font_size", theme_cfg["font_size_medium"])

# --- STROOP STIMULUS GENERATION ---
func start_new_round() -> void:
	trial_time_limit = GlobalStateManager.get_current_time_limit()
	time_remaining = trial_time_limit
	is_active = true
	feedback_label.text = ""

	var available_colors: Array = GlobalStateManager.get_current_stroop_colors()
	var color_keys: Array = COLOR_NAME_MAP.keys()
	
	# Pick random target color for the word's INK
	current_target_color_name = color_keys[randi() % color_keys.size()]
	current_target_color_val = COLOR_NAME_MAP[current_target_color_name]

	# Stroop Effect logic: 60% chance of conflicting text vs ink color
	var is_conflicting: bool = (randf() < 0.6)
	if is_conflicting:
		var text_keys: Array = color_keys.duplicate()
		text_keys.erase(current_target_color_name) # Ensure text word is different from ink color
		current_display_text = text_keys[randi() % text_keys.size()]
	else:
		current_display_text = current_target_color_name # Congruent match

	# Apply text & ink color to Godot Label
	stimulus_label.text = current_display_text
	stimulus_label.add_theme_color_override("font_color", current_target_color_val)
	var active_cfg: Dictionary = GlobalStateManager.get_active_theme_config()
	stimulus_label.add_theme_font_size_override("font_size", active_cfg["font_size_large"])

	_populate_answer_buttons(color_keys)
	stimulus_start_time_ms = Time.get_ticks_msec()

func _populate_answer_buttons(all_color_keys: Array) -> void:
	# Clear existing children
	for child in button_grid.get_children():
		child.queue_free()

	# Determine button count based on profile difficulty (3 to 6 options)
	var active_cfg: Dictionary = GlobalStateManager.get_active_theme_config()
	var option_count: int = clamp(active_cfg["grid_size"] + 1, 3, 6)
	
	var options: Array = [current_target_color_name]
	while options.size() < option_count:
		var candidate: String = all_color_keys[randi() % all_color_keys.size()]
		if not options.has(candidate):
			options.append(candidate)

	options.shuffle()

	# Create Godot Button nodes programmatically
	for btn_name in options:
		var btn: Button = Button.new()
		btn.text = btn_name
		btn.custom_minimum_size = Vector2(0, 80) # Large accessible touch target >= 80px
		btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		
		# Styling buttons with StyleBoxFlat (built-in Godot primitive)
		var style_normal: StyleBoxFlat = StyleBoxFlat.new()
		style_normal.bg_color = COLOR_NAME_MAP[btn_name]
		style_normal.corner_radius_top_left = active_cfg["corner_radius"]
		style_normal.corner_radius_top_right = active_cfg["corner_radius"]
		style_normal.corner_radius_bottom_left = active_cfg["corner_radius"]
		style_normal.corner_radius_bottom_right = active_cfg["corner_radius"]
		
		btn.add_theme_stylebox_override("normal", style_normal)
		btn.add_theme_color_override("font_color", Color.WHITE)
		btn.add_theme_font_size_override("font_size", active_cfg["font_size_medium"])

		# Signal binding for touch/click response
		btn.pressed.connect(func(): _handle_answer_selected(btn_name, false))
		button_grid.add_child(btn)

# --- ANSWER EVALUATION & SIGNAL EMISSION ---
func _handle_answer_selected(selected_color_name: String, is_timeout: bool) -> void:
	if not is_active:
		return

	is_active = false
	var reaction_time_ms: float = Time.get_ticks_msec() - stimulus_start_time_ms
	var is_correct: bool = (selected_color_name == current_target_color_name) and not is_timeout

	if is_timeout:
		feedback_label.text = "TIMEOUT! Speed up!"
		feedback_label.add_theme_color_override("font_color", Color("#EF4444"))
	elif is_correct:
		feedback_label.text = "CORRECT! +%d ms reaction" % [int(reaction_time_ms)]
		feedback_label.add_theme_color_override("font_color", Color("#10B981"))
	else:
		feedback_label.text = "WRONG! Ink color was %s" % current_target_color_name
		feedback_label.add_theme_color_override("font_color", Color("#EF4444"))

	# Notify GlobalStateManager to update rolling metrics & adaptive difficulty
	GlobalStateManager.record_trial(is_correct, reaction_time_ms)

	# Brief delay before next trial
	get_tree().create_timer(1.0).timeout.connect(start_new_round)

# --- GLOBAL SIGNAL HANDLERS ---
func _on_global_profile_changed(_profile_type: int) -> void:
	_apply_profile_theme()
	start_new_round()

func _on_global_difficulty_updated(new_tier: int, new_bpi: float) -> void:
	bpi_label.text = "BPI: %d | TIER %d" % [int(new_bpi), new_tier]

func _on_global_score_updated(_points: int, current_streak: int) -> void:
	score_label.text = "SCORE: %d | STREAK: %d" % [GlobalStateManager.total_score, current_streak]

# --- SAFE AREA INSETS (iOS Notch / Android Punch hole support) ---
func _apply_safe_area_insets() -> void:
	# Query Godot 4 DisplayServer for cutout safe area rectangles
	var cutouts: Array = DisplayServer.get_display_cutouts()
	if cutouts.size() > 0:
		var safe_rect: Rect2 = cutouts[0]
		main_margin.add_theme_constant_override("margin_top", int(safe_rect.size.y + 16))
	else:
		main_margin.add_theme_constant_override("margin_top", 32)
		main_margin.add_theme_constant_override("margin_bottom", 32)
		main_margin.add_theme_constant_override("margin_left", 24)
		main_margin.add_theme_constant_override("margin_right", 24)
`;

export const DUAL_NBACK_GAME_GDSCRIPT = `# ==============================================================================
# DualNBackGame.gd
# Modular Responsive Dual N-Back Working Memory Mini-Game
# Godot 4.x (GDScript 2.0)
# ==============================================================================
class_name DualNBackGame
extends Control

# --- SIGNALS ---
signal game_completed(final_score: int, accuracy_pct: float)

# --- CONSTANTS & SYMBOLS ---
const SYMBOL_LIST: Array[String] = ["α", "β", "γ", "δ", "ε", "ζ", "η", "θ"]

# --- NODE REFERENCES ---
@onready var background_rect: ColorRect = $BackgroundRect
@onready var main_margin: MarginContainer = $SafeMarginContainer
@onready var profile_label: Label = $SafeMarginContainer/MainLayout/HeaderBox/ProfileLabel
@onready var bpi_label: Label = $SafeMarginContainer/MainLayout/HeaderBox/BPILabel
@onready var score_label: Label = $SafeMarginContainer/MainLayout/HeaderBox/ScoreLabel

@onready var aspect_container: AspectRatioContainer = $SafeMarginContainer/MainLayout/ContentContainer/AspectRatioContainer
@onready var board_panel: PanelContainer = $SafeMarginContainer/MainLayout/ContentContainer/AspectRatioContainer/BoardPanel
@onready var grid_container: GridContainer = $SafeMarginContainer/MainLayout/ContentContainer/AspectRatioContainer/BoardPanel/VBox/GridContainer
@onready var stimulus_symbol_label: Label = $SafeMarginContainer/MainLayout/ContentContainer/AspectRatioContainer/BoardPanel/VBox/StimulusSymbolLabel
@onready var n_back_indicator_label: Label = $SafeMarginContainer/MainLayout/ContentContainer/AspectRatioContainer/BoardPanel/VBox/NBackIndicatorLabel

@onready var position_match_btn: Button = $SafeMarginContainer/MainLayout/ControlsBox/PositionMatchButton
@onready var symbol_match_btn: Button = $SafeMarginContainer/MainLayout/ControlsBox/SymbolMatchButton
@onready var feedback_label: Label = $SafeMarginContainer/MainLayout/FeedbackLabel

# --- STATE VARIABLES ---
var n_value: int = 1
var speed_interval: float = 2.0
var grid_dimension: int = 3
var total_cells: int = 9

var sequence_history: Array[Dictionary] = [] # Stores [{ "position": int, "symbol": String }]
var current_step_index: int = -1
var step_start_time_ms: float = 0.0
var is_active: bool = false
var step_timer: Timer

var pos_match_pressed: bool = false
var symbol_match_pressed: bool = false

# --- LIFECYCLE ---
func _ready() -> void:
	_setup_timer()
	_apply_safe_area_insets()
	_connect_global_signals()
	_read_configuration_from_state_manager()
	start_new_game()

func _setup_timer() -> void:
	step_timer = Timer.new()
	step_timer.one_shot = false
	step_timer.timeout.connect(_on_step_timeout)
	add_child(step_timer)

# --- CONFIGURATION INTEGRATION ---
func _read_configuration_from_state_manager() -> void:
	var cfg: Dictionary = GlobalStateManager.get_active_theme_config()
	n_value = cfg.get("n_back_level", 1)
	grid_dimension = GlobalStateManager.get_current_grid_size()
	total_cells = grid_dimension * grid_dimension
	
	# Speed interval scales down with higher difficulty tiers
	var base_interval: float = 2.5
	if GlobalStateManager.active_profile == GlobalStateManager.ProfileType.ADULTS:
		base_interval = 1.8
	speed_interval = maxf(1.0, base_interval - (float(GlobalStateManager.current_difficulty_tier - 1) * 0.1))

	_apply_profile_theme()
	_rebuild_grid_nodes()

func _apply_profile_theme() -> void:
	var cfg: Dictionary = GlobalStateManager.get_active_theme_config()
	background_rect.color = cfg["bg_color"]

	profile_label.text = "PROFILE: " + cfg["profile_name"].to_upper()
	profile_label.add_theme_color_override("font_color", cfg["primary_color"])

	bpi_label.text = "BPI: %d | TIER %d" % [int(GlobalStateManager.brain_performance_index), GlobalStateManager.current_difficulty_tier]
	bpi_label.add_theme_color_override("font_color", cfg["accent_color"])

	score_label.text = "SCORE: %d" % GlobalStateManager.total_score
	score_label.add_theme_color_override("font_color", cfg["text_color"])

	n_back_indicator_label.text = "DUAL N-BACK (N = %d) | INTERVAL: %.1fs" % [n_value, speed_interval]
	n_back_indicator_label.add_theme_color_override("font_color", cfg["primary_color"])

func _rebuild_grid_nodes() -> void:
	for child in grid_container.get_children():
		child.queue_free()

	grid_container.columns = grid_dimension
	var cfg: Dictionary = GlobalStateManager.get_active_theme_config()

	for i in range(total_cells):
		var cell_panel: PanelContainer = PanelContainer.new()
		cell_panel.custom_minimum_size = Vector2(60, 60)
		cell_panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		cell_panel.size_flags_vertical = Control.SIZE_EXPAND_FILL

		var style: StyleBoxFlat = StyleBoxFlat.new()
		style.bg_color = cfg["card_color"]
		style.border_width_left = 2
		style.border_width_top = 2
		style.border_width_right = 2
		style.border_width_bottom = 2
		style.border_color = cfg["border_color"]
		style.corner_radius_top_left = cfg["corner_radius"] / 2
		style.corner_radius_top_right = cfg["corner_radius"] / 2
		style.corner_radius_bottom_left = cfg["corner_radius"] / 2
		style.corner_radius_bottom_right = cfg["corner_radius"] / 2

		cell_panel.add_theme_stylebox_override("panel", style)
		grid_container.add_child(cell_panel)

# --- CORE MECHANIC & GAME LOOP ---
func start_new_game() -> void:
	sequence_history.clear()
	current_step_index = -1
	is_active = true
	feedback_label.text = "Get ready! Match position OR symbol from N steps ago."
	
	step_timer.start(speed_interval)
	_trigger_next_step()

func _trigger_next_step() -> void:
	# Evaluate previous step player inputs if past N
	if current_step_index >= n_value:
		_evaluate_step_match()

	current_step_index += 1
	pos_match_pressed = false
	symbol_match_pressed = false

	# Generate new step
	var rand_pos: int = randi() % total_cells
	var rand_sym: String = SYMBOL_LIST[randi() % min(SYMBOL_LIST.size(), grid_dimension + 2)]

	# 35% forced match chance for positions and symbols to test memory retention
	if current_step_index >= n_value and randf() < 0.35:
		rand_pos = sequence_history[current_step_index - n_value]["position"]
	if current_step_index >= n_value and randf() < 0.35:
		rand_sym = sequence_history[current_step_index - n_value]["symbol"]

	var step_data: Dictionary = {
		"position": rand_pos,
		"symbol": rand_sym,
		"timestamp": Time.get_ticks_msec()
	}
	sequence_history.append(step_data)
	step_start_time_ms = Time.get_ticks_msec()

	_highlight_active_grid_cell(rand_pos)
	stimulus_symbol_label.text = "SYMBOL: " + rand_sym
	
	if current_step_index < n_value:
		feedback_label.text = "Memorizing sequence... (Step %d / %d)" % [current_step_index + 1, n_value]

func _highlight_active_grid_cell(pos_index: int) -> void:
	var cfg: Dictionary = GlobalStateManager.get_active_theme_config()
	var children: Array = grid_container.get_children()

	for i in range(children.size()):
		var cell: PanelContainer = children[i] as PanelContainer
		if not cell: continue
		
		var style: StyleBoxFlat = cell.get_theme_stylebox("panel").duplicate() as StyleBoxFlat
		if i == pos_index:
			style.bg_color = cfg["primary_color"]
			style.border_color = cfg["accent_color"]
		else:
			style.bg_color = cfg["card_color"]
			style.border_color = cfg["border_color"]
		cell.add_theme_stylebox_override("panel", style)

func _on_position_match_pressed() -> void:
	if not is_active or current_step_index < n_value or pos_match_pressed: return
	pos_match_pressed = true
	position_match_btn.disabled = true

func _on_symbol_match_pressed() -> void:
	if not is_active or current_step_index < n_value or symbol_match_pressed: return
	symbol_match_pressed = true
	symbol_match_btn.disabled = true

func _on_step_timeout() -> void:
	if not is_active: return
	_trigger_next_step()

func _evaluate_step_match() -> void:
	var target_index: int = current_step_index - n_value
	if target_index < 0 or target_index >= sequence_history.size(): return

	var current_step: Dictionary = sequence_history[current_step_index]
	var n_back_step: Dictionary = sequence_history[target_index]

	var is_pos_match: bool = (current_step["position"] == n_back_step["position"])
	var is_sym_match: bool = (current_step["symbol"] == n_back_step["symbol"])

	# Correct if user pressed when there was a match OR didn't press when there was no match
	var pos_correct: bool = (pos_match_pressed == is_pos_match)
	var sym_correct: bool = (symbol_match_pressed == is_sym_match)
	var overall_correct: bool = pos_correct and sym_correct

	var reaction_time: float = Time.get_ticks_msec() - step_start_time_ms

	if overall_correct:
		feedback_label.text = "MATCH CORRECT! (+%d ms)" % int(reaction_time)
		feedback_label.add_theme_color_override("font_color", Color("#10B981"))
	else:
		feedback_label.text = "MISSED MATCH! Position: %s | Symbol: %s" % ["YES" if is_pos_match else "NO", "YES" if is_sym_match else "NO"]
		feedback_label.add_theme_color_override("font_color", Color("#EF4444"))

	GlobalStateManager.record_trial(overall_correct, reaction_time)

	# Reset buttons for next step
	position_match_btn.disabled = false
	symbol_match_btn.disabled = false

func _connect_global_signals() -> void:
	GlobalStateManager.profile_changed.connect(func(_p): _read_configuration_from_state_manager(); start_new_game())
	position_match_btn.pressed.connect(_on_position_match_pressed)
	symbol_match_btn.pressed.connect(_on_symbol_match_pressed)

func _apply_safe_area_insets() -> void:
	var cutouts: Array = DisplayServer.get_display_cutouts()
	if cutouts.size() > 0:
		main_margin.add_theme_constant_override("margin_top", int(cutouts[0].size.y + 16))
`;

export const UI_THEME_MANAGER_GDSCRIPT = `# ==============================================================================
# UIThemeManager.gd
# Dynamic Programmatic Theme Swapping Singleton with Fade Transitions
# Godot 4.x (GDScript 2.0)
# ==============================================================================
class_name UIThemeManager
extends Node

# --- SIGNALS ---
signal theme_changed(new_profile_type: GlobalStateManager.ProfileType, loaded_theme: Theme)

# --- THEME RESOURCE PATHS ---
const THEME_PATHS: Dictionary = {
	GlobalStateManager.ProfileType.KIDS: "res://themes/kids.theme",
	GlobalStateManager.ProfileType.ADULTS: "res://themes/adults.theme",
	GlobalStateManager.ProfileType.SENIORS: "res://themes/seniors.theme"
}

# --- CACHED THEMES ---
var theme_cache: Dictionary = {}
var active_theme: Theme
var transition_overlay: CanvasLayer
var overlay_rect: ColorRect

func _ready() -> void:
	_setup_transition_overlay()
	_preload_themes()
	
	# Listen to GlobalStateManager profile shifts
	GlobalStateManager.profile_changed.connect(_on_profile_changed)
	
	# Apply initial theme for default profile
	apply_profile_theme(GlobalStateManager.active_profile, false)

func _setup_transition_overlay() -> void:
	transition_overlay = CanvasLayer.new()
	transition_overlay.layer = 100 # High z-index above standard UI
	
	overlay_rect = ColorRect.new()
	overlay_rect.set_anchors_preset(Control.PRESET_FULL_RECT)
	overlay_rect.color = Color(0, 0, 0, 0)
	overlay_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	
	transition_overlay.add_child(overlay_rect)
	add_child(transition_overlay)

func _preload_themes() -> void:
	for profile_type in THEME_PATHS.keys():
		var path: String = THEME_PATHS[profile_type]
		if ResourceLoader.exists(path):
			theme_cache[profile_type] = load(path)
		else:
			# Fallback: Programmatically construct Theme if .theme resource file isn't on disk
			theme_cache[profile_type] = _generate_procedural_theme(profile_type)

func apply_profile_theme(profile_type: GlobalStateManager.ProfileType, animate_transition: bool = true) -> void:
	var target_theme: Theme = theme_cache.get(profile_type, _generate_procedural_theme(profile_type))
	
	if animate_transition:
		_animate_theme_swap(target_theme, profile_type)
	else:
		_set_global_theme(target_theme, profile_type)

func _animate_theme_swap(target_theme: Theme, profile_type: GlobalStateManager.ProfileType) -> void:
	overlay_rect.mouse_filter = Control.MOUSE_FILTER_STOP
	var tween: Tween = create_tween().set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN_OUT)
	
	# Fade out to dark overlay (150ms)
	tween.tween_property(overlay_rect, "color:a", 1.0, 0.15)
	
	# Swap theme at peak darkness
	tween.tween_callback(func():
		_set_global_theme(target_theme, profile_type)
	)
	
	# Fade back in to reveal new theme (150ms)
	tween.tween_property(overlay_rect, "color:a", 0.0, 0.15)
	tween.tween_callback(func():
		overlay_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	)

func _set_global_theme(target_theme: Theme, profile_type: GlobalStateManager.ProfileType) -> void:
	active_theme = target_theme
	
	# Set globally on root window viewport in Godot 4
	get_tree().root.theme = target_theme
	
	# Notify connected nodes
	theme_changed.emit(profile_type, target_theme)

# Procedural fallback builder using Godot 4 StyleBoxFlat primitives
func _generate_procedural_theme(profile_type: GlobalStateManager.ProfileType) -> Theme:
	var theme: Theme = Theme.new()
	var cfg: Dictionary = GlobalStateManager.PROFILES[profile_type]
	
	# Base Panel Style
	var panel_sb: StyleBoxFlat = StyleBoxFlat.new()
	panel_sb.bg_color = cfg["card_color"]
	panel_sb.border_color = cfg["border_color"]
	panel_sb.set_border_width_all(int(cfg["border_width"]))
	panel_sb.set_corner_radius_all(int(cfg["corner_radius"]))
	theme.set_stylebox("panel", "PanelContainer", panel_sb)
	
	# Button Style
	var btn_sb: StyleBoxFlat = StyleBoxFlat.new()
	btn_sb.bg_color = cfg["primary_color"]
	btn_sb.set_corner_radius_all(int(cfg["corner_radius"]))
	btn_sb.content_margin_left = 16
	btn_sb.content_margin_right = 16
	btn_sb.content_margin_top = 12
	btn_sb.content_margin_bottom = 12
	theme.set_stylebox("normal", "Button", btn_sb)
	
	# Fonts & Sizes
	theme.set_font_size("font_size", "Label", int(cfg["font_size_base"]))
	theme.set_color("font_color", "Label", cfg["text_color"])
	
	return theme

func _on_profile_changed(new_profile: GlobalStateManager.ProfileType) -> void:
	apply_profile_theme(new_profile, true)
`;

export const ONBOARDING_CONTROLLER_GDSCRIPT = `# ==============================================================================
# OnboardingController.gd
# Multi-Step Responsive User Onboarding & Cognitive Baseline Setup
# Godot 4.x (GDScript 2.0)
# ==============================================================================
class_name OnboardingController
extends Control

# --- SIGNALS ---
signal onboarding_completed(profile_data: Dictionary)

# --- NODE REFERENCES ---
@onready var main_margin: MarginContainer = $SafeMarginContainer
@onready var step_progress_bar: ProgressBar = $SafeMarginContainer/MainLayout/HeaderBox/StepProgressBar
@onready var step_title_label: Label = $SafeMarginContainer/MainLayout/HeaderBox/StepTitleLabel

@onready var tab_container: TabContainer = $SafeMarginContainer/MainLayout/ContentPanel/TabContainer

# Screen 1: Age & Demographic Profile
@onready var age_spinbox: SpinBox = $SafeMarginContainer/MainLayout/ContentPanel/TabContainer/Screen1_Age/AgeVBox/AgeSpinBox
@onready var kids_profile_btn: Button = $SafeMarginContainer/MainLayout/ContentPanel/TabContainer/Screen1_Age/AgeVBox/KidsBtn
@onready var adults_profile_btn: Button = $SafeMarginContainer/MainLayout/ContentPanel/TabContainer/Screen1_Age/AgeVBox/AdultsBtn
@onready var seniors_profile_btn: Button = $SafeMarginContainer/MainLayout/ContentPanel/TabContainer/Screen1_Age/AgeVBox/SeniorsBtn

# Screen 2: Cognitive Goals
@onready var speed_goal_check: CheckBox = $SafeMarginContainer/MainLayout/ContentPanel/TabContainer/Screen2_Goals/GoalsVBox/SpeedCheck
@onready var memory_goal_check: CheckBox = $SafeMarginContainer/MainLayout/ContentPanel/TabContainer/Screen2_Goals/GoalsVBox/MemoryCheck
@onready var focus_goal_check: CheckBox = $SafeMarginContainer/MainLayout/ContentPanel/TabContainer/Screen2_Goals/GoalsVBox/FocusCheck
@onready var target_mins_option: OptionButton = $SafeMarginContainer/MainLayout/ContentPanel/TabContainer/Screen2_Goals/GoalsVBox/MinsOption

# Screen 3: CTA & Launch
@onready var summary_label: Label = $SafeMarginContainer/MainLayout/ContentPanel/TabContainer/Screen3_Confirm/ConfirmVBox/SummaryLabel
@onready var start_baseline_btn: Button = $SafeMarginContainer/MainLayout/ContentPanel/TabContainer/Screen3_Confirm/ConfirmVBox/StartBaselineBtn

@onready var back_btn: Button = $SafeMarginContainer/MainLayout/FooterBox/BackButton
@onready var next_btn: Button = $SafeMarginContainer/MainLayout/FooterBox/NextButton

# --- STATE VARIABLES ---
var current_step: int = 1 # Steps 1, 2, 3
var selected_profile_type: GlobalStateManager.ProfileType = GlobalStateManager.ProfileType.ADULTS
var primary_focus: String = "processing_speed"
var daily_target_mins: int = 10

func _ready() -> void:
	_apply_safe_area_insets()
	_connect_signals()
	_setup_option_items()
	_update_step_ui()

func _apply_safe_area_insets() -> void:
	var cutouts: Array = DisplayServer.get_display_cutouts()
	if cutouts.size() > 0:
		main_margin.add_theme_constant_override("margin_top", int(cutouts[0].size.y + 16))

func _connect_signals() -> void:
	kids_profile_btn.pressed.connect(func(): _select_profile_type(GlobalStateManager.ProfileType.KIDS))
	adults_profile_btn.pressed.connect(func(): _select_profile_type(GlobalStateManager.ProfileType.ADULTS))
	seniors_profile_btn.pressed.connect(func(): _select_profile_type(GlobalStateManager.ProfileType.SENIORS))
	
	age_spinbox.value_changed.connect(_on_age_value_changed)
	
	next_btn.pressed.connect(_on_next_pressed)
	back_btn.pressed.connect(_on_back_pressed)
	start_baseline_btn.pressed.connect(_on_start_baseline_pressed)

func _setup_option_items() -> void:
	target_mins_option.clear()
	target_mins_option.add_item("5 Minutes / Day", 5)
	target_mins_option.add_item("10 Minutes / Day", 10)
	target_mins_option.add_item("15 Minutes / Day", 15)
	target_mins_option.select(1) # Default 10 mins

func _select_profile_type(p_type: GlobalStateManager.ProfileType) -> void:
	selected_profile_type = p_type
	
	# Visual highlight update
	kids_profile_btn.flat = (p_type != GlobalStateManager.ProfileType.KIDS)
	adults_profile_btn.flat = (p_type != GlobalStateManager.ProfileType.ADULTS)
	seniors_profile_btn.flat = (p_type != GlobalStateManager.ProfileType.SENIORS)
	
	# Sync default age spinbox value
	if p_type == GlobalStateManager.ProfileType.KIDS:
		age_spinbox.value = 8
	elif p_type == GlobalStateManager.ProfileType.ADULTS:
		age_spinbox.value = 28
	elif p_type == GlobalStateManager.ProfileType.SENIORS:
		age_spinbox.value = 68

func _on_age_value_changed(age_val: float) -> void:
	if age_val <= 12:
		_select_profile_type(GlobalStateManager.ProfileType.KIDS)
	elif age_val >= 61:
		_select_profile_type(GlobalStateManager.ProfileType.SENIORS)
	else:
		_select_profile_type(GlobalStateManager.ProfileType.ADULTS)

func _on_next_pressed() -> void:
	if current_step < 3:
		current_step += 1
		_update_step_ui()

func _on_back_pressed() -> void:
	if current_step > 1:
		current_step -= 1
		_update_step_ui()

func _update_step_ui() -> void:
	tab_container.current_tab = current_step - 1
	step_progress_bar.value = (float(current_step) / 3.0) * 100.0
	
	back_btn.visible = (current_step > 1)
	next_btn.visible = (current_step < 3)
	
	if current_step == 1:
		step_title_label.text = "Step 1: Select Cognitive Demographic Profile"
	elif current_step == 2:
		step_title_label.text = "Step 2: Training Focus & Daily Commitment"
	elif current_step == 3:
		step_title_label.text = "Step 3: Confirm Profile & Start Training"
		_populate_summary()

func _populate_summary() -> void:
	var cfg: Dictionary = GlobalStateManager.PROFILES[selected_profile_type]
	daily_target_mins = target_mins_option.get_selected_id()
	
	var goals_text: String = ""
	if speed_goal_check.button_pressed: goals_text += "• Processing Speed\n"
	if memory_goal_check.button_pressed: goals_text += "• Working Memory\n"
	if focus_goal_check.button_pressed: goals_text += "• Focus & Interference Suppression\n"
	if goals_text.is_empty(): goals_text = "• General Cognitive Fitness\n"
	
	summary_label.text = """Cognitive Profile: %s
Age Target: %s
Daily Commitment: %d Minutes
Primary Focus:
%s
Initial BPI Baseline: 650 Points (Tier %d)""" % [
		cfg["profile_name"].to_upper(),
		cfg["age_group"],
		daily_target_mins,
		goals_text,
		cfg["initial_tier"]
	]

func _on_start_baseline_pressed() -> void:
	# Save choices to GlobalStateManager autoload
	GlobalStateManager.switch_profile(selected_profile_type)
	
	var profile_payload: Dictionary = {
		"profile_type": selected_profile_type,
		"age": int(age_spinbox.value),
		"daily_target_mins": daily_target_mins,
		"primary_focus": primary_focus
	}
	
	onboarding_completed.emit(profile_payload)
	queue_free() # Dismiss onboarding overlay
`;

export const LAYOUT_HIERARCHY_TEXT = `Godot Control Node Responsive Anchoring Hierarchy
==============================================================================
MainScene (Node2D or Control) [Root]
├── CanvasLayer (Layer 0 - Main Game Canvas)
│   └── ColorRect ($BackgroundRect) -> Anchors: Full Rect (0, 0, 1, 1)
│       [Fills full display viewport dynamically with active profile background color]
│
└── CanvasLayer (Layer 1 - UI & Safe Area Overlay)
    └── MarginContainer ($SafeMarginContainer) -> Anchors: Full Rect (0, 0, 1, 1)
        [Applies dynamic safe area margins for iOS Notch / Android Display Cutouts]
        │
        └── VBoxContainer ($MainLayout) -> Size Flags: Expand & Fill
            │
            ├── HBoxContainer ($HeaderBox) -> Custom Min Height: 80px
            │   ├── Label ($ProfileLabel) -> Size Flags: Expand Fill (Left)
            │   ├── Label ($BPILabel) -> Alignment: Center
            │   └── Label ($ScoreLabel) -> Size Flags: Expand Fill (Right)
            │
            ├── Control ($SpacerTop) -> Size Flags: Vertical Expand
            │
            ├── AspectRatioContainer ($PuzzleViewport)
            │   [Aspect Ratio: 1080 / 1920 (0.5625) | Stretch Mode: Fit]
            │   [Ensures core puzzle box never stretches on tablets or ultrawide screens]
            │   │
            │   └── PanelContainer ($PromptCard) -> Size Flags: Expand & Fill
            │       └── VBoxContainer ($CardContent)
            │           ├── Label ($InstructionLabel) -> Word Wrap: Enabled
            │           ├── Control ($SpacerCard) -> Min Height: 20px
            │           ├── Label ($StimulusLabel) -> Alignment: Center
            │           ├── ProgressBar ($TimerBar) -> Custom Min Height: 12px
            │           ├── Control ($SpacerButtons) -> Min Height: 30px
            │           └── GridContainer ($ButtonGrid) -> Columns: 2, H/V Separation: 16px
            │
            ├── Control ($SpacerBottom) -> Size Flags: Vertical Expand
            │
            └── Label ($FeedbackLabel) -> Custom Min Height: 60px, Alignment: Center
`;


