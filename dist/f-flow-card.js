// f-flow-card.js – Unified Edition v1.18.2
const FFC_VERSION = '1.18.2';
// Changes v1.18.2:
//   SECURITY – Config strings no longer reach innerHTML unescaped: the label_* texts of the battery stats
//           (label_cell_temp_minmax, label_bms_temp, label_total_pv_gen, label_min_cell, label_max_cell,
//           label_batt_dis, label_endurance) go through _esc(); entity min/max/step attributes are coerced
//           with Number() before they build evcLimInfo / evcCurInfo / the sliders; consumer colours are
//           accepted only as real CSS colours (_safeColor) before style/SVG attributes.
// Changes v1.18.1:
//   FIX  – Hold-to-open popups (grid switch, EMS mode, EV start/stop, unlock, reset) are centred in the
//           visible part of the card instead of sitting near its top.
// Changes v1.18.0:
//   NEW  – Ricarica EV: evc_limit (e.g. input_number.wb_max_a), a "Limite massimo" current slider that is
//           always adjustable (also with smart PV on); the wallbox current slider is capped at that limit.
// Changes v1.17.0:
//   NEW  – Statistics: "Casa · da dove arriva l'energia" (stats_mix, on by default): 24 h stacked chart of
//           the house load split into solar / battery / grid above zero, battery charge and export below,
//           with the load line, kWh totals per source and a tooltip per 5 minutes.
// Changes v1.16.0:
//   NEW  – battery_liquid (on by default): the modern home battery fills like a glass tube with a moving
//           liquid (surface wave, light swirls, fine bubbles), livelier while charging; colour blends
//           red → orange → green → cyan with the SOC. Canvas under the SVG shell, ~30 fps adaptive,
//           stopped while hidden; the 10 segments stay in light mode or with the option off.
// Changes v1.15.4:
//   FIX  – "Fonti energia" bar: shares only the real sources (solar, battery discharge, grid import);
//           CARICA is the part of them going into the battery, no longer added on top of the total.
// Changes v1.15.3:
//   FIX  – EMS mode badge moved from the sky to the header, right of the IN RETE pill (same hold-to-change).
//   FIX  – PV production bubble next to the sun sized to its text, text centred in it.
//   FIX  – Wallbox and car 14 px lower with a soft S-curve flow from the house; grid box centred on the pylon.
// Changes v1.15.2:
//   FIX  – Flow drawing tidied up: thin framed boxes group the grid (power + V/Hz), "Fonti energia"
//           (title → autosuff./autocons.), each PV string, the house consumption (power + V/Hz, centred)
//           and the wallbox values; house and wallbox 30 px lower for more air (taller viewBox);
//           grid export label moved off the grid flow line.
// Changes v1.15.1:
//   NEW  – Ricarica EV: the bubble bar becomes a "liquid in glass" canvas (glass reflection, cloudy
//           liquid, fine rising bubbles; livelier with the charging power). Connector chip removed.
//   NEW  – Labels: two free tiles (label_custom1/2 + label_entity_custom1/2) in the battery stats.
//   FIX  – "Fonti energia" block centred like a pyramid (self-sufficiency/consumption in two columns);
//           string voltage on the same line as the string power, so it never overlaps the slopes.
// Changes v1.15.0:
//   NEW  – Autosufficienza / autoconsumo of today under "Fonti energia" (_show_self_stats, on by default),
//           computed from today's energies or taken from self_sufficiency_entity / self_consumption_entity.
//   NEW  – grid_voltage / grid_frequency under the grid power; load_voltage / load_frequency next to the
//           house consumption; pv1_voltage…pv4_voltage under each string power. All optional.
//   NEW  – roof_heat (on by default): hot-surface shimmer + rising heat waves on each producing slope,
//           proportional to its string power; not in light mode, stopped while hidden.
// Changes v1.14.3:
//   NEW  – Ricarica EV: bubble bar is now a canvas particle system (bubbles grow, wobble, drift and pop,
//           like the reference video), slimmer (40 px). Still frame in light mode, stopped when hidden.
//   NEW  – Ricarica EV: box availability badge next to the command (on = box free, off = car plugged in).
// Changes v1.14.2:
//   FIX  – Ricarica EV: power below 1 kW shown in W (5 W was "0.00 kW"); 0 V shown as "--" (the box
//           measures only while current flows); session energy converted from Wh when needed;
//           "In carica · l'auto non assorbe" (orange, no bolt) when OCPP says Charging but power ≤ 50 W.
// Changes v1.14.1:
//   FIX  – Tab bar scrolls with the mouse wheel and by dragging on desktop (it had no scrollbar).
//   FIX  – Ricarica EV: OCPP availability is informational only and no longer blocks the command
//           (with JuiceBox it is off while the car is plugged in); blocked only if the charge switch
//           is unavailable in HA.
//   FIX  – Ricarica EV: the surplus split value is the home-battery share (0% = all to the car).
//   NEW  – Ricarica EV: bubble bar redrawn after the owner's reference video: dense glossy bubbles,
//           continuous SOC colour ramp (red → orange → amber → lime → green → aqua) with a horizontal
//           gradient, soft front, fill-up intro with counting % when the tab opens (not in light mode).
//   PERF – Ricarica EV: reveal by transforms, twinkles on composited layers, DOM written only on change,
//           widths from a ResizeObserver (no forced layout on each update).
// Changes v1.14.0:
//   NEW  – "Ricarica EV" section/tab for an (OCPP) wallbox: status in Italian, SOC-coloured bubble bar,
//           session KPIs, protected start/stop (hold 1 s + confirm, one single command, button locked
//           until the switch is stable in the requested state or the timeout expires), smart-PV and
//           pause toggles, surplus split slider, max current slider in A or W (locked while smart PV is
//           on, sent on release), session chart and last sessions from 5-minute statistics, wallbox
//           chips, unlock / reset buttons with hold + confirm.
// Changes v1.13.0:
//   NEW  – Editor help: a "?" next to every field, switch and section opens an explanation of what to
//           enter (tap; also shown as tooltip on hover).
//   NEW  – section_names / section_icons: custom name and mdi icon for each tab / stacked section title.
//   NEW  – more_info: "📈 apri al tocco" next to the entities shown in the card; tapping that value in
//           the card opens Home Assistant's more-info dialog (graphs). Per consumer / fan as well.
// Changes v1.12.0 (performance — measured with tools/perf/bench.js, CPU 6× slower, 20 hass updates/s):
//   PERF – hass updates are ignored unless one of the card's entities changed, and rendering is
//           throttled to once per second (every 3 s in light mode).
//   PERF – Weather and star layers are only in the DOM while needed (their SMIL animations used to run
//           hidden: 150 of 211 animations were invisible).
//   PERF – Everything pauses while the card is not visible (scrolled away, other tab, hidden view):
//           SVG animations, the JS loop and the camera stream.
//   PERF – SVG animations run through the Web Animations API (converted from the SMIL markup at
//           insertion): Chrome no longer re-styles the whole card on every animation tick.
//   PERF – JS animation loop at ~30 fps, only for visible meters/fans/ring, stops when nothing moves.
//   PERF – Camera stream only while its section/tab is open and visible.
//   NEW  – performance_mode: normal | light | auto. Light keeps the animated flows but drops glows,
//           decorative animations, sky motion, the gooey tab bubble and the background blur.
// Changes v1.11.1:
//   FIX  – EMS badge: right padding so the border no longer touches the text.
//   FIX  – House → wallbox line: grey track always visible (blue dashes only while charging).
//   CHG  – Tab bubble closer to the reference: liquid glass look (silver rim, violet glow, glass fill),
//           pearlescent sheen travelling around the rim at rest, liquid transition (leader bulb squashed
//           by its speed, thinning tail and neck) with motion-trail echoes and a jelly bounce on arrival.
//   CHG  – Line icons (battery, inverter, plug, fan, chart, camera) instead of emoji in tabs and titles.
// Changes v1.11.0:
//   NEW  – Tab menu for the sections below the flow (default): one section open at a time, closed on
//           load (or last used / fixed via tabs_start). The active-tab indicator is a gooey SVG droplet
//           driven by a two-spring simulation (stiff leader + soft follower → stretch and settle);
//           panels slide/fade in from the side of the new tab and the height animates.
//           sections_layout: stack restores the stacked collapsible sections.
//   NEW  – background_opacity (0–100 %) and background_blur (frosted glass) for the card background.
//   CHG  – EMS mode moved into the animated graphic as a small badge above the sky (the SVG grows
//           upward); holding it opens the list of the select's options to switch mode (with confirm).
// Changes v1.10.2:
//   DOCS – README images use absolute raw.githubusercontent.com URLs so they also show inside HACS.
// Changes v1.10.1:
//   FIX  – Section title no longer reads "Inverter Inverter" when the inverter name already says Inverter.
//   FIX  – Classic house: FV1–FV4 labels moved below the autonomy panel (they overlapped "Energia residua").
//   FIX  – JK BMS tiles show "--" instead of 0.0 °C / 0.000 V when their sensors are missing.
// Changes v1.10.0:
//   NEW  – sections_order: the sections below the flow (JK BMS stats, Inverter, Consumers,
//           Ventilation, Statistics, Camera) can be reordered from the editor with ▲ ▼.
//   NEW  – ptz_camera: native ONVIF control — the arrows call onvif.ptz (pan/tilt, speed, distance,
//           ContinuousMove) on that camera, no per-arrow entities needed; optional home preset.
// Changes v1.9.1:
//   NEW  – dist/icon.png: card icon installed by HACS (/local/community/f-flow-card/icon.png), usable as
//           entity_picture of the HACS update entity (HACS only shows brand icons for integrations).
// Changes v1.9.0:
//   NEW  – Night sky: twinkling stars and a shooting star between sunset and sunrise.
//   NEW  – weather_entity: animated clouds, rain, downpour, snow, fog, wind and lightning in the
//           sky; stars fade and the sun dims behind clouds.
//   NEW  – Camera section (collapsible): live view through HA's ha-camera-stream (MJPEG proxy or
//           10 s snapshot fallback) with an on-video PTZ pad (up/down/left/right/home entities;
//           tap = one step, hold = repeat).
//   NEW  – Inverter→house flow, house, ring and load value coloured by a weighted mix of the sources
//           feeding the house (solar yellow, battery blue, grid red), e.g. 70 % solar + 30 % grid.
//   CHG  – Roof slopes turn PV-yellow while their strings produce; FV1/FV2 labels moved up, next to
//           their slopes.
// Changes v1.8.0:
//   NEW  – Statistics section (collapsible): today's PV as hourly stacked bars per string with an
//           optional forecast curve (Solcast/Forecast.Solar attributes or the sensor's history),
//           house load over 24 h coloured by power with the peak marked, battery charge/discharge
//           power and SOC over 24 h. Tooltips on tap/hover.
//   NEW  – pv1_name…pv4_name: string names on the house and in the statistics.
//   CHG  – Thinner flow lines (like the sun → inverter wave); battery flow always battery blue.
// Changes v1.7.1:
//   CHG  – Flows back to dashed lines (instead of round particles), keeping the smooth curves and glow.
// Changes v1.7.0:
//   NEW  – battery_reserve_soc / battery_target_soc: autonomy down to a reserve SOC and charge
//           time up to a target SOC; the panel label switches AUTONOMIA ↔ TEMPO ALLA RICARICA.
//   CHG  – Flows redrawn as smooth S-curves with glowing round particles (battery, grid, load, EV).
//   FIX  – Battery sheen runs upward while charging and downward while discharging (two fixed
//           SMIL animations toggled instead of mutating from/to at runtime).
//   CHG  – Wallbox and car smaller, moved away from FV2, info right above the car.
//   NEW  – FV3 / FV4 shown beside the house under FV1 / FV2; each slope glows with its strings.
//   NEW  – Ring under the house spins with the house load.
//   FIX  – Autonomy panel and battery badge left-aligned.
//   FIX  – Sun→inverter wave and PV blocks were blank after a config change until PV changed.
// Changes v1.6.0:
//   FIX  – EV / wallbox: values were shown only with a charger_state of "charging"/"completed";
//           now power, SOC and current are always shown and, without a state entity, charging is
//           inferred from the power (> 50 W). More state words recognised (connected, paused…).
//   NEW  – EV drawn in SVG (wallbox + car, neon style) to the right of the house, inside the card,
//           coloured by state, with house→wallbox flow, animated cable and car SOC bar.
//   CHG  – Larger fonts everywhere (SVG labels and HTML tiles) for readability on phones.
//   FIX  – Entity pickers in the editor no longer show the "required" asterisk.
//   NEW  – Collapsible Inverter / Consumers / Ventilation sections with a one-line summary and a
//           📌 pin (per browser, localStorage): pinned = open on load, unpinned = closed on load.
//   NEW  – Chart period buttons 1h · 4h · 8h · 12h · 24h (remembered per browser; finer buckets
//           for short periods) and consumers_chart_legend to hide the legend.
// Changes v1.5.0:
//   NEW  – On-grid / off-grid switching from the card: hold the grid pill or the tower, confirm,
//           and the card turns on grid_switch_to_off / grid_switch_to_on (switch, button, script…).
//           Pill shows "COMMUTAZIONE…" until the status entity changes; tower greys out off grid.
//   NEW  – Two-slope house drawn in SVG: FV1 panels on the left slope, FV2 on the right, each
//           glowing with its own production, values beside their slope; load value under the house.
//           The PNG house stays available with home_icon_style: classic.
// Changes v1.4.0:
//   NEW  – Consumption chart under the consumers: stacked areas per consumer over the last
//           24 h (configurable) from HA history, dashed house-total line, tooltip, kWh legend.
//   NEW  – Futuristic neon grid tower drawn in SVG (red import / green export / grey idle);
//           the PNG one stays available with grid_icon_style: classic.
//   CHG  – Ventilation section redesigned: compact, card-consistent, with the thermal levels
//           idle / cool / low / medium / high / very high / critical (colour, text, pulse, speed).
// Changes v1.3.0:
//   NEW  – Consumers section (Utilizzatori): any number of appliances with mdi icon, colour and
//           a Ferraris-style meter disc whose speed follows the measured power.
//   NEW  – Inverter ventilation section: state, status text, ambient/INV/DC temps, PWM,
//           average RPM and any number of fans; fan icons spin with their RPM.
//   NEW  – Modern segmented battery icon (single battery); classic one via battery_style: classic.
//   FIX  – House icon no longer clipped by the FV/POT bar (taller viewBox).
//   FIX  – Battery badge and battery glow no longer clipped on the left (left margin in viewBox).
//   NEW  – Version banner in the browser console; GitHub release created automatically per version.
// Changes v1.2.0 (Sigenergy-style layout options — all opt-in, default look unchanged):
//   NEW  – card_title: custom header title (default 'Energy Flow').
//   NEW  – grid_status_entity: ON GRID / OFF GRID pill in the header.
//   NEW  – ems_mode_entity: EMS mode chip under the header (e.g. "Self Consumption").
//   NEW  – Battery status badge (CHG / DISCHG / IDLE) under the battery icon.
//   NEW  – inverter_image: show an inverter picture instead of the drawn INV box.
//   NEW  – _show_energy_supply: stacked "Energy Supply" bar (Solar / Chg / Dis / Grid).
//   NEW  – _show_backup_panel: Backup Time + Remaining kWh panel in the flow area.
//   NEW  – _show_battery_stats: hide the JK BMS stat tiles (cell temp, cells, endurance).
//   NEW  – _daily_tiles_extended: 6 daily tiles (PV, Batt Chg, Batt Dis, Grid Imp, Grid Exp, Load).
//   NEW  – PV1/PV2 labels hidden when their entities are not configured.
//   NEW  – Card renamed to f-flow-card; whole UI and visual editor translated to Italian
//           (24 h clock, Italian weekday names). Code comments remain in English.
// Changes v1.1.0 (full audit pass):
//   FIX  – 8-digit hex #f39c4bff in svgPulseOrange → 6-digit #f5b06a.
//   FIX  – Grid idle color #3a3a3a (invisible on dark bg) → #8b949e.
//   FIX  – Duplicate label_total_pv_gen textField + total_pv_gen_entity picker removed from
//           solar_extras editor section (kept only in Labels section where they belong).
//   FIX  – Battery bolt opacity: always-true compound `battPwr > 10 && absPwr >= 10` → `battPwr > 10`.
//           Applied to both dual-battery bolts and single-battery bolt.
//   FIX  – flowBattIn/flowBattOut SVG dash animations were directionally swapped.
//           Charging (BattIn) must flow inverter→battery = right-to-left on path M59→205 = from=0 to=-24.
//           Discharging (BattOut) must flow battery→inverter = left-to-right = from=-24 to=0.
//   FIX  – Dual-battery totalRemAh: battery2 was always using battery1's fullAh.
//           Now uses battery2_full_ah (defaults to fullAh when not set).
//           Added battery2_full_ah field to editor Battery 2 section and stub config.
//   FIX  – _readNum() no longer accepts or uses a fallback value. Returns null when entity is
//           unavailable/unknown/missing. All 5 tile render blocks now show '--' instead of
//           silently falling back to the native battery sensor value.
//   FIX  – Remaining tile: shows ONLY Ah (integer, 3 chars) in Ah mode, ONLY kWh (2 dp) in kWh mode.
//           Previously both lines always showed regardless of configured unit.
//   FIX  – total_pv_gen tile: attributes now uses optional chain (?.); toFixed(2) for kWh values;
//           unavailable/unknown state now shows '--' not a stale number.
//   FIX  – Grid import/export display now prefixed with ▼/▲ direction arrows.
//   PROPOSAL – fullWh in Ah-mode still uses live voltage (_voltForCap). For endurance math this is
//           acceptable (endurance needs actual Wh at current voltage). Consider adding a nominal
//           voltage config field in a future version to fully decouple from live sensor.
//   - BUG: fullWh Ah-mode fallback was reading this.config.battery_voltage (an entity ID string)
//     instead of the live battVolt1 sensor value. Fixed to use _voltForCap = _n(this._val(...)).
//   - BUG: remColor used remCap1/(fullAh||1) which is always 0 in kWh mode → always red.
//     Fixed to use battSoc1 directly (0-100 %, works in both modes).
//   - BUG: _set() did not include label_entity_* keys in re-render trigger list, so the
//     state-preview badge in label rows never appeared after picking an entity. Fixed.
//   - WARNING: battery_full_wh numberField label was 'Battery Capacity (kWh)' AND unit arg
//     was 'kWh' → UI showed 'Battery Capacity (kWh)  (kWh)'. Fixed label to 'Battery Capacity'.
//   - WARNING: capGroupWrap had class='row' causing nested .row double-margin in editor. Removed.
//   - WARNING: General section defaulted to closed; important battery capacity fields hidden on
//     first open. General now defaults to open.
//   - WARNING: battery_full_wh and battery2_full_wh max raised from 500→9999 kWh.
//   - WARNING: toMin/toMin2 arrow param renamed from 's' (shadowed attrs) to 'ts'.
//   - WARNING: _fmtEndurance used h<=0 guard; a just-full battery (endHours=0) showed '--'.
//     Changed to h<0 so '0h 00m' shows correctly.
//   - STYLE: EV else-block indentation fixed for consistency.
// Changes v1.0.3:
//   - Editor restructured: General section now includes battery capacity (Ah/kWh radio toggle),
//     PV max power, and Inverter max power. System Limits section removed.
//   - Battery capacity: radio button selects Ah or kWh mode (battery_cap_unit).
//     default 0 for both fields; endurance math picks correct field based on unit selection.
//   - Labels section: entity pickers now show a state-text preview when an entity IS selected
//     (e.g. "charging", "on grid backup mode") so user knows what value the tile will show.
//   - Labels locking: ONLY rows where BOTH text AND entity are edited get locked in Battery section.
//     Rows where only label text changed (entity still empty) do NOT lock the Battery pickers.
//   - Sun alignment: nearestTime() now uses UTC-aware parsing; corrected the >18h flip logic.
//   - Moon: tMoon calculation made more robust (guards for SET > RISE wrap-around at midnight).
// Changes v1.0.2:
//   - Sun position: replaced azimuth-based t (wrong at non-equatorial locations) with
//     time-based t using today's actual rise/set, derived by correcting next_rising/
//     next_setting when they refer to tomorrow (>18 h away).
//   - Moon position: independent tMoon computed from elapsed night time — fixes the
//     broken (1-t) formula that was wrong when t was re-mapped for night azimuth.
//   - _val(): now accepts toWatts=true — auto-converts kW sensors to W. Applied to
//     all power entity reads (PV strings, pv_total, grid, load, battery, charger).
//   - _readNum(): guards unavailable/unknown state (was only checking !s).
//   - _fmtEndurance(): minutes now uses Math.floor to prevent showing 60m.
//   - gridImg glow: fixed filter condition to use Math.abs(gridActive) so grid export
//     also triggers the glow (was only triggering on import).
// Changes v1.0.1:
//   - Labels section: switchRow replaced by header chip (+ Enable / ✓ Enabled style).
//   - Per-row auto-enable: each entity picker unlocks only when its label text ≠ default.
//   - Corresponding Battery/Solar pickers lock per-row (not globally).
//   - _updateDynamic: clean _rowActive + _readNum/_readStr helpers.
//   - _set: re-renders on any of the 6 label text key changes.

// ═══════════════════════════════════════════════════════════════
// VISUAL EDITOR
// ═══════════════════════════════════════════════════════════════
class FFlowCardEditor extends HTMLElement {
  constructor() {
    super();
    this._config = {};
    this._hass = null;
    this._attached = false;
    this._rendered = false;
    this._ownChange = false;
  }

  connectedCallback() {
    this._attached = true;
    this._render();
  }

  setConfig(config) {
    this._config = { ...config };
    if (this._ownChange) return;
    if (this._attached) this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._rendered && this._attached) {
      this._render();
    } else {
      this.querySelectorAll('ha-selector').forEach(el => { el.hass = hass; });
    }
  }

  _fireChanged() {
    this._ownChange = true;
    this.dispatchEvent(new CustomEvent('config-changed', {
      detail: { config: { ...this._config } },
      bubbles: true,
      composed: true,
    }));
    Promise.resolve().then(() => { this._ownChange = false; });
  }

  _set(key, value) {
    if (key === 'battery_style_classic') { key = 'battery_style'; value = value ? 'classic' : 'modern'; }
    if (key === 'grid_icon_classic') { key = 'grid_icon_style'; value = value ? 'classic' : 'modern'; }
    if (key === 'home_icon_classic') { key = 'home_icon_style'; value = value ? 'classic' : 'modern'; }
    if (key === 'camera_snapshot') { key = 'camera_mode'; value = value ? 'snapshot' : 'live'; }
    if (key === 'sections_stack') { key = 'sections_layout'; value = value ? 'stack' : 'tabs'; }
    if (this._config[key] === value) return;
    this._config = { ...this._config, [key]: value };
    this._fireChanged();
    if (key === '_show_battery' || key === '_show_battery2' || key === '_show_pv_extra' ||
        key === '_show_ev'      || key === 'battery_cap_unit' ||
        key === '_show_consumers' || key === '_show_ventilation' || key === '_show_stats' || key === '_show_camera' || key === '_show_evc' || key === '_labels_custom_entities' ||
        key === 'label_cell_temp_minmax' || key === 'label_bms_temp'         ||
        key === 'label_min_cell'         || key === 'label_max_cell'         ||
        key === 'label_batt_dis'         || key === 'label_total_pv_gen'     ||
        key === 'label_entity_cell_temp' || key === 'label_entity_bms_temp'  ||
        key === 'label_entity_min_cell'  || key === 'label_entity_max_cell'  ||
        key === 'label_entity_batt_dis'  || key === 'total_pv_gen_entity')
      this._render();
  }

  _render() {
    if (!this._hass) return;
    if (!this._sectionOpen) this._sectionOpen = {};
    const cfg = this._config;
    const showBatt1 = !!(cfg._show_battery !== false);
    const showBatt2 = !!(cfg._show_battery2);
    const showPVExtra = !!(cfg._show_pv_extra);
    const showEV = !!(cfg._show_ev);
    const capUnit = cfg.battery_cap_unit || 'ah'; // 'ah' or 'kwh'

    const style = `
      <style>
        :host { display: block; font-family: var(--paper-font-body1_-_font-family, inherit); }
        .section {
          margin-bottom: 16px;
          border: 1px solid var(--divider-color, rgba(0,0,0,.12));
          border-radius: 10px;
          overflow: hidden;
        }
        .section-header {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 14px;
          background: var(--secondary-background-color, rgba(0,0,0,.04));
          font-size: .82rem;
          font-weight: 700;
          letter-spacing: .5px;
          text-transform: uppercase;
          color: var(--secondary-text-color);
          cursor: default;
        }
        .section-header.toggleable { cursor: pointer; user-select: none; }
        .section-header .toggle-chip {
          margin-left: auto;
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: .72rem;
          font-weight: 600;
          letter-spacing: .3px;
          text-transform: none;
          padding: 2px 10px 2px 6px;
          border-radius: 20px;
          background: var(--card-background-color, #fff);
          border: 1px solid var(--divider-color, rgba(0,0,0,.15));
          color: var(--primary-text-color);
          transition: background .15s;
        }
        .section-header .toggle-chip.on {
          background: var(--primary-color, #03a9f4);
          border-color: var(--primary-color, #03a9f4);
          color: #fff;
        }
        .section-body { padding: 12px 14px 4px; }
        .row {
          display: block;
          margin-bottom: 6px;
        }
        .row-label {
          display: block;
          font-size: .78rem;
          font-weight: 500;
          color: var(--primary-text-color);
          margin-bottom: 3px;
          padding-left: 2px;
          line-height: 1.3;
        }
        .row-label small {
          display: inline;
          font-size: .68rem;
          color: var(--secondary-text-color);
          margin-left: 5px;
        }
        .row-input { display: block; width: 100%; }
        ha-selector, ha-textfield { width: 100%; display: block; }
        ha-textfield { --mdc-shape-small: 6px; }
        .divider { height: 1px; background: var(--divider-color, rgba(0,0,0,.08)); margin: 4px 0 14px; }
        .ffc-help { display:inline-flex; align-items:center; justify-content:center; width:16px; height:16px; margin-left:6px; border-radius:50%;
          border:1px solid var(--primary-color,#03a9f4); color:var(--primary-color,#03a9f4); font-size:.66rem; font-weight:700; cursor:pointer;
          vertical-align:middle; user-select:none; text-transform:none; letter-spacing:0; line-height:1; flex-shrink:0; }
        .ffc-help:hover { background:var(--primary-color,#03a9f4); color:#fff; }
        .ffc-help-box { font-size:.74rem; line-height:1.45; color:var(--primary-text-color); background:var(--secondary-background-color,rgba(0,0,0,.05));
          border-left:3px solid var(--primary-color,#03a9f4); border-radius:6px; padding:7px 10px; margin:4px 0 8px; font-weight:400; text-transform:none; letter-spacing:0; }
        .ffc-mi { float:right; display:inline-flex; align-items:center; gap:4px; font-size:.68rem; font-weight:500; color:var(--secondary-text-color); cursor:pointer; margin-left:8px; }
        .ffc-mi input { margin:0; accent-color:var(--primary-color,#03a9f4); cursor:pointer; }
      </style>
    `;

    const shell = document.createElement('div');
    shell.innerHTML = style;

    // v1.13.0: "?" help next to a label; the explanation opens below (tap) and shows as tooltip (hover)
    if (!this._helpOpen) this._helpOpen = new Set();
    const HELP = FFlowCard.HELP;
    const addHelp = (lblEl, key) => {
      const txt = HELP[key];
      if (!txt) return null;
      const b = document.createElement('span');
      b.className = 'ffc-help';
      b.textContent = '?';
      b.title = txt;
      b.setAttribute('role', 'button');
      b.setAttribute('aria-label', 'Aiuto');
      const box = document.createElement('div');
      box.className = 'ffc-help-box';
      box.textContent = txt;
      box.style.display = this._helpOpen.has(key) ? 'block' : 'none';
      b.addEventListener('click', (e) => {
        e.preventDefault(); e.stopPropagation();
        const open = box.style.display === 'none';
        box.style.display = open ? 'block' : 'none';
        open ? this._helpOpen.add(key) : this._helpOpen.delete(key);
      });
      lblEl.appendChild(b);
      return box;
    };
    // v1.13.0: "📈 apri al tocco" next to entities that appear in the card
    const addMoreInfo = (lblEl, key) => {
      if (!FFlowCard.MORE_INFO[key]) return;
      const lab = document.createElement('label');
      lab.className = 'ffc-mi';
      lab.title = 'Se spuntato, toccando questo valore nella card si apre la scheda dell’entità con i grafici (more-info di Home Assistant)';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      const list = Array.isArray(cfg.more_info) ? cfg.more_info : [];
      cb.checked = list.includes(key);
      cb.addEventListener('click', (e) => e.stopPropagation());
      cb.addEventListener('change', () => {
        const cur = Array.isArray(this._config.more_info) ? this._config.more_info : [];
        this._set('more_info', cb.checked ? [...new Set([...cur, key])] : cur.filter(k => k !== key));
      });
      lab.appendChild(cb);
      lab.appendChild(document.createTextNode('📈 apri al tocco'));
      lblEl.appendChild(lab);
    };

    const makeSection = (sectionId, icon, title, rows, opts = {}) => {
      if (this._sectionOpen[sectionId] === undefined) this._sectionOpen[sectionId] = (sectionId === 'general');
      const isOpen = this._sectionOpen[sectionId];
      const sec = document.createElement('div');
      sec.className = 'section';
      const hdr = document.createElement('div');
      hdr.className = 'section-header toggleable';
      // Chevron — styled as a small disclosure button
      const chevron = document.createElement('span');
      chevron.textContent = isOpen ? '▼' : '▶';
      chevron.style.cssText = [
        'display:inline-flex',
        'align-items:center',
        'justify-content:center',
        'width:20px',
        'height:20px',
        'min-width:20px',
        'border-radius:5px',
        'background:var(--secondary-background-color,rgba(255,255,255,.07))',
        'border:1px solid var(--divider-color,rgba(255,255,255,.15))',
        'font-size:.7rem',
        'line-height:1',
        `color:${isOpen ? 'var(--primary-color,#03a9f4)' : 'var(--secondary-text-color,#aaa)'}`,
        'flex-shrink:0',
        'transition:color .15s,background .15s',
        'cursor:pointer',
        'user-select:none',
      ].join(';');
      hdr.appendChild(chevron);
      const titleSpan = document.createElement('span');
      titleSpan.textContent = `${icon} ${title}`;
      hdr.appendChild(titleSpan);
      const secHelpTxt = FFlowCard.SECTION_HELP[sectionId];
      let secHelpBox = null;
      if (secHelpTxt) {
        const hb = document.createElement('span');
        hb.className = 'ffc-help'; hb.textContent = '?'; hb.title = secHelpTxt;
        const hk = 'section:' + sectionId;
        secHelpBox = document.createElement('div');
        secHelpBox.className = 'ffc-help-box';
        secHelpBox.style.cssText = 'margin:8px 14px 0;';
        secHelpBox.textContent = secHelpTxt;
        secHelpBox.style.display = this._helpOpen.has(hk) ? 'block' : 'none';
        hb.addEventListener('click', (e) => {
          e.stopPropagation();
          const open = secHelpBox.style.display === 'none';
          secHelpBox.style.display = open ? 'block' : 'none';
          open ? this._helpOpen.add(hk) : this._helpOpen.delete(hk);
        });
        hdr.appendChild(hb);
      }
      // Click anywhere on header (except toggle-chip) to collapse/expand
      hdr.addEventListener('click', () => {
        this._sectionOpen[sectionId] = !this._sectionOpen[sectionId];
        this._render();
      });
      if (opts.toggleKey) {
        const chip = document.createElement('span');
        chip.className = 'toggle-chip' + (opts.toggleOn ? ' on' : '');
        chip.innerHTML = opts.toggleOn ? `✓ Attivo` : `＋ Attiva`;
        chip.addEventListener('click', (e) => {
          e.stopPropagation();
          this._set(opts.toggleKey, !opts.toggleOn);
        });
        hdr.appendChild(chip);
      }
      sec.appendChild(hdr);
      if (secHelpBox) sec.appendChild(secHelpBox);
      // Body visible when section is open AND content not suppressed by toggle
      const bodyVisible = isOpen && !opts.hidden;
      if (bodyVisible) {
        const body = document.createElement('div');
        body.className = 'section-body';
        rows.forEach(r => body.appendChild(r));
        sec.appendChild(body);
      }
      return sec;
    };

    const picker = (key, label, optional = false) => {
      const wrap = document.createElement('div');
      wrap.className = 'row';
      wrap.style.marginBottom = '14px';
      const lbl = document.createElement('div');
      lbl.className = 'row-label';
      lbl.textContent = label;
      if (optional) {
        const sm = document.createElement('small');
        sm.textContent = 'facoltativo';
        lbl.appendChild(sm);
      }
      const helpBox = addHelp(lbl, key);
      addMoreInfo(lbl, key);
      const inputWrap = document.createElement('div');
      inputWrap.className = 'row-input';
      const sel = document.createElement('ha-selector');
      sel.hass = this._hass;
      sel.selector = { entity: {} };
      sel.required = false;
      sel.value = cfg[key] || '';
      sel._configKey = key;
      sel.addEventListener('value-changed', (ev) => {
        ev.stopPropagation();
        this._set(key, ev.detail.value || '');
      });
      inputWrap.appendChild(sel);
      wrap.appendChild(lbl);
      if (helpBox) wrap.appendChild(helpBox);
      wrap.appendChild(inputWrap);
      return wrap;
    };

    // Text field — native input, commits on blur/Enter only.
    // ha-selector(text) fires value-changed per keystroke → triggers setConfig → _render → destroys field.
    const textField = (key, label, placeholder = '') => {
      const wrap = document.createElement('div');
      wrap.className = 'row';
      wrap.style.marginBottom = '14px';
      const fieldBox = document.createElement('div');
      fieldBox.style.cssText = `
        display:block; position:relative;
        border:1px solid var(--divider-color, rgba(0,0,0,.42));
        border-radius:4px;
        padding:6px 12px 6px;
        background:var(--input-fill-color, var(--secondary-background-color, rgba(0,0,0,.04)));
        box-sizing:border-box; width:100%;
        transition: border-color .15s;
      `;
      fieldBox.addEventListener('focusin',  () => { fieldBox.style.borderColor = 'var(--primary-color, #03a9f4)'; });
      fieldBox.addEventListener('focusout', () => { fieldBox.style.borderColor = 'var(--divider-color, rgba(0,0,0,.42))'; });
      const lbl = document.createElement('div');
      lbl.textContent = label;
      lbl.style.cssText = `font-size:.72rem; color:var(--secondary-text-color); margin-bottom:2px; line-height:1.3;`;
      const helpBox = addHelp(lbl, key);
      const input = document.createElement('input');
      input.type = 'text';
      input.placeholder = placeholder;
      input.value = cfg[key] !== undefined ? String(cfg[key]) : '';
      input.style.cssText = `
        display:block; width:100%; border:none; outline:none;
        background:transparent; color:var(--primary-text-color);
        font-size:.95rem; font-family:inherit; padding:0; box-sizing:border-box;
      `;
      // Commit ONLY on blur or Enter — prevents per-keystroke re-render
      const commit = (ev) => this._set(key, ev.target.value);
      input.addEventListener('change', commit);
      input.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') ev.target.blur(); });
      fieldBox.appendChild(lbl);
      fieldBox.appendChild(input);
      wrap.appendChild(fieldBox);
      if (helpBox) wrap.appendChild(helpBox);
      return wrap;
    };

    // Number field — native input, commits on blur/Enter only (same reason as textField).
    const numberField = (key, label, min, max, step, unit = '') => {
      const wrap = document.createElement('div');
      wrap.className = 'row';
      wrap.style.marginBottom = '14px';
      const fieldBox = document.createElement('div');
      fieldBox.style.cssText = `
        display:block; position:relative;
        border:1px solid var(--divider-color, rgba(0,0,0,.42));
        border-radius:4px;
        padding:6px 12px 6px;
        background:var(--input-fill-color, var(--secondary-background-color, rgba(0,0,0,.04)));
        box-sizing:border-box; width:100%;
        transition: border-color .15s;
      `;
      fieldBox.addEventListener('focusin',  () => { fieldBox.style.borderColor = 'var(--primary-color, #03a9f4)'; });
      fieldBox.addEventListener('focusout', () => { fieldBox.style.borderColor = 'var(--divider-color, rgba(0,0,0,.42))'; });
      const lbl = document.createElement('div');
      lbl.textContent = unit ? `${label}  (${unit})` : label;
      lbl.style.cssText = `font-size:.72rem; color:var(--secondary-text-color); margin-bottom:2px; line-height:1.3;`;
      const helpBox = addHelp(lbl, key);
      const input = document.createElement('input');
      input.type = 'number';
      input.min = String(min); input.max = String(max); input.step = String(step);
      input.value = cfg[key] !== undefined && cfg[key] !== '' ? String(cfg[key]) : '';
      input.style.cssText = `
        display:block; width:100%; border:none; outline:none;
        background:transparent; color:var(--primary-text-color);
        font-size:.95rem; font-family:inherit; padding:0; box-sizing:border-box;
      `;
      // Commit ONLY on blur or Enter — prevents per-keystroke re-render
      const commit = (ev) => {
        let v = parseFloat(ev.target.value);
        if (isNaN(v)) return;
        // Hard-clamp to declared range — browser max attr is advisory only
        v = Math.min(max, Math.max(min, v));
        // Round to step precision to avoid float noise
        if (step >= 1) v = Math.round(v);
        ev.target.value = String(v); // reflect clamped value back into field
        this._set(key, v);
      };
      // oninput: truncate while typing so user can't exceed max digit count
      input.addEventListener('input', () => {
        const raw = input.value.replace(/[^0-9.]/g, '');
        const v = parseFloat(raw);
        if (!isNaN(v) && v > max) input.value = String(max);
      });
      input.addEventListener('change', commit);
      input.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') ev.target.blur(); });
      fieldBox.appendChild(lbl);
      fieldBox.appendChild(input);
      wrap.appendChild(fieldBox);
      if (helpBox) wrap.appendChild(helpBox);
      return wrap;
    };


    // Native CSS pill toggle
    const switchRow = (key, labelText, hintText = '', defaultOn = false) => {
      const wrap = document.createElement('div');
      wrap.className = 'row';
      wrap.style.cssText = 'margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;gap:12px;';
      const left = document.createElement('div');
      left.style.flex = '1';
      const lbl = document.createElement('div');
      lbl.className = 'row-label';
      lbl.style.marginBottom = '2px';
      lbl.textContent = labelText;
      const helpBox = addHelp(lbl, key);
      left.appendChild(lbl);
      if (helpBox) left.appendChild(helpBox);
      if (hintText) {
        const hint = document.createElement('div');
        hint.style.cssText = 'font-size:.68rem;color:var(--secondary-text-color);line-height:1.4;';
        hint.textContent = hintText;
        left.appendChild(hint);
      }
      const pillLabel = document.createElement('label');
      pillLabel.style.cssText = 'position:relative;display:inline-block;width:40px;height:22px;flex-shrink:0;cursor:pointer;';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = key === 'battery_style_classic' ? cfg.battery_style === 'classic'
        : key === 'grid_icon_classic' ? cfg.grid_icon_style === 'classic'
        : key === 'home_icon_classic' ? cfg.home_icon_style === 'classic'
        : key === 'camera_snapshot' ? cfg.camera_mode === 'snapshot'
        : key === 'sections_stack' ? cfg.sections_layout === 'stack'
        : cfg[key] === undefined ? defaultOn : !!cfg[key];
      cb.style.cssText = 'opacity:0;width:0;height:0;position:absolute;';
      const track = document.createElement('span');
      const knob  = document.createElement('span');
      const sync = () => {
        track.style.cssText = 'position:absolute;inset:0;border-radius:11px;transition:background .2s;background:' +
          (cb.checked ? 'var(--primary-color,#03a9f4)' : 'var(--divider-color,rgba(0,0,0,.25))') + ';';
        knob.style.cssText  = 'position:absolute;top:3px;width:16px;height:16px;border-radius:50%;background:#fff;' +
          'box-shadow:0 1px 3px rgba(0,0,0,.35);transition:left .2s;left:' + (cb.checked ? '21px' : '3px') + ';';
      };
      sync();
      cb.addEventListener('change', () => { sync(); this._set(key, cb.checked); });
      pillLabel.appendChild(cb);
      pillLabel.appendChild(track);
      pillLabel.appendChild(knob);
      wrap.appendChild(left);
      wrap.appendChild(pillLabel);
      return wrap;
    };

    const divider = () => {
      const d = document.createElement('div');
      d.className = 'divider';
      return d;
    };

    // ═══ Build sections ═══

    // ── Battery capacity radio helper ──
    const battCapUnit = cfg.battery_cap_unit || 'ah';
    const battCapRadio = (() => {
      const outer = document.createElement('div');
      // Radio row
      const radioWrap = document.createElement('div');
      radioWrap.style.cssText = 'display:flex;gap:18px;margin-bottom:10px;';
      const rName = 'bcr_' + Math.random().toString(36).slice(2);
      ['ah', 'kwh'].forEach(unit => {
        const lbl = document.createElement('label');
        lbl.style.cssText = 'display:flex;align-items:center;gap:6px;font-size:.82rem;cursor:pointer;color:var(--primary-text-color);';
        const rb = document.createElement('input');
        rb.type = 'radio'; rb.name = rName; rb.value = unit; rb.checked = battCapUnit === unit;
        rb.style.accentColor = 'var(--primary-color,#03a9f4)';
        rb.addEventListener('change', () => { if (rb.checked) this._set('battery_cap_unit', unit); });
        lbl.appendChild(rb);
        lbl.appendChild(document.createTextNode(unit === 'ah' ? 'Ah (ampere-ora)' : 'kWh'));
        radioWrap.appendChild(lbl);
      });
      outer.appendChild(radioWrap);
      // Show the relevant field
      if (battCapUnit === 'ah') {
        outer.appendChild(numberField('battery_full_ah', 'Capacità batteria', 0, 999, 1, 'Ah'));
      } else {
        outer.appendChild(numberField('battery_full_wh', 'Capacità batteria', 0, 999.99, 0.01, 'kWh'));
      }
      return outer;
    })();

    // Capacity group wrapper — plain div, not .row, to avoid nested margin-bottom doubling
    const capGroupWrap = document.createElement('div');
    capGroupWrap.style.marginBottom = '14px';
    const capGroupLbl = document.createElement('div');
    capGroupLbl.className = 'row-label';
    capGroupLbl.textContent = 'Capacità batteria';
    const capHb = addHelp(capGroupLbl, 'battery_capacity');
    capGroupWrap.appendChild(capGroupLbl);
    if (capHb) capGroupWrap.appendChild(capHb);
    capGroupWrap.appendChild(battCapRadio);

    shell.appendChild(makeSection('general', '⚙️', 'Generale', [
      textField('inverter_name', 'Nome inverter', 'es. Il mio inverter'),
      divider(),
      capGroupWrap,
      numberField('battery_reserve_soc', 'SOC minimo per l’autonomia (es. 20: autonomia fino al 20%)', 0, 95, 1, '%'),
      numberField('battery_target_soc', 'SOC obiettivo per il tempo alla ricarica (es. 100)', 5, 100, 1, '%'),
      divider(),
      numberField('pv_max_power',       'Potenza max impianto FV',    0, 30000, 100, 'W'),
      numberField('inverter_max_power', 'Potenza max inverter',    0, 20000, 100, 'W'),
    ]));

    // v1.10.0: order of the sections below the flow, moved with ▲ ▼
    const orderList = (() => {
      const wrap = document.createElement('div');
      wrap.style.marginBottom = '14px';
      const lbl = document.createElement('div');
      lbl.className = 'row-label';
      lbl.textContent = 'Sezioni sotto il disegno: ordine, nome e icona';
      const ohb = addHelp(lbl, 'sections_order');
      wrap.appendChild(lbl);
      if (ohb) wrap.appendChild(ohb);
      const names = Object.fromEntries(FFlowCard.SECTIONS);
      const order = FFlowCard.sectionOrder(cfg);
      order.forEach((k, i) => {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;gap:6px;padding:5px 8px;margin-bottom:4px;border:1px solid var(--divider-color,rgba(0,0,0,.12));border-radius:8px;font-size:.82rem;color:var(--primary-text-color);';
        const t = document.createElement('span');
        t.style.flex = '1';
        t.textContent = (i + 1) + '. ' + names[k];
        row.appendChild(t);
        // v1.13.0: custom tab / title name and mdi icon for this section
        const extra = document.createElement('div');
        extra.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:-2px 0 8px 14px;';
        const nm = document.createElement('input');
        nm.type = 'text';
        nm.placeholder = 'Nome: ' + FFlowCard.TAB_LABELS[k];
        nm.value = (cfg.section_names && cfg.section_names[k]) || '';
        nm.style.cssText = 'width:100%;box-sizing:border-box;padding:7px 9px;border-radius:6px;border:1px solid var(--divider-color,rgba(0,0,0,.3));background:var(--input-fill-color,var(--secondary-background-color));color:var(--primary-text-color);font:inherit;font-size:.82rem;';
        nm.addEventListener('change', () => this._set('section_names', { ...(this._config.section_names || {}), [k]: nm.value.trim() }));
        nm.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') nm.blur(); });
        const ic = document.createElement('ha-selector');
        ic.hass = this._hass;
        ic.selector = { icon: {} };
        ic.required = false;
        ic.value = (cfg.section_icons && cfg.section_icons[k]) || '';
        ic.addEventListener('value-changed', (ev) => { ev.stopPropagation(); this._set('section_icons', { ...(this._config.section_icons || {}), [k]: ev.detail.value || '' }); });
        extra.appendChild(nm); extra.appendChild(ic);
        const mk = (label, title, dis, fn) => {
          const b = document.createElement('button');
          b.textContent = label; b.title = title; b.disabled = dis;
          b.style.cssText = 'border:1px solid var(--divider-color,rgba(0,0,0,.2));background:var(--card-background-color,#fff);color:var(--primary-text-color);border-radius:6px;padding:2px 8px;cursor:pointer;font-size:.8rem;opacity:' + (dis ? '.35' : '1');
          b.addEventListener('click', (e) => { e.stopPropagation(); fn(); });
          row.appendChild(b);
        };
        const move = (d) => { const a = [...order]; [a[i], a[i + d]] = [a[i + d], a[i]]; this._set('sections_order', a); this._render(); };
        mk('▲', 'Sposta su', i === 0, () => move(-1));
        mk('▼', 'Sposta giù', i === order.length - 1, () => move(1));
        wrap.appendChild(row);
        wrap.appendChild(extra);
      });
      const hint = document.createElement('div');
      hint.style.cssText = 'font-size:.68rem;color:var(--secondary-text-color);margin-top:2px;';
      hint.textContent = 'Le sezioni non attive non compaiono nella card, ma tengono il loro posto nell’ordine.';
      wrap.appendChild(hint);
      return wrap;
    })();

    // v1.12.0: performance mode
    const perfSelect = (() => {
      const wrap = document.createElement('div');
      wrap.style.marginBottom = '14px';
      const lbl = document.createElement('div');
      lbl.className = 'row-label';
      lbl.textContent = 'Prestazioni';
      const phb = addHelp(lbl, 'performance_mode');
      const sel = document.createElement('select');
      sel.style.cssText = 'width:100%;padding:8px;border-radius:6px;border:1px solid var(--divider-color,rgba(0,0,0,.3));background:var(--input-fill-color,var(--secondary-background-color));color:var(--primary-text-color);font:inherit;';
      [['normal', 'Normale (tutte le animazioni)'], ['light', 'Leggera (per dispositivi poco potenti)'], ['auto', 'Automatica (leggera su dispositivi lenti o con "riduci movimento")']].forEach(([v, t]) => {
        const o = document.createElement('option'); o.value = v; o.textContent = t; if ((cfg.performance_mode || 'normal') === v) o.selected = true; sel.appendChild(o);
      });
      sel.addEventListener('change', () => this._set('performance_mode', sel.value));
      const hint = document.createElement('div');
      hint.style.cssText = 'font-size:.68rem;color:var(--secondary-text-color);margin-top:3px;line-height:1.4;';
      hint.textContent = 'Leggera: restano i flussi animati; niente bagliori, cielo e meteo fermi, menu senza goccia, aggiornamenti ogni 3 s.';
      wrap.appendChild(lbl); if (phb) wrap.appendChild(phb); wrap.appendChild(sel); wrap.appendChild(hint);
      return wrap;
    })();

    // v1.11.0: which tab opens when the page loads
    const tabStart = (() => {
      const wrap = document.createElement('div');
      wrap.style.marginBottom = '14px';
      const lbl = document.createElement('div');
      lbl.className = 'row-label';
      lbl.textContent = 'Menu a schede: all’apertura della pagina';
      const thb = addHelp(lbl, 'tabs_start');
      const sel = document.createElement('select');
      sel.style.cssText = 'width:100%;padding:8px;border-radius:6px;border:1px solid var(--divider-color,rgba(0,0,0,.3));background:var(--input-fill-color,var(--secondary-background-color));color:var(--primary-text-color);font:inherit;';
      [['none', 'Tutte chiuse'], ['last', 'Riapri l’ultima scheda usata'], ...FFlowCard.SECTIONS.map(([k, n]) => [k, 'Apri sempre: ' + n])].forEach(([v, t]) => {
        const o = document.createElement('option'); o.value = v; o.textContent = t; if ((cfg.tabs_start || 'none') === v) o.selected = true; sel.appendChild(o);
      });
      sel.addEventListener('change', () => this._set('tabs_start', sel.value));
      wrap.appendChild(lbl); if (thb) wrap.appendChild(thb); wrap.appendChild(sel);
      return wrap;
    })();

    shell.appendChild(makeSection('layout', '🎨', 'Layout e intestazione', [
      textField('card_title', 'Titolo della card', 'Flusso Energia'),
      picker('grid_status_entity', 'Stato rete (indicatore IN RETE / FUORI RETE, es. binary_sensor.deye_grid)', true),
      picker('grid_switch_to_off', 'Comando per passare FUORI RETE (es. switch.studio_off_grid)', true),
      picker('grid_switch_to_on',  'Comando per tornare IN RETE (es. switch.studio_on_grid)', true),
      switchRow('grid_switch_confirm', 'Chiedi conferma prima di commutare', 'Tieni premuto l’indicatore o il traliccio per commutare', true),
      picker('ems_mode_entity',    'Modalità EMS / di lavoro (badge nel cielo; se è un select, tieni premuto per cambiarla)', true),
      picker('weather_entity',     'Meteo (animazioni nel cielo: nuvole, pioggia, neve, temporale…)', true),
      perfSelect,
      numberField('background_opacity', 'Opacità dello sfondo della card (0 = trasparente, 100 = pieno)', 0, 100, 5, '%'),
      switchRow('background_blur', 'Sfoca ciò che sta dietro la card', 'Effetto vetro smerigliato quando lo sfondo è trasparente'),
      textField('inverter_image', 'URL immagine inverter (sostituisce il riquadro INV)', '/local/sigenergy-inverter.png'),
      divider(),
      switchRow('_show_energy_supply',   'Barra fonti energia', 'Barra Solare / Carica / Scarica / Rete a destra'),
      switchRow('_show_self_stats', 'Autosufficienza e autoconsumo', 'Sotto la barra fonti energia, calcolati dalle energie di oggi', true),
      switchRow('_show_backup_panel',    'Pannello autonomia', 'Autonomia e kWh residui nell’area del flusso'),
      switchRow('_daily_tiles_extended', '6 riquadri giornalieri', 'FV, carica, scarica, prelievo, immissione, consumo'),
      switchRow('home_icon_classic', 'Icona casa classica', 'Usa la vecchia immagine invece della casa a due falde con FV1 / FV2'),
      switchRow('roof_heat', 'Effetto calore sulle falde', 'Le falde in produzione tremolano come una superficie rovente, in proporzione alla potenza di ogni stringa', true),
      divider(),
      switchRow('sections_stack', 'Sezioni impilate (vecchio stile)', 'Spento: menu a schede con l’animazione a goccia, una sezione aperta alla volta'),
      tabStart,
      orderList,
      divider(),
      switchRow('grid_icon_classic', 'Icona rete classica', 'Usa la vecchia immagine del traliccio invece di quella luminosa'),
      switchRow('battery_style_classic', 'Batteria stile classico', 'Usa la vecchia icona della batteria invece di quella a segmenti'),
      switchRow('battery_liquid', 'Batteria a liquido', 'La batteria si riempie come un tubo di vetro con il liquido che si muove (al posto delle 10 tacche)', true),
      switchRow('_show_battery_stats',   'Riquadri statistiche batteria', 'Temp. celle, temp. BMS, celle min/max, autonomia (JK BMS)', true),
    ]));

    // ── v1.3.0: generic list editor (consumers, fans) ──
    const listEditor = (listKey, fields, newItem, addLabel) => {
      const outer = document.createElement('div');
      const items = Array.isArray(cfg[listKey]) ? cfg[listKey] : [];
      const commit = (arr, rerender) => { this._set(listKey, arr); if (rerender) this._render(); };
      const cur = () => (Array.isArray(this._config[listKey]) ? this._config[listKey] : []);
      items.forEach((item, idx) => {
        const box = document.createElement('div');
        box.style.cssText = 'border:1px solid var(--divider-color,rgba(0,0,0,.12));border-radius:8px;padding:8px 10px ' + (this._openItems && this._openItems[listKey] === idx ? '0' : '8px') + ';margin-bottom:8px;';
        const head = document.createElement('div');
        head.style.cssText = 'display:flex;align-items:center;gap:6px;margin-bottom:8px;font-size:.78rem;font-weight:700;color:var(--primary-text-color);';
        if (!this._openItems) this._openItems = {};
        const isOpen = this._openItems[listKey] === idx;
        const t = document.createElement('span'); t.style.cssText = 'flex:1;cursor:pointer;user-select:none;';
        t.textContent = `${isOpen ? '▾' : '▸'} ${idx + 1}. ${item.name || item.entity || 'Nuovo'}`;
        t.title = isOpen ? 'Chiudi' : 'Modifica';
        t.addEventListener('click', () => { this._openItems[listKey] = isOpen ? -1 : idx; this._render(); });
        head.appendChild(t);
        const btn = (label, title, fn, disabled) => {
          const b = document.createElement('button');
          b.textContent = label; b.title = title; b.disabled = !!disabled;
          b.style.cssText = 'border:1px solid var(--divider-color,rgba(0,0,0,.2));background:var(--card-background-color,#fff);color:var(--primary-text-color);border-radius:6px;padding:2px 8px;cursor:pointer;font-size:.8rem;opacity:' + (disabled ? '.35' : '1');
          b.addEventListener('click', (e) => { e.stopPropagation(); fn(); });
          head.appendChild(b);
        };
        btn('▲', 'Sposta su', () => { const a = [...cur()]; [a[idx - 1], a[idx]] = [a[idx], a[idx - 1]]; commit(a, true); }, idx === 0);
        btn('▼', 'Sposta giù', () => { const a = [...cur()]; [a[idx + 1], a[idx]] = [a[idx], a[idx + 1]]; commit(a, true); }, idx === items.length - 1);
        btn('✕', 'Rimuovi', () => { commit(cur().filter((_, j) => j !== idx), true); });
        box.appendChild(head);
        if (this._openItems[listKey] !== idx) { head.style.marginBottom = '0'; outer.appendChild(box); return; }
        const upd = (field, v) => { const a = cur().map((x, j) => j === idx ? { ...x, [field]: v } : x); commit(a, false); };
        fields.forEach(f => {
          const row = document.createElement('div');
          row.style.cssText = 'margin-bottom:10px;';
          const lbl = document.createElement('div');
          lbl.className = 'row-label'; lbl.textContent = f.label;
          const fhb = addHelp(lbl, listKey + '.' + f.key);
          row.appendChild(lbl);
          if (fhb) row.appendChild(fhb);
          if (f.type === 'entity' || f.type === 'icon') {
            const sel = document.createElement('ha-selector');
            sel.hass = this._hass;
            sel.selector = f.type === 'entity' ? { entity: {} } : { icon: {} };
            sel.required = false;
            sel.value = item[f.key] || '';
            sel.addEventListener('value-changed', (ev) => { ev.stopPropagation(); upd(f.key, ev.detail.value || ''); });
            row.appendChild(sel);
          } else if (f.type === 'bool') {
            const lab = document.createElement('label');
            lab.style.cssText = 'display:flex;align-items:center;gap:8px;font-size:.82rem;cursor:pointer;color:var(--primary-text-color);';
            const cb = document.createElement('input');
            cb.type = 'checkbox'; cb.checked = f.def === false ? !!item[f.key] : item[f.key] !== false;
            cb.style.accentColor = 'var(--primary-color,#03a9f4)';
            cb.addEventListener('change', () => upd(f.key, cb.checked));
            lab.appendChild(cb); lab.appendChild(document.createTextNode(f.text || 'Sì'));
            row.appendChild(lab);
          } else if (f.type === 'color') {
            const inp = document.createElement('input');
            inp.type = 'color'; inp.value = item[f.key] || FFlowCard.PALETTE[idx % FFlowCard.PALETTE.length];
            inp.style.cssText = 'width:60px;height:30px;border:none;background:none;cursor:pointer;padding:0;';
            inp.addEventListener('change', () => upd(f.key, inp.value));
            row.appendChild(inp);
          } else {
            const inp = document.createElement('input');
            inp.type = f.type === 'number' ? 'number' : 'text';
            inp.placeholder = f.placeholder || '';
            inp.value = item[f.key] !== undefined ? String(item[f.key]) : '';
            inp.style.cssText = 'display:block;width:100%;box-sizing:border-box;padding:7px 10px;border-radius:4px;border:1px solid var(--divider-color,rgba(0,0,0,.42));background:var(--input-fill-color,var(--secondary-background-color,rgba(0,0,0,.04)));color:var(--primary-text-color);font-size:.9rem;font-family:inherit;';
            inp.addEventListener('change', () => upd(f.key, f.type === 'number' ? (inp.value === '' ? '' : Number(inp.value)) : inp.value));
            inp.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') inp.blur(); });
            row.appendChild(inp);
          }
          box.appendChild(row);
        });
        outer.appendChild(box);
      });
      const add = document.createElement('button');
      add.textContent = addLabel;
      add.style.cssText = 'width:100%;padding:8px;margin-bottom:14px;border-radius:8px;border:1px dashed var(--primary-color,#03a9f4);background:transparent;color:var(--primary-color,#03a9f4);font-weight:600;cursor:pointer;';
      add.addEventListener('click', () => {
        const a = cur();
        if (!this._openItems) this._openItems = {};
        this._openItems[listKey] = a.length;
        commit([...a, newItem(a.length)], true);
      });
      outer.appendChild(add);
      return outer;
    };

    const showConsumers = !!cfg._show_consumers;
    shell.appendChild(makeSection('consumers', '🔌', 'Utilizzatori', [
      textField('consumers_title', 'Titolo sezione', 'Utilizzatori'),
      numberField('consumers_meter_speed', 'Velocità dischi contatore (1 = normale)', 0.1, 5, 0.1),
      switchRow('consumers_chart', 'Grafico dei consumi', 'Aree colorate per utilizzatore, dallo storico di Home Assistant', true),
      numberField('consumers_chart_hours', 'Ore mostrate all’apertura (poi si cambiano dai pulsanti 1h · 4h · 8h · 12h · 24h sul grafico)', 1, 72, 1, 'h'),
      switchRow('consumers_chart_total', 'Linea consumo totale casa', 'Tratteggiata, usa il sensore "Consumo casa"', true),
      switchRow('consumers_chart_legend', 'Legenda sotto il grafico', 'Togli la spunta per un grafico più compatto', true),
      divider(),
      listEditor('consumers', [
        { key: 'name', label: 'Nome', type: 'text', placeholder: 'es. Lavatrice' },
        { key: 'entity', label: 'Sensore di potenza (W o kW)', type: 'entity' },
        { key: 'icon', label: 'Icona', type: 'icon' },
        { key: 'color', label: 'Colore', type: 'color' },
        { key: 'threshold', label: 'Soglia "acceso" in W (predefinita 50)', type: 'number', placeholder: '50' },
        { key: 'chart', label: 'Grafico', type: 'bool', text: 'Mostra nel grafico dei consumi (togli la spunta per il totale casa)' },
        { key: 'more_info', label: 'Tocco nella card', type: 'bool', text: '📈 Apri la scheda dell’entità toccando il riquadro' },
      ], (n) => ({ name: '', entity: '', icon: 'mdi:power-plug', color: FFlowCard.PALETTE[n % FFlowCard.PALETTE.length] }), '＋ Aggiungi utilizzatore'),
    ], { toggleKey: '_show_consumers', toggleOn: showConsumers, hidden: !showConsumers }));

    const showEvc = !!cfg._show_evc;
    shell.appendChild(makeSection('evc', '⚡', 'Ricarica EV', [
      textField('evc_car_name', 'Nome dell’auto (es. BYD Dolphin Surf)', ''),
      picker('evc_charge_switch', 'Comando ricarica (es. switch.juicebox_charge_control)', true),
      picker('evc_availability', 'Disponibilità box: acceso = libera, spento = auto collegata (es. switch.juicebox_availability)', true),
      picker('evc_status', 'Stato del connettore OCPP (es. sensor.juicebox_status_connector)', true),
      numberField('evc_confirm_timeout', 'Attesa massima della conferma dalla wallbox', 10, 300, 5, 's'),
      divider(),
      picker('evc_power', 'Potenza di ricarica (es. sensor.consumi_wallbox; se vuoto: Potenza wallbox)', true),
      picker('evc_current', 'Corrente di ricarica (es. sensor.juicebox_current_import)', true),
      picker('evc_voltage', 'Tensione (es. sensor.juicebox_voltage)', true),
      picker('evc_temp', 'Temperatura wallbox (es. sensor.juicebox_temperature)', true),
      picker('evc_session_energy', 'Energia della sessione (es. sensor.juicebox_energy_session)', true),
      picker('evc_session_time', 'Durata della sessione (es. sensor.juicebox_time_session)', true),
      picker('evc_soc', 'Batteria dell’auto % (se vuoto: SOC batteria auto della sezione Wallbox)', true),
      numberField('evc_consumption', 'Consumo medio dell’auto, per i km aggiunti', 5, 40, 0.5, 'kWh/100 km'),
      divider(),
      picker('evc_pv_auto', 'Carica intelligente FV (es. input_boolean.wb_pv_auto)', true),
      picker('evc_pause_enabled', 'Pausa sotto 6 A (es. input_boolean.wb_pause_enabled)', true),
      picker('evc_share', 'Quota del surplus all’accumulo di casa, 0% = tutto all’auto (es. input_number.wb_battery_share_pct)', true),
      picker('evc_limit', 'Limite massimo di corrente, sempre regolabile (es. input_number.wb_max_a)', true),
      picker('evc_max_current', 'Corrente massima manuale (es. number.juicebox_maximum_current)', true),
      picker('evc_offered_current', 'Corrente offerta dalla wallbox (es. sensor.juicebox_current_offered)', true),
      numberField('evc_phases', 'Fasi (1 = monofase, 3 = trifase), per passare da A a W', 1, 3, 2),
      divider(),
      picker('evc_error', 'Codice di errore (es. sensor.juicebox_error_code)', true),
      picker('evc_unlock', 'Sblocca cavo (es. button.juicebox_unlock)', true),
      picker('evc_reset', 'Riavvio wallbox (es. button.juicebox_reset)', true),
    ], { toggleKey: '_show_evc', toggleOn: showEvc, hidden: !showEvc }));

    const showCam = !!cfg._show_camera;
    shell.appendChild(makeSection('camera', '📹', 'Videocamera', [
      textField('camera_title', 'Titolo sezione', 'Videocamera'),
      picker('camera_entity', 'Videocamera (camera.*)'),
      switchRow('camera_snapshot', 'Solo immagine (aggiornata ogni 10 s)', 'Usala se il video in diretta non parte o per consumare meno dati'),
      divider(),
      picker('ptz_camera', 'Telecamera ONVIF da muovere (usa il servizio onvif.ptz: non servono entità per le frecce)', true),
      numberField('ptz_speed', 'Velocità movimento ONVIF', 0.1, 1, 0.1),
      numberField('ptz_distance', 'Durata/ampiezza di ogni passo ONVIF', 0.1, 1, 0.1),
      textField('ptz_home_preset', 'Preset ONVIF per il pulsante centrale (es. 1, facoltativo)', ''),
      divider(),
      picker('ptz_up',    'In alternativa: freccia ▲ su (pulsante, script o switch)', true),
      picker('ptz_down',  'Freccia ▼ giù', true),
      picker('ptz_left',  'Freccia ◀ sinistra', true),
      picker('ptz_right', 'Freccia ▶ destra', true),
      picker('ptz_home',  'Posizione iniziale (pulsante centrale)', true),
    ], { toggleKey: '_show_camera', toggleOn: showCam, hidden: !showCam }));

    const showStats = !!cfg._show_stats;
    shell.appendChild(makeSection('stats', '📈', 'Statistiche', [
      switchRow('stats_pv', 'Produzione FV di oggi', 'Barre orarie per stringa (colori: FV1 arancione, FV2 blu, FV3 viola, FV4 verde)', true),
      picker('stats_forecast_entity', 'Sensore di stima produzione (Solcast, Forecast.Solar…)', true),
      switchRow('stats_load', 'Consumi casa ultime 24 ore', 'Usa il sensore "Consumo casa"; picco evidenziato', true),
      switchRow('stats_battery', 'Batteria ultime 24 ore', 'Carica, scarica e SOC', true),
      switchRow('stats_mix', 'Casa: da dove arriva l’energia (24 ore)', 'Sopra lo zero: solare, batteria, rete; sotto: carica batteria e immissione', true),
    ], { toggleKey: '_show_stats', toggleOn: showStats, hidden: !showStats }));

    const showVent = !!cfg._show_ventilation;
    shell.appendChild(makeSection('ventilation', '🌀', 'Ventilazione inverter', [
      textField('vent_title', 'Titolo', 'Ventilazione inverter'),
      picker('vent_state_entity',  'Stato termico (idle / cool / low / medium / high / very high / critical)', true),
      picker('vent_status_entity', 'Descrizione stato (se vuota: testo automatico dal livello)', true),
      picker('vent_ambient_temp',  'Temperatura ambiente', true),
      picker('vent_pwm',           'PWM ventole (%)', true),
      picker('vent_rpm_avg',       'RPM medio (se vuoto: media delle ventole)', true),
      picker('vent_inv_temp',      'Temperatura inverter (se vuoto: quella della sezione FV)', true),
      picker('vent_dc_temp',       'Temperatura DC', true),
      divider(),
      listEditor('vent_fans', [
        { key: 'name', label: 'Nome', type: 'text', placeholder: 'es. FAN1' },
        { key: 'entity', label: 'Sensore giri (rpm)', type: 'entity' },
        { key: 'more_info', label: 'Tocco nella card', type: 'bool', def: false, text: '📈 Apri la scheda dell’entità toccando la ventola' },
      ], (n) => ({ name: 'FAN' + (n + 1), entity: '' }), '＋ Aggiungi ventola'),
    ], { toggleKey: '_show_ventilation', toggleOn: showVent, hidden: !showVent }));

    // ── Labels: global gate + per-row activation ──
    // Gate: section chip toggles _labels_custom_entities (body hidden when off).
    // Per-row: entity picker activates only when that row's label text differs from its default.
    const labelsEnabled = !!(cfg._labels_custom_entities);

    // Helper: entity picker that can be visually disabled
    const pickerMaybeDisabled = (key, label, disabled = false, optional = false) => {
      const wrap = picker(key, label, optional);
      if (disabled) {
        wrap.style.position = 'relative';
        const veil = document.createElement('div');
        veil.style.cssText = [
          'position:absolute', 'inset:0', 'border-radius:6px',
          'background:var(--secondary-background-color,rgba(0,0,0,.06))',
          'opacity:.55', 'pointer-events:all', 'cursor:not-allowed',
          'z-index:10',
        ].join(';');
        const note = document.createElement('div');
        note.style.cssText = [
          'position:absolute', 'inset:0', 'display:flex', 'align-items:center',
          'justify-content:center', 'font-size:.68rem', 'font-weight:600',
          'color:var(--secondary-text-color)', 'letter-spacing:.3px',
          'pointer-events:none', 'z-index:11',
        ].join(';');
        note.textContent = '⛔ Sostituito dalla sezione Etichette';
        wrap.appendChild(veil);
        wrap.appendChild(note);
      }
      return wrap;
    };

    // Per-row active (lock): true when global gate ON AND label text ≠ default AND entity is selected
    // Only lock Battery pickers if user has BOTH renamed the label AND picked a custom entity.
    const _labelChanged = (key, def) => labelsEnabled && (cfg[key] || def) !== def;
    const _labelLocked  = (textKey, def, entityKey) => _labelChanged(textKey, def) && !!(cfg[entityKey]);
    const cellTempActive   = _labelChanged('label_cell_temp_minmax', 'TEMP CELLE MIN/MAX');
    const bmsTempActive    = _labelChanged('label_bms_temp',         'TEMP BMS');
    const minCellActive    = _labelChanged('label_min_cell',         'Cella Min');
    const maxCellActive    = _labelChanged('label_max_cell',         'Cella Max');
    const battDisActive    = _labelChanged('label_batt_dis',         'Scarica Batt.');
    const totalPvGenActive = _labelChanged('label_total_pv_gen',     'PRODUZIONE FV TOT.');
    // Lock flags for Battery section pickers (stricter — requires entity also set)
    const cellTempLocked   = _labelLocked('label_cell_temp_minmax', 'TEMP CELLE MIN/MAX', 'label_entity_cell_temp');
    const bmsTempLocked    = _labelLocked('label_bms_temp',         'TEMP BMS',          'label_entity_bms_temp');
    const minCellLocked    = _labelLocked('label_min_cell',         'Cella Min',          'label_entity_min_cell');
    const maxCellLocked    = _labelLocked('label_max_cell',         'Cella Max',          'label_entity_max_cell');
    const battDisLocked    = _labelLocked('label_batt_dis',         'Scarica Batt.',         'label_entity_batt_dis');

    // Label rows — text field + entity picker with live state preview
    const labelRow = (textKey, textLabel, textPlaceholder, entityKey, active = false) => {
      const frag = document.createDocumentFragment();
      frag.appendChild(textField(textKey, textLabel, textPlaceholder));
      const entityRow = document.createElement('div');
      entityRow.style.cssText = 'margin-top:-6px;margin-bottom:14px;';
      const entityLabel = document.createElement('div');
      entityLabel.style.cssText = 'font-size:.72rem;color:var(--secondary-text-color);padding:0 2px 3px;line-height:1;display:flex;align-items:center;gap:6px;';
      entityLabel.textContent = active ? 'Entità (sostituisce quella predefinita)' : 'Entità — modifica l’etichetta per sbloccare';
      const ehb = addHelp(entityLabel, entityKey);
      // State preview badge — shows current entity state text (e.g. "charging", "on grid backup mode")
      const currentEntityId = cfg[entityKey];
      if (active && currentEntityId && this._hass && this._hass.states[currentEntityId]) {
        const stateVal = this._hass.states[currentEntityId].state;
        const badge = document.createElement('span');
        badge.textContent = stateVal;
        badge.style.cssText = [
          'font-size:.65rem', 'font-weight:700', 'letter-spacing:.3px',
          'padding:1px 7px', 'border-radius:20px',
          'background:var(--primary-color,#03a9f4)', 'color:#fff',
          'text-transform:capitalize', 'flex-shrink:0',
        ].join(';');
        entityLabel.appendChild(badge);
      }
      const sel = document.createElement('ha-selector');
      sel.hass = this._hass;
      sel.selector = { entity: {} };
      sel.required = false;
      sel.value = cfg[entityKey] || '';
      sel._configKey = entityKey;
      sel.style.cssText = 'width:100%;display:block;';
      if (!active) {
        sel.style.opacity = '0.4';
        sel.style.pointerEvents = 'none';
        sel.title = 'Modifica il testo dell’etichetta qui sopra per sbloccare la scelta dell’entità';
      }
      sel.addEventListener('value-changed', (ev) => {
        ev.stopPropagation();
        this._set(entityKey, ev.detail.value || '');
      });
      entityRow.appendChild(entityLabel);
      if (ehb) entityRow.appendChild(ehb);
      entityRow.appendChild(sel);
      const wrapper = document.createElement('div');
      wrapper.appendChild(frag);
      wrapper.appendChild(entityRow);
      return wrapper;
    };

    // Info banner
    const labelInfoBanner = (() => {
      const info = document.createElement('div');
      info.style.cssText = 'font-size:.72rem;line-height:1.5;color:var(--secondary-text-color);background:var(--secondary-background-color,rgba(0,0,0,.04));border:1px solid var(--divider-color,rgba(0,0,0,.10));border-radius:7px;padding:7px 10px;margin-bottom:10px;';
      info.innerHTML = '&#x1F4A1; <strong>Suggerimento:</strong> rinomina l’etichetta di un riquadro per poter scegliere un’entità diversa. Il sensore corrispondente nella sezione Batteria verrà bloccato automaticamente per evitare duplicati.';
      return info;
    })();

    shell.appendChild(makeSection('labels', '🏷️', 'Etichette', [
      labelInfoBanner,
      labelRow('label_cell_temp_minmax', 'Etichetta temp. celle min/max', 'TEMP CELLE MIN/MAX', 'label_entity_cell_temp', cellTempActive),
      labelRow('label_bms_temp',         'Etichetta temp. BMS',          'TEMP BMS',          'label_entity_bms_temp',  bmsTempActive),
      labelRow('label_min_cell',         'Etichetta cella min',          'Cella Min',          'label_entity_min_cell',  minCellActive),
      labelRow('label_max_cell',         'Etichetta cella max',          'Cella Max',          'label_entity_max_cell',  maxCellActive),
      labelRow('label_batt_dis',         'Etichetta scarica batteria',          'Scarica Batt.',         'label_entity_batt_dis',  battDisActive),
      labelRow('label_total_pv_gen',     'Etichetta produzione FV totale',      'PRODUZIONE FV TOT.',     'total_pv_gen_entity',    totalPvGenActive),
      divider(),
      textField('label_custom1', 'Campo libero 1: etichetta (es. CICLI BATTERIA)', 'CAMPO 1'),
      picker('label_entity_custom1', 'Campo libero 1: entità da mostrare', true),
      textField('label_custom2', 'Campo libero 2: etichetta (es. SOH BATTERIA)', 'CAMPO 2'),
      picker('label_entity_custom2', 'Campo libero 2: entità da mostrare', true),
    ], { toggleKey: '_labels_custom_entities', toggleOn: labelsEnabled, hidden: !labelsEnabled }));

    shell.appendChild(makeSection('solar', '☀️', 'Fotovoltaico', [
      picker('pv1_power', 'Potenza FV1'),
      picker('pv1_voltage', 'Tensione FV1 (facoltativa, sotto la potenza)', true),
      textField('pv1_name', 'Nome della falda sinistra / stringa FV1 (es. Lato piazza; se vuoto resta "FV1")', 'FV1'),
      picker('pv2_power', 'Potenza FV2'),
      picker('pv2_voltage', 'Tensione FV2 (facoltativa, sotto la potenza)', true),
      textField('pv2_name', 'Nome della falda destra / stringa FV2 (es. Lato ingresso; se vuoto resta "FV2")', 'FV2'),
    ]));

    shell.appendChild(makeSection('solar_extra', '☀️', 'Stringhe FV aggiuntive', [
      picker('pv3_power', 'Potenza FV3', true),
      picker('pv3_voltage', 'Tensione FV3 (facoltativa)', true),
      textField('pv3_name', 'Nome stringa FV3 (facoltativo)', 'FV3'),
      picker('pv4_power', 'Potenza FV4', true),
      picker('pv4_voltage', 'Tensione FV4 (facoltativa)', true),
      textField('pv4_name', 'Nome stringa FV4 (facoltativo)', 'FV4'),
    ], { toggleKey: '_show_pv_extra', toggleOn: showPVExtra, hidden: !showPVExtra }));

    shell.appendChild(makeSection('solar_extras', '☀️', 'Altri dati fotovoltaico', [
      picker('pv_total_power',  'Potenza FV totale',  true),
      divider(),
      picker('inv_temp',        'Temperatura inverter'),
      picker('today_pv',        'Produzione FV oggi'),
      picker('today_batt_chg',  'Carica batteria oggi'),
      picker('today_load',      'Consumo oggi'),
      picker('consump',         'Consumo casa'),
      picker('load_voltage',    'Tensione erogata alla casa (facoltativa, accanto al consumo)', true),
      picker('load_frequency',  'Frequenza erogata alla casa (Hz, facoltativa)', true),
    ]));

    shell.appendChild(makeSection('grid', '🔌', 'Rete', [
      switchRow('invert_grid_power', '🔄 Inverti segno potenza rete', 'Attiva se positivo = immissione (es. GoodWe active_power)'),
      divider(),
      picker('grid_active_power',  'Potenza attiva rete'),
      picker('grid_import_energy', 'Energia prelevata dalla rete'),
      picker('grid_export_energy', 'Energia immessa in rete', true),
      picker('grid_power_alt',     'Sensore rete alternativo',    true),
      picker('grid_voltage',       'Tensione di rete (facoltativa, sotto la potenza)', true),
      picker('grid_frequency',     'Frequenza di rete (Hz, facoltativa)', true),
      divider(),
      picker('self_sufficiency_entity', 'Autosufficienza % (facoltativa: se vuota la calcola la card)', true),
      picker('self_consumption_entity', 'Autoconsumo % (facoltativa: se vuota la calcola la card)', true),
    ]));

    shell.appendChild(makeSection('battery1', '🔋', 'Batteria principale', [
      switchRow('invert_battery_power', '🔄 Inverti segno potenza batteria', 'Attiva se positivo = in scarica'),
      divider(),
      picker('battery_soc',      'SOC batteria'),
      picker('battery_power',    'Potenza batteria'),
      picker('battery_current',  'Corrente batteria'),
      picker('battery_voltage',  'Tensione batteria'),
      pickerMaybeDisabled('battery_temp1',    'Temp. 1',           cellTempLocked),
      pickerMaybeDisabled('battery_temp2',    'Temp. 2',           cellTempLocked),
      pickerMaybeDisabled('battery_mos',      'Temp. BMS',         bmsTempLocked),
      pickerMaybeDisabled('battery_min_cell', 'Tensione cella min', minCellLocked),
      pickerMaybeDisabled('battery_max_cell', 'Tensione cella max', maxCellLocked),
      pickerMaybeDisabled('batt_dis',         'Scarica oggi',  battDisLocked),
      divider(),
      picker('goodwe_battery_soc',  'SOC di riserva',     true),
      picker('goodwe_battery_curr', 'Corrente di riserva', true),
    ], { toggleKey: '_show_battery', toggleOn: showBatt1, hidden: !showBatt1 }));

    shell.appendChild(makeSection('battery2', '🔋', 'Batteria secondaria', [
      switchRow('invert_battery_power', '🔄 Inverti segno potenza batteria', 'Condiviso con la principale'),
      divider(),
      picker('battery2_soc',      'SOC'),
      picker('battery2_power',    'Potenza'),
      picker('battery2_current',  'Corrente'),
      picker('battery2_voltage', 'Tensione'),
      pickerMaybeDisabled('battery2_mos',     'Temp. BMS', bmsTempLocked),
      divider(),
      numberField('battery2_full_ah', 'Capacità batteria 2 (se diversa dalla 1)', 0, 999, 1, 'Ah'),
      numberField('battery2_full_wh', 'Capacità batteria 2 (se diversa dalla 1)', 0, 999.99, 0.01, 'kWh'),
    ], { toggleKey: '_show_battery2', toggleOn: showBatt2, hidden: !showBatt2 }));

    shell.appendChild(makeSection('ev', '🚗', 'Auto elettrica / Wallbox', [
      picker('charger_power',           'Potenza wallbox (W o kW)'),
      picker('charger_state',           'Stato wallbox (se vuoto: "in carica" quando la potenza supera 50 W)', true),
      picker('charger_soc',             'SOC batteria auto (%)', true),
      picker('charger_current',         'Corrente wallbox (A)', true),
      picker('charger_eta',             'Tempo alla carica completa (min)', true),
      numberField('charger_battery_capacity_wh', 'Capacità batteria auto, per stimare il tempo (es. 43200 per 43,2 kWh)', 0, 200000, 1, 'Wh'),
    ], { toggleKey: '_show_ev', toggleOn: showEV, hidden: !showEV }));

    this.innerHTML = '';
    this.appendChild(shell);
    this._rendered = true; // Fix #2: mark rendered so hass setter stops triggering full DOM rebuilds
  }
}
customElements.define('f-flow-card-editor', FFlowCardEditor);

// ═══════════════════════════════════════════════════════════════
// MAIN CARD
// ═══════════════════════════════════════════════════════════════
class FFlowCard extends HTMLElement {
  constructor() {
    super();
    this._hass = null;
    this.config = {};
    this._prevPvTotal = -1;
    this._prevSunPos = { bx: -1, by: -1 };
    this._prevPvBlocksTotal = -1; // Fix #11: guard for pvBlocks rebuild
    this.attachShadow({ mode: 'open' });
  }

  static get PALETTE() { return ['#f97316', '#29c4f6', '#f85149', '#22d3ee', '#a78bfa', '#84cc16', '#14b8a6', '#facc15', '#ec4899', '#3fb950']; }

  static getStubConfig() {
    return {
      pv1_power: 'sensor.goodwe_pv1_power',
      pv2_power: 'sensor.goodwe_pv2_power',
      pv3_power: '',
      pv4_power: '',
      pv_total_power: 'sensor.goodwe_pv_power',
      grid_active_power: 'sensor.goodwe_active_power',
      grid_import_energy: 'sensor.goodwe_today_energy_import',
      grid_export_energy: '',
      consump: 'sensor.goodwe_house_consumption',
      today_pv: 'sensor.goodwe_today_s_pv_generation',
      today_batt_chg: 'sensor.goodwe_today_battery_charge',
      today_load: 'sensor.goodwe_today_load',
      battery_soc: 'sensor.jk_soc',
      battery_power: 'sensor.jk_power',
      battery_current: 'sensor.jk_current',
      battery_voltage: 'sensor.jk_voltage',
      battery_temp1: 'sensor.jk_temp1',
      battery_temp2: 'sensor.jk_temp2',
      battery_mos: 'sensor.jk_mos',
      battery_min_cell: 'sensor.jk_cellmin',
      battery_max_cell: 'sensor.jk_cellmax',
      goodwe_battery_soc: 'sensor.goodwe_battery_state_of_charge',
      goodwe_battery_curr: 'sensor.goodwe_battery_current',
      inv_temp: 'sensor.goodwe_inverter_temperature_module',
      batt_dis: 'sensor.goodwe_today_battery_discharge',
      battery2_soc: '',
      battery2_power: '',
      battery2_current: '',
      battery2_voltage: '',
      battery2_mos: '',
      battery_full_ah: 0,
      battery_full_wh: 0,
      battery_cap_unit: 'ah',
      battery2_full_ah: 0,
      battery2_full_wh: 0,
      inverter_max_power: 6000,
      pv_max_power: 7500,
      charger_state: '',
      charger_current: '',
      charger_power: '',
      charger_soc: '',
      charger_eta: '',
      charger_battery_capacity_wh: '',
      sun: 'sun.sun',
      inverter_name: '',
      label_cell_temp_minmax: 'TEMP CELLE MIN/MAX',
      label_bms_temp: 'TEMP BMS',
      label_endurance: 'AUTONOMIA',
      label_min_cell: 'Cella Min',
      label_max_cell: 'Cella Max',
      label_batt_dis: 'Scarica Batt.',
      total_pv_gen_entity: 'sensor.goodwe_total_pv_generation',
      label_total_pv_gen: 'PRODUZIONE FV TOT.',
      label_entity_cell_temp: '',
      label_entity_bms_temp: '',
      label_entity_min_cell: '',
      label_entity_max_cell: '',
      label_entity_batt_dis: '',
      label_custom1: '', label_entity_custom1: '', label_custom2: '', label_entity_custom2: '',
      _labels_custom_entities: false,
      grid_power_alt: 'sensor.grid_phase_a_power',
      _show_battery: true,
      _show_battery2: false,
      invert_battery_power: false,
      invert_grid_power: false,
      _show_pv_extra: false,   // combined toggle
      _show_ev: false,
      card_title: '',
      grid_status_entity: '',
      ems_mode_entity: '',
      inverter_image: '',
      _show_energy_supply: false,
      _show_backup_panel: false,
      _show_battery_stats: true,
      _daily_tiles_extended: false,
      battery_style: 'modern',
      battery_liquid: true,
      _show_consumers: false,
      consumers_title: 'Utilizzatori',
      consumers_meter_speed: 1,
      consumers: [],
      consumers_chart: true,
      consumers_chart_hours: 24,
      consumers_chart_total: true,
      consumers_chart_legend: true,
      grid_icon_style: 'modern',
      sections_order: ['bms', 'inv', 'cons', 'evc', 'vent', 'stats', 'cam'],
      sections_layout: 'tabs',
      performance_mode: 'normal',
      section_names: {},
      section_icons: {},
      more_info: [],
      _show_evc: false,
      evc_car_name: '', evc_charge_switch: '', evc_availability: '', evc_status: '', evc_power: '', evc_soc: '',
      evc_current: '', evc_voltage: '', evc_temp: '', evc_session_energy: '', evc_session_time: '',
      evc_pv_auto: '', evc_pause_enabled: '', evc_share: '', evc_max_current: '', evc_limit: '', evc_offered_current: '',
      evc_error: '', evc_unlock: '', evc_reset: '', evc_phases: 1, evc_consumption: 14, evc_confirm_timeout: 60,
      background_opacity: 100,
      background_blur: false,
      tabs_start: 'none',
      home_icon_style: 'modern',
      roof_heat: true,
      grid_switch_to_off: '',
      grid_switch_to_on: '',
      grid_switch_confirm: true,
      battery_reserve_soc: 0,
      battery_target_soc: 100,
      pv1_name: '', pv2_name: '', pv3_name: '', pv4_name: '',
      pv1_voltage: '', pv2_voltage: '', pv3_voltage: '', pv4_voltage: '',
      grid_voltage: '', grid_frequency: '', load_voltage: '', load_frequency: '',
      _show_self_stats: true, self_sufficiency_entity: '', self_consumption_entity: '',
      _show_stats: false,
      stats_forecast_entity: '',
      stats_pv: true,
      stats_load: true,
      stats_battery: true,
      stats_mix: true,
      weather_entity: '',
      _show_camera: false,
      camera_title: 'Videocamera',
      camera_entity: '',
      camera_mode: 'live',
      ptz_up: '', ptz_down: '', ptz_left: '', ptz_right: '', ptz_home: '',
      ptz_camera: '', ptz_speed: 1, ptz_distance: 0.3, ptz_move_mode: 'ContinuousMove', ptz_home_preset: '',
      _show_ventilation: false,
      vent_title: 'Ventilazione inverter',
      vent_state_entity: '',
      vent_status_entity: '',
      vent_ambient_temp: '',
      vent_pwm: '',
      vent_rpm_avg: '',
      vent_inv_temp: '',
      vent_dc_temp: '',
      vent_fans: [],
    };
  }

  getCardSize() { return 8 + (this.config._show_consumers ? 2 : 0) + (this.config._show_ventilation ? 3 : 0) + (this.config._show_stats ? 6 : 0) + (this.config._show_camera ? 4 : 0); }
  static getConfigElement() { return document.createElement('f-flow-card-editor'); }

  setConfig(config) {
    this.config = { ...FFlowCard.getStubConfig(), ...config };
    this._watch = null;
    this._buildStaticSVG();
    // the DOM was rebuilt: draw it right away (the hass gate would otherwise wait for a change)
    if (this._hass) { this._lastRendered = 0; this._paused ? (this._dirty = true) : this._render(); }
  }

  set hass(hass) {
    const prev = this._hass;
    this._hass = hass;
    // perf: HA calls this for every state change in the house; skip when none of our entities changed
    if (prev && this._lastRendered && !this._watchChanged(prev, hass)) return;
    this._scheduleRender();
  }
  // all entity ids referenced by the config (strings and the consumers / fans lists) + the sun
  _watchIds() {
    if (this._watch && this._watchCfg === this.config) return this._watch;
    const ids = new Set(['sun.sun']);
    const re = /^[a-z_]+\.[a-z0-9_]+$/;
    const walk = (v) => {
      if (typeof v === 'string') { if (re.test(v)) ids.add(v); }
      else if (Array.isArray(v)) v.forEach(walk);
      else if (v && typeof v === 'object') Object.values(v).forEach(walk);
    };
    walk(this.config);
    this._watchCfg = this.config;
    return (this._watch = [...ids]);
  }
  _watchChanged(prev, next) {
    if (!prev || !prev.states || !next || !next.states) return true;
    return this._watchIds().some(id => prev.states[id] !== next.states[id]);
  }
  _scheduleRender() {
    const gap = this._lite() ? 3000 : 1000;
    const now = Date.now();
    if (this._paused) { this._dirty = true; return; }
    const wait = this._lastRendered ? gap - (now - this._lastRendered) : 0;
    if (wait <= 0) { this._render(); return; }
    if (!this._renderTimer) this._renderTimer = setTimeout(() => { this._renderTimer = null; if (this._paused) { this._dirty = true; return; } this._render(); }, wait);
  }
  _render() {
    this._lastRendered = Date.now();
    this._dirty = false;
    this._updateDynamic();
    this._updateExtraSections();
    this._startAnim();
  }


  // ── perf: SMIL → Web Animations ─────────────────────────────────────────
  // Chrome re-styles the whole shadow tree on every SMIL tick; the same animations run through the
  // Web Animations API only touch their own element (measured: 20 → 60 fps on a 6× slower CPU).
  // The markup keeps <animate>/<animateTransform> (readable, and a fallback without el.animate);
  // this converts them in place, with identical timing, whenever animated content is inserted.
  _smilToWaapi(scope) {
    if (!scope || typeof Element === 'undefined' || !Element.prototype.animate) return;
    scope.querySelectorAll('animate,animateTransform').forEach(a => {
      const el = a.parentNode;
      if (!el || el.tagName === 'linearGradient' || el.tagName === 'radialGradient') return;   // gradients stay SMIL
      const attr = a.getAttribute('attributeName');
      const dur = parseFloat(a.getAttribute('dur')) * 1000;
      if (!isFinite(dur) || dur <= 0) return;
      const delay = (parseFloat(a.getAttribute('begin') || '0') || 0) * 1000;
      const vals = a.getAttribute('values') ? a.getAttribute('values').split(';') : [a.getAttribute('from'), a.getAttribute('to')];
      const kt = a.getAttribute('keyTimes') ? a.getAttribute('keyTimes').split(';').map(Number) : null;
      let frames;
      const num = (v) => parseFloat(v);
      if (a.tagName === 'animateTransform') {
        const t = a.getAttribute('type');
        const pair = (v) => String(v).trim().split(/[ ,]+/).map(Number);
        if (t === 'translate') frames = vals.map(v => { const [x, y] = pair(v); return { transform: `translate(${x}px, ${y || 0}px)` }; });
        else if (t === 'rotate') { el.style.transformBox = 'view-box'; frames = vals.map(v => { const [d, cx, cy] = pair(v); el.style.transformOrigin = `${cx || 0}px ${cy || 0}px`; return { transform: `rotate(${d}deg)` }; }); }
        else return;
      } else if (attr === 'stroke-dashoffset') frames = vals.map(v => ({ strokeDashoffset: String(num(v)) }));
      else if (attr === 'opacity') frames = vals.map(v => ({ opacity: String(num(v)) }));
      else if (attr === 'r') {
        // radius pulse → scale around the circle's own centre (works in Safari too)
        const r0 = num(el.getAttribute('r')) || num(vals[0]) || 1;
        el.style.transformBox = 'fill-box'; el.style.transformOrigin = 'center';
        frames = vals.map(v => ({ transform: `scale(${(num(v) / r0).toFixed(4)})` }));
      } else if (attr === 'y') {
        const y0 = num(el.getAttribute('y')) || 0;
        frames = vals.map(v => ({ transform: `translate(0px, ${num(v) - y0}px)` }));
      } else return;
      if (kt && kt.length === frames.length) frames.forEach((f, i) => { f.offset = kt[i]; });
      try {
        const anim = el.animate(frames, { duration: dur, delay, iterations: Infinity, easing: 'linear' });
        (el._ffcAnims || (el._ffcAnims = [])).push(anim);
        if (this._paused) anim.pause();
        a.remove();
      } catch (e) { /* keep the SMIL animation */ }
    });
  }
  // change the speed of a (converted or SMIL) animation; seconds
  _setAnimDur(el, secs) {
    if (!el) return;
    if (el._ffcAnims) el._ffcAnims.forEach(an => { const d = secs * 1000; if (Math.abs(an.effect.getTiming().duration - d) > 1) an.effect.updateTiming({ duration: d }); });
    else { const a = el.querySelector('animate'); if (a) a.setAttribute('dur', secs + 's'); }
  }

  // ── perf: pause everything while the card is not visible (scrolled away, other tab, hidden view) ──
  _lite() {
    const m = this.config.performance_mode || 'normal';
    if (m === 'light') return true;
    if (m === 'auto') {
      try {
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
        const cores = navigator.hardwareConcurrency || 8, mem = navigator.deviceMemory || 8;
        return cores <= 4 || mem <= 2;
      } catch (e) { return false; }
    }
    return false;
  }
  _setPaused(p) {
    if (p === !!this._paused) return;
    this._paused = p;
    if (!p && this._evcB) setTimeout(() => this._evcKick(), 0);   // EV bubbles resume
    if (!p && this._heat) setTimeout(() => this._heatKick(), 0);  // roof heat shimmer resumes
    if (!p && this._bl) setTimeout(() => this._battLiqKick(), 0); // battery liquid resumes
    const root = this.shadowRoot;
    root.querySelectorAll('svg').forEach(svg => { try { p ? svg.pauseAnimations() : svg.unpauseAnimations(); } catch (e) { /* not an outer svg */ } });
    try { (root.getAnimations ? root.getAnimations() : []).forEach(an => p ? an.pause() : an.play()); } catch (e) { /* older browser */ }
    const host = root.querySelector('.ffc'); if (host) host.classList.toggle('paused', p);
    if (p) {
      if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
      this._stopCamera();
    } else {
      this._startAnim();
      if (this._dirty || !this._lastRendered) this._render();
      else this._updateCamera();
    }
  }
  _visibleNow() { return this._inView !== false && !(typeof document !== 'undefined' && document.hidden); }
  _observeVisibility() {
    if (!this._io && window.IntersectionObserver) {
      this._io = new IntersectionObserver((entries) => {
        this._inView = entries.some(e => e.isIntersecting);
        this._setPaused(!this._visibleNow());
      }, { rootMargin: '120px' });
      this._io.observe(this);
    }
    if (!this._visHandler) {
      this._visHandler = () => this._setPaused(!this._visibleNow());
      document.addEventListener('visibilitychange', this._visHandler);
    }
  }

  _val(eid, toWatts = false) {
    if (!eid) return null;
    const s = this._hass?.states?.[eid];
    if (!s || s.state === 'unavailable' || s.state === 'unknown') return null;
    const v = parseFloat(s.state);
    if (isNaN(v)) return null;
    if (toWatts) {
      const unit = (s.attributes?.unit_of_measurement || '').trim();
      if (unit === 'kW' || unit === 'kilowatt') return v * 1000;
    }
    return v;
  }

  _strVal(eid) {
    if (!eid) return '';
    const s = this._hass?.states?.[eid];
    return s ? String(s.state).toLowerCase() : '';
  }

  _socColor(p) { return p<=25?'#f85149':p<=50?'#f39c4b':p<=75?'#58a6ff':'#4CAF50'; }
  _cellTempColor(t) { return t<=15?'#58a6ff':t<=35?'#3fb950':t<=45?'#f0883e':'#f85149'; }
  _cellVoltColor(v) { if(v<=0.001)return'#8b949e'; if(v<3.0)return'#f85149'; if(v<3.1)return'#f39c4b'; if(v<3.4)return'#f4d03f'; if(v<=3.65)return'#3fb950'; return'#f85149'; }
  _tempColor(t) { return t<=25?'#3fb950':t<=45?'#f0883e':'#f85149'; }
  _remCapColor(p) { return p<=15?'#e34d4c':p<=30?'#f39c4b':p<=55?'#f4d03f':'#2ecc71'; }
  _fmtTime(h) { if(!isFinite(h)||h<=0) return'--';const hh=Math.floor(h),mm=Math.round((h-hh)*60);return hh+'h '+(mm<10?'0':'')+mm+'m'; }
  _fmtEndurance(h) {
    if (!isFinite(h) || h < 0) return '--';
    const days = Math.floor(h / 24), hrs = Math.floor(h % 24), mins = Math.floor((h - Math.floor(h)) * 60);
    if (days > 0) return days + 'd ' + hrs + 'h';
    return hrs + 'h ' + (mins < 10 ? '0' : '') + mins + 'm';
  }
  _fmtTill(h) {
    // Fix #15: h > 0 guard was too strict — h approaching 0 from positive side
    // (battery at 0%, tiny charge power) returned 'Till --' despite a valid ETA.
    // Use h < 0 to reject only truly invalid/negative values.
    if (!isFinite(h) || h < 0) return 'Fino a --';
    const target = new Date(Date.now() + h * 3600000);
    const day = ['dom','lun','mar','mer','gio','ven','sab'][target.getDay()];
    return 'Fino a ' + day + ' ' + target.getHours().toString().padStart(2,'0') + ':' + target.getMinutes().toString().padStart(2,'0');
  }

  _sunData() {
    const attrs = this._hass?.states[this.config.sun || 'sun.sun']?.attributes;
    // Sun position uses time-based t derived from today's ACTUAL rise/set times.
    // next_rising/next_setting flip to tomorrow after sunrise — we correct for this
    // by subtracting one day when the event is more than 18 h in the future.
    // elevation is used only for night detection and bell (arc height) — it is a
    // live real-time value and is never affected by the tomorrow-flip problem.
    let rise = '06:00', set = '18:00';
    let t = 0.5;
    let night = false;
    let bell = 0.5;

    // Return the nearest occurrence (today's) of an HA future-only ISO timestamp.
    // HA next_rising/next_setting are always in the future; after the event passes today
    // they flip to tomorrow. We detect this by checking if the event is > 18 h away —
    // if so, we step back one calendar day in LOCAL time (not UTC) to recover today's time.
    const nearestTime = iso => {
      if (!iso) return null;
      try {
        const future = new Date(iso);
        if ((future - Date.now()) > 18 * 3600000) {
          // Step back one day while preserving the exact local clock time
          future.setDate(future.getDate() - 1);
        }
        // Return local HH:MM (correct for user's timezone)
        return String(future.getHours()).padStart(2, '0') + ':' + String(future.getMinutes()).padStart(2, '0');
      } catch (e) { return null; }
    };

    if (attrs) {
      // Get today's actual rise / set for display labels AND position math
      rise = nearestTime(attrs.next_rising)  || rise;
      set  = nearestTime(attrs.next_setting) || set;

      const toMin = ts => { const p = ts.split(':').map(Number); return p[0] * 60 + p[1]; };
      const now = new Date();
      const nowMin = now.getHours() * 60 + now.getMinutes();
      const RISE = toMin(rise), SET = toMin(set);
      const dayLen = SET - RISE;

      // t: 0 = sunrise, 1 = sunset, clamped to [0,1]
      t = dayLen > 0 ? Math.max(0, Math.min(1, (nowMin - RISE) / dayLen)) : 0.5;

      // Night detection: prefer live elevation when available
      if (attrs.elevation != null) {
        night = parseFloat(attrs.elevation) < 0;
        // bell: how high the sun is (0 at horizon, 1 at max elevation)
        bell = Math.max(0, Math.sin(Math.max(0, parseFloat(attrs.elevation)) * Math.PI / 180));
      } else {
        night = nowMin < RISE || nowMin > SET;
        bell  = 1 - Math.pow(Math.abs(2 * t - 1), 1.5);
      }
    }

    // Sun position on the quadratic Bézier arc: left(35,78) → top(260,-45) → right(485,78)
    const bx = Math.round((1 - t) * (1 - t) * 35  + 2 * (1 - t) * t * 260 + t * t * 485);
    const by = Math.round((1 - t) * (1 - t) * 78  + 2 * (1 - t) * t * (-45) + t * t * 78);

    // Moon position: travels its own arc from right to left during night hours.
    // Uses an independent tMoon computed from elapsed night time — NOT (1-t),
    // which was wrong because t itself is re-mapped during night.
    let mx = 260, my = 72;
    if (night) {
      const toMin2 = ts => { const p = ts.split(':').map(Number); return p[0] * 60 + p[1]; };
      const RISE2 = toMin2(rise), SET2 = toMin2(set);
      const nowMin2 = new Date().getHours() * 60 + new Date().getMinutes();
      // Night length = 1440 - day length; guard against SET2 > RISE2 edge case
      const dayLen2 = SET2 > RISE2 ? SET2 - RISE2 : 0;
      const nightLen = Math.max(1, 1440 - dayLen2);
      // tMoon: 0 = just after sunset, 1 = just before sunrise
      // After midnight nowMin2 < SET2, so add 1440 to handle the wrap
      let tMoon = nowMin2 >= SET2
        ? (nowMin2 - SET2) / nightLen
        : (nowMin2 + 1440 - SET2) / nightLen;
      tMoon = Math.max(0, Math.min(1, tMoon));
      // Moon arc: right(485,78) → mid(260,158) → left(35,78) — dips below the horizon line
      mx = Math.round((1 - tMoon) * (1 - tMoon) * 485 + 2 * (1 - tMoon) * tMoon * 260 + tMoon * tMoon * 35);
      my = Math.round((1 - tMoon) * (1 - tMoon) * 78  + 2 * (1 - tMoon) * tMoon * 158  + tMoon * tMoon * 78);
    }
    return { rise, set, night, bell, bx, by, mx, my, t };
  }

  _battFill(soc){
    const ft=145,fb=263,fh=118;const fH=Math.round((soc||0)/100*fh),fY=fb-fH;let c,f,tc;
    if(soc<=20){c='#ff2200';f='url(#battGlowRed)';tc='#000';}else if(soc<=40){c='#f4d03f';f='url(#battGlowOrange)';tc='#000';}else if(soc<=75){c='#44ff00';f='url(#battGlowGreen)';tc='#fff';}else{c='#00d4ff';f='url(#battGlowCyan)';tc='#fff';}
    return{y:fY,height:fH,color:c,filter:fH>4?f:'none',textColor:tc};
  }

  _flowLevel(w,type){
    if(type==='solar'){if(w<200)return{dur:4,size:1.8,count:6};if(w<600)return{dur:3.2,size:2.2,count:12};if(w<1200)return{dur:2.7,size:2.5,count:20};if(w<2500)return{dur:2.4,size:2.8,count:30};if(w<4000)return{dur:1.8,size:3.2,count:42};if(w<6000)return{dur:1.2,size:3.5,count:55};return{dur:.9,size:3.8,count:65};}
    if(w<150)return{dur:4,size:1.8,count:4};if(w<500)return{dur:3.2,size:2.2,count:8};if(w<1000)return{dur:2.7,size:2.5,count:14};if(w<2000)return{dur:2.4,size:2.8,count:22};if(w<3000)return{dur:1.8,size:3.2,count:30};if(w<4500)return{dur:1.5,size:3.5,count:40};return{dur:.9,size:3.8,count:50};
  }

  _buildPvWaveHTML(bx,by,pvT){
    if(pvT<=10)return'';
    if(this._lite()){
      // light mode: one animated dashed line from the sun to the inverter
      const fl=this._flowLevel(pvT,'solar');const sY=by+7;const pD='M '+bx.toFixed(1)+','+sY.toFixed(1)+' C '+bx.toFixed(1)+',85 260,5 260,155';
      return '<path d="'+pD+'" fill="none" stroke="#ffe83c" stroke-width="1.8" stroke-dasharray="10 8" stroke-linecap="round"><animate attributeName="stroke-dashoffset" from="18" to="0" dur="'+(fl.dur*.8).toFixed(2)+'s" repeatCount="indefinite"/></path>';
    }const fl=this._flowLevel(pvT,'solar');const sY=by+7;const pD='M '+bx.toFixed(1)+','+sY.toFixed(1)+' C '+bx.toFixed(1)+',85 260,5 260,155';const col='rgba(255,232,60,.95)',gc='rgba(255,190,20,.55)';const dD=(fl.dur*.8).toFixed(2),dL=(8+fl.size*1.5).toFixed(1),gL=(6+fl.size*1.2).toFixed(1),dT=(parseFloat(dL)+parseFloat(gL)).toFixed(1);let h='';h+='<path d="'+pD+'" fill="none" stroke="'+gc+'" stroke-width="6" stroke-dasharray="'+dL+' '+gL+'" stroke-linecap="round" opacity="0.25" filter="url(#arcSunF2)"><animate attributeName="stroke-dashoffset" from="'+dT+'" to="0" dur="'+dD+'s" repeatCount="indefinite" calcMode="linear"/></path>';h+='<path d="'+pD+'" fill="none" stroke="rgba(255,255,255,0.9)" stroke-width="1.8" stroke-dasharray="'+dL+' '+gL+'" stroke-linecap="round"><animate attributeName="stroke-dashoffset" from="'+dT+'" to="0" dur="'+dD+'s" repeatCount="indefinite" calcMode="linear"/></path>';h+='<path d="'+pD+'" fill="none" stroke="'+col+'" stroke-width="1.0" stroke-dasharray="'+dL+' '+gL+'" stroke-linecap="round" opacity="0.85"><animate attributeName="stroke-dashoffset" from="'+dT+'" to="0" dur="'+dD+'s" repeatCount="indefinite" calcMode="linear"/></path>';const wD=[{amp:6,dur:fl.dur*.9,ox:0,op:.9,sc:'rgba(255,255,255,0.92)',dLen:'3.0',dGap:'40.0'},{amp:10,dur:fl.dur*1.1,ox:3,op:.6,sc:col,dLen:'4.5',dGap:'50.0'}];const wc=Math.min(2,Math.max(1,Math.round(fl.count/5)));for(let wi=0;wi<wc;wi++){const w=wD[wi];const sC=this._lite()?0:Math.round(fl.count*.5),sD=w.dur.toFixed(2),sCy=(parseFloat(w.dLen)+parseFloat(w.dGap)).toFixed(1);for(let si=0;si<sC;si++){const fr=si/sC,ph=fr*Math.PI*2,sY2=(w.amp*Math.sin(ph+wi*1.1)).toFixed(1),sX=(w.ox+w.amp*.3*Math.cos(ph*.5)).toFixed(1),sDe=(fr*w.dur%w.dur).toFixed(3),sO=(w.op*(.5+.5*Math.abs(Math.sin(ph)))*.6).toFixed(2);h+='<g transform="translate('+sX+','+sY2+')"><path d="'+pD+'" fill="none" stroke="'+w.sc+'" stroke-width="1.2" stroke-dasharray="'+w.dLen+' '+w.dGap+'" stroke-linecap="round" opacity="'+sO+'"><animate attributeName="stroke-dashoffset" from="'+sCy+'" to="0" dur="'+sD+'s" begin="-'+sDe+'s" repeatCount="indefinite" calcMode="linear"/></path></g>';}}return h;
  }

  // ── v1.3.0: consumers (Utilizzatori) ─────────────────────────────
  _consumers() {
    const list = Array.isArray(this.config.consumers) ? this.config.consumers : [];
    return list.filter(c => c && c.entity);
  }

  // ── v1.10.0: user-defined order of the sections below the flow ──
  static get SECTIONS() {
    return [['bms', 'Statistiche batteria (JK BMS)'], ['inv', 'Inverter (riquadri giornalieri)'], ['cons', 'Utilizzatori e grafico'], ['evc', 'Ricarica EV'],
      ['vent', 'Ventilazione inverter'], ['stats', 'Statistiche'], ['cam', 'Videocamera']];
  }
  static sectionOrder(cfg) {
    const all = FFlowCard.SECTIONS.map(x => x[0]);
    const want = Array.isArray(cfg.sections_order) ? cfg.sections_order.filter(k => all.includes(k)) : [];
    return [...new Set([...want, ...all])];
  }
  _orderSections(chunks) {
    const strip = (h) => String(h || '').trim().replace(/^<div class="dv"><\/div>/, '').trim();
    const keys = FFlowCard.sectionOrder(this.config).filter(k => strip(chunks[k]));
    if (!this._tabsMode()) return keys.map(k => strip(chunks[k])).join('<div class="dv"></div>');
    // v1.11.0: tab menu with a gooey, spring-driven indicator; one panel open at a time
    if (!keys.length) return '';
    const tabs = keys.map(k => `<button class="tab" data-k="${k}"><span class="ti">${this._secIcon(k)}</span><span>${this._secName(k)}</span></button>`).join('');
    const panels = keys.map(k => `<div class="tpanel" data-k="${k}" hidden>${strip(chunks[k])}</div>`).join('');
    return `<div class="tabs" id="tScroll"><div class="ttrack" id="tTrack">
        <svg class="tgoo" id="tGoo" width="10" height="10"><defs>
          <!-- liquid glass: blur + alpha threshold merges the shapes, then a silver rim, violet glow and dark-blue glass fill -->
          <filter id="gooF" x="-25%" y="-80%" width="150%" height="260%" color-interpolation-filters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="4.5" result="b"/>
            <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" result="goo"/>
            <feMorphology in="goo" operator="erode" radius="1.4" result="inner"/>
            <feComposite in="goo" in2="inner" operator="out" result="ring"/>
            <feFlood flood-color="#dfe6ff" result="c1"/><feComposite in="c1" in2="ring" operator="in" result="ringC"/>
            <feFlood flood-color="#9b87ff" result="c3"/><feComposite in="c3" in2="ring" operator="in" result="ringV"/>
            <feGaussianBlur in="ringV" stdDeviation="3" result="glow"/>
            <feFlood flood-color="#4c62d9" flood-opacity=".26" result="c2"/><feComposite in="c2" in2="goo" operator="in" result="fillC"/>
            <feMerge><feMergeNode in="glow"/><feMergeNode in="fillC"/><feMergeNode in="ringC"/></feMerge>
          </filter>
          <!-- pearlescent sheen that travels around the rim -->
          <linearGradient id="iriG" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#ff8ad8"/><stop offset=".3" stop-color="#c4a7ff"/><stop offset=".55" stop-color="#7cc4ff"/>
            <stop offset=".8" stop-color="#9ff5ff"/><stop offset="1" stop-color="#ffffff"/>
          </linearGradient>
          <filter id="iriF" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>
          <g id="tTrail2" filter="url(#gooF)" opacity="0"><rect id="tT2B" fill="#fff"/><rect id="tT2N" fill="#fff"/><rect id="tT2A" fill="#fff"/></g>
          <g id="tTrail1" filter="url(#gooF)" opacity="0"><rect id="tT1B" fill="#fff"/><rect id="tT1N" fill="#fff"/><rect id="tT1A" fill="#fff"/></g>
          <g id="tBlobs" filter="url(#gooF)" opacity="0"><rect id="tBlobB" fill="#fff"/><rect id="tBlobN" fill="#fff"/><rect id="tBlobA" fill="#fff"/></g>
          <g id="tIri" opacity="0" filter="url(#iriF)" style="pointer-events:none">
            <rect id="tIri1" fill="none" stroke="url(#iriG)" stroke-width="2.2" stroke-linecap="round" pathLength="100" stroke-dasharray="34 66">
              <animate attributeName="stroke-dashoffset" values="0;-100" dur="3.4s" repeatCount="indefinite"/></rect>
            <rect id="tIri2" fill="none" stroke="#ffffff" stroke-opacity=".85" stroke-width="1.3" stroke-linecap="round" pathLength="100" stroke-dasharray="10 90">
              <animate attributeName="stroke-dashoffset" values="-50;-150" dur="3.4s" repeatCount="indefinite"/></rect>
          </g>
        </svg>${tabs}</div></div>
      <div class="tpanels" id="tPanels">${panels}</div>`;
  }
  _tabsMode() { return this.config.sections_layout !== 'stack'; }

  // ── v1.13.0: help texts shown by the "?" next to each editor field (Italian, user-facing) ──
  static get HELP() {
    return {
      // Generale
      inverter_name: 'Nome che compare nel riquadro dell’inverter e nel titolo dei riquadri giornalieri (es. "Deye" diventa "Deye Inverter"). Se lo lasci vuoto la card scrive "INV".',
      battery_capacity: 'Capacità totale della batteria, serve per calcolare autonomia, tempo alla ricarica ed energia residua. Scegli l’unità che conosci: Ah (ampere-ora, es. 314 per un pacco LiFePO4 da 314 Ah) oppure kWh (es. 16 per 16 kWh). In modalità Ah serve anche il sensore della tensione batteria.',
      battery_reserve_soc: 'Percentuale sotto la quale l’inverter non scarica la batteria (es. 20). L’autonomia viene calcolata solo sull’energia sopra questa soglia: con SOC 45% e soglia 20%, conta il 25% della capacità. Con 0 arriva fino a batteria vuota.',
      battery_target_soc: 'Percentuale a cui la batteria smette di caricarsi (di solito 100, oppure 90 se limiti la carica). Serve per il "tempo alla ricarica" mostrato mentre la batteria si carica.',
      pv_max_power: 'Potenza massima del tuo impianto fotovoltaico in watt (es. 6000 per 6 kWp). Serve a scalare la barra "FV" in basso e l’intensità della luce sulle falde della casa.',
      inverter_max_power: 'Potenza massima dell’inverter in watt (es. 6000). Serve per la percentuale di carico sotto la temperatura dell’inverter (consumo casa ÷ questa potenza) e per la barra "POT".',
      // Layout
      card_title: 'Testo in alto a sinistra della card. Se vuoto: "Flusso Energia".',
      grid_status_entity: 'Entità che dice se l’impianto è collegato alla rete, mostrata come indicatore IN RETE / FUORI RETE in alto. Va bene un binary_sensor (on = in rete) o un sensore di testo con valori tipo "on grid" / "off grid". Serve anche per il comando di commutazione.',
      grid_switch_to_off: 'Entità da attivare per staccare l’impianto dalla rete (switch, pulsante o script, es. switch.studio_off_grid). Con lo stato rete impostato, tenendo premuto l’indicatore IN RETE o il traliccio la card chiede conferma e la attiva.',
      grid_switch_to_on: 'Entità da attivare per riattaccare l’impianto alla rete (switch, pulsante o script, es. switch.studio_on_grid). Si usa tenendo premuto l’indicatore FUORI RETE o il traliccio.',
      grid_switch_confirm: 'Se attivo, prima di commutare IN RETE / FUORI RETE la card mostra una finestra di conferma. Consigliato: un tocco per sbaglio non stacca l’impianto.',
      ems_mode_entity: 'Modalità di lavoro dell’inverter (EMS), mostrata come piccolo badge nel cielo. Per Deye è di solito un select "Work mode" (es. Zero Export To CT). Se è un select o input_select, tenendo premuto il badge puoi sceglierne un’altra.',
      weather_entity: 'Entità meteo (weather.*, es. quella di Met.no). Il cielo della card si anima di conseguenza: nuvole, pioggia, neve, temporale, nebbia, vento. Facoltativa.',
      performance_mode: 'Normale: tutte le animazioni. Leggera: per tablet o telefoni poco potenti, restano i flussi animati ma spariscono bagliori, animazioni decorative, movimento del cielo e goccia del menu; aggiornamento ogni 3 s. Automatica: leggera solo su dispositivi lenti o con "riduci movimento" attivo nel sistema.',
      background_opacity: 'Quanto è pieno lo sfondo della card: 100 = pieno, 0 = trasparente (si vede lo sfondo della plancia). Valori intermedi come 60 danno un effetto vetro.',
      background_blur: 'Sfoca ciò che sta dietro la card (effetto vetro smerigliato). Si nota solo con opacità sotto 100. Su dispositivi lenti può pesare: in modalità leggera è disattivato.',
      inverter_image: 'Indirizzo di un’immagine da mostrare al posto del riquadro "INV" disegnato, ad esempio la foto del tuo inverter. Mettila in /config/www/ e scrivi /local/nomefile.png.',
      _show_energy_supply: 'Mostra a destra la barra "Fonti energia": da dove arriva in questo momento l’energia (sole, scarica della batteria, rete). CARICA è la parte di queste fonti che sta andando in batteria; SOLARE è il sole usato subito in casa o immesso.',
      _show_backup_panel: 'Mostra sotto la batteria il pannello con autonomia (in scarica) o tempo alla ricarica (in carica) ed energia residua in kWh. Serve la capacità della batteria.',
      _daily_tiles_extended: 'Acceso: 6 riquadri giornalieri (FV, carica, scarica, prelievo, immissione, consumo). Spento: 4 riquadri (FV, carica/scarica, energia residua, consumo).',
      roof_heat: 'Effetto “superficie rovente” sui pannelli della casa a due falde: i pannelli tremolano come l’aria sopra l’asfalto d’estate e onde di luce gialla risalgono la falda. Ogni falda segue la propria stringa: più produce, più l’effetto è forte e veloce; a 0 W sparisce. Escluso in modalità leggera.',
      home_icon_classic: 'Usa la vecchia immagine della casa invece della casa a due falde disegnata (con FV1 a sinistra e FV2 a destra).',
      sections_stack: 'Spento (consigliato): le sezioni sotto il disegno sono un menu a schede con la goccia animata, una aperta alla volta. Acceso: le sezioni sono una sotto l’altra, richiudibili, con il flag 📌 per tenerle aperte.',
      tabs_start: 'Cosa vedi quando apri la pagina con il menu a schede: tutte chiuse, l’ultima scheda che avevi aperto (ricordata su quel dispositivo) oppure sempre una scheda precisa.',
      sections_order: 'Ordine delle sezioni sotto il disegno dei flussi, con ▲ ▼. Per ognuna puoi scrivere il nome che compare sulla scheda e scegliere un’icona mdi:. Se lasci vuoti, restano nome e icona predefiniti.',
      grid_icon_classic: 'Usa la vecchia immagine del traliccio invece di quello luminoso disegnato.',
      battery_style_classic: 'Usa la vecchia icona della batteria invece di quella a 10 segmenti.',
      battery_liquid: 'Batteria come “liquido nel vetro”: il liquido sale fino al SOC, con onda in superficie, riflessi e bollicine; più vivace in carica (in proporzione alla potenza), lento in scarica, calmo a riposo. Il colore sfuma dal rosso all’azzurro con il SOC. Se spento, o in modalità leggera, restano le 10 tacche.',
      _show_battery_stats: 'Riquadri con temperatura celle, temperatura BMS, tensione cella min/max, scarica di oggi e autonomia. Sono pensati per un BMS JK: se non hai quei sensori, spegnili.',
      // Utilizzatori
      consumers_title: 'Titolo della sezione Utilizzatori (anche il nome della scheda si può cambiare in Layout → Ordine delle sezioni).',
      consumers_meter_speed: 'Velocità dei dischi stile contatore Ferraris sotto ogni utilizzatore: 1 = normale (circa mezzo giro al secondo per kW), 2 = doppia, 0.5 = metà.',
      consumers_chart: 'Mostra sotto gli utilizzatori il grafico dei consumi: un’area colorata per ognuno, dallo storico di Home Assistant.',
      consumers_chart_hours: 'Periodo mostrato dal grafico quando apri la pagina (1–72 ore). Poi si cambia al volo con i pulsanti 1h · 4h · 8h · 12h · 24h sul grafico.',
      consumers_chart_total: 'Aggiunge al grafico una linea tratteggiata con il consumo totale della casa (sensore "Consumo casa"): lo spazio tra le aree e la linea è il consumo non misurato.',
      consumers_chart_legend: 'Elenco sotto il grafico con i kWh consumati da ogni utilizzatore. Togli la spunta per un grafico più compatto.',
      'consumers.name': 'Nome mostrato nel riquadro (es. Lavatrice).',
      'consumers.entity': 'Sensore di potenza istantanea dell’elettrodomestico, in W o kW (es. quello di una presa smart Shelly).',
      'consumers.icon': 'Icona del riquadro: qualsiasi icona mdi:, cercala per nome (es. washing-machine).',
      'consumers.color': 'Colore del riquadro, del disco e dell’area nel grafico.',
      'consumers.threshold': 'Sopra questa potenza il riquadro si illumina come "acceso". Predefinita 50 W; alzala per apparecchi con consumi da standby.',
      'consumers.chart': 'Togli la spunta per non disegnarlo nel grafico: serve se questo "utilizzatore" è in realtà il totale della casa, altrimenti verrebbe contato due volte.',
      'consumers.more_info': 'Se attivo, toccando il riquadro nella card si apre la scheda dell’entità con i suoi grafici.',
      // Videocamera
      camera_title: 'Titolo della sezione Videocamera.',
      camera_entity: 'Entità camera.* da mostrare. Se hai un NVR, usa lo stream (anche "sub", più leggero).',
      camera_snapshot: 'Mostra un’immagine aggiornata ogni 10 secondi invece del video in diretta: più leggero e utile se il video non parte.',
      ptz_camera: 'Entità camera.* dell’integrazione ONVIF che si muove (può essere diversa da quella del video). Con questa impostata, le frecce chiamano onvif.ptz e non servono altre entità.',
      ptz_speed: 'Velocità del movimento ONVIF, da 0.1 a 1.',
      ptz_distance: 'Quanto si muove la telecamera a ogni tocco (durata del movimento continuo), da 0.1 a 1. Tenendo premuta la freccia il comando si ripete.',
      ptz_home_preset: 'Numero del preset ONVIF da richiamare con il pulsante centrale (es. 1). Facoltativo.',
      ptz_up: 'In alternativa a ONVIF: entità (pulsante, script o switch) da attivare con la freccia ▲.',
      ptz_down: 'Entità da attivare con la freccia ▼.',
      ptz_left: 'Entità da attivare con la freccia ◀.',
      ptz_right: 'Entità da attivare con la freccia ▶.',
      ptz_home: 'Entità da attivare con il pulsante centrale (posizione iniziale).',
      // Statistiche
      stats_pv: 'Grafico della produzione di oggi, a barre orarie divise per stringa, con la curva della stima se imposti il sensore qui sotto.',
      stats_forecast_entity: 'Sensore di previsione della produzione. Il migliore è uno con la previsione negli attributi (es. Solcast "Forecast Today"): la curva copre tutta la giornata. Un sensore di potenza mostra la curva fino ad adesso; uno di energia (kWh) mostra solo il totale stimato.',
      stats_load: 'Grafico del consumo della casa nelle ultime 24 ore, colorato per intensità, con il picco evidenziato. Usa il sensore "Consumo casa".',
      stats_battery: 'Grafico della batteria nelle ultime 24 ore: carica (blu), scarica (arancione) e SOC.',
      stats_mix: 'Grafico delle ultime 24 ore che mostra come è alimentata la casa: sopra lo zero il consumo diviso tra solare (giallo), batteria (blu) e rete (rosso); sotto lo zero dove va il surplus, cioè carica della batteria (azzurro) e immissione in rete (verde). Usa Consumo casa, Potenza rete, potenza batteria e stringhe FV (o FV totale). Tocca il grafico per i valori di ogni momento.',
      // Ventilazione
      vent_title: 'Titolo della sezione Ventilazione.',
      vent_state_entity: 'Stato termico del controller delle ventole: idle, cool, low, medium, high, very high, critical. Decide colore, testo e velocità della ventola grande.',
      vent_status_entity: 'Testo da mostrare come descrizione. Se vuoto, la card usa una frase in base al livello (es. "Raffreddamento leggero").',
      vent_ambient_temp: 'Temperatura del locale dove sta l’inverter.',
      vent_pwm: 'Percentuale di potenza delle ventole (PWM, 0–100%).',
      vent_rpm_avg: 'Giri medi delle ventole. Se vuoto, la card fa la media delle ventole aggiunte qui sotto.',
      vent_inv_temp: 'Temperatura dell’inverter da mostrare qui. Se vuota usa quella della sezione Fotovoltaico.',
      vent_dc_temp: 'Temperatura del lato DC dell’inverter, se disponibile.',
      'vent_fans.name': 'Nome della ventola (es. FAN1).',
      'vent_fans.entity': 'Sensore dei giri della ventola (rpm). L’icona gira in proporzione.',
      'vent_fans.more_info': 'Se attivo, toccando la ventola nella card si apre la scheda dell’entità con i suoi grafici.',
      // Etichette
      _labels_custom_entities: 'Permette di rinominare i riquadri della batteria e di mostrare un’altra entità al posto di quella predefinita.',
      label_cell_temp_minmax: 'Testo del riquadro temperatura celle. Cambialo per poter scegliere un’altra entità qui sotto.',
      label_bms_temp: 'Testo del riquadro temperatura BMS. Cambialo per poter scegliere un’altra entità.',
      label_min_cell: 'Testo del riquadro tensione cella minima.',
      label_max_cell: 'Testo del riquadro tensione cella massima.',
      label_batt_dis: 'Testo del riquadro scarica di oggi.',
      label_total_pv_gen: 'Testo del riquadro produzione FV totale.',
      label_entity_cell_temp: 'Entità da mostrare al posto delle temperature celle predefinite (si sblocca cambiando il testo dell’etichetta).',
      label_entity_bms_temp: 'Entità da mostrare al posto della temperatura BMS predefinita.',
      label_entity_min_cell: 'Entità da mostrare al posto della tensione cella minima.',
      label_entity_max_cell: 'Entità da mostrare al posto della tensione cella massima.',
      label_entity_batt_dis: 'Entità da mostrare al posto della scarica di oggi.',
      label_custom1: 'Testo del primo riquadro libero tra le statistiche batteria (es. CICLI BATTERIA). Compare solo se scegli anche l’entità qui sotto.',
      label_entity_custom1: 'Qualsiasi entità: la card mostra il suo valore con l’unità (es. sensor.jk_cycles). Il riquadro compare tra le statistiche batteria.',
      label_custom2: 'Testo del secondo riquadro libero (es. SOH BATTERIA).',
      label_entity_custom2: 'Qualsiasi entità per il secondo riquadro libero (es. sensor.jk_soh).',
      total_pv_gen_entity: 'Sensore della produzione fotovoltaica totale (da sempre), in kWh.',
      // Fotovoltaico
      pv1_power: 'Potenza istantanea della stringa 1 (W o kW). Compare accanto alla falda sinistra della casa, che si illumina in base a questo valore. Se il tuo inverter dà solo tensione e corrente, crea un sensore template tensione × corrente.',
      pv1_name: 'Nome della falda/stringa 1 (es. Sud, Garage, Lato piazza). Se vuoto: FV1.',
      pv1_voltage: 'Sensore della tensione della stringa 1 (V). Compare in piccolo sotto la potenza di FV1.',
      pv2_voltage: 'Sensore della tensione della stringa 2 (V). Compare in piccolo sotto la potenza di FV2.',
      pv3_voltage: 'Sensore della tensione della stringa 3 (V).',
      pv4_voltage: 'Sensore della tensione della stringa 4 (V).',
      grid_voltage: 'Tensione della rete (V), es. sensor.deye_grid_voltage. Compare sotto la potenza prelevata/ceduta, accanto al traliccio.',
      grid_frequency: 'Frequenza della rete (Hz), es. sensor.deye_grid_frequency.',
      load_voltage: 'Tensione erogata dall’inverter alla casa (V), es. sensor.deye_load_voltage. Compare accanto al consumo della casa.',
      load_frequency: 'Frequenza erogata alla casa (Hz), es. sensor.deye_load_frequency.',
      _show_self_stats: 'Mostra sotto la barra fonti energia l’autosufficienza (quanta parte del consumo di oggi non è arrivata dalla rete) e l’autoconsumo (quanta parte della produzione FV di oggi è stata usata in casa invece di essere immessa). Servono Produzione FV oggi, Consumo oggi, Energia prelevata ed Energia immessa.',
      self_sufficiency_entity: 'Se hai già un sensore di autosufficienza in % usalo qui; se vuoto la card la calcola: (consumo oggi − prelievo oggi) ÷ consumo oggi.',
      self_consumption_entity: 'Se hai già un sensore di autoconsumo in % usalo qui; se vuoto la card lo calcola: (produzione FV oggi − immissione oggi) ÷ produzione FV oggi.',
      pv2_power: 'Potenza istantanea della stringa 2 (W o kW), mostrata sulla falda destra.',
      pv2_name: 'Nome della falda/stringa 2. Se vuoto: FV2.',
      pv3_power: 'Potenza della stringa 3, mostrata sotto FV1 (falda sinistra).',
      pv3_name: 'Nome della stringa 3. Se vuoto: FV3.',
      pv4_power: 'Potenza della stringa 4, mostrata sotto FV2 (falda destra).',
      pv4_name: 'Nome della stringa 4. Se vuoto: FV4.',
      pv_total_power: 'Potenza fotovoltaica totale istantanea, mostrata vicino al sole. Se vuota la card somma le stringhe.',
      inv_temp: 'Temperatura dell’inverter, mostrata sotto il nome dell’inverter.',
      today_pv: 'Energia prodotta oggi dal fotovoltaico (kWh), si azzera a mezzanotte.',
      today_batt_chg: 'Energia caricata oggi nella batteria (kWh).',
      today_load: 'Energia consumata oggi dalla casa (kWh).',
      consump: 'Potenza istantanea consumata dalla casa (W o kW). È il valore sotto la casa; serve anche per il grafico e per i colori del flusso verso la casa.',
      // Rete
      invert_grid_power: 'La card si aspetta la potenza di rete positiva quando PRELEVI e negativa quando IMMETTI. Se il tuo sensore fa il contrario (es. -739 W mentre prelevi), attiva questo interruttore.',
      grid_active_power: 'Potenza scambiata con la rete in questo momento, con il segno (prelievo / immissione). Colora il traliccio e il flusso.',
      grid_import_energy: 'Energia prelevata dalla rete oggi (kWh), mostrata con ▼ accanto al traliccio.',
      grid_export_energy: 'Energia immessa in rete oggi (kWh), mostrata con ▲. Facoltativa se non immetti.',
      grid_power_alt: 'Sensore di riserva per la potenza di rete, usato se quello principale non è disponibile.',
      // Batteria
      invert_battery_power: 'La card si aspetta la potenza batteria positiva quando si CARICA e negativa quando si SCARICA. Se il badge mostra CARICA mentre la batteria si scarica, attiva questo interruttore.',
      battery_soc: 'Stato di carica della batteria in percentuale.',
      battery_power: 'Potenza della batteria in questo momento (W o kW), con il segno. Decide CARICA / SCARICA, il verso del flusso e l’autonomia.',
      battery_current: 'Corrente della batteria (A), mostrata accanto al flusso.',
      battery_voltage: 'Tensione della batteria (V), mostrata sotto l’icona. Serve per i calcoli se la capacità è in Ah.',
      battery_temp1: 'Prima sonda di temperatura delle celle (BMS).',
      battery_temp2: 'Seconda sonda di temperatura delle celle (BMS).',
      battery_mos: 'Temperatura del BMS (MOS).',
      battery_min_cell: 'Tensione della cella più bassa (V).',
      battery_max_cell: 'Tensione della cella più alta (V).',
      batt_dis: 'Energia scaricata oggi dalla batteria (kWh).',
      goodwe_battery_soc: 'SOC di riserva, usato se il sensore SOC principale non è disponibile (es. quello dell’inverter invece di quello del BMS).',
      goodwe_battery_curr: 'Corrente di riserva, usata se quella principale non è disponibile.',
      battery2_soc: 'Stato di carica della seconda batteria.',
      battery2_power: 'Potenza della seconda batteria, con lo stesso segno della principale.',
      battery2_current: 'Corrente della seconda batteria.',
      battery2_voltage: 'Tensione della seconda batteria.',
      battery2_mos: 'Temperatura del BMS della seconda batteria.',
      battery2_full_ah: 'Capacità della seconda batteria in Ah, se diversa dalla prima.',
      battery2_full_wh: 'Capacità della seconda batteria in kWh, se diversa dalla prima.',
      // Ricarica EV
      evc_car_name: 'Nome mostrato sotto lo stato della ricarica (es. BYD Dolphin Surf). Facoltativo.',
      evc_charge_switch: 'Switch che avvia e ferma la ricarica (es. switch.juicebox_charge_control). Per proteggere la wallbox: si tiene premuto il pulsante 1 secondo, si conferma, la card manda UN solo comando (turn_on per avviare, turn_off per fermare) e blocca il pulsante finché lo switch non resta stabile nello stato richiesto (conferma della box) o finché scade l’attesa massima.',
      evc_availability: 'Facoltativo: dice se la box è libera. Acceso = box disponibile (nessuna auto), spento = auto collegata. Compare come badge accanto al pulsante di ricarica e non blocca il comando.',
      evc_status: 'Stato del connettore secondo OCPP (Available, Preparing, Charging, SuspendedEV, SuspendedEVSE, Finishing, Faulted…), mostrato in italiano. Se vuoto, lo stato si ricava dalla potenza.',
      evc_confirm_timeout: 'Dopo un comando di avvio o stop, per quanti secondi al massimo la card aspetta la conferma della wallbox prima di sbloccare il pulsante (predefinito 60).',
      evc_power: 'Potenza della ricarica in W o kW. Meglio un sensore che si aggiorna spesso (es. sensor.consumi_wallbox). Serve per il grafico della sessione e l’elenco delle ultime ricariche.',
      evc_current: 'Corrente di ricarica in A.',
      evc_voltage: 'Tensione della wallbox in V. Serve anche per convertire la corrente in watt (A × V × fasi); se vuota usa 230 V.',
      evc_temp: 'Temperatura interna della wallbox.',
      evc_session_energy: 'Energia caricata nella sessione in corso (kWh). Serve anche per i km aggiunti.',
      evc_session_time: 'Durata della sessione in corso (secondi, minuti, ore o formato h:mm:ss).',
      evc_soc: 'Percentuale della batteria dell’auto, dall’integrazione dell’auto. Colora le bolle: verde, arancione sotto il 40%, rosso sotto il 20%.',
      evc_consumption: 'Consumo medio dell’auto in kWh ogni 100 km (es. 14): con l’energia della sessione calcola i km di autonomia aggiunti.',
      evc_pv_auto: 'Interruttore della carica intelligente: la corrente segue la produzione fotovoltaica (comandata dal tuo script). Mentre è acceso il cursore della corrente manuale è bloccato.',
      evc_pause_enabled: 'Interruttore che permette di mettere in pausa la ricarica quando il fotovoltaico non basta per i 6 A minimi.',
      evc_share: 'input_number con la percentuale del surplus che va all’accumulo di casa (il resto va all’auto): 0% = tutto all’auto, 100% = tutto alla batteria di casa. Nella card è una barra divisa in due da trascinare.',
      evc_limit: 'input_number o number con il limite massimo di corrente in A che decidi tu (es. input_number.wb_max_a): la carica intelligente FV e la regolazione a mano non lo superano. Nella card è un cursore giallo, sempre regolabile anche con la carica FV accesa; il cursore della corrente alla wallbox non può andare oltre questo limite.',
      evc_max_current: 'number della corrente massima di ricarica in A. Nella card è un cursore con A e W; il valore viene inviato solo quando lasci il cursore, per non intasare la wallbox.',
      evc_offered_current: 'Corrente che la wallbox sta offrendo all’auto in questo momento (A), mostrata accanto al cursore.',
      evc_phases: 'Numero di fasi della ricarica: 1 per monofase, 3 per trifase. Serve per passare da ampere a watt.',
      evc_error: 'Codice di errore della wallbox. Compare solo quando c’è un errore.',
      evc_unlock: 'Pulsante che sblocca il connettore. Si usa tenendo premuto 1 secondo e confermando.',
      evc_reset: 'Pulsante che riavvia la wallbox. Si usa tenendo premuto 1 secondo e confermando; la ricarica in corso si interrompe.',
      // Wallbox
      charger_power: 'Potenza della wallbox o della presa dell’auto (W o kW). È l’unico campo necessario: sopra 50 W l’auto risulta "in carica".',
      charger_state: 'Stato della wallbox (es. charging, completed, connected). Facoltativo: se vuoto lo stato si ricava dalla potenza.',
      charger_soc: 'Livello della batteria dell’auto (%), dall’integrazione della tua auto.',
      charger_current: 'Corrente di carica (A).',
      charger_eta: 'Minuti alla carica completa, se la wallbox o l’auto li forniscono.',
      charger_battery_capacity_wh: 'Capacità della batteria dell’auto in Wh (es. 43200 per 43,2 kWh): serve a stimare il tempo alla carica completa se non hai il sensore dei minuti.',
    };
  }
  static get SECTION_HELP() {
    return {
      general: 'Impostazioni di base: nome dell’inverter, capacità della batteria e potenze massime. Compilale per prime: servono ai calcoli di autonomia e alle barre.',
      layout: 'Aspetto della card: titolo, stato rete e commutazione, modalità EMS, meteo, prestazioni, sfondo, quali pannelli mostrare e come organizzare le sezioni sotto il disegno.',
      consumers: 'Riquadri per i singoli elettrodomestici, con disco contatore e grafico dei consumi. Premi "＋ Attiva", poi "＋ Aggiungi utilizzatore" per ognuno.',
      camera: 'Video di una telecamera con le frecce per muoverla (ONVIF). Premi "＋ Attiva" e scegli la videocamera.',
      stats: 'Tre grafici: produzione di oggi per stringa con la stima, consumi della casa nelle 24 ore, batteria nelle 24 ore.',
      ventilation: 'Per chi ha una ventilazione ausiliaria dell’inverter: stato termico, temperature, PWM e giri delle ventole.',
      labels: 'Rinomina i riquadri della batteria (JK BMS) e mostra altre entità al loro posto.',
      solar: 'Le due stringhe principali: la loro potenza illumina le due falde della casa.',
      solar_extra: 'Fino a due stringhe in più (FV3 e FV4), mostrate sotto FV1 e FV2.',
      solar_extras: 'Totali del fotovoltaico, temperatura dell’inverter, energie di oggi e consumo istantaneo della casa.',
      grid: 'Scambio con la rete: potenza istantanea ed energia prelevata / immessa oggi.',
      battery1: 'Dati della batteria principale. Il segno della potenza decide se la card mostra CARICA o SCARICA.',
      battery2: 'Seconda batteria, se ne hai due: la card le mostra affiancate.',
      evc: 'Scheda dedicata alla ricarica dell’auto con una wallbox (anche OCPP): stato, bolle colorate con la batteria dell’auto, avvio/stop protetto, carica intelligente, corrente massima, grafico della sessione e ultime ricariche.',
      ev: 'Wallbox e auto elettrica disegnate accanto alla casa. Basta la potenza della wallbox; il resto è facoltativo.',
    };
  }
  // Card elements that open the entity's "more info" dialog when the option is ticked in the editor
  static get MORE_INFO() {
    return {
      pv_total_power: ['arcPvLabelRect', 'arcPvLabelText', 'arcSunGroup'],
      pv1_power: ['pv1FlowVal', 'pv1label'], pv2_power: ['pv2FlowVal', 'pv2label'],
      pv3_power: ['pv3FlowVal', 'pv3label'], pv4_power: ['pv4FlowVal', 'pv4label'],
      grid_active_power: ['fcGridVal', 'gridIconImg'],
      grid_import_energy: ['gridImportVal', 'invTodayGridImp'],
      grid_export_energy: ['gridExportVal', 'invTodayGridExp'],
      consump: ['fcLoadVal', 'homeIconImg'],
      load_voltage: ['loadVF'], load_frequency: ['loadVF'], grid_voltage: ['gridVF'], grid_frequency: ['gridVF'],
      pv1_voltage: ['pv1Volt'], pv2_voltage: ['pv2Volt'], pv3_voltage: ['pv3Volt'], pv4_voltage: ['pv4Volt'],
      self_sufficiency_entity: ['selfSuff'], self_consumption_entity: ['selfCons'],
      battery_soc: ['battIconWrap', 'fcBattVal', 'fcBattVal1'],
      battery_power: ['battPwrFlow', 'battPwrFlow1'],
      battery_current: ['battCurrFlow', 'battCurrFlow1'],
      battery_voltage: ['battVoltageFlow', 'battVoltageFlow1'],
      battery2_soc: ['fcBattVal2'], battery2_power: ['battPwrFlow2'], battery2_current: ['battCurrFlow2'], battery2_voltage: ['battVoltageFlow2'],
      inv_temp: ['invTempFlow', 'fcInvRect', 'invImg'],
      today_pv: ['invTodayPv'], today_batt_chg: ['invTodayBattChg'], batt_dis: ['invTodayBattDis', 'bBattDis'], label_entity_custom1: ['bCustom1'], label_entity_custom2: ['bCustom2'], today_load: ['invTodayLoad'],
      battery_temp1: ['bTemp1'], battery_mos: ['bTemp2'], battery_min_cell: ['bMinCell'], battery_max_cell: ['bMaxCell'], total_pv_gen_entity: ['bTotalPvGen'],
      charger_power: ['evPowerVal'], charger_soc: ['evSocVal', 'evSocBar'], charger_state: ['evStateVal'],
      grid_status_entity: ['gridStatusPill'], ems_mode_entity: ['emsBadge'],
      vent_state_entity: ['ventState', 'ventMainIco'], vent_status_entity: ['ventStatus'], vent_ambient_temp: ['ventAmb'],
      evc_power: ['evcPow'], evc_current: ['evcCur'], evc_voltage: ['evcVolt'], evc_temp: ['evcTemp'],
      evc_limit: ['evcLimVal'], evc_session_energy: ['evcEnergy'], evc_session_time: ['evcTime'], evc_soc: ['evcSoc'], evc_status: ['evcState'],
      vent_pwm: ['ventPwm'], vent_rpm_avg: ['ventRpm'], vent_inv_temp: ['ventTemps'], vent_dc_temp: ['ventTemps'],
    };
  }

  // Line icons (24×24, stroke = currentColor) used in the tab menu and in the section titles
  static get SEC_ICONS() {
    return {
      bms: '<rect x="6.5" y="4" width="11" height="17" rx="2.5"/><path d="M10 2h4"/><path d="M12.8 8.5 10.5 12.5h3l-2.3 4"/>',
      inv: '<rect x="3" y="4" width="18" height="16" rx="3.5"/><path d="M7 12c1.4-3 2.8-3 4.2 0s2.8 3 4.2 0"/><path d="M7 17h3"/>',
      cons: '<path d="M9 2.5v4.5M15 2.5v4.5"/><path d="M6.5 7h11v3.5a5.5 5.5 0 0 1-11 0z"/><path d="M12 16v5.5"/>',
      vent: '<circle cx="12" cy="12" r="1.6"/><path d="M12 10.4c-.6-3.4.8-6.4 3.2-6.4 2.6 0 2.9 3.6-1.2 6.2"/><path d="M13.4 12.8c3.2 1.3 4.9 4.1 3.7 6.2-1.3 2.2-4.6.7-4.9-4.1"/><path d="M10.6 12.8c-2.6 2.1-5.9 2.4-7.1.3-1.3-2.2 1.7-4.3 5.9-2.1"/>',
      stats: '<path d="M3.5 20.5h17"/><path d="M6.5 17v-4M11 17V8M15.5 17v-6M20 17V5"/>',
      evc: '<path d="M5 20.5V5.5A2.5 2.5 0 0 1 7.5 3h5A2.5 2.5 0 0 1 15 5.5v15"/><path d="M3.5 20.5h13"/><path d="M15 9h1.5a2 2 0 0 1 2 2v4.5a1.5 1.5 0 0 0 3 0V8L19 5.5"/><path d="m10.8 7-2.3 3.7h3.1l-2.3 3.7"/>',
      cam: '<rect x="2.5" y="6.5" width="13" height="11" rx="2.5"/><path d="m15.5 10.5 5.5-3.3v9.6l-5.5-3.3z"/><circle cx="9" cy="12" r="2.2"/>',
    };
  }
  static get TAB_LABELS() { return { evc: 'Ricarica EV', bms: 'Batteria', inv: 'Inverter', cons: 'Utilizzatori', vent: 'Ventilazione', stats: 'Statistiche', cam: 'Video' }; }
  _esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  // v1.13.0: name and icon chosen in the editor (section_names / section_icons), else defaults
  _secName(k, def) {
    const n = this.config.section_names && this.config.section_names[k];
    return this._esc(n && String(n).trim() ? n : (def !== undefined ? def : FFlowCard.TAB_LABELS[k]));
  }
  _secTitle(k, defHtml) {
    const n = this.config.section_names && this.config.section_names[k];
    return this._secIcon(k) + (n && String(n).trim() ? this._esc(n) : defHtml);
  }
  _secIcon(k) {
    const mdi = this.config.section_icons && this.config.section_icons[k];
    if (mdi) return `<ha-icon class="sico" icon="${this._esc(mdi)}"></ha-icon>`;
    return `<svg class="sico" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${FFlowCard.SEC_ICONS[k] || ''}</svg>`;
  }

  _bindTabs() {
    const root = this.shadowRoot;
    const track = root.getElementById('tTrack');
    if (!track) return;
    const keys = [...root.querySelectorAll('.tab[data-k]')].map(b => b.dataset.k);
    root.querySelectorAll('.tab[data-k]').forEach(b => b.addEventListener('click', (e) => {
      if (this._tabDragged) { this._tabDragged = false; e.preventDefault(); return; }
      this._tabSelect(b.dataset.k);
    }));
    // desktop: the bar has no visible scrollbar, so scroll it with the mouse wheel and by dragging
    const sc = root.getElementById('tScroll');
    if (sc) {
      sc.addEventListener('wheel', (e) => {
        const max = sc.scrollWidth - sc.clientWidth;
        if (max <= 0 || e.ctrlKey) return;
        const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if ((d < 0 && sc.scrollLeft <= 0) || (d > 0 && sc.scrollLeft >= max - 1)) return; // at the end: let the page scroll
        e.preventDefault();
        sc.scrollLeft += d * (e.deltaMode === 1 ? 16 : 1);
      }, { passive: false });
      let drag = null;
      sc.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'mouse' || e.button !== 0 || sc.scrollWidth <= sc.clientWidth) return;
        drag = { x: e.clientX, left: sc.scrollLeft, moved: false, id: e.pointerId };
        this._tabDragged = false;
      });
      sc.addEventListener('pointermove', (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const dx = e.clientX - drag.x;
        if (!drag.moved && Math.abs(dx) > 5) { drag.moved = true; sc.classList.add('drag'); try { sc.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ } }
        if (drag.moved) sc.scrollLeft = drag.left - dx;
      });
      const end = () => { if (drag && drag.moved) { this._tabDragged = true; setTimeout(() => { this._tabDragged = false; }, 50); } drag = null; sc.classList.remove('drag'); };
      sc.addEventListener('pointerup', end);
      sc.addEventListener('pointercancel', end);
      const grab = () => sc.classList.toggle('can', sc.scrollWidth > sc.clientWidth + 1);
      grab(); if (window.ResizeObserver) { this._tabsRO && this._tabsRO.disconnect(); this._tabsRO = new ResizeObserver(grab); this._tabsRO.observe(sc); }
    }
    // which tab is open: kept across re-renders; on load closed, last used or a fixed one
    if (this._tabOpen === undefined) {
      const start = this.config.tabs_start || 'none';
      this._tabOpen = start === 'last' ? this._lsGet('tab') : start === 'none' ? null : start;
    }
    if (!keys.includes(this._tabOpen)) this._tabOpen = null;
    if (this._gooRaf) { cancelAnimationFrame(this._gooRaf); this._gooRaf = null; }
    this._goo = null;
    this._tabSelect(this._tabOpen, true);
    if (window.ResizeObserver) {
      this._tabRO && this._tabRO.disconnect();
      this._tabRO = new ResizeObserver(() => this._gooTarget(true));
      this._tabRO.observe(track);
    }
  }

  _tabSelect(k, instant) {
    const root = this.shadowRoot;
    const prev = instant ? null : this._tabOpen;
    const next = (!instant && k === prev) ? null : k;   // tapping the open tab closes it
    this._tabOpen = next;
    if (!instant) this._lsSet('tab', next || '');
    root.querySelectorAll('.tab[data-k]').forEach(b => b.classList.toggle('on', b.dataset.k === next));
    const wrap = root.getElementById('tPanels');
    const panels = [...root.querySelectorAll('.tpanel[data-k]')];
    const oldH = wrap.offsetHeight;
    panels.forEach(p => { p.hidden = p.dataset.k !== next; });
    const np = panels.find(p => p.dataset.k === next);
    if (!instant) {
      const newH = np ? wrap.scrollHeight : 0;
      wrap.style.height = oldH + 'px';
      void wrap.offsetHeight;
      wrap.style.height = newH + 'px';
      const done = () => { wrap.style.height = next ? '' : '0px'; wrap.removeEventListener('transitionend', done); };
      wrap.addEventListener('transitionend', done);
      setTimeout(done, 450);
      if (np && np.animate) {
        const keys = panels.map(p => p.dataset.k);
        const dir = prev ? (keys.indexOf(next) > keys.indexOf(prev) ? 1 : -1) : 0;
        np.animate([{ opacity: 0, transform: `translate(${dir * 28}px, ${dir ? 0 : -8}px) scale(.985)` }, { opacity: 1, transform: 'none' }],
          { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' });
      }
    } else wrap.style.height = next ? '' : '0px';
    if (next === 'cons') this._renderChart();
    if (next === 'stats') this._renderStats();
    this._updateCamera();   // starts the stream when its tab opens, stops it otherwise
    if (next === 'evc') { this._evcDrawn = false; this._evcIntroDue = true; this._updateEvc(); }
    this._startAnim();      // meters / fans of the opened panel
    this._gooTarget(instant);
  }

  // spring-driven gooey indicator: blob A (stiff) leads, blob B (soft) follows → droplet stretch
  _gooTarget(instant) {
    if (this._lite()) return;
    const root = this.shadowRoot;
    const track = root.getElementById('tTrack'), svg = root.getElementById('tGoo');
    if (!track || !svg) return;
    svg.setAttribute('width', track.scrollWidth); svg.setAttribute('height', track.offsetHeight);
    const btn = this._tabOpen ? root.querySelector(`.tab[data-k="${this._tabOpen}"]`) : null;
    const g = this._goo || (this._goo = { a: { x: 0, w: 0, vx: 0, vw: 0 }, b: { x: 0, w: 0, vx: 0, vw: 0 }, op: 0, y: 0, h: 0 });
    if (btn) {
      g.tx = btn.offsetLeft; g.tw = btn.offsetWidth; g.y = btn.offsetTop; g.h = btn.offsetHeight; g.top = 1;
      if (instant || g.op === 0) { ['a', 'b'].forEach(n => { g[n].x = g.tx; g[n].w = g.tw; g[n].vx = g[n].vw = 0; }); }
      // keep the chosen tab visible when the bar scrolls
      const sc = root.getElementById('tScroll');
      if (sc && !instant) {
        const l = btn.offsetLeft - 12, r = btn.offsetLeft + btn.offsetWidth + 12;
        if (l < sc.scrollLeft) sc.scrollTo({ left: l, behavior: 'smooth' });
        else if (r > sc.scrollLeft + sc.clientWidth) sc.scrollTo({ left: r - sc.clientWidth, behavior: 'smooth' });
      }
    } else g.top = 0;
    if (instant) { g.op = g.top; g.hist = []; this._gooDraw(); return; }
    if (this._gooRaf) return;
    let last = performance.now();
    const step = (now) => {
      const f = Math.min(3, (now - last) / 16.67); last = now;
      const spring = (o, kx, dx) => {
        o.vx = (o.vx + (g.tx - o.x) * kx * f) * Math.pow(dx, f); o.x += o.vx * f;
        o.vw = (o.vw + (g.tw - o.w) * kx * f) * Math.pow(dx, f); o.w += o.vw * f;
      };
      spring(g.a, 0.15, 0.64);   // leader bulb: fast, small overshoot → jelly bounce on arrival
      spring(g.b, 0.042, 0.8);   // trailing bulb: slow → the liquid stretches into a neck between them
      g.op += (g.top - g.op) * Math.min(1, 0.18 * f);
      // short position history for the motion-trail echoes
      (g.hist || (g.hist = [])).push({ a: { ...g.a }, b: { ...g.b } });
      if (g.hist.length > 10) g.hist.shift();
      this._gooDraw();
      const still = ['a', 'b'].every(n => Math.abs(g[n].x - g.tx) < 0.3 && Math.abs(g[n].vx) < 0.05 && Math.abs(g[n].w - g.tw) < 0.3) && Math.abs(g.op - g.top) < 0.01;
      if (still) { g.op = g.top; g.hist = []; this._gooDraw(); this._gooRaf = null; return; }
      this._gooRaf = requestAnimationFrame(step);
    };
    this._gooRaf = requestAnimationFrame(step);
  }
  // Draw one liquid shape: leader bulb (squashed/stretched by its speed), trailing bulb (thinner the
  // further it lags) and a thin neck joining them; the gooey filter melts the three into a droplet.
  _gooShape(prefix, a, b, h, y) {
    const root = this.shadowRoot;
    const cA = a.x + a.w / 2, cB = b.x + b.w / 2, dist = Math.abs(cA - cB);
    const squash = Math.min(0.24, Math.abs(a.vx || 0) * 0.02);
    const hA = h * (1 - squash), wA = a.w + Math.min(18, Math.abs(a.vx || 0) * 0.6);
    const hB = h * Math.max(0.5, 1 - dist / 380);
    const hN = h * Math.max(0.2, 0.5 - dist / 700);
    const put = (id, x, w, hh) => {
      const r = root.getElementById(id); if (!r) return;
      r.setAttribute('x', x.toFixed(1)); r.setAttribute('y', (y + (h - hh) / 2).toFixed(1));
      r.setAttribute('width', Math.max(0, w).toFixed(1)); r.setAttribute('height', Math.max(0, hh).toFixed(1)); r.setAttribute('rx', (hh / 2).toFixed(1));
    };
    put(prefix + 'A', cA - wA / 2, wA, hA);
    put(prefix + 'B', cB - (b.w * (hB / h)) / 2, b.w * (hB / h), hB);
    put(prefix + 'N', Math.min(cA, cB), dist, dist > 4 ? hN : 0);
  }
  _gooDraw() {
    const root = this.shadowRoot, g = this._goo;
    if (!g) return;
    this._gooShape('tBlob', g.a, g.b, g.h, g.y);
    const grp = root.getElementById('tBlobs'); if (grp) grp.setAttribute('opacity', g.op.toFixed(3));
    // motion-trail echoes (only while moving)
    const speed = Math.abs(g.a.vx) + Math.abs(g.b.vx);
    const hist = g.hist || [];
    [['tT1', 'tTrail1', 3, 0.32], ['tT2', 'tTrail2', 7, 0.16]].forEach(([pre, gid, back, op]) => {
      const st = hist[hist.length - 1 - back];
      const tg = root.getElementById(gid);
      if (!tg) return;
      if (st) this._gooShape(pre, st.a, st.b, g.h, g.y);
      tg.setAttribute('opacity', st ? (g.op * op * Math.min(1, speed / 6)).toFixed(3) : '0');
    });
    // pearlescent sheen around the rim, visible when the bubble is at rest
    const iri = root.getElementById('tIri');
    if (iri) {
      ['tIri1', 'tIri2'].forEach(id => {
        const r = root.getElementById(id); if (!r) return;
        r.setAttribute('x', (g.a.x + 1).toFixed(1)); r.setAttribute('y', (g.y + 1).toFixed(1));
        r.setAttribute('width', Math.max(0, g.a.w - 2).toFixed(1)); r.setAttribute('height', Math.max(0, g.h - 2).toFixed(1)); r.setAttribute('rx', ((g.h - 2) / 2).toFixed(1));
      });
      iri.setAttribute('opacity', (g.op * Math.max(0, 1 - speed / 3)).toFixed(3));
    }
  }

  // ── v1.6.0: collapsible sections (Inverter / Utilizzatori / Ventilazione) ──
  // Pinned (📌) sections open on every load; unpinned ones start closed after a reload.
  // The pin is stored per browser in localStorage; the open/closed state survives re-renders.
  _lsKey(name) { return 'ffc:' + (this.config.card_title || 'Flusso Energia') + ':' + name; }
  _lsGet(name) { try { return localStorage.getItem(this._lsKey(name)); } catch (e) { return null; } }
  _lsSet(name, v) { try { localStorage.setItem(this._lsKey(name), v); } catch (e) { /* storage unavailable */ } }
  _secPinned(key) { const v = this._lsGet('pin:' + key); return v === null ? true : v === '1'; }
  _secIsOpen(key) {
    if (!this._secOpen) this._secOpen = {};
    if (this._secOpen[key] === undefined) this._secOpen[key] = this._secPinned(key);
    return this._secOpen[key];
  }
  _secHTML(key, titleHtml, bodyHtml) {
    if (this._tabsMode()) return `<div class="sec tsec" data-sec="${key}">${bodyHtml}</div>`;
    const open = this._secIsOpen(key), pinned = this._secPinned(key);
    return `<div class="sec${open ? ' open' : ''}" data-sec="${key}">
      <div class="ct sec-h"><span class="chev">▸</span><span class="sec-t">${titleHtml}</span>
        <span class="sec-sum" id="sum_${key}"></span>
        <label class="pin${pinned ? ' on' : ''}" title="Tieni la sezione sempre aperta (anche dopo aver ricaricato la pagina)"><input type="checkbox"${pinned ? ' checked' : ''}><span>📌</span></label>
      </div>
      <div class="sec-b">${bodyHtml}</div>
    </div>`;
  }
  _bindSections() {
    this.shadowRoot.querySelectorAll('.sec[data-sec]:not(.tsec)').forEach(sec => {
      const key = sec.dataset.sec;
      const head = sec.querySelector('.sec-h');
      const pin = sec.querySelector('.pin');
      const cb = pin.querySelector('input');
      head.addEventListener('click', (e) => {
        if (pin.contains(e.target)) return;
        this._secOpen[key] = !sec.classList.contains('open');
        sec.classList.toggle('open', this._secOpen[key]);
        if (this._secOpen[key] && key === 'cons') this._renderChart();
        if (this._secOpen[key] && key === 'stats') this._renderStats();
        this._updateCamera(); this._startAnim();
        if (this._secOpen[key] && key === 'evc') { this._evcDrawn = false; this._evcIntroDue = true; this._updateEvc(); }
      });
      cb.addEventListener('change', () => {
        this._lsSet('pin:' + key, cb.checked ? '1' : '0');
        pin.classList.toggle('on', cb.checked);
        if (cb.checked) { this._secOpen[key] = true; sec.classList.add('open'); }
      });
      pin.addEventListener('click', (e) => e.stopPropagation());
    });
  }

  _buildConsumersHTML(esc) {
    if (!this.config._show_consumers) return '';
    const list = this._consumers();
    const title = esc(this.config.consumers_title || 'Utilizzatori');
    const pal = FFlowCard.PALETTE;
    let h = `<div class="cons">`;
    if (!list.length) h += `<div style="grid-column:1/-1;font-size:.74rem;color:#8b949e;padding:6px 2px">Nessun utilizzatore: aggiungili dall'editor (sezione Utilizzatori).</div>`;
    list.forEach((c, i) => {
      const col = FFlowCard._safeColor(c.color, pal[i % pal.length]);
      h += `<div class="cn" id="cn${i}" data-entity="${esc(c.entity)}" style="--c:${col}">
        <ha-icon icon="${esc(c.icon || 'mdi:power-plug')}"></ha-icon>
        <div class="nm">${esc(c.name || c.entity)}</div>
        <div class="pw" id="cnPw${i}">-- W</div>
        <div class="meter"><div class="mk" id="cnMk${i}"></div></div>
      </div>`;
    });
    h += '</div>';
    if (this._chartEnabled()) {
      const hrs = this._chartHours();
      const opts = [1, 4, 8, 12, 24];
      if (!opts.includes(hrs)) opts.push(hrs);
      opts.sort((a, b) => a - b);
      h += `<div class="cch">
        <div class="cch-h"><span id="cChartTitle">${this._chartTitle(hrs)}</span>
          <span class="hsel">${opts.map(o => `<button class="hb${o === hrs ? ' on' : ''}" data-h="${o}">${o}h</button>`).join('')}</span></div>
        <div class="cch-w" id="cChartWrap">
          <svg id="cChartSvg" viewBox="0 0 500 170" style="width:100%;display:block"></svg>
          <div class="cch-tip" id="cChartTip"></div>
        </div>
        ${this.config.consumers_chart_legend !== false ? '<div class="cch-leg" id="cChartLeg"></div>' : ''}
        <div class="cch-info" id="cChartInfo"></div>
      </div>`;
    }
    return '<div class="dv"></div>' + this._secHTML('cons', this._secTitle('cons', title), h);
  }

  // ── v1.4.0: 24 h consumption chart (HA recorder history) ─────────
  _chartEnabled() { return !!this.config._show_consumers && this.config.consumers_chart !== false; }
  _chartHours() {
    if (this._chartHoursSel === undefined) {
      const saved = Number(this._lsGet('chartHours'));
      this._chartHoursSel = saved > 0 ? saved : null;
    }
    return Math.max(1, Math.min(72, this._chartHoursSel || Number(this.config.consumers_chart_hours) || 24));
  }
  _chartTitle(h) { return h === 1 ? 'Consumi ultima ora' : `Consumi ultime ${h} ore`; }
  _bindChartHours() {
    const root = this.shadowRoot;
    root.querySelectorAll('.hb[data-h]').forEach(b => b.addEventListener('click', (e) => {
      e.stopPropagation();
      const h = Number(b.dataset.h);
      this._chartHoursSel = h;
      this._lsSet('chartHours', String(h));
      root.querySelectorAll('.hb[data-h]').forEach(x => x.classList.toggle('on', x === b));
      const t = root.getElementById('cChartTitle'); if (t) t.textContent = this._chartTitle(h);
      this._hist = null;
      this._renderChart();
      this._maybeLoadHistory();
    }));
  }
  _chartIds() {
    const ids = this._consumers().filter(c => c.chart !== false).map(c => c.entity);
    if (this.config.consumers_chart_total !== false && this.config.consump) ids.push(this.config.consump);
    return [...new Set(ids)];
  }

  _maybeLoadHistory() {
    if (!this._chartEnabled() || !this._hass || typeof this._hass.callWS !== 'function') return;
    const ids = this._chartIds();
    const key = ids.join('|') + '#' + this._chartHours();
    const now = Date.now();
    if (this._histLoading) return;
    if (this._hist && this._hist.key === key && now - this._hist.fetched < (this._lite() ? 15 : 5) * 60000) return;
    if (!ids.length) return;
    this._histLoading = true;
    const hours = this._chartHours();
    const start = now - hours * 3600000;
    this._hass.callWS({
      type: 'history/history_during_period',
      start_time: new Date(start).toISOString(), end_time: new Date(now).toISOString(),
      entity_ids: ids, minimal_response: true, no_attributes: true, significant_changes_only: false,
    }).then(res => {
      this._hist = { key, start, end: now, hours, raw: res || {}, fetched: Date.now() };
    }).catch(err => {
      this._hist = { key, error: String((err && err.message) || err), fetched: Date.now() };
    }).finally(() => { this._histLoading = false; this._renderChart(); });
  }

  // Time-weighted average power (W) per bucket from HA's state-change list
  _bucketize(points, eid, start, end, n, opts = {}) {
    const out = new Float64Array(n);
    if (!Array.isArray(points) || !points.length) return out;
    const unit = (this._hass?.states?.[eid]?.attributes?.unit_of_measurement || '').trim();
    const mul = (unit === 'kW' ? 1000 : 1) * (opts.mul || 1);
    const step = (end - start) / n;
    const pts = points.map(p => ({
      t: p.lu != null ? p.lu * 1000 : p.lc != null ? p.lc * 1000 : Date.parse(p.last_updated || p.last_changed || 0),
      v: parseFloat(p.s != null ? p.s : p.state),
    })).sort((a, b) => a.t - b.t);
    for (let k = 0; k < pts.length; k++) {
      const v = isFinite(pts[k].v) ? (opts.signed ? pts[k].v * mul : Math.max(0, pts[k].v * mul)) : 0;
      if (!v) continue;
      let a = Math.max(start, pts[k].t);
      const b = Math.min(opts.until || end, k + 1 < pts.length ? pts[k + 1].t : end);
      let i = Math.floor((a - start) / step);
      while (a < b && i < n) {
        const be = start + (i + 1) * step;
        const e = Math.min(b, be);
        if (i >= 0) out[i] += v * (e - a) / step;
        a = e; i++;
      }
    }
    return out;
  }

  _renderChart() {
    const root = this.shadowRoot;
    const svg = root.getElementById('cChartSvg');
    if (!svg) return;
    const info = root.getElementById('cChartInfo'), leg = root.getElementById('cChartLeg');
    const h = this._hist;
    const fmt = (v) => v >= 1000 ? (+(v / 1000).toFixed(2)).toString() + ' kW' : Math.round(v) + ' W';
    if (!h || h.error || !h.raw) {
      svg.innerHTML = `<text x="250" y="88" text-anchor="middle" font-size="13" fill="#8b949e">${h && h.error ? 'Storico non disponibile' : 'Caricamento storico…'}</text>`;
      this._chartData = null;
      const lg = root.getElementById('cChartLeg'); if (lg) lg.innerHTML = '';
      const inf = root.getElementById('cChartInfo'); if (inf) inf.textContent = '';
      return;
    }
    // bucket size: 1 min for 1 h, 2 min up to 4 h, 4 min up to 8 h, then 5 min
    const bMin = h.hours <= 1 ? 1 : h.hours <= 4 ? 2 : h.hours <= 8 ? 4 : 5;
    const N = Math.round(h.hours * 60 / bMin);
    const W = 500, H = 170, L = 50, R = 6, T = 8, B = 22, pw = W - L - R, ph = H - T - B;
    const pal = FFlowCard.PALETTE;
    const series = this._consumers().map((c, i) => ({ c, col: FFlowCard._safeColor(c.color, pal[i % pal.length]) }))
      .filter(x => x.c.chart !== false)
      .map(x => ({ ...x, b: this._bucketize(h.raw[x.c.entity], x.c.entity, h.start, h.end, N) }));
    const totalId = this.config.consumers_chart_total !== false ? this.config.consump : '';
    const total = totalId && h.raw[totalId] ? this._bucketize(h.raw[totalId], totalId, h.start, h.end, N) : null;
    const cum = series.map(() => new Float64Array(N));
    let maxV = 0;
    for (let i = 0; i < N; i++) {
      let acc = 0;
      series.forEach((sr, k) => { acc += sr.b[i]; cum[k][i] = acc; });
      maxV = Math.max(maxV, acc, total ? total[i] : 0);
    }
    // round tick step (1/2/5 × 10^n) so the axis reads 0, 500 W, 1 kW, 1.5 kW…
    const niceStep = (v) => { if (v <= 0) return 25; const e = Math.pow(10, Math.floor(Math.log10(v))); const m = v / e; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * e; };
    const tick = niceStep(Math.max(100, maxV * 1.05) / 4);
    const nTicks = Math.max(1, Math.ceil(Math.max(100, maxV * 1.05) / tick));
    const yMax = tick * nTicks;
    const X = (i) => (L + (i / (N - 1)) * pw).toFixed(1);
    const Y = (v) => (T + ph - (Math.min(v, yMax) / yMax) * ph).toFixed(1);
    let g = '';
    for (let k = 0; k <= nTicks; k++) {
      const v = tick * k, yy = Y(v);
      g += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" stroke="#21262d" stroke-width="1"/>`;
      g += `<text x="${L - 4}" y="${(+yy + 3).toFixed(1)}" text-anchor="end" font-size="11" fill="#8b949e">${fmt(v)}</text>`;
    }
    // x labels every 15 min (1 h), 1 h (≤4 h), 2 h (≤12 h), 3 h (≤24 h), 6 h beyond
    const stepMin = h.hours <= 1 ? 15 : h.hours <= 4 ? 60 : h.hours <= 12 ? 120 : h.hours <= 24 ? 180 : 360;
    const first = new Date(h.start); first.setSeconds(0, 0); first.setMinutes(Math.ceil(first.getMinutes() / 15) * 15);
    for (let t = +first; t < h.end; t += 15 * 60000) {
      const d = new Date(t);
      if ((d.getHours() * 60 + d.getMinutes()) % stepMin) continue;
      const xx = (L + (t - h.start) / (h.end - h.start) * pw).toFixed(1);
      g += `<line x1="${xx}" x2="${xx}" y1="${T}" y2="${T + ph}" stroke="#21262d" stroke-width="1" stroke-dasharray="2 3"/>`;
      g += `<text x="${xx}" y="${H - 6}" text-anchor="middle" font-size="11" fill="#8b949e">${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}</text>`;
    }
    // stacked areas, bottom series first
    series.forEach((sr, k) => {
      const top = cum[k], bot = k ? cum[k - 1] : null;
      let d = 'M' + X(0) + ',' + Y(top[0]);
      for (let i = 1; i < N; i++) d += 'L' + X(i) + ',' + Y(top[i]);
      for (let i = N - 1; i >= 0; i--) d += 'L' + X(i) + ',' + Y(bot ? bot[i] : 0);
      g += `<path d="${d}Z" fill="${sr.col}" fill-opacity=".5" stroke="none"/>`;
      let ln = 'M' + X(0) + ',' + Y(top[0]);
      for (let i = 1; i < N; i++) ln += 'L' + X(i) + ',' + Y(top[i]);
      g += `<path d="${ln}" fill="none" stroke="${sr.col}" stroke-width="1.2" stroke-linejoin="round"/>`;
    });
    if (total) {
      let ln = 'M' + X(0) + ',' + Y(total[0]);
      for (let i = 1; i < N; i++) ln += 'L' + X(i) + ',' + Y(total[i]);
      g += `<path d="${ln}" fill="none" stroke="#e6edf3" stroke-width="1.2" stroke-dasharray="4 3" opacity=".75"/>`;
    }
    g += `<line id="cChartCursor" x1="0" x2="0" y1="${T}" y2="${T + ph}" stroke="#e6edf3" stroke-width="1" opacity="0"/>`;
    svg.innerHTML = g;
    // legend with energy over the window
    const hStep = h.hours / N;
    const kwh = (arr) => { let sum = 0; for (let i = 0; i < N; i++) sum += arr[i]; return sum * hStep / 1000; };
    const esc = (t) => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    if (leg) {
      leg.innerHTML = series.map(sr => `<span><i style="background:${esc(sr.col)}"></i>${esc(sr.c.name || sr.c.entity)} <b>${kwh(sr.b).toFixed(2)} kWh</b></span>`).join('') +
        (total ? `<span><i class="tot"></i>Totale casa <b>${kwh(total).toFixed(2)} kWh</b></span>` : '');
    }
    if (info) {
      const meas = series.reduce((a, sr) => a + kwh(sr.b), 0);
      info.textContent = total ? `misurato ${meas.toFixed(1)} di ${kwh(total).toFixed(1)} kWh` : `${meas.toFixed(1)} kWh`;
    }
    this._chartData = { series, total, N, h, L, pw, W, fmt, esc };
    this._bindChartHover();
  }

  _bindChartHover() {
    const root = this.shadowRoot;
    const wrap = root.getElementById('cChartWrap');
    if (!wrap || wrap._bound) return;
    wrap._bound = true;
    const move = (ev) => {
      const cd = this._chartData; if (!cd) return;
      const svg = root.getElementById('cChartSvg'), tip = root.getElementById('cChartTip'), cur = root.getElementById('cChartCursor');
      const r = svg.getBoundingClientRect();
      const px = (ev.clientX - r.left) / r.width * cd.W;
      if (px < cd.L || px > cd.L + cd.pw) { hide(); return; }
      const i = Math.max(0, Math.min(cd.N - 1, Math.round((px - cd.L) / cd.pw * (cd.N - 1))));
      const xx = cd.L + i / (cd.N - 1) * cd.pw;
      if (cur) { cur.setAttribute('x1', xx); cur.setAttribute('x2', xx); cur.setAttribute('opacity', '.6'); }
      const t0 = new Date(cd.h.start + i * (cd.h.end - cd.h.start) / cd.N);
      const hh = (d) => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
      const rows = cd.series.map(sr => ({ n: sr.c.name || sr.c.entity, c: sr.col, v: sr.b[i] })).filter(x => x.v >= 1).sort((a, b) => b.v - a.v);
      let html = `<div class="tt">${hh(t0)}</div>`;
      if (cd.total) html += `<div><i class="tot"></i>Totale <b>${cd.fmt(cd.total[i])}</b></div>`;
      html += rows.length ? rows.map(x => `<div><i style="background:${cd.esc(x.c)}"></i>${cd.esc(x.n)} <b>${cd.fmt(x.v)}</b></div>`).join('') : '<div style="color:#8b949e">Nessun consumo misurato</div>';
      tip.innerHTML = html;
      tip.style.display = 'block';
      const frac = xx / cd.W;
      tip.style.left = frac > 0.6 ? '' : (frac * 100 + 2) + '%';
      tip.style.right = frac > 0.6 ? ((1 - frac) * 100 + 2) + '%' : '';
    };
    const hide = () => {
      const tip = root.getElementById('cChartTip'), cur = root.getElementById('cChartCursor');
      if (tip) tip.style.display = 'none';
      if (cur) cur.setAttribute('opacity', '0');
    };
    wrap.addEventListener('pointermove', move);
    wrap.addEventListener('pointerdown', move);
    wrap.addEventListener('pointerleave', hide);
  }


  // ── v1.8.0: statistics section (today's PV by string + forecast, house load 24 h, battery 24 h) ──
  static get PV_COLORS() { return ['#f39c4b', '#58a6ff', '#a78bfa', '#3fb950']; }
  _statsEnabled() { return !!this.config._show_stats; }
  _statsStrings() {
    const out = [];
    for (let i = 1; i <= 4; i++) {
      if (i > 2 && !this.config._show_pv_extra) break;
      const e = this.config['pv' + i + '_power'];
      if (e) out.push({ i, e, name: this.config['pv' + i + '_name'] || 'FV' + i, col: FFlowCard.PV_COLORS[i - 1] });
    }
    return out;
  }
  _statsIds() {
    const c = this.config, ids = this._statsStrings().map(x => x.e);
    if (c.pv_total_power) ids.push(c.pv_total_power);
    if (c.stats_forecast_entity) ids.push(c.stats_forecast_entity);
    if (c.consump) ids.push(c.consump);
    if (c.battery_soc) ids.push(c.battery_soc);
    if (c.battery_power) ids.push(c.battery_power);
    if (c.stats_mix !== false && c.grid_active_power) ids.push(c.grid_active_power);
    return [...new Set(ids.filter(Boolean))];
  }

  _buildStatsHTML(esc) {
    if (!this._statsEnabled()) return '';
    const box = (key, title) => `<div class="stc" id="stBox_${key}">
        <div class="cch-h"><span>${title}</span><span class="st-info" id="stInfo_${key}"></span></div>
        <div class="cch-w" id="stWrap_${key}">
          <svg id="stSvg_${key}" viewBox="0 0 500 170" style="width:100%;display:block"></svg>
          <div class="cch-tip" id="stTip_${key}"></div>
        </div>
        <div class="cch-leg" id="stLeg_${key}"></div>
      </div>`;
    let body = '';
    if (this.config.stats_pv !== false) body += box('pv', 'Produzione FV oggi');
    if (this.config.stats_load !== false) body += box('load', 'Consumi casa · ultime 24 ore');
    if (this.config.stats_battery !== false) body += box('batt', 'Batteria · ultime 24 ore');
    if (this.config.stats_mix !== false) body += box('mix', 'Casa · da dove arriva l’energia · 24 ore');
    return '<div class="dv"></div>' + this._secHTML('stats', this._secTitle('stats', 'Statistiche'), body || '<div class="st-info">Nessun grafico attivo: attivali dall’editor.</div>');
  }

  _maybeLoadStats() {
    if (!this._statsEnabled() || !this._hass || typeof this._hass.callWS !== 'function') return;
    const ids = this._statsIds();
    const key = ids.join('|');
    const now = Date.now();
    if (this._statsLoading || !ids.length) return;
    if (this._stats && this._stats.key === key && now - this._stats.fetched < (this._lite() ? 15 : 5) * 60000) return;
    this._statsLoading = true;
    const start = now - 24 * 3600000;
    this._hass.callWS({
      type: 'history/history_during_period',
      start_time: new Date(start).toISOString(), end_time: new Date(now).toISOString(),
      entity_ids: ids, minimal_response: true, no_attributes: true, significant_changes_only: false,
    }).then(res => { this._stats = { key, start, end: now, raw: res || {}, fetched: Date.now() }; })
      .catch(err => { this._stats = { key, error: String((err && err.message) || err), fetched: Date.now() }; })
      .finally(() => { this._statsLoading = false; this._renderStats(); });
  }

  // shared chart pieces ------------------------------------------------------
  _niceStep(v) { if (v <= 0) return 1; const e = Math.pow(10, Math.floor(Math.log10(v))); const m = v / e; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * e; }
  _yAxis(minV, maxV, geo, fmt) {
    const { L, R, T, ph, W } = geo;
    const span = Math.max(maxV - minV, 1e-9);
    const step = this._niceStep(span * 1.05 / 4);
    const yMin = minV < 0 ? -step * Math.ceil(-minV * 1.05 / step) : 0;
    const yMax = step * Math.max(1, Math.ceil(maxV * 1.05 / step));
    const Y = (v) => +(T + ph - ((Math.max(yMin, Math.min(yMax, v)) - yMin) / (yMax - yMin)) * ph).toFixed(1);
    let g = '';
    for (let v = yMin; v <= yMax + step / 2; v += step) {
      const yy = Y(v);
      g += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" stroke="${Math.abs(v) < step / 2 && yMin < 0 ? '#30363d' : '#21262d'}" stroke-width="1"/>`;
      g += `<text x="${L - 4}" y="${(yy + 3.5).toFixed(1)}" text-anchor="end" font-size="11" fill="#8b949e">${fmt(v)}</text>`;
    }
    return { g, Y, yMin, yMax };
  }
  _timeAxis(start, end, geo, stepMin) {
    const { L, pw, T, ph, H } = geo;
    let g = '';
    const first = new Date(start); first.setSeconds(0, 0); first.setMinutes(Math.ceil(first.getMinutes() / 15) * 15);
    for (let t = +first; t <= end; t += 15 * 60000) {
      const d = new Date(t);
      if ((d.getHours() * 60 + d.getMinutes()) % stepMin) continue;
      const xx = (L + (t - start) / (end - start) * pw).toFixed(1);
      if (xx > L + pw - 14) continue;   // no clipped label at the right edge
      g += `<line x1="${xx}" x2="${xx}" y1="${T}" y2="${T + ph}" stroke="#21262d" stroke-width="1" stroke-dasharray="2 3"/>`;
      g += `<text x="${xx}" y="${H - 6}" text-anchor="middle" font-size="11" fill="#8b949e">${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}</text>`;
    }
    return g;
  }
  _bindStatHover(key) {
    const root = this.shadowRoot;
    const wrap = root.getElementById('stWrap_' + key);
    if (!wrap || wrap._bound) return;
    wrap._bound = true;
    const hide = () => {
      const tip = root.getElementById('stTip_' + key), cur = root.getElementById('stCur_' + key);
      if (tip) tip.style.display = 'none';
      if (cur) cur.setAttribute('opacity', '0');
    };
    const move = (ev) => {
      const cd = this._stData && this._stData[key]; if (!cd) return;
      const svg = root.getElementById('stSvg_' + key), tip = root.getElementById('stTip_' + key), cur = root.getElementById('stCur_' + key);
      const r = svg.getBoundingClientRect();
      const px = (ev.clientX - r.left) / r.width * 500;
      if (px < cd.L || px > cd.L + cd.pw) { hide(); return; }
      const i = Math.max(0, Math.min(cd.N - 1, Math.floor((px - cd.L) / cd.pw * cd.N)));
      const xx = cd.L + (i + 0.5) / cd.N * cd.pw;
      if (cur) { cur.setAttribute('x1', xx); cur.setAttribute('x2', xx); cur.setAttribute('opacity', '.6'); }
      tip.innerHTML = cd.rows(i);
      tip.style.display = 'block';
      const frac = xx / 500;
      tip.style.left = frac > 0.6 ? '' : (frac * 100 + 2) + '%';
      tip.style.right = frac > 0.6 ? ((1 - frac) * 100 + 2) + '%' : '';
    };
    wrap.addEventListener('pointermove', move);
    wrap.addEventListener('pointerdown', move);
    wrap.addEventListener('pointerleave', hide);
  }

  // forecast for today, hourly average W: from Solcast/Forecast.Solar-like attributes, else from history
  _forecastHourly(dayStart, now) {
    const eid = this.config.stats_forecast_entity;
    const out = { hourly: null, totalKwh: null, fromHistory: false };
    if (!eid) return out;
    const st = this._hass && this._hass.states[eid];
    const at = (st && st.attributes) || {};
    const sum = new Array(24).fill(0), cnt = new Array(24).fill(0);
    const add = (t, w) => { const h = Math.floor((t - dayStart) / 3600000); if (h >= 0 && h < 24 && isFinite(w)) { sum[h] += w; cnt[h]++; } };
    const arr = at.detailedHourly || at.detailedForecast || at.forecast;
    if (Array.isArray(arr) && arr.length) {
      arr.forEach(it => {
        const t = Date.parse(it.period_start || it.datetime || it.period_end || it.time);
        const kw = it.pv_estimate != null ? Number(it.pv_estimate) * 1000 : it.pv_estimate50 != null ? Number(it.pv_estimate50) * 1000 : Number(it.power != null ? it.power : it.watts);
        add(t, kw);
      });
    } else if (at.watts && typeof at.watts === 'object') {
      Object.entries(at.watts).forEach(([k, w]) => add(Date.parse(k), Number(w)));
    }
    if (cnt.some(c => c > 0)) {
      out.hourly = sum.map((v, h) => cnt[h] ? v / cnt[h] : 0);
      out.totalKwh = out.hourly.reduce((a, b) => a + b, 0) / 1000;
    } else {
      const unit = ((st && st.attributes && st.attributes.unit_of_measurement) || '').trim();
      if (/wh$/i.test(unit)) {
        // energy sensor: only the total is meaningful
        const v = parseFloat(st.state);
        if (isFinite(v)) out.totalKwh = unit === 'Wh' ? v / 1000 : unit === 'MWh' ? v * 1000 : v;
      } else if (this._stats && this._stats.raw && this._stats.raw[eid]) {
        out.hourly = Array.from(this._bucketize(this._stats.raw[eid], eid, dayStart, dayStart + 24 * 3600000, 24, { until: now }));
        out.fromHistory = true;
      }
    }
    return out;
  }

  _renderStats() {
    const root = this.shadowRoot;
    if (!['pv', 'load', 'batt', 'mix'].some(k => root.getElementById('stBox_' + k))) return;
    const st = this._stats;
    const msg = (key, txt) => { const svg = root.getElementById('stSvg_' + key); if (svg) svg.innerHTML = `<text x="250" y="88" text-anchor="middle" font-size="13" fill="#8b949e">${txt}</text>`; };
    if (!st || st.error || !st.raw) { ['pv', 'load', 'batt', 'mix'].forEach(k => msg(k, st && st.error ? 'Storico non disponibile' : 'Caricamento storico…')); return; }
    if (!this._stData) this._stData = {};
    const esc = (t) => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const fmtW = (v) => Math.abs(v) >= 1000 ? (+(v / 1000).toFixed(2)) + ' kW' : Math.round(v) + ' W';
    const hhmm = (t) => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
    const geo = { W: 500, H: 170, L: 50, R: 8, T: 10, B: 22 };
    geo.pw = geo.W - geo.L - geo.R; geo.ph = geo.H - geo.T - geo.B;
    const now = st.end;

    // 1) today's PV: hourly stacked bars per string (kWh per hour = average kW), forecast dashed
    if (root.getElementById('stBox_pv')) {
      const dayStart = new Date(now); dayStart.setHours(0, 0, 0, 0);
      const d0 = +dayStart, d1 = d0 + 24 * 3600000;
      let strings = this._statsStrings();
      if (!strings.length && this.config.pv_total_power) strings = [{ i: 0, e: this.config.pv_total_power, name: 'Totale', col: '#f4d03f' }];
      const ser = strings.map(x => ({ ...x, b: Array.from(this._bucketize(st.raw[x.e], x.e, d0, d1, 24, { until: now })) }));
      const fc = this._forecastHourly(d0, now);
      let maxV = 0;
      for (let h = 0; h < 24; h++) maxV = Math.max(maxV, ser.reduce((a, x) => a + x.b[h], 0), fc.hourly ? fc.hourly[h] : 0);
      const ax = this._yAxis(0, Math.max(maxV / 1000, 0.5), geo, (v) => (+v.toFixed(2)) + ' kWh');
      const Y = (w) => ax.Y(w / 1000);
      let g = ax.g + this._timeAxis(d0, d1, geo, 180);
      const bw = geo.pw / 24;
      for (let h = 0; h < 24; h++) {
        let acc = 0;
        ser.forEach(x => {
          const v = x.b[h]; if (v <= 0) return;
          const y1 = Y(acc), y2 = Y(acc + v);
          g += `<rect x="${(geo.L + h * bw + bw * 0.14).toFixed(1)}" y="${y2}" width="${(bw * 0.72).toFixed(1)}" height="${Math.max(0.5, y1 - y2).toFixed(1)}" rx="2" fill="${x.col}" fill-opacity=".8" stroke="${x.col}" stroke-width=".8"/>`;
          acc += v;
        });
      }
      if (fc.hourly) {
        let d = '';
        fc.hourly.forEach((w, h) => { d += (h ? 'L' : 'M') + (geo.L + (h + 0.5) * bw).toFixed(1) + ',' + Y(w); });
        g += `<path d="${d}" fill="none" stroke="#e6edf3" stroke-width="1.6" stroke-dasharray="5 4" opacity=".8" stroke-linejoin="round"/>`;
      }
      const nowX = (geo.L + (now - d0) / (d1 - d0) * geo.pw).toFixed(1);
      g += `<line x1="${nowX}" x2="${nowX}" y1="${geo.T}" y2="${geo.T + geo.ph}" stroke="#f85149" stroke-width="1" stroke-dasharray="3 3" opacity=".7"/>`;
      g += `<text x="${nowX}" y="${geo.T + 9}" text-anchor="${nowX > 430 ? 'end' : 'start'}" dx="${nowX > 430 ? -3 : 3}" font-size="10" fill="#f85149">adesso</text>`;
      g += `<line id="stCur_pv" x1="0" x2="0" y1="${geo.T}" y2="${geo.T + geo.ph}" stroke="#e6edf3" stroke-width="1" opacity="0"/>`;
      root.getElementById('stSvg_pv').innerHTML = g;
      const kwh = (arr) => arr.reduce((a, b) => a + b, 0) / 1000;
      const tot = ser.reduce((a, x) => a + kwh(x.b), 0);
      const info = root.getElementById('stInfo_pv');
      if (info) info.textContent = tot.toFixed(1) + ' kWh' + (fc.totalKwh != null ? ' · stima ' + fc.totalKwh.toFixed(1) + ' kWh' : '');
      const leg = root.getElementById('stLeg_pv');
      if (leg) leg.innerHTML = ser.map(x => `<span><i style="background:${x.col}"></i>${esc(x.name)} <b>${kwh(x.b).toFixed(2)} kWh</b></span>`).join('')
        + (fc.hourly ? `<span><i class="tot"></i>Stima${fc.fromHistory ? '' : ' oggi'}${fc.totalKwh != null ? ' <b>' + fc.totalKwh.toFixed(1) + ' kWh</b>' : ''}</span>` : '');
      this._stData.pv = { N: 24, L: geo.L, pw: geo.pw, rows: (h) => {
        let html = `<div class="tt">${String(h).padStart(2, '0')}:00 – ${String(h + 1).padStart(2, '0')}:00</div>`;
        ser.forEach(x => { html += `<div><i style="background:${x.col}"></i>${esc(x.name)} <b>${(x.b[h] / 1000).toFixed(2)} kWh</b></div>`; });
        if (ser.length > 1) html += `<div>Totale <b>${(ser.reduce((a, x) => a + x.b[h], 0) / 1000).toFixed(2)} kWh</b></div>`;
        if (fc.hourly) html += `<div><i class="tot"></i>Stima <b>${(fc.hourly[h] / 1000).toFixed(2)} kWh</b></div>`;
        return html;
      } };
      this._bindStatHover('pv');
    }

    // 2) house load, last 24 h, coloured by power, peak marked
    if (root.getElementById('stBox_load') && this.config.consump) {
      const eid = this.config.consump, N = 288;
      const b = this._bucketize(st.raw[eid], eid, st.start, now, N);
      let peak = 0, pi = 0, sum = 0;
      for (let i = 0; i < N; i++) { sum += b[i]; if (b[i] > peak) { peak = b[i]; pi = i; } }
      const ax = this._yAxis(0, Math.max(peak, 500), geo, fmtW);
      const X = (i) => +(geo.L + (i + 0.5) / N * geo.pw).toFixed(1);
      // vertical gradient in absolute watts: green < 1 kW, yellow ~2.5 kW, red ≥ 4 kW
      const yAt = (w) => ax.Y(w);
      let g = `<defs><linearGradient id="stLoadGrad" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${ax.Y(0)}" y2="${ax.Y(ax.yMax)}">
        <stop offset="0" stop-color="#3fb950"/><stop offset="${Math.min(1, 1000 / ax.yMax).toFixed(3)}" stop-color="#3fb950"/>
        <stop offset="${Math.min(1, 2500 / ax.yMax).toFixed(3)}" stop-color="#f4d03f"/><stop offset="${Math.min(1, 4000 / ax.yMax).toFixed(3)}" stop-color="#f85149"/><stop offset="1" stop-color="#f85149"/></linearGradient></defs>`;
      g += ax.g + this._timeAxis(st.start, now, geo, 180);
      let line = '';
      for (let i = 0; i < N; i++) line += (i ? 'L' : 'M') + X(i) + ',' + yAt(b[i]);
      g += `<path d="${line}L${X(N - 1)},${ax.Y(0)}L${X(0)},${ax.Y(0)}Z" fill="url(#stLoadGrad)" fill-opacity=".22"/>`;
      g += `<path d="${line}" fill="none" stroke="url(#stLoadGrad)" stroke-width="1.6" stroke-linejoin="round"/>`;
      if (peak > 0) {
        const px = X(pi), py = yAt(peak);
        g += `<circle cx="${px}" cy="${py}" r="3.5" fill="#0d1117" stroke="#58a6ff" stroke-width="2"/>`;
        const lx = Math.min(geo.W - geo.R - 4, Math.max(geo.L + 30, px));
        g += `<rect x="${lx - 30}" y="${Math.max(geo.T, py - 22)}" width="60" height="15" rx="4" fill="#1f6feb"/>`;
        g += `<text x="${lx}" y="${Math.max(geo.T, py - 22) + 11}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">${fmtW(peak)}</text>`;
      }
      g += `<line id="stCur_load" x1="0" x2="0" y1="${geo.T}" y2="${geo.T + geo.ph}" stroke="#e6edf3" stroke-width="1" opacity="0"/>`;
      root.getElementById('stSvg_load').innerHTML = g;
      const kwh = sum * 24 / N / 1000;
      const info = root.getElementById('stInfo_load');
      if (info) info.textContent = `${kwh.toFixed(1)} kWh · media ${fmtW(sum / N)}`;
      const leg = root.getElementById('stLeg_load');
      const tPeak = st.start + (pi + 0.5) * (now - st.start) / N;
      if (leg) leg.innerHTML = `<span><i style="background:#58a6ff"></i>Picco <b>${fmtW(peak)}</b> alle ${hhmm(tPeak)}</span>
        <span><i style="background:#3fb950"></i>&lt; 1 kW</span><span><i style="background:#f4d03f"></i>~2,5 kW</span><span><i style="background:#f85149"></i>≥ 4 kW</span>`;
      this._stData.load = { N, L: geo.L, pw: geo.pw, rows: (i) => `<div class="tt">${hhmm(st.start + i * (now - st.start) / N)}</div><div>Consumo <b>${fmtW(b[i])}</b></div>` };
      this._bindStatHover('load');
    }

    // 3) battery, last 24 h: charge (+, blue) / discharge (−, orange) power and SOC line (right axis)
    if (root.getElementById('stBox_batt') && (this.config.battery_power || this.config.battery_soc)) {
      const N = 288, pe = this.config.battery_power, se = this.config.battery_soc;
      const p = pe ? this._bucketize(st.raw[pe], pe, st.start, now, N, { signed: true, mul: this.config.invert_battery_power ? -1 : 1 }) : new Float64Array(N);
      const soc = se ? this._bucketize(st.raw[se], se, st.start, now, N) : null;
      let mx = 100, mn = -100, chg = 0, dis = 0, sMin = 100, sMax = 0;
      for (let i = 0; i < N; i++) {
        mx = Math.max(mx, p[i]); mn = Math.min(mn, p[i]);
        if (p[i] > 0) chg += p[i]; else dis -= p[i];
        if (soc && soc[i] > 0) { sMin = Math.min(sMin, soc[i]); sMax = Math.max(sMax, soc[i]); }
      }
      const lim = Math.max(mx, -mn);
      if (soc) { geo.R = 34; geo.pw = geo.W - geo.L - geo.R; }   // room for the SOC axis on the right
      const ax = this._yAxis(-lim, lim, geo, fmtW);
      const X = (i) => +(geo.L + (i + 0.5) / N * geo.pw).toFixed(1);
      let g = ax.g + this._timeAxis(st.start, now, geo, 180);
      let up = '', dn = '';
      for (let i = 0; i < N; i++) { up += (i ? 'L' : 'M') + X(i) + ',' + ax.Y(Math.max(0, p[i])); dn += (i ? 'L' : 'M') + X(i) + ',' + ax.Y(Math.min(0, p[i])); }
      const z = ax.Y(0);
      g += `<path d="${up}L${X(N - 1)},${z}L${X(0)},${z}Z" fill="#00c8ff" fill-opacity=".35"/><path d="${up}" fill="none" stroke="#00c8ff" stroke-width="1.2"/>`;
      g += `<path d="${dn}L${X(N - 1)},${z}L${X(0)},${z}Z" fill="#f39c4b" fill-opacity=".35"/><path d="${dn}" fill="none" stroke="#f39c4b" stroke-width="1.2"/>`;
      if (soc) {
        const ys = (v) => +(geo.T + geo.ph - Math.max(0, Math.min(100, v)) / 100 * geo.ph).toFixed(1);
        let d = '', started = false;
        for (let i = 0; i < N; i++) { if (soc[i] <= 0) continue; d += (started ? 'L' : 'M') + X(i) + ',' + ys(soc[i]); started = true; }
        g += `<path d="${d}" fill="none" stroke="#e6edf3" stroke-width="1.6" stroke-linejoin="round"/>`;
        [0, 50, 100].forEach(v => { g += `<text x="${geo.W - 2}" y="${ys(v) + 3.5}" font-size="10" fill="#c9d1d9" text-anchor="end">${v}%</text>`; });
      }
      g += `<line id="stCur_batt" x1="0" x2="0" y1="${geo.T}" y2="${geo.T + geo.ph}" stroke="#e6edf3" stroke-width="1" opacity="0"/>`;
      root.getElementById('stSvg_batt').innerHTML = g;
      const kwhC = chg * 24 / N / 1000, kwhD = dis * 24 / N / 1000;
      const info = root.getElementById('stInfo_batt');
      if (info) info.textContent = soc && sMax > 0 ? `SOC min ${Math.round(sMin)}% · max ${Math.round(sMax)}%` : '';
      const leg = root.getElementById('stLeg_batt');
      if (leg) leg.innerHTML = `<span><i style="background:#00c8ff"></i>Carica <b>${kwhC.toFixed(2)} kWh</b></span><span><i style="background:#f39c4b"></i>Scarica <b>${kwhD.toFixed(2)} kWh</b></span>` + (soc ? '<span><i class="tot" style="border-top-style:solid"></i>SOC</span>' : '');
      this._stData.batt = { N, L: geo.L, pw: geo.pw, rows: (i) => `<div class="tt">${hhmm(st.start + i * (now - st.start) / N)}</div>`
        + `<div>${p[i] >= 0 ? 'Carica' : 'Scarica'} <b>${fmtW(Math.abs(p[i]))}</b></div>` + (soc ? `<div>SOC <b>${Math.round(soc[i])}%</b></div>` : '') };
      this._bindStatHover('batt');
    }

    // 4) v1.17.0 — the house over 24 h: above zero where its power comes from (solar, battery, grid),
    // below zero where the surplus goes (battery charge, export). 5-minute buckets.
    if (root.getElementById('stBox_mix')) {
      const c = this.config, N = 288;
      const need = c.consump || (c.grid_active_power && (c.battery_power || this._statsStrings().length || c.pv_total_power));
      if (!need) { msg('mix', 'Servono Consumo casa e Potenza rete'); }
      else {
        const B = (e, o) => e ? this._bucketize(st.raw[e], e, st.start, now, N, o) : new Float64Array(N);
        const strs = this._statsStrings().map(x => B(x.e));
        const pvTot = B(c.pv_total_power);
        const bat = B(c.battery_power, { signed: true, mul: c.invert_battery_power ? -1 : 1 });   // + charge, − discharge
        const grid = B(c.grid_active_power, { signed: true, mul: c.invert_grid_power ? -1 : 1 }); // + import, − export
        const load = c.consump ? B(c.consump) : null;
        const sol = new Float64Array(N), bh = new Float64Array(N), gh = new Float64Array(N), ch = new Float64Array(N), ex = new Float64Array(N), Ld = new Float64Array(N);
        let mx = 100, mn = 0;
        const tot = { sol: 0, bat: 0, grid: 0, chg: 0, exp: 0, load: 0 };
        for (let i = 0; i < N; i++) {
          const pv = Math.max(pvTot[i], strs.reduce((a, s2) => a + s2[i], 0));
          const dis = Math.max(0, -bat[i]), chg = Math.max(0, bat[i]), imp = Math.max(0, grid[i]), exp = Math.max(0, -grid[i]);
          const L = load ? load[i] : Math.max(0, pv + dis + imp - chg - exp);
          // the house takes solar first, then the battery, the rest from the grid
          sol[i] = Math.min(pv, L); const rest = L - sol[i];
          bh[i] = Math.min(dis, rest); gh[i] = Math.max(0, rest - bh[i]);
          ch[i] = chg; ex[i] = exp; Ld[i] = L;
          mx = Math.max(mx, L); mn = Math.min(mn, -(chg + exp));
          tot.sol += sol[i]; tot.bat += bh[i]; tot.grid += gh[i]; tot.chg += chg; tot.exp += exp; tot.load += L;
        }
        const ax = this._yAxis(mn, mx, geo, fmtW);
        const X = (i) => +(geo.L + (i + 0.5) / N * geo.pw).toFixed(1);
        let g = ax.g + this._timeAxis(st.start, now, geo, 180);
        // stacked band between lo(i) and hi(i)
        const band = (lo, hi, col) => {
          let top = '', bot = '';
          for (let i = 0; i < N; i++) top += (i ? 'L' : 'M') + X(i) + ',' + ax.Y(hi(i));
          for (let i = N - 1; i >= 0; i--) bot += 'L' + X(i) + ',' + ax.Y(lo(i));
          return `<path d="${top}${bot}Z" fill="${col}" fill-opacity=".55" stroke="${col}" stroke-width=".6" stroke-opacity=".9"/>`;
        };
        g += band(i => 0, i => sol[i], '#f4d03f');
        g += band(i => sol[i], i => sol[i] + bh[i], '#58a6ff');
        g += band(i => sol[i] + bh[i], i => sol[i] + bh[i] + gh[i], '#f85149');
        g += band(i => 0, i => -ch[i], '#00c8ff');
        g += band(i => -ch[i], i => -ch[i] - ex[i], '#3fb950');
        let ld = ''; for (let i = 0; i < N; i++) ld += (i ? 'L' : 'M') + X(i) + ',' + ax.Y(Ld[i]);
        g += `<path d="${ld}" fill="none" stroke="#e6edf3" stroke-width="1.1" stroke-opacity=".8"/>`;
        g += `<line x1="${geo.L}" x2="${geo.W - geo.R}" y1="${ax.Y(0)}" y2="${ax.Y(0)}" stroke="#8b949e" stroke-width="1"/>`;
        g += `<line id="stCur_mix" x1="0" x2="0" y1="${geo.T}" y2="${geo.T + geo.ph}" stroke="#e6edf3" stroke-width="1" opacity="0"/>`;
        root.getElementById('stSvg_mix').innerHTML = g;
        const k = (v) => (v * 24 / N / 1000).toFixed(2) + ' kWh';
        const info = root.getElementById('stInfo_mix');
        if (info) info.textContent = tot.load > 0 ? `autosuff. ${Math.round((tot.sol + tot.bat) / tot.load * 100)}% · casa ${k(tot.load)}` : '';
        const leg = root.getElementById('stLeg_mix');
        if (leg) leg.innerHTML = `<span><i style="background:#f4d03f"></i>Da solare <b>${k(tot.sol)}</b></span><span><i style="background:#58a6ff"></i>Da batteria <b>${k(tot.bat)}</b></span><span><i style="background:#f85149"></i>Da rete <b>${k(tot.grid)}</b></span>`
          + `<span><i style="background:#00c8ff"></i>In batteria <b>${k(tot.chg)}</b></span><span><i style="background:#3fb950"></i>Immessa <b>${k(tot.exp)}</b></span><span><i class="tot" style="border-top-style:solid"></i>Consumo</span>`;
        this._stData.mix = { N, L: geo.L, pw: geo.pw, rows: (i) => `<div class="tt">${hhmm(st.start + i * (now - st.start) / N)}</div>`
          + `<div>Consumo casa <b>${fmtW(Ld[i])}</b></div>`
          + (sol[i] > 5 ? `<div><i style="color:#f4d03f">●</i> da solare <b>${fmtW(sol[i])}</b></div>` : '')
          + (bh[i] > 5 ? `<div><i style="color:#58a6ff">●</i> da batteria <b>${fmtW(bh[i])}</b></div>` : '')
          + (gh[i] > 5 ? `<div><i style="color:#f85149">●</i> da rete <b>${fmtW(gh[i])}</b></div>` : '')
          + (ch[i] > 5 ? `<div><i style="color:#00c8ff">●</i> in batteria <b>${fmtW(ch[i])}</b></div>` : '')
          + (ex[i] > 5 ? `<div><i style="color:#3fb950">●</i> immessa <b>${fmtW(ex[i])}</b></div>` : '') };
        this._bindStatHover('mix');
      }
    }
  }



  // ── v1.9.0: camera section with ONVIF/PTZ arrows ─────────────────────
  _cameraEnabled() { return !!(this.config._show_camera && this.config.camera_entity); }
  _buildCameraHTML(esc) {
    if (!this.config._show_camera) return '';
    const c = this.config;
    if (!c.camera_entity) return '<div class="dv"></div>' + this._secHTML('cam', this._secTitle('cam', esc(c.camera_title || 'Videocamera')), '<div class="st-info">Scegli la videocamera nell’editor (sezione Videocamera).</div>');
    const onvif = !!c.ptz_camera;   // native onvif.ptz: no per-arrow entities needed
    const arrow = (dir, key, path) => (c[key] || (onvif && key !== 'ptz_home') || (onvif && key === 'ptz_home' && c.ptz_home_preset)) ? `<button class="pz ${dir}" data-ptz="${key}" title="${{ ptz_up: 'Su', ptz_down: 'Giù', ptz_left: 'Sinistra', ptz_right: 'Destra', ptz_home: 'Posizione iniziale' }[key]}">
        <svg viewBox="0 0 24 24" width="18" height="18"><path d="${path}" fill="currentColor"/></svg></button>` : '';
    const pad = (onvif || c.ptz_up || c.ptz_down || c.ptz_left || c.ptz_right || c.ptz_home) ? `<div class="ptz">
        ${arrow('up', 'ptz_up', 'M7.4 15.4 12 10.8l4.6 4.6L18 14l-6-6-6 6z')}
        ${arrow('down', 'ptz_down', 'M7.4 8.6 12 13.2l4.6-4.6L18 10l-6 6-6-6z')}
        ${arrow('left', 'ptz_left', 'M15.4 16.6 10.8 12l4.6-4.6L14 6l-6 6 6 6z')}
        ${arrow('right', 'ptz_right', 'M8.6 16.6 13.2 12 8.6 7.4 10 6l6 6-6 6z')}
        ${c.ptz_home || (onvif && c.ptz_home_preset) ? arrow('home', 'ptz_home', 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z') : '<span class="pz home dot"></span>'}
      </div>` : '';
    return '<div class="dv"></div>' + this._secHTML('cam', this._secTitle('cam', esc(c.camera_title || 'Videocamera')), `
      <div class="cam" id="camBox">
        <div class="cam-v" id="camView"></div>
        <div class="cam-off" id="camOff">Videocamera non disponibile</div>
        ${pad}
      </div>`);
  }

  _bindCamera() {
    if (!this._cameraEnabled()) return;
    const root = this.shadowRoot;
    root.querySelectorAll('.pz[data-ptz]').forEach(btn => {
      let timer = null;
      const fire = () => this._ptz(btn.dataset.ptz);
      const stop = () => { if (timer) { clearInterval(timer); timer = null; } btn.classList.remove('on'); };
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault(); e.stopPropagation();
        btn.classList.add('on'); fire();
        if (btn.dataset.ptz !== 'ptz_home') timer = setInterval(fire, 450);   // hold = keep moving
      });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, stop));
      btn.addEventListener('contextmenu', e => e.preventDefault());
    });
    this._camEl = null; this._camToken = null;
    this._updateCamera();
  }

  _ptz(key) {
    if (!this._hass) return;
    const c = this.config;
    if (c.ptz_camera && !(key === 'ptz_home' && c.ptz_home && !c.ptz_home_preset)) {
      // ONVIF integration: onvif.ptz on the PTZ camera entity (same as a picture-glance call-service)
      const data = { entity_id: c.ptz_camera };
      if (key === 'ptz_home') { data.move_mode = 'GotoPreset'; data.preset = String(c.ptz_home_preset); }
      else {
        Object.assign(data, { ptz_left: { pan: 'LEFT' }, ptz_right: { pan: 'RIGHT' }, ptz_up: { tilt: 'UP' }, ptz_down: { tilt: 'DOWN' } }[key]);
        data.speed = Number(c.ptz_speed) || 1;
        data.distance = Number(c.ptz_distance) || 0.3;
        data.move_mode = c.ptz_move_mode || 'ContinuousMove';
      }
      this._hass.callService('onvif', 'ptz', data);
      return;
    }
    const eid = c[key];
    if (!eid) return;
    const domain = eid.split('.')[0];
    const service = (domain === 'button' || domain === 'input_button') ? 'press' : domain === 'automation' ? 'trigger' : 'turn_on';
    this._hass.callService(domain, service, { entity_id: eid });
  }

  _stopCamera() {
    const view = this.shadowRoot && this.shadowRoot.getElementById('camView');
    if (view && this._camEl) { view.innerHTML = ''; }
    this._camEl = null; this._camToken = null;
  }
  _updateCamera() {
    if (!this._cameraEnabled() || !this._hass) return;
    const root = this.shadowRoot;
    const view = root.getElementById('camView'), off = root.getElementById('camOff');
    if (!view) return;
    // perf: no stream while the section is closed / its tab is not selected / the card is not visible
    if (this._paused || view.offsetParent === null) { this._stopCamera(); return; }
    const eid = this.config.camera_entity;
    const st = this._hass.states[eid];
    const ok = st && st.state !== 'unavailable';
    if (off) off.style.display = ok ? 'none' : 'flex';
    if (!ok) return;
    const snapshot = this.config.camera_mode === 'snapshot';
    if (!snapshot && customElements.get('ha-camera-stream')) {
      // Home Assistant's own player (HLS / WebRTC / MJPEG, whatever the camera supports)
      if (!this._camEl || this._camEl.tagName !== 'HA-CAMERA-STREAM') {
        view.innerHTML = '';
        this._camEl = document.createElement('ha-camera-stream');
        this._camEl.muted = true;
        this._camEl.controls = false;
        this._camEl.allowExoPlayer = true;
        view.appendChild(this._camEl);
      }
      this._camEl.hass = this._hass;
      if (this._camEl.stateObj !== st) this._camEl.stateObj = st;
      return;
    }
    // fallback: MJPEG proxy stream, or a snapshot refreshed every 10 s
    const token = st.attributes && st.attributes.access_token;
    if (!this._camEl || this._camEl.tagName !== 'IMG') {
      view.innerHTML = '';
      this._camEl = document.createElement('img');
      this._camEl.alt = '';
      this._camEl.addEventListener('error', () => { this._camToken = null; setTimeout(() => this._updateCamera(), 3000); });
      view.appendChild(this._camEl);
    }
    const now = Date.now();
    if (snapshot) {
      if (!this._camSnapAt || now - this._camSnapAt > 10000 || token !== this._camToken) {
        this._camSnapAt = now; this._camToken = token;
        this._camEl.src = `/api/camera_proxy/${eid}?token=${token}&t=${now}`;
      }
    } else if (token !== this._camToken && (!this._camEl.complete || this._camEl.naturalWidth === 0 || !this._camToken)) {
      this._camToken = token;
      this._camEl.src = `/api/camera_proxy_stream/${eid}?token=${token}`;
    }
  }

  // ── v1.9.0: night sky + weather animations (sky area y < 100) ─────────
  _buildSkySVG() {
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const f = (v) => v.toFixed(1);
    // stars: twinkling dots, a few brighter four-point stars, one shooting star
    let stars = '';
    for (let i = 0; i < 46; i++) {
      const x = -10 + rnd() * 525, y = 4 + rnd() * 84, r = 0.5 + rnd() * 1.1;
      const d = (1.6 + rnd() * 3.4).toFixed(2), b = (rnd() * 4).toFixed(2), lo = (0.15 + rnd() * 0.3).toFixed(2);
      stars += `<circle cx="${f(x)}" cy="${f(y)}" r="${r.toFixed(2)}" fill="#fff"><animate attributeName="opacity" values="${lo};1;${lo}" dur="${d}s" begin="-${b}s" repeatCount="indefinite"/></circle>`;
    }
    for (let i = 0; i < 5; i++) {
      const x = 10 + rnd() * 490, y = 8 + rnd() * 60, k = 2.6 + rnd() * 1.6;
      stars += `<path d="M${f(x)},${f(y - k)} L${f(x + k * .25)},${f(y - k * .25)} L${f(x + k)},${f(y)} L${f(x + k * .25)},${f(y + k * .25)} L${f(x)},${f(y + k)} L${f(x - k * .25)},${f(y + k * .25)} L${f(x - k)},${f(y)} L${f(x - k * .25)},${f(y - k * .25)} Z" fill="#dbe7ff">
        <animate attributeName="opacity" values=".35;1;.35" dur="${(2.5 + rnd() * 2).toFixed(2)}s" begin="-${(rnd() * 3).toFixed(2)}s" repeatCount="indefinite"/></path>`;
    }
    stars += `<line x1="0" y1="0" x2="34" y2="12" stroke="url(#shootGrad)" stroke-width="1.6" stroke-linecap="round" opacity="0">
      <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;.86;.88;.94;1" dur="11s" repeatCount="indefinite"/>
      <animateTransform attributeName="transform" type="translate" values="40,6;40,6;150,46;150,46" keyTimes="0;.86;.94;1" dur="11s" repeatCount="indefinite"/></line>`;
    // clouds
    const cloud = (cls, x, y, sc, dur, begin, fill) => `<g class="${cls}" opacity="0"><g>
      <animateTransform attributeName="transform" type="translate" from="-170 0" to="560 0" dur="${dur}s" begin="-${begin}s" repeatCount="indefinite"/>
      <path transform="translate(${x},${y}) scale(${sc})" d="M10,30 a14,14 0 0 1 4,-27 a19,19 0 0 1 34,-2 a15,15 0 0 1 20,15 a11,11 0 0 1 -2,22 H12 a10,10 0 0 1 -2,-8 Z" fill="${fill}"/></g></g>`;
    let clouds = '';
    [[0, 8, 1.1, 70, 5], [0, 32, .8, 55, 30], [0, 0, 1.35, 90, 60], [0, 24, 1, 62, 45]].forEach(([x, y, sc, d, b], i) => {
      clouds += cloud('wxCloud c' + i, x, y, sc, d, b, 'url(#cloudGrad)');
    });
    // rain, snow, fog, wind, lightning
    let rain = '';
    for (let i = 0; i < 42; i++) {
      const x = -10 + rnd() * 530, d = (0.55 + rnd() * 0.35).toFixed(2), b = (rnd() * 1).toFixed(2);
      rain += `<line class="${i < 22 ? 'rl' : 'rh'}" x1="${f(x)}" y1="0" x2="${f(x - 3)}" y2="10" stroke="#8ec5ff" stroke-width="1.1" stroke-linecap="round" opacity=".7">
        <animateTransform attributeName="transform" type="translate" from="0 20" to="-14 104" dur="${d}s" begin="-${b}s" repeatCount="indefinite"/></line>`;
    }
    let snow = '';
    for (let i = 0; i < 34; i++) {
      const x = -10 + rnd() * 530, d = (3 + rnd() * 3).toFixed(2), b = (rnd() * 5).toFixed(2), r = (1 + rnd() * 1.3).toFixed(2);
      snow += `<circle cx="${f(x)}" cy="0" r="${r}" fill="#fff" opacity=".85">
        <animateTransform attributeName="transform" type="translate" values="0 10;6 40;-4 70;3 104" dur="${d}s" begin="-${b}s" repeatCount="indefinite"/></circle>`;
    }
    let fog = '';
    [[22, 26, 0], [48, 38, 9], [72, 30, 4]].forEach(([y, d, b]) => {
      fog += `<rect x="-200" y="${y}" width="520" height="10" rx="5" fill="#c9d1d9" opacity=".16">
        <animateTransform attributeName="transform" type="translate" values="0 0;220 0;0 0" dur="${d}s" begin="-${b}s" repeatCount="indefinite"/></rect>`;
    });
    let wind = '';
    for (let i = 0; i < 9; i++) {
      const y = 10 + rnd() * 75, d = (1.6 + rnd() * 1.4).toFixed(2), b = (rnd() * 2).toFixed(2), w = 30 + rnd() * 50;
      wind += `<path d="M0,${f(y)} q${f(w / 2)},-5 ${f(w)},0" fill="none" stroke="#c9d1d9" stroke-width="1" stroke-linecap="round" opacity=".45">
        <animateTransform attributeName="transform" type="translate" from="-90 0" to="560 0" dur="${d}s" begin="-${b}s" repeatCount="indefinite"/></path>`;
    }
    const bolt = `<path d="M300,6 L286,40 L298,40 L284,78 L312,32 L300,32 L312,6 Z" fill="#fff6c2" opacity="0">
        <animate attributeName="opacity" values="0;0;1;0;1;0;0" keyTimes="0;.7;.72;.74;.76;.8;1" dur="5s" repeatCount="indefinite"/></path>
      <rect x="-16" y="0" width="536" height="100" fill="#fff" opacity="0">
        <animate attributeName="opacity" values="0;0;.22;0;.15;0;0" keyTimes="0;.7;.72;.74;.76;.8;1" dur="5s" repeatCount="indefinite"/></rect>`;
    // perf: the layers are only put in the DOM when they are needed (see _updateSky) — SMIL
    // animations keep running even inside hidden groups, so hidden layers used to cost a lot
    const lite = this._lite();
    const strip = (h) => lite ? h.replace(/<animate(Transform)?\b[^>]*\/>|<animate(Transform)?\b[^>]*>[\s\S]*?<\/animate(Transform)?>/g, '') : h;
    this._skyParts = { skyStars: strip(stars), wxFog: lite ? '' : fog, wxClouds: strip(clouds), wxRain: lite ? '' : rain, wxSnow: lite ? '' : snow, wxWind: lite ? '' : wind, wxBolt: lite ? '' : bolt };
    if (lite) {
      // light mode: clouds parked at fixed spots instead of drifting
      this._skyParts.wxClouds = this._skyParts.wxClouds.replace(/<g class="wxCloud c(\d)" opacity="0"><g>/g, (m, i) => `<g class="wxCloud c${i}" opacity="0"><g transform="translate(${[40, 300, 150, 420][i]} 0)">`);
    }
    return `<g clip-path="url(#skyClip)">
      <g id="skyStars" opacity="0" style="transition:opacity 2s"></g>
      <g id="wxFog"></g>
      <g id="wxClouds"></g>
      <g id="wxRain"></g>
      <g id="wxSnow"></g>
      <g id="wxWind"></g>
      <g id="wxBolt"></g>
    </g>`;
  }

  // Map the weather entity state to the sky layers
  _updateSky(sun) {
    const root = this.shadowRoot;
    const g = (id) => root.getElementById(id);
    if (!g('skyStars')) return;
    const wxRaw = this._strVal(this.config.weather_entity);
    const wx = wxRaw && wxRaw !== 'unavailable' && wxRaw !== 'unknown' ? wxRaw : '';
    const cloudy = { 'partlycloudy': 2, 'cloudy': 4, 'rainy': 4, 'pouring': 4, 'snowy': 3, 'snowy-rainy': 4, 'lightning': 4, 'lightning-rainy': 4, 'hail': 4, 'fog': 2, 'windy': 1, 'windy-variant': 3, 'exceptional': 3 };
    const nClouds = cloudy[wx] || 0;
    const dark = /rain|pouring|lightning|hail|snowy-rainy/.test(wx);
    // perf: fill a layer only while it is needed, empty it otherwise
    const parts = this._skyParts || {};
    const show = (id, on) => {
      const e = g(id); if (!e) return;
      const has = e.childElementCount > 0;
      if (on && !has && parts[id]) { e.innerHTML = parts[id]; this._smilToWaapi(e); }
      else if (!on && has) e.innerHTML = '';
    };
    // stars: at night, hidden (or faint) when the sky is overcast
    const starOp = !sun.night ? 0 : nClouds >= 4 ? 0.12 : nClouds >= 2 ? 0.55 : 1;
    show('skyStars', starOp > 0);
    show('wxClouds', nClouds > 0);
    g('skyStars').setAttribute('opacity', String(starOp));
    root.querySelectorAll('.wxCloud').forEach((c, i) => {
      c.setAttribute('opacity', i < nClouds ? (dark ? '.95' : sun.night ? '.55' : '.8') : '0');
    });
    const cg = g('cloudGradTop'), cb = g('cloudGradBot');
    if (cg && cb) {
      cg.setAttribute('stop-color', dark ? '#5b6573' : sun.night ? '#3a4352' : '#e6edf3');
      cb.setAttribute('stop-color', dark ? '#2d333b' : sun.night ? '#1f2630' : '#9aa7b8');
    }
    show('wxRain', /rain|pouring|hail/.test(wx) || wx === 'lightning-rainy');
    root.querySelectorAll('#wxRain .rh').forEach(e => e.style.display = (wx === 'pouring' || wx === 'hail') ? '' : 'none');
    show('wxSnow', /snow|hail/.test(wx));
    show('wxFog', wx === 'fog');
    show('wxWind', /windy/.test(wx));
    show('wxBolt', /lightning/.test(wx));
    // the sun is dimmed behind clouds
    const sunG = g('arcSunGroup');
    if (sunG && !sun.night) sunG.setAttribute('opacity', nClouds >= 4 ? '.45' : nClouds >= 2 ? '.75' : '1');
  }


  // ── v1.14.0: "Ricarica EV" — charging control for an OCPP wallbox ───────────
  _evcEnabled() { return !!this.config._show_evc; }
  _evcPowerId() { return this.config.evc_power || this.config.charger_power || ''; }
  _evcSocId() { return this.config.evc_soc || this.config.charger_soc || ''; }
  // OCPP connector status → Italian label + colour
  static get EVC_STATUS() {
    return {
      available: ['Scollegata', '#8b949e'], preparing: ['Collegata', '#f4d03f'], charging: ['In carica', '#3fb950'],
      suspendedev: ['In pausa dall’auto', '#f39c4b'], suspendedevse: ['In pausa dalla wallbox', '#f39c4b'],
      finishing: ['Completata', '#58a6ff'], reserved: ['Riservata', '#a78bfa'], unavailable: ['Non disponibile', '#6e7681'],
      faulted: ['Errore', '#f85149'],
    };
  }
  // continuous SOC colour ramp: red → orange → amber → lime → green → aqua
  static get EVC_RAMP() { return [[0, [255, 59, 48]], [10, [255, 84, 48]], [25, [255, 150, 40]], [45, [255, 206, 58]], [62, [190, 230, 74]], [80, [64, 220, 112]], [100, [44, 224, 200]]]; }
  _evcRampRGB(soc) {
    const R = FFlowCard.EVC_RAMP, v = Math.max(0, Math.min(100, soc));
    for (let i = 1; i < R.length; i++) {
      if (v <= R[i][0]) {
        const [a, ca] = R[i - 1], [b, cb] = R[i], t = (v - a) / (b - a || 1);
        return ca.map((x, k) => Math.round(x + (cb[k] - x) * t));
      }
    }
    return R[R.length - 1][1];
  }
  _evcRamp(soc) { const c = this._evcRampRGB(soc); return `rgb(${c[0]},${c[1]},${c[2]})`; }
  _evcSocColor(soc) { return soc === null ? '#6e7681' : this._evcRamp(soc); }

  _buildEvcHTML(esc) {
    if (!this._evcEnabled()) return '';
    const c = this.config;
    const k = (id, l, u) => `<div class="ek"><div class="v" id="${id}">--<small>${u}</small></div><div class="l">${l}</div></div>`;
    const tog = (id, ico, t, sub) => `<div class="etog" id="${id}"><div><div class="et">${ico} ${t}</div><div class="es">${sub}</div></div><span class="esw"></span></div>`;
    const body = `
      <div class="evh" id="evcHero">
        <div class="evh-top">
          <div><div class="evst" id="evcState">● --</div><div class="evsub" id="evcSub">${esc(c.evc_car_name || '')}</div></div>
          <div class="evsoc"><span id="evcBolt">⚡</span><span id="evcSoc">--</span><small>%</small></div>
        </div>
        <div class="evbar" id="evcBub"></div>
        <div class="ekpi">
          ${k('evcPow', 'Potenza', 'kW')}${k('evcCur', 'Corrente', 'A')}${k('evcTime', 'Sessione', 'h')}${k('evcEta', 'A 100%', 'h')}
          ${k('evcEnergy', 'Energia sess.', 'kWh')}${k('evcKm', 'Autonomia', 'km')}${k('evcVolt', 'Tensione', 'V')}${k('evcTemp', 'Temp. box', '°C')}
        </div>
      </div>
      ${c.evc_charge_switch ? `<div class="esec"><div class="est"><span>Comando ricarica</span></div>
        <div class="ecmd">
          <button class="ebtn" id="evcBtn"><svg class="ering" viewBox="0 0 96 96"><circle cx="48" cy="48" r="45" fill="none" stroke="#21262d" stroke-width="3"/>
            <circle id="evcRing" cx="48" cy="48" r="45" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-dasharray="0 283" transform="rotate(-90 48 48)"/></svg>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v9"/><path d="M6.3 7.3a8 8 0 1 0 11.4 0"/></svg>
            <span id="evcBtnTxt">--</span></button>
          <div class="ecmdtxt">${c.evc_availability ? '<div class="eavail na" id="evcAvail">--</div>' : ''}<div id="evcCmdHint">Tieni premuto 1 s, poi conferma. La card manda <b>un solo comando</b> e blocca il pulsante finché la wallbox non risponde.</div>
            <div class="elock" id="evcLock" style="display:none"></div></div>
        </div></div>` : ''}
      ${(c.evc_pv_auto || c.evc_pause_enabled || c.evc_share) ? `<div class="esec"><div class="est"><span>Modalità di ricarica</span></div>
        ${c.evc_pv_auto ? tog('evcPv', '☀️', 'Carica intelligente FV', 'La corrente segue la produzione fotovoltaica') : ''}
        ${c.evc_pause_enabled ? tog('evcPause', '⏸', 'Pausa sotto 6 A', 'Se il fotovoltaico non basta per 6 A, la carica va in pausa') : ''}
        ${c.evc_share ? `<div class="eshare"><div class="eshr"><span>🔀 Ripartizione surplus</span><b id="evcShareTxt">--</b></div>
          <div class="esplit"><div id="evcShareHome"></div><div id="evcShareCar"></div></div>
          <input type="range" id="evcShare" class="erange">
          <div class="eshl"><span>🚗 tutto all’auto</span><span>tutto alla casa 🏠</span></div>
          <div class="es">Quota del surplus che va all’accumulo di casa: 0% = tutto all’auto, 100% = tutto alla batteria di casa</div></div>` : ''}
      </div>` : ''}
      ${(c.evc_max_current || c.evc_limit) ? `<div class="esec"><div class="est"><span>Corrente massima</span><span class="eunit" id="evcUnit"><span data-u="A">A</span><span data-u="W">W</span></span></div>
        ${c.evc_limit ? `<div class="esub">Limite massimo</div>
        <div class="ecur"><div class="ebig" id="evcLimVal">--</div><div class="es" id="evcLimInfo" style="text-align:right"></div></div>
        <input type="range" id="evcLimRange" class="erange elim">
        <div class="es">Tetto per la carica intelligente FV e per la regolazione a mano: sempre modificabile.</div>` : ''}
        ${c.evc_max_current ? `${c.evc_limit ? '<div class="esub" style="margin-top:12px">Corrente alla wallbox</div>' : ''}
        <div class="ecur"><div class="ebig" id="evcCurVal">--</div><div class="es" id="evcCurInfo" style="text-align:right"></div></div>
        <input type="range" id="evcCurRange" class="erange">
        <div class="es" id="evcCurNote">Il valore viene inviato quando lasci il cursore.</div>` : ''}</div>` : ''}
      ${this._evcPowerId() ? `<div class="esec"><div class="est"><span id="evcChartTitle">Sessione</span><span id="evcChartInfo"></span></div>
        <svg id="evcChart" viewBox="0 0 480 130" style="width:100%;display:block"></svg>
        <div class="echips" id="evcChips"></div></div>
      <div class="esec"><div class="est"><span>Ultime ricariche</span><span>7 giorni</span></div><div class="ehist" id="evcHist"><div class="es">Caricamento…</div></div></div>` : ''}
      <div class="esec"><div class="est"><span>Wallbox</span></div>
        <div class="echips" id="evcInfo"></div>
        ${(c.evc_unlock || c.evc_reset) ? `<div class="eacts">
          ${c.evc_unlock ? '<button class="eact" id="evcUnlock">🔓 Sblocca cavo</button>' : ''}
          ${c.evc_reset ? '<button class="eact" id="evcReset">↻ Riavvia wallbox</button>' : ''}
          <span class="es">tieni premuto 1 s</span></div>` : ''}
      </div>
      <div class="gmodal" id="evcModal"><div class="gbox"><div class="gtitle" id="evcModalTitle">Ricarica EV</div>
        <div class="gtext" id="evcModalText"></div><div class="gbtns"><button id="evcNo">Annulla</button><button id="evcOk" class="ok">Procedi</button></div></div></div>`;
    return '<div class="dv"></div>' + this._secHTML('evc', this._secTitle('evc', 'Ricarica EV'), body);
  }

  _evcSt(eid) { const s = eid && this._hass && this._hass.states[eid]; return s && s.state !== 'unavailable' && s.state !== 'unknown' ? s : null; }
  _evcSvc(eid, service, data = {}) {
    if (!eid || !this._hass) return Promise.resolve();
    return this._hass.callService(eid.split('.')[0], service, { entity_id: eid, ...data });
  }
  // hold-to-arm helper shared by the charge button and the wallbox actions
  _evcHold(el, onArmed, ms = 1000) {
    if (!el) return;
    let timer = null;
    el.style.touchAction = 'none';
    const start = (ev) => {
      if (ev.button > 0 || el.disabled) return;
      el.classList.add('holding');
      timer = setTimeout(() => { timer = null; this._holdAt = Date.now(); el.classList.remove('holding'); onArmed(); }, ms);
    };
    const cancel = () => { if (timer) { clearTimeout(timer); timer = null; } el.classList.remove('holding'); };
    el.addEventListener('pointerdown', start);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(e => el.addEventListener(e, cancel));
    el.addEventListener('contextmenu', e => e.preventDefault());
  }
  _evcConfirm(title, text, mode, onOk) {
    const root = this.shadowRoot, m = root.getElementById('evcModal');
    if (!m) return;
    root.getElementById('evcModalTitle').textContent = title;
    root.getElementById('evcModalText').textContent = text;
    m.dataset.mode = mode;
    this._showModal(m);
    root.getElementById('evcOk').onclick = () => { m.style.display = 'none'; onOk(); };
    root.getElementById('evcNo').onclick = () => { m.style.display = 'none'; };
  }

  _bindEvc() {
    if (!this._evcEnabled()) return;
    const root = this.shadowRoot, c = this.config;
    // charge start / stop: one command, then locked until the wallbox confirms
    this._evcHold(root.getElementById('evcBtn'), () => {
      const sw = this._evcSt(c.evc_charge_switch);
      if (!sw || this._evcPending || this._evcUnavailable) return;
      const start = sw.state !== 'on';
      this._evcConfirm(start ? 'Avvio ricarica' : 'Stop ricarica',
        start ? 'Vuoi avviare la ricarica dell’auto? Il comando verrà inviato una sola volta alla wallbox.'
              : 'Vuoi fermare la ricarica dell’auto? Il comando verrà inviato una sola volta alla wallbox.',
        start ? 'ems' : 'off', () => {
          const target = start ? 'on' : 'off';
          this._evcPending = { target, since: Date.now(), okSince: 0, failed: false };
          this._evcSvc(c.evc_charge_switch, start ? 'turn_on' : 'turn_off').catch(() => { this._evcPending = { ...this._evcPending, failed: true }; });
          this._evcTick();
        });
    });
    const act = (id, eid, title, text) => this._evcHold(root.getElementById(id), () => {
      if (!eid || (this._evcActLock && this._evcActLock[id] > Date.now())) return;
      this._evcConfirm(title, text, 'off', () => {
        this._evcActLock = { ...(this._evcActLock || {}), [id]: Date.now() + 15000 };
        const dom = eid.split('.')[0];
        this._evcSvc(eid, dom === 'button' || dom === 'input_button' ? 'press' : 'turn_on');
        this._updateEvc();
        setTimeout(() => this._updateEvc(), 15100);
      });
    });
    act('evcUnlock', c.evc_unlock, 'Sblocca cavo', 'Vuoi sbloccare il connettore della wallbox?');
    act('evcReset', c.evc_reset, 'Riavvio wallbox', 'Vuoi riavviare la wallbox? La ricarica in corso si interromperà.');
    // toggles: one tap = one toggle, then a short lock against repeated taps
    [['evcPv', c.evc_pv_auto], ['evcPause', c.evc_pause_enabled]].forEach(([id, eid]) => {
      const el = root.getElementById(id); if (!el || !eid) return;
      el.addEventListener('click', () => {
        if (el.classList.contains('busy')) return;
        el.classList.add('busy');
        const s = this._evcSt(eid);
        this._evcSvc(eid, s && s.state === 'on' ? 'turn_off' : 'turn_on');
        setTimeout(() => el.classList.remove('busy'), 1500);
      });
    });
    // sliders: value sent only on release
    const share = root.getElementById('evcShare');
    if (share) {
      share.addEventListener('input', () => this._evcShareView(Number(share.value)));
      share.addEventListener('change', () => { this._evcShareSent = { v: Number(share.value), at: Date.now() }; this._evcSvc(c.evc_share, 'set_value', { value: Number(share.value) }); });
    }
    const cr = root.getElementById('evcCurRange');
    if (cr) {
      cr.addEventListener('input', () => { this._evcCurDrag = true; this._evcCurView(Number(cr.value)); });
      cr.addEventListener('change', () => { this._evcCurDrag = false; this._evcCurSent = { v: Number(cr.value), at: Date.now() }; this._evcSvc(c.evc_max_current, 'set_value', { value: Number(cr.value) }); });
    }
    const lr = root.getElementById('evcLimRange');
    if (lr) {
      lr.addEventListener('input', () => { this._evcLimDrag = true; this._evcAmpView('evcLimVal', Number(lr.value)); });
      lr.addEventListener('change', () => { this._evcLimDrag = false; this._evcLimSent = { v: Number(lr.value), at: Date.now() }; this._evcSvc(c.evc_limit, 'set_value', { value: Number(lr.value) }); this._updateEvc(); });
    }
    const unit = root.getElementById('evcUnit');
    if (unit) unit.querySelectorAll('[data-u]').forEach(u => u.addEventListener('click', () => { this._lsSet('evcUnit', u.dataset.u); this._updateEvc(); }));
    this._evcBubbleSoc = null; this._evcIntroDue = true; this._evcB = null; if (this._evcLoop) { cancelAnimationFrame(this._evcLoop); this._evcLoop = null; }
    this._updateEvc();
  }
  // re-check the pending command when nothing else triggers an update
  _evcTick() {
    if (this._evcTickT) clearTimeout(this._evcTickT);
    this._updateEvc();
    if (this._evcPending) this._evcTickT = setTimeout(() => this._evcTick(), 1000);
  }

  _evcVolt() { const v = this._val(this.config.evc_voltage); return v && v > 50 ? v : 230; }
  _evcAtoW(a) { return a * this._evcVolt() * (Number(this.config.evc_phases) || 1); }
  // v1.18.1: open a confirmation popup centred in the part of the card that is on screen (it used to
  // sit 70 px from the top of the card, often out of view on a long card or high on the page)
  _showModal(m) {
    if (!m) return;
    m.style.display = 'flex';
    m.style.alignItems = 'flex-start';
    try {
      const r = m.getBoundingClientRect(), box = m.firstElementChild;
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const top = Math.max(r.top, 0), bottom = Math.min(r.bottom, vh);
      const bh = box ? box.offsetHeight : 0;
      let pad = (top - r.top) + Math.max(8, ((bottom - top) - bh) / 2);
      pad = Math.max(8, Math.min(pad, r.height - bh - 8));   // keep the box inside the card
      m.style.paddingTop = Math.round(pad) + 'px';
    } catch (e) { m.style.paddingTop = '70px'; }
  }
  // a user colour is put in style/SVG attributes: accept only #hex, rgb()/hsl() with numbers, or a colour name
  static _safeColor(c, fallback) {
    const v = String(c == null ? '' : c).trim();
    return /^(#[0-9a-f]{3,8}|(rgb|hsl)a?\([0-9.,%\s]+\)|var\(--[a-z0-9-]+\)|[a-z]{3,20})$/i.test(v) ? v : fallback;
  }
  // write only when the value changes: re-setting the same text still invalidates style/layout
  static _setH(el, h) { if (el && el._ffcH !== (h = String(h))) { el._ffcH = h; el.innerHTML = h; } }
  static _setT(el, t) { if (el && el._ffcT !== (t = String(t))) { el._ffcT = t; el.textContent = t; } }
  _evcShareView(v) {
    const root = this.shadowRoot;
    const set = (id, t) => { const e = root.getElementById(id); if (e) FFlowCard._setT(e, t); };
    // the entity is the share for the home battery: 0% = all the surplus to the car
    const mn = Number(this._evcShareMin) || 0, mx = Number(this._evcShareMax) || 100;
    const home = Math.max(0, Math.min(100, (v - mn) / ((mx - mn) || 100) * 100));
    set('evcShareTxt', `${Math.round(home)}% casa · ${Math.round(100 - home)}% auto`);
    const a = root.getElementById('evcShareCar'), b = root.getElementById('evcShareHome');
    if (b) b.style.width = home + '%'; if (a) a.style.width = (100 - home) + '%';
  }
  _evcCurView(a) { this._evcAmpView('evcCurVal', a); }
  _evcAmpView(id, a) {
    const root = this.shadowRoot, el = root.getElementById(id);
    if (!el) return;
    a = Number(a); if (!isFinite(a)) a = 0;
    const w = this._evcAtoW(a), unitW = this._lsGet('evcUnit') === 'W';
    const fw = w >= 1000 ? (w / 1000).toFixed(2) + ' kW' : Math.round(w) + ' W';
    FFlowCard._setH(el, unitW ? `${fw.replace(/ (k?W)/, '<small>$1</small>')} <span>≈ ${a} A</span>` : `${a}<small>A</small> <span>≈ ${fw}</span>`);
  }

  _evcSessionSecs(st) {
    if (!st) return null;
    const v = String(st.state), u = (st.attributes && st.attributes.unit_of_measurement) || '';
    if (/^\d+:\d{1,2}(:\d{1,2})?$/.test(v)) { const p = v.split(':').map(Number); return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 3600 + p[1] * 60; }
    const n = parseFloat(v); if (!isFinite(n)) return null;
    return u === 'h' ? n * 3600 : u === 'min' ? n * 60 : u === 'd' ? n * 86400 : n;
  }
  _evcFmtDur(sec) { if (sec === null || !isFinite(sec)) return '--'; const h = Math.floor(sec / 3600), m = Math.round((sec % 3600) / 60); return h + ':' + String(m).padStart(2, '0'); }

  // EV bar "liquid in glass": a <canvas> liquid fills the tube up to the SOC with a gently moving
  // front; inside, cloudy light swirls drift and fine bubbles rise, faster while the car charges
  // (with the charging power), calm when it does not draw. The glass reflection is a static CSS layer.
  // ~30 fps, slower on weak devices; stopped while hidden/paused; a still frame in light mode.
  _evcBubbles(soc) {
    const box = this.shadowRoot.getElementById('evcBub');
    if (!box) return;
    // width from a ResizeObserver (no forced layout on every update); 0 while the tab is hidden
    if (!this._evcRO || this._evcROel !== box) {
      if (this._evcRO) this._evcRO.disconnect();
      this._evcROel = box; this._evcBarW = box.clientWidth;
      if (window.ResizeObserver) {
        this._evcRO = new ResizeObserver(([en]) => {
          const w = Math.round(en.contentRect.width);
          if (w !== this._evcBarW) { this._evcBarW = w; if (w) { this._evcIntroDue = this._evcIntroDue || !this._evcBubbleSoc; this._updateEvc(); } }
        });
        this._evcRO.observe(box);
      }
    }
    const W = Math.round(this._evcBarW || 0), H = 40;
    if (!W) { this._evcBubbleSoc = null; return; }        // hidden: draw when shown
    const s = soc === null ? 0 : Math.max(0, Math.min(100, soc));
    const b = this._evcB || (this._evcB = { fill: 0, target: 0, parts: [], sprites: null, spriteKey: '' });
    const dpr = Math.min(2, window.devicePixelRatio || 1), key = W + '|' + dpr;
    let cv = box.querySelector('canvas');
    if (!cv || this._evcBubbleSoc !== key) {
      this._evcBubbleSoc = key;
      if (!cv) { box.innerHTML = '<canvas></canvas>'; cv = box.firstChild; }
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
      b.W = W; b.H = H; b.dpr = dpr; b.ctx = cv.getContext('2d');
      b.blobs = Array.from({ length: Math.max(10, Math.round(W / 17)) }, () => ({ x: Math.random() * W, y: Math.random() * H,
        r: 8 + Math.random() * 16, vx: (Math.random() - 0.5) * 14, vy: (Math.random() - 0.5) * 6, a: 0.08 + Math.random() * 0.14 }));
      b.fizz = Array.from({ length: Math.min(160, Math.round(W * 0.27)) }, () => ({ x: Math.random() * W, y: Math.random() * H,
        v: 8 + Math.random() * 20, r: 0.4 + Math.random() * 0.9, ph: Math.random() * 6.28 }));
      // soft white swirl sprite, drawn scaled for every cloud
      const sp = document.createElement('canvas'), R = 32; sp.width = sp.height = R * 2;
      const sg = sp.getContext('2d'), gr = sg.createRadialGradient(R, R, 0, R, R, R);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      sg.fillStyle = gr; sg.fillRect(0, 0, R * 2, R * 2); b.swirl = sp;
    }
    b.target = s; if (this._evcBoilLvl != null) b.boil = this._evcBoilLvl;
    if (this._evcIntroDue && !this._lite() && !this._paused && soc !== null) { this._evcIntroDue = false; b.fill = 0; b.t0 = performance.now(); b.from = 0; b.intro = true; }
    else if (!b.intro && Math.abs(b.fill - s) > 0.05) { b.t0 = performance.now(); b.from = b.fill; }
    this._evcIntroDue = false;
    this._evcKick();
  }
  _evcSprites(b, v) {
    const key = Math.round(v) + '';
    if (b.spriteKey === key) return;
    b.spriteKey = key; b.glowKey = null;
    b.cols = [this._evcRampRGB(v), this._evcRampRGB(Math.max(0, v - 10))];
  }
  _evcKick() {
    if (this._evcLoop || !this._evcB) return;
    const lite = this._lite();
    let last = 0;
    const b0 = this._evcB; if (!b0.gap) b0.gap = 33;   // ms between frames, adapted to the device
    const frame = (now) => {
      this._evcLoop = null;
      const b = this._evcB;
      if (!b || !b.ctx || !this._evcBarW || this._paused || document.hidden || !b.ctx.canvas.isConnected) return;
      if (now - last < b.gap - 4) { this._evcLoop = requestAnimationFrame(frame); return; }   // 25 fps, less on slow devices
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now;
      // fill level: intro sweep from 0, otherwise ease towards the new SOC
      const dur = b.intro ? 600 + b.target * 14 : 900, k = Math.min(1, (now - (b.t0 || 0)) / dur), e = 1 - Math.pow(1 - k, 3);
      b.fill = lite ? b.target : (b.from || 0) + (b.target - (b.from || 0)) * e;
      if (k >= 1) { b.fill = b.target; b.from = b.target; if (b.intro) { b.intro = false; } }
      if (b.intro || k < 1) {
        const root = this.shadowRoot, so = root.getElementById('evcSoc'); if (so) FFlowCard._setT(so, Math.round(b.fill));
        const sw = root.querySelector('.evsoc'); if (sw) sw.style.color = this._evcRamp(b.fill);
      }
      const c0 = performance.now();
      this._evcDraw(b, dt, now / 1000);
      // slow device: if a frame costs more than ~4 ms, draw less often (down to ~12 fps)
      b.cost = (b.cost || 0) * 0.9 + (performance.now() - c0) * 0.1;
      if (b.cost > 4 && b.gap < 80) b.gap += 8; else if (b.cost < 1.5 && b.gap > 40) b.gap -= 4;
      if (!lite || k < 1) this._evcLoop = requestAnimationFrame(frame);
    };
    this._evcLoop = requestAnimationFrame(frame);
  }
  _evcDraw(b, dt, t) {
    const g = b.ctx, { W, H, dpr } = b, fw = W * b.fill / 100;
    this._evcSprites(b, b.fill);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    if (fw < 0.5) return;
    const [c0, c1] = b.cols, boil = b.boil == null ? 0.3 : b.boil, sp = 0.4 + boil;
    g.save();
    // liquid with a gently moving front
    g.beginPath(); g.moveTo(0, 0);
    for (let y = 0; y <= H; y += 4) g.lineTo(Math.min(W, fw + Math.sin(y * 0.18 + t * 1.6) * 1.4), y);
    g.lineTo(0, H); g.closePath(); g.clip();
    const gk = Math.round(fw) + '|' + b.spriteKey;
    if (b.glowKey !== gk) {
      b.glowKey = gk;
      b.body = g.createLinearGradient(0, 0, fw, 0); b.body.addColorStop(0, `rgba(${c0},.78)`); b.body.addColorStop(1, `rgba(${c1},.78)`);
      b.shade = g.createLinearGradient(0, 0, 0, H); b.shade.addColorStop(0, 'rgba(0,0,0,0)'); b.shade.addColorStop(1, 'rgba(0,0,0,.3)');
    }
    g.fillStyle = b.body; g.fillRect(0, 0, fw + 4, H);
    // cloudy swirls drifting through the liquid
    g.globalCompositeOperation = 'lighter';
    for (const c of b.blobs) {
      c.x += c.vx * dt * sp; c.y += c.vy * dt;
      if (c.y < 0 || c.y > H) c.vy = -c.vy;
      if (c.x < -20) c.x = fw + 10; else if (c.x > fw + 20) c.x = -10;
      g.globalAlpha = c.a; g.drawImage(b.swirl, c.x - c.r, c.y - c.r, c.r * 2, c.r * 2);
    }
    g.globalCompositeOperation = 'source-over';
    // fine bubbles rising
    g.fillStyle = '#fff';
    for (const f of b.fizz) {
      f.y -= f.v * dt * sp; f.x += Math.sin(t * 4 + f.ph) * 0.15;
      if (f.y < 0) { f.y = H; f.x = Math.random() * fw; }
      if (f.x > fw) continue;
      g.globalAlpha = 0.35 + 0.4 * (1 - f.y / H);
      g.beginPath(); g.arc(f.x, f.y, f.r, 0, 6.2832); g.fill();
    }
    g.globalAlpha = 1;
    g.fillStyle = b.shade; g.fillRect(0, 0, fw + 4, H);
    g.restore();
  }

  _updateEvc() {
    if (!this._evcEnabled() || !this._hass) return;
    const _n = (x, d) => { const v = Number(x); return isFinite(v) ? v : d; };   // entity attributes are untrusted: numbers only
    const root = this.shadowRoot, c = this.config;
    if (!root.getElementById('evcHero')) return;
    const g = (id) => root.getElementById(id);
    const setV = (id, v, u) => { const e = g(id); if (e) FFlowCard._setH(e, (v === null || v === undefined ? '--' : v) + (u ? `<small>${u}</small>` : '')); };
    const pW = this._val(this._evcPowerId(), true), cur = this._val(c.evc_current), volt = this._val(c.evc_voltage);
    const soc = this._val(this._evcSocId()), temp = this._val(c.evc_temp);
    // session energy in kWh whatever the sensor unit (JuiceBox/OCPP may report Wh)
    const eSu = ((this._hass.states[c.evc_session_energy] || {}).attributes || {}).unit_of_measurement || '';
    let eS = this._val(c.evc_session_energy); if (eS !== null && /^wh$/i.test(eSu.trim())) eS /= 1000;
    const tS = this._evcSessionSecs(this._evcSt(c.evc_session_time));
    // status
    const stRaw = this._evcSt(c.evc_status);
    const key = stRaw ? String(stRaw.state).toLowerCase().replace(/[\s_-]/g, '') : '';
    // OCPP "availability" does not tell if the box is reachable (with JuiceBox it is often off while the
    // car is plugged in): informational only. The command is blocked only when the charge switch itself
    // is unavailable/unknown in Home Assistant.
    const avail = this._evcSt(c.evc_availability);
    const swNow = c.evc_charge_switch && this._hass.states[c.evc_charge_switch];
    this._evcUnavailable = !swNow || ['unavailable', 'unknown'].includes(String(swNow.state).toLowerCase());
    let [lbl, col] = FFlowCard.EVC_STATUS[key] || (stRaw ? [String(stRaw.state), '#c9d1d9'] : (pW !== null && pW > 50 ? ['In carica', '#3fb950'] : ['--', '#8b949e']));
    if (this._evcUnavailable && !stRaw) [lbl, col] = ['Wallbox non raggiungibile', '#6e7681'];
    // OCPP may stay "Charging" while the car draws nothing (target reached, car paused): say so
    const idleCharging = key === 'charging' && pW !== null && pW <= 50;
    if (idleCharging) [lbl, col] = ['In carica · l’auto non assorbe', '#f39c4b'];
    const charging = (key === 'charging' && !idleCharging) || (!stRaw && pW !== null && pW > 50);
    const hero = g('evcHero'); if (hero) hero.style.setProperty('--ec', col);
    const se = g('evcState'); if (se) { FFlowCard._setT(se, '● ' + lbl.toUpperCase()); se.style.color = col; }
    const socCol = this._evcSocColor(soc);
    if (!(this._evcB && (this._evcB.intro || Math.abs(this._evcB.fill - this._evcB.target) > 0.5))) {
      const so = g('evcSoc'); if (so) { FFlowCard._setT(so, soc === null ? '--' : Math.round(soc)); }
      const sw = root.querySelector('.evsoc'); if (sw) sw.style.color = socCol;
    }
    const bolt = g('evcBolt'); if (bolt) bolt.style.visibility = charging ? 'visible' : 'hidden';
    // liquid motion: livelier while charging (with the power), calm otherwise
    this._evcBoilLvl = charging ? 0.35 + 0.65 * Math.min(1, (pW || 0) / 7400) : 0.15;
    if (this._evcB) this._evcB.boil = this._evcBoilLvl;
    this._evcBubbles(soc);
    if (pW === null) setV('evcPow', null, 'kW'); else if (Math.abs(pW) < 1000) setV('evcPow', Math.round(pW), 'W'); else setV('evcPow', (pW / 1000).toFixed(2), 'kW');
    setV('evcCur', cur === null ? null : cur.toFixed(1), 'A');
    setV('evcTime', this._evcFmtDur(tS), 'h');
    setV('evcEnergy', eS === null ? null : eS.toFixed(1), 'kWh');
    const cons = Number(c.evc_consumption) || 14;
    setV('evcKm', eS === null ? null : '+' + Math.round(eS / cons * 100), 'km');
    setV('evcVolt', volt === null || volt < 50 ? null : Math.round(volt), 'V');   // 0 V = the box is not measuring (no current)
    setV('evcTemp', temp === null ? null : Math.round(temp), '°C');
    const capWh = Number(c.charger_battery_capacity_wh) || 0;
    const eta = charging && capWh && soc !== null && pW > 50 ? capWh * (100 - soc) / 100 / pW * 3600 : null;
    setV('evcEta', eta === null ? null : this._evcFmtDur(eta), 'h');
    // charge command + lock
    const btn = g('evcBtn');
    if (btn) {
      const swSt = this._evcSt(c.evc_charge_switch);
      const p = this._evcPending;
      if (p) {
        const okNow = swSt && swSt.state === p.target;
        if (okNow && !p.okSince) p.okSince = Date.now();
        if (!okNow) p.okSince = 0;
        const timeout = (Number(c.evc_confirm_timeout) || 60) * 1000;
        if (p.okSince && Date.now() - p.okSince >= 3000) { this._evcPending = null; this._evcMsg = null; }
        else if (p.failed || Date.now() - p.since > timeout) { this._evcPending = null; this._evcMsg = 'Nessuna conferma dalla wallbox: controlla lo stato e riprova.'; this._evcMsgAt = Date.now(); }
      }
      const pend = this._evcPending;
      const on = swSt && swSt.state === 'on';
      btn.disabled = !!pend || this._evcUnavailable || !swSt;
      btn.classList.toggle('stop', !!on && !pend);
      FFlowCard._setT(g('evcBtnTxt'), pend ? 'ATTESA' : on ? 'FERMA' : 'AVVIA');
      const lock = g('evcLock');
      if (lock) {
        let msg = '';
        if (pend) msg = `⏳ ${pend.target === 'on' ? 'Avvio' : 'Stop'} inviato: in attesa di conferma dalla wallbox… (pulsante bloccato)`;
        else if (this._evcUnavailable) msg = '⛔ Comando ricarica non raggiungibile in Home Assistant: comando bloccato';
        else if (this._evcMsg && Date.now() - this._evcMsgAt < 30000) msg = '⚠️ ' + this._evcMsg;
        lock.style.display = msg ? '' : 'none'; FFlowCard._setT(lock, msg);
      }
    }
    // toggles
    [['evcPv', c.evc_pv_auto], ['evcPause', c.evc_pause_enabled]].forEach(([id, eid]) => {
      const el = g(id); if (!el) return;
      const s = this._evcSt(eid); el.classList.toggle('on', !!s && s.state === 'on'); el.classList.toggle('na', !s);
    });
    // share slider
    const sh = g('evcShare'), shSt = this._evcSt(c.evc_share);
    if (sh && shSt && document.activeElement !== sh && this.shadowRoot.activeElement !== sh) {
      const a = shSt.attributes || {};
      sh.min = _n(a.min, 0); sh.max = _n(a.max, 100); sh.step = _n(a.step, 1) || 1;
      this._evcShareMin = sh.min; this._evcShareMax = sh.max;
      let v = parseFloat(shSt.state);
      const sent = this._evcShareSent;
      if (sent && v !== sent.v && Date.now() - sent.at < 10000) v = sent.v; else this._evcShareSent = null;
      sh.value = v;
      this._evcShareView(v);
    }
    // v1.18.0: user limit (e.g. input_number.wb_max_a), always adjustable; caps the slider below
    const lr = g('evcLimRange'), lrSt = this._evcSt(c.evc_limit);
    let limit = null;
    if (lr && lrSt) {
      const a = lrSt.attributes || {};
      lr.min = _n(a.min, 6); lr.max = _n(a.max, 32); lr.step = _n(a.step, 1) || 1;
      let v = parseFloat(lrSt.state);
      const sent = this._evcLimSent;
      if (sent && v !== sent.v && Date.now() - sent.at < 10000) v = sent.v; else this._evcLimSent = null;
      if (isFinite(v)) limit = v;
      if (!this._evcLimDrag && this.shadowRoot.activeElement !== lr) { lr.value = v; this._evcAmpView('evcLimVal', v); }
      const li = g('evcLimInfo'); if (li) FFlowCard._setH(li, `min ${_n(lr.min, 6)} A · max ${_n(lr.max, 32)} A`);
    }
    // max current slider (locked while the smart PV mode drives it)
    const cr = g('evcCurRange'), crSt = this._evcSt(c.evc_max_current);
    if (cr && crSt) {
      const a = crSt.attributes || {};
      cr.min = _n(a.min, 6); cr.max = _n(a.max, 32); cr.step = _n(a.step, 1) || 1;
      if (limit !== null) cr.max = Math.max(Number(cr.min), Math.min(Number(cr.max), limit));   // never above the user limit
      const pv = this._evcSt(c.evc_pv_auto), locked = !!pv && pv.state === 'on';
      cr.disabled = locked;
      if (!this._evcCurDrag && this.shadowRoot.activeElement !== cr) {
        let v = parseFloat(crSt.state);
        const sent = this._evcCurSent;
        if (sent && v !== sent.v && Date.now() - sent.at < 10000) v = sent.v; else this._evcCurSent = null;
        cr.value = v; this._evcCurView(v);
      }
      const off = this._val(c.evc_offered_current);
      const info = g('evcCurInfo'); if (info) FFlowCard._setH(info, `min ${_n(cr.min, 6)} A · max ${_n(cr.max, 32)} A${limit !== null ? ' (limite)' : ''}` + (off !== null ? `<br>offerta dalla box: ${_n(off, 0)} A` : ''));
      const note = g('evcCurNote'); if (note) FFlowCard._setT(note, locked ? '🔒 Comandata dalla carica intelligente FV: spegnila per regolare a mano.' : 'Il valore viene inviato quando lasci il cursore.');
    }
    { const unit = g('evcUnit'); if (unit) unit.querySelectorAll('[data-u]').forEach(u => u.classList.toggle('on', u.dataset.u === (this._lsGet('evcUnit') || 'A'))); }
    // box availability badge next to the command: on = box free (no car), off = car plugged in
    const av = g('evcAvail');
    if (av) {
      const st = avail ? avail.state : null;
      const [cls, txt] = st === 'on' ? ['free', '● Box disponibile'] : st === 'off' ? ['busy', '🔌 Box occupata · auto collegata'] : ['na', '● Disponibilità box: --'];
      if (av._cls !== cls) { av.className = 'eavail ' + cls; av._cls = cls; }
      FFlowCard._setT(av, txt);
    }
    // wallbox info chips
    const info = g('evcInfo');
    if (info) {
      const chips = [];
      const err = this._evcSt(c.evc_error);
      if (err && !/^(noerror|none|ok|0)$/i.test(String(err.state).replace(/[\s_-]/g, ''))) chips.push('⚠️ Errore: ' + err.state);
      const offA = this._val(c.evc_offered_current);
      if (offA !== null) { const w = this._evcAtoW(offA); chips.push(`Offerta: ${offA} A · ${(w / 1000).toFixed(1)} kW`); }
      FFlowCard._setH(info, chips.map(t => `<span class="echip">${this._esc(t)}</span>`).join('') || '<span class="es">Nessun dato</span>');
    }
    ['evcUnlock', 'evcReset'].forEach(id => { const b = g(id); if (b) b.disabled = !!(this._evcActLock && this._evcActLock[id] > Date.now()); });
    this._maybeLoadEvc();
  }

  // session chart + last sessions from HA long-term statistics (5-minute means), history as fallback
  _maybeLoadEvc() {
    const pid = this._evcPowerId();
    if (!pid || !this._hass || typeof this._hass.callWS !== 'function') return;
    const panel = this.shadowRoot.getElementById('evcChart');
    if (!panel || !this._evcBarW) return;   // only while the tab / section is open (bar width from the ResizeObserver)
    const now = Date.now();
    if (this._evcLoading || (this._evcData && now - this._evcData.fetched < (this._lite() ? 15 : 5) * 60000)) { if (this._evcData && !this._evcDrawn) this._renderEvc(); return; }
    this._evcLoading = true;
    const start = now - 7 * 86400000, sid = this._evcSocId();
    const ws = (m) => this._hass.callWS(m);
    const stats = ws({ type: 'recorder/statistics_during_period', start_time: new Date(start).toISOString(), end_time: new Date(now).toISOString(),
      statistic_ids: [pid], period: '5minute', types: ['mean'] }).catch(() => null);
    const soc = sid ? ws({ type: 'history/history_during_period', start_time: new Date(start).toISOString(), end_time: new Date(now).toISOString(),
      entity_ids: [sid], minimal_response: true, no_attributes: true, significant_changes_only: false }).catch(() => null) : Promise.resolve(null);
    Promise.all([stats, soc]).then(async ([st, sh]) => {
      let pts = st && st[pid] ? st[pid].map(x => ({ t: typeof x.start === 'number' ? x.start : Date.parse(x.start), w: Number(x.mean) })) : [];
      const unit = (this._hass.states[pid]?.attributes?.unit_of_measurement || '').trim();
      if (unit === 'kW') pts = pts.map(p => ({ ...p, w: p.w * 1000 }));
      if (!pts.length) {
        // no statistics for this sensor: 2 days of history, bucketed to 5 minutes
        const h = await ws({ type: 'history/history_during_period', start_time: new Date(now - 2 * 86400000).toISOString(), end_time: new Date(now).toISOString(),
          entity_ids: [pid], minimal_response: true, no_attributes: true, significant_changes_only: false }).catch(() => null);
        const s0 = now - 2 * 86400000, n = 576;
        const b = this._bucketize(h && h[pid], pid, s0, now, n, { until: now });
        pts = Array.from(b, (w, i) => ({ t: s0 + i * 300000, w }));
      }
      const socPts = (sh && sh[sid] || []).map(p => ({ t: p.lu != null ? p.lu * 1000 : Date.parse(p.last_updated || 0), v: parseFloat(p.s != null ? p.s : p.state) })).filter(p => isFinite(p.v) && p.v > 0);
      this._evcData = { pts, socPts, fetched: Date.now() };
    }).finally(() => { this._evcLoading = false; this._renderEvc(); });
  }
  _evcSessions(pts) {
    const out = []; let cur = null, gap = 0;
    pts.forEach(p => {
      if (p.w > 100) { if (!cur) cur = { start: p.t, end: p.t + 300000, wh: 0, n: 0 }; cur.end = p.t + 300000; cur.wh += p.w * 5 / 60; cur.n++; gap = 0; }
      else if (cur) { gap++; if (gap > 2) { if (cur.n >= 2) out.push(cur); cur = null; gap = 0; } }
    });
    if (cur && cur.n >= 2) { cur.open = Date.now() - cur.end < 15 * 60000; out.push(cur); }
    return out;
  }
  _evcSocAt(t) {
    const s = this._evcData && this._evcData.socPts; if (!s || !s.length) return null;
    let v = null; for (const p of s) { if (p.t <= t) v = p.v; else break; } return v;
  }
  _renderEvc() {
    const root = this.shadowRoot, svg = root.getElementById('evcChart');
    if (!svg) return;
    const d = this._evcData;
    if (!d) { svg.innerHTML = '<text x="240" y="70" text-anchor="middle" font-size="12" fill="#8b949e">Caricamento storico…</text>'; return; }
    this._evcDrawn = true;
    const sessions = this._evcSessions(d.pts);
    const fmtW = (w) => w >= 1000 ? (w / 1000).toFixed(1) + ' kW' : Math.round(w) + ' W';
    const hhmm = (t) => { const x = new Date(t); return String(x.getHours()).padStart(2, '0') + ':' + String(x.getMinutes()).padStart(2, '0'); };
    const day = (t) => new Date(t).toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' });
    const last = sessions[sessions.length - 1];
    const title = root.getElementById('evcChartTitle'), info = root.getElementById('evcChartInfo'), chips = root.getElementById('evcChips');
    if (!last) {
      svg.innerHTML = '<text x="240" y="70" text-anchor="middle" font-size="12" fill="#8b949e">Nessuna ricarica negli ultimi giorni</text>';
      if (title) title.textContent = 'Sessione'; if (chips) chips.innerHTML = '';
    } else {
      const s0 = last.start, s1 = last.open ? Date.now() : last.end;
      const pts = d.pts.filter(p => p.t >= s0 - 300000 && p.t <= s1);
      const L = 40, R = 30, T = 8, B = 20, W = 480, H = 130, pw = W - L - R, ph = H - T - B;
      const maxW = Math.max(1000, ...pts.map(p => p.w));
      const step = this._niceStep(maxW * 1.05 / 3), top = step * Math.ceil(maxW * 1.05 / step);
      const X = (t) => (L + (t - s0) / Math.max(1, s1 - s0) * pw).toFixed(1), Y = (w) => (T + ph - Math.min(w, top) / top * ph).toFixed(1);
      let g = '';
      for (let v = 0; v <= top + 1; v += step) g += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#21262d"/><text x="${L - 4}" y="${(+Y(v) + 3.5).toFixed(1)}" text-anchor="end" font-size="10" fill="#8b949e">${fmtW(v)}</text>`;
      [s0, (s0 + s1) / 2, s1].forEach((t, i) => { g += `<text x="${X(t)}" y="${H - 5}" text-anchor="${['start', 'middle', 'end'][i]}" font-size="10" fill="#8b949e">${hhmm(t)}</text>`; });
      if (pts.length) {
        let line = 'M' + X(pts[0].t) + ',' + Y(pts[0].w);
        pts.forEach(p => { line += 'L' + X(p.t) + ',' + Y(p.w); });
        g += `<defs><linearGradient id="evcPg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fb950" stop-opacity=".5"/><stop offset="1" stop-color="#3fb950" stop-opacity="0"/></linearGradient></defs>`;
        g += `<path d="${line}L${X(pts[pts.length - 1].t)},${Y(0)}L${X(pts[0].t)},${Y(0)}Z" fill="url(#evcPg)"/><path d="${line}" fill="none" stroke="#3fb950" stroke-width="1.6" stroke-linejoin="round"/>`;
      }
      const soc = (d.socPts || []).filter(p => p.t >= s0 && p.t <= s1);
      const s0v = this._evcSocAt(s0);
      if (s0v !== null) soc.unshift({ t: s0, v: s0v });
      if (soc.length) {
        const YS = (v) => (T + ph - Math.max(0, Math.min(100, v)) / 100 * ph).toFixed(1);
        let sl = ''; soc.forEach((p, i) => { sl += (i ? 'L' : 'M') + X(p.t) + ',' + YS(p.v); });
        sl += 'L' + X(s1) + ',' + YS(soc[soc.length - 1].v);
        g += `<path d="${sl}" fill="none" stroke="#e6edf3" stroke-width="1.5" stroke-dasharray="4 3"/>`;
        [0, 50, 100].forEach(v => { g += `<text x="${W - 2}" y="${(+YS(v) + 3.5).toFixed(1)}" text-anchor="end" font-size="10" fill="#c9d1d9">${v}%</text>`; });
      }
      svg.innerHTML = g;
      if (title) title.textContent = last.open ? 'Sessione in corso' : 'Ultima sessione · ' + day(last.start);
      if (info) info.textContent = `${hhmm(s0)}–${last.open ? 'ora' : hhmm(s1)}`;
      const sA = s0v, sB = this._evcSocAt(s1);
      const avg = last.wh / Math.max(1, (last.end - last.start) / 3600000);
      if (chips) chips.innerHTML = [`<span class="echip"><i class="ld"></i>potenza</span>`, soc.length ? '<span class="echip"><i class="ls"></i>SOC auto</span>' : '',
        sA !== null && sB !== null ? `<span class="echip">${Math.round(sA)}% → ${Math.round(sB)}%</span>` : '',
        `<span class="echip">${(last.wh / 1000).toFixed(1)} kWh</span>`, `<span class="echip">media ${fmtW(avg)}</span>`].join('');
    }
    const hist = root.getElementById('evcHist');
    if (hist) {
      const rows = sessions.slice(-6).reverse().map(s => {
        const a = this._evcSocAt(s.start), b = this._evcSocAt(s.end);
        return `<div><span>${day(s.start)} · ${hhmm(s.start)}–${s.open ? 'ora' : hhmm(s.end)}</span><b>${(s.wh / 1000).toFixed(1)} kWh · ${this._evcFmtDur((s.end - s.start) / 1000)} h${a !== null && b !== null ? ` · ${Math.round(a)}→${Math.round(b)}%` : ''}</b></div>`;
      });
      hist.innerHTML = rows.join('') || '<div class="es">Nessuna ricarica negli ultimi 7 giorni</div>';
    }
  }

  // ── v1.3.0: inverter ventilation ─────────────────────────────────
  _fanSVG(id, size) {
    const blade = 'M0,-2.2 C2.6,-3.6 4.8,-8.6 1.2,-10.6 C-1.6,-9 -2.4,-5 0,-2.2Z';
    return `<svg width="${size}" height="${size}" viewBox="-12 -12 24 24"><g id="${id}">` +
      [0, 90, 180, 270].map(a => `<path d="${blade}" transform="rotate(${a})" fill="currentColor"/>`).join('') +
      `</g><circle r="2.2" fill="currentColor"/><circle r="1" fill="#0d1117"/></svg>`;
  }

  _ventFans() {
    const list = Array.isArray(this.config.vent_fans) ? this.config.vent_fans : [];
    return list.filter(f => f && f.entity);
  }

  // Thermal levels of the fan controller (same vocabulary as the ESPHome controller:
  // idle / cool / low / medium / high / very high / critical)
  static get VENT_LEVELS() {
    return {
      'idle':      { c: '#8b949e', l: 'Inattiva',   t: 'Sistema in attesa',                         sp: 0,    p: '' },
      'cool':      { c: '#38bdf8', l: 'Minima',     t: 'Ventilazione minima attiva',                sp: 0.5,  p: 'vpCool' },
      'low':       { c: '#60a5fa', l: 'Bassa',      t: 'Raffreddamento leggero',                    sp: 0.7,  p: 'vpCool' },
      'medium':    { c: '#818cf8', l: 'Media',      t: 'Raffreddamento bilanciato',                 sp: 0.9,  p: 'vpWarm' },
      'high':      { c: '#8b5cf6', l: 'Alta',       t: 'Ventilazione sostenuta',                    sp: 1.1,  p: 'vpWarm' },
      'very high': { c: '#a855f7', l: 'Molto alta', t: 'Ventilazione intensa',                      sp: 1.45, p: 'vpHot' },
      'critical':  { c: '#d61cff', l: 'Critica',    t: 'Temperatura critica, massima ventilazione', sp: 2,    p: 'vpHot' },
    };
  }

  _buildVentHTML(esc) {
    if (!this.config._show_ventilation) return '';
    const fans = this._ventFans();
    const kpi = (id, l) => `<div class="vk"><div class="v" id="${id}">--</div><div class="l">${l}</div></div>`;
    let fh = '';
    fans.forEach((f, i) => {
      fh += `<div class="vk"><div class="vfi" id="vfIco${i}">${this._fanSVG('vfRot' + i, 14)}<span class="v" id="vfVal${i}">--</span></div>
        <div class="l">${esc(f.name || 'FAN' + (i + 1))}</div></div>`;
    });
    return '<div class="dv"></div>' + this._secHTML('vent', this._secTitle('vent', esc(this.config.vent_title || 'Ventilazione inverter')), `
      <div class="vent" id="ventBox">
        <div class="vrow">
          <div class="vico" id="ventMainIco">${this._fanSVG('ventMainRot', 26)}
            <svg class="vslash" id="ventSlash" viewBox="0 0 26 26" width="26" height="26"><line x1="4" y1="22" x2="22" y2="4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>
            <svg class="vslash" id="ventAlert" viewBox="0 0 26 26" width="26" height="26" style="display:none"><path d="M13 3 L24 22 H2 Z" fill="currentColor"/><rect x="12" y="9" width="2" height="7" fill="#0d1117"/><rect x="12" y="18" width="2" height="2" fill="#0d1117"/></svg>
          </div>
          <div class="vtxt"><div class="vsub" id="ventStatus">--</div><div class="vtmp" id="ventTemps"></div></div>
          <div class="vpill" id="ventState">--</div>
        </div>
        <div class="vgrid">
          ${kpi('ventAmb', 'Ambiente')}${kpi('ventPwm', 'PWM')}${kpi('ventRpm', 'RPM medio')}${fh}
        </div>
      </div>`);
  }

  // ── v1.13.0: open HA's "more info" dialog for the entities ticked in the editor ──
  _moreInfo(entityId) {
    if (!entityId || Date.now() - (this._holdAt || 0) < 700) return;   // a hold just opened its own dialog
    this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId }, bubbles: true, composed: true }));
  }
  _bindMoreInfo() {
    const root = this.shadowRoot;
    const keys = Array.isArray(this.config.more_info) ? this.config.more_info : [];
    const MAP = FFlowCard.MORE_INFO;
    keys.forEach(key => {
      const eid = this.config[key];
      if (!eid || !MAP[key]) return;
      MAP[key].forEach(id => {
        let el = root.getElementById(id);
        if (!el || el._ffcMi) return;
        const tile = el.closest && el.closest('.pvi, .st, .vk');   // whole tile for values inside tiles
        if (tile) el = tile;
        if (el._ffcMi) return;
        el._ffcMi = true;
        el.classList.add('mi');
        el.addEventListener('click', (e) => { e.stopPropagation(); this._moreInfo(eid); });
      });
    });
    this._ventFans().forEach((f, i) => {
      if (!f.more_info) return;
      const ico = root.getElementById('vfIco' + i);
      const tile = ico && ico.closest('.vk');
      if (!tile || tile._ffcMi) return;
      tile._ffcMi = true; tile.classList.add('mi');
      tile.addEventListener('click', () => this._moreInfo(f.entity));
    });
  }

  _bindExtraSections() {
    this.shadowRoot.querySelectorAll('.cn[data-entity]').forEach((el, i) => {
      const c = this._consumers()[i];
      if (c && c.more_info === false) { el.style.cursor = 'default'; return; }
      el.addEventListener('click', () => this._moreInfo(el.dataset.entity));
    });
    // animation state: meters and fans keep their own angle so speed changes are smooth
    this._spin = { meters: {}, fans: {}, rings: {} };
    this._startAnim();
    if (this._chartEnabled()) this._renderChart();
    if (this._statsEnabled()) this._renderStats();
  }

  connectedCallback() { this._connected = true; this._observeVisibility(); this._startAnim(); }
  disconnectedCallback() {
    this._connected = false;
    if (this._raf) cancelAnimationFrame(this._raf); this._raf = null;
    if (this._io) { this._io.disconnect(); this._io = null; }
    if (this._visHandler) { document.removeEventListener('visibilitychange', this._visHandler); this._visHandler = null; }
    if (this._renderTimer) { clearTimeout(this._renderTimer); this._renderTimer = null; }
    this._stopCamera();
  }

  _startAnim() {
    if (this._raf || this._connected === false || this._paused || this._lite()) return;
    if (!this.config._show_consumers && !this.config._show_ventilation && this.config.home_icon_style === 'classic') return;
    let last = performance.now();
    const shown = (el) => el && el.offsetParent !== null;   // inside a closed section / hidden tab → skip
    const tick = (now) => {
      // perf: ~30 fps is plenty for meter discs, fans and the ring
      if (now - last < 32) { this._raf = requestAnimationFrame(tick); return; }
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      const sp = this._spin || { meters: {}, fans: {} };
      const root = this.shadowRoot;
      let moving = false;
      for (const id in sp.meters) {
        const m = sp.meters[id];
        m.a = (m.a + m.rps * dt * Math.PI * 2) % (Math.PI * 2);
        const el = root.getElementById(id);
        if (!m.rps || !shown(el)) continue;
        moving = true;
        // Ferraris disc seen edge-on: the mark crosses the window on the front half, hidden on the back
        const front = Math.cos(m.a);
        el.style.left = (50 + 46 * Math.sin(m.a)).toFixed(2) + '%';
        el.style.opacity = front > 0 ? (0.25 + 0.75 * front).toFixed(2) : '0';
        el.style.transform = 'scaleX(' + Math.max(0.3, front).toFixed(2) + ')';
      }
      for (const id in (sp.rings || {})) {
        // dashed rings: offset in px/s, so the ring turns faster with more power
        const r = sp.rings[id];
        if (!r.pps) continue;
        r.off = (r.off - r.pps * dt) % 1000;
        const el = root.getElementById(id);
        if (el) { el.style.strokeDashoffset = r.off.toFixed(1); moving = true; }
      }
      for (const id in sp.fans) {
        const f = sp.fans[id];
        if (!f.rps) continue;
        const el = root.getElementById(id);
        if (!shown(el && el.ownerSVGElement)) continue;
        f.a = (f.a + f.rps * dt * 360) % 360;
        el.setAttribute('transform', 'rotate(' + f.a.toFixed(1) + ')');
        moving = true;
      }
      // nothing visible is moving: stop; the next update or a section opening restarts the loop
      if (!moving) { this._raf = null; return; }
      this._raf = requestAnimationFrame(tick);
    };
    this._raf = requestAnimationFrame(tick);
  }

  _updateExtraSections() {
    this._updateEvc();
    this._updateCamera();
    const sp = this._spin; if (!sp) return;
    this._maybeLoadHistory();
    this._maybeLoadStats();
    const root = this.shadowRoot;
    const fmtW = (w) => Math.abs(w) >= 1000 ? (w / 1000).toFixed(2) + ' kW' : Math.round(w) + ' W';
    // consumers
    if (this.config._show_consumers) {
      const k = Number(this.config.consumers_meter_speed) || 1;
      let sumW = 0, nOn = 0;
      this._consumers().forEach((c, i) => {
        const w = this._val(c.entity, true);
        const pw = root.getElementById('cnPw' + i);
        if (pw) pw.textContent = w === null ? '--' : fmtW(w);
        const tile = root.getElementById('cn' + i);
        const thr = Number(c.threshold) >= 0 && c.threshold !== '' && c.threshold !== undefined ? Number(c.threshold) : 50;
        if (tile) tile.classList.toggle('on', w !== null && w >= thr);
        if (w !== null && c.chart !== false) sumW += Math.max(0, w);
        if (w !== null && w >= thr) nOn++;
        // 1 kW ≈ 0.6 giri/s; a few watts still turn slowly; capped so it stays readable
        const rps = w === null || w < 1 ? 0 : Math.min(3, Math.max(0.05, (w / 1000) * 0.6 * k));
        const id = 'cnMk' + i;
        if (!sp.meters[id]) sp.meters[id] = { a: Math.random() * Math.PI, rps: 0 };
        sp.meters[id].rps = rps;
      });
      const sumEl = root.getElementById('sum_cons');
      if (sumEl) sumEl.textContent = fmtW(sumW) + ' · ' + (nOn === 1 ? '1 acceso' : nOn + ' accesi');
    }
    // ventilation
    if (this.config._show_ventilation) {
      const st = (eid) => { const s = eid && this._hass.states[eid]; return s && s.state !== 'unavailable' && s.state !== 'unknown' ? String(s.state) : null; };
      const setHTML = (id, v) => { const el = root.getElementById(id); if (el) el.innerHTML = v; };
      const fans = this._ventFans();
      const rpms = fans.map(f => this._val(f.entity));
      const valid = rpms.filter(v => v !== null);
      let avg = this._val(this.config.vent_rpm_avg);
      if (avg === null && valid.length) avg = valid.reduce((a, b) => a + b, 0) / valid.length;
      const pwm = this._val(this.config.vent_pwm);
      const amb = this._val(this.config.vent_ambient_temp);
      const invT = this._val(this.config.vent_inv_temp || this.config.inv_temp);
      const dcT = this._val(this.config.vent_dc_temp);
      const rawState = st(this.config.vent_state_entity);
      const key = rawState !== null ? rawState.toLowerCase().replace(/_/g, ' ').trim() : null;
      const LV = FFlowCard.VENT_LEVELS;
      let lv = key !== null ? LV[key] : null;
      if (!lv) {
        // Unknown vocabulary: fall back to a generic on/off reading
        const on = key !== null ? !/off|idle|stop|spent|inattiv/.test(key) : (avg !== null && avg > 0 && (pwm === null || pwm > 0));
        lv = on ? { ...LV.low, l: rawState || 'In funzione', t: 'Raffreddamento attivo' } : { ...LV.idle, l: rawState || 'Inattiva' };
      }
      const box = root.getElementById('ventBox');
      if (box) box.style.setProperty('--vc', lv.c);
      const stEl = root.getElementById('ventState'); if (stEl) stEl.textContent = lv.l;
      const sumV = root.getElementById('sum_vent');
      if (sumV) { sumV.textContent = lv.l + (avg !== null ? ' · ' + Math.round(avg) + ' rpm' : ''); sumV.style.color = lv.c; }
      const statusTxt = st(this.config.vent_status_entity);
      const sEl = root.getElementById('ventStatus'); if (sEl) sEl.textContent = statusTxt !== null ? statusTxt : lv.t;
      const temps = [];
      if (invT !== null) temps.push('INV ' + invT.toFixed(1) + '°');
      if (dcT !== null) temps.push('DC ' + dcT.toFixed(1) + '°');
      const tEl = root.getElementById('ventTemps'); if (tEl) tEl.textContent = temps.join(' • ');
      setHTML('ventAmb', (amb === null ? '--' : Math.round(amb)) + '<small>°C</small>');
      setHTML('ventPwm', (pwm === null ? '--' : Math.round(pwm)) + '<small>%</small>');
      setHTML('ventRpm', (avg === null ? '--' : Math.round(avg)) + '<small>rpm</small>');
      const main = root.getElementById('ventMainIco');
      if (main) main.className = 'vico' + (lv.p ? ' ' + lv.p : '');
      const isIdle = lv === LV.idle || lv.sp === 0;
      const slash = root.getElementById('ventSlash'); if (slash) slash.style.display = isIdle ? '' : 'none';
      const crit = key === 'critical';
      const alert = root.getElementById('ventAlert'); if (alert) alert.style.display = crit ? '' : 'none';
      const rot = root.getElementById('ventMainRot'); if (rot) rot.parentNode.style.opacity = crit ? '0' : (isIdle ? '.55' : '1');
      // main fan: speed from the thermal level (like the button-card), mini fans: from their real rpm
      const vis = (r) => r === null || r <= 0 ? 0 : Math.min(4, r / 650);
      if (!sp.fans.ventMainRot) sp.fans.ventMainRot = { a: 0, rps: 0 };
      sp.fans.ventMainRot.rps = isIdle ? 0 : lv.sp;
      fans.forEach((f, i) => {
        const r = rpms[i];
        const v = root.getElementById('vfVal' + i); if (v) v.textContent = r === null ? '--' : Math.round(r);
        const ico = root.getElementById('vfIco' + i); if (ico) ico.style.color = r !== null && r > 0 ? 'var(--vc)' : '#8b949e';
        const id = 'vfRot' + i;
        if (!sp.fans[id]) sp.fans[id] = { a: i * 30, rps: 0 };
        sp.fans[id].rps = vis(r);
      });
    }
  }

  // ── v1.5.0: two-slope house, FV1 panels on the left slope and FV2 on the right ──
  _pvName(i) {
    const n = this.config['pv' + i + '_name'];
    return n ? String(n).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])) : 'FV' + i;
  }

  // true = on grid, false = off grid, null = unknown / not configured
  _gridOnState() {
    const raw = this._strVal(this.config.grid_status_entity);
    if (!raw || raw === 'unavailable' || raw === 'unknown') return null;
    if (/on.?grid|connected|grid.?tied/.test(raw) && !/dis/.test(raw)) return true;
    if (/off|island|disconnect|fault|backup|outage/.test(raw)) return false;
    if (raw === 'on' || raw === 'true' || raw === '1') return true;
    return null;
  }

  // ── v1.11.0: EMS mode badge in the sky; hold to pick another mode (select / input_select) ──
  _emsLabel(v) { return String(v).replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()); }
  _emsOptions() {
    const st = this._hass && this._hass.states[this.config.ems_mode_entity];
    return (st && Array.isArray(st.attributes && st.attributes.options)) ? st.attributes.options : [];
  }
  _bindEms() {
    const root = this.shadowRoot;
    const badge = root.getElementById('emsBadge');
    if (!badge) return;
    const editable = /^(input_)?select\./.test(this.config.ems_mode_entity || '');
    if (!editable) { badge.style.cursor = 'default'; return; }
    badge.style.touchAction = 'none';
    let timer = null;
    const start = (ev) => {
      if (ev.button > 0) return;
      badge.classList.add('holding');
      timer = setTimeout(() => { timer = null; this._holdAt = Date.now(); badge.classList.remove('holding'); this._openEms(); }, 800);
    };
    const cancel = () => { if (timer) { clearTimeout(timer); timer = null; } badge.classList.remove('holding'); };
    badge.addEventListener('pointerdown', start);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(e => badge.addEventListener(e, cancel));
    badge.addEventListener('contextmenu', e => e.preventDefault());
    badge.title = 'Tieni premuto per cambiare la modalità EMS';
  }
  _openEms() {
    const root = this.shadowRoot;
    const modal = root.getElementById('emsModal'), box = root.getElementById('emsOpts');
    if (!modal || !box) return;
    const cur = this._hass.states[this.config.ems_mode_entity]?.state;
    const opts = this._emsOptions();
    if (!opts.length) return;
    let chosen = cur;
    const esc = (t) => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    box.innerHTML = opts.map(o => `<button class="eo${o === cur ? ' on cur' : ''}" data-o="${esc(o)}">${esc(this._emsLabel(o))}${o === cur ? ' <small>attuale</small>' : ''}</button>`).join('');
    box.querySelectorAll('.eo').forEach(b => b.addEventListener('click', () => {
      chosen = b.dataset.o;
      box.querySelectorAll('.eo').forEach(x => x.classList.toggle('on', x === b));
      root.getElementById('emsOk').disabled = chosen === cur;
    }));
    const ok = root.getElementById('emsOk'), no = root.getElementById('emsNo');
    ok.disabled = true;
    ok.onclick = () => {
      modal.style.display = 'none';
      if (!chosen || chosen === cur) return;
      const eid = this.config.ems_mode_entity;
      this._hass.callService(eid.split('.')[0], 'select_option', { entity_id: eid, option: chosen });
    };
    no.onclick = () => { modal.style.display = 'none'; };
    modal.dataset.mode = 'ems';
    this._showModal(modal);
  }

  // ── v1.5.0: on-grid / off-grid switch (hold + confirm, like a button-card hold_action) ──
  _gridSwitchEnabled() { return !!(this.config.grid_status_entity && (this.config.grid_switch_to_off || this.config.grid_switch_to_on)); }

  _bindGridSwitch() {
    if (!this._gridSwitchEnabled()) return;
    const root = this.shadowRoot;
    const HOLD = 800;
    [root.getElementById('gridStatusPill'), root.getElementById('gridIconImg')].filter(Boolean).forEach(el => {
      el.style.cursor = 'pointer';
      el.style.touchAction = 'none';
      let timer = null;
      const pill = root.getElementById('gridStatusPill');
      const start = (ev) => {
        if (ev.button > 0 || this._gridPending) return;
        if (pill) pill.classList.add('holding');
        timer = setTimeout(() => { timer = null; this._holdAt = Date.now(); if (pill) pill.classList.remove('holding'); this._askGridSwitch(); }, HOLD);
      };
      const cancel = () => { if (timer) { clearTimeout(timer); timer = null; } if (pill) pill.classList.remove('holding'); };
      el.addEventListener('pointerdown', start);
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(e => el.addEventListener(e, cancel));
      el.addEventListener('contextmenu', e => e.preventDefault());
    });
  }

  _askGridSwitch() {
    const on = this._gridOnState();
    if (on === null) return;
    const target = on ? this.config.grid_switch_to_off : this.config.grid_switch_to_on;
    if (!target) return;
    if (this.config.grid_switch_confirm === false) { this._doGridSwitch(on, target); return; }
    const root = this.shadowRoot;
    const modal = root.getElementById('gridModal');
    if (!modal) return;
    root.getElementById('gridModalText').textContent = on
      ? 'Stai per mettere FUORI RETE (OFF GRID) l’impianto, vuoi procedere?'
      : 'Stai per rimettere IN RETE (ON GRID) l’impianto, vuoi procedere?';
    modal.dataset.mode = on ? 'off' : 'on';
    this._showModal(modal);
    const ok = root.getElementById('gridModalOk'), no = root.getElementById('gridModalNo');
    ok.onclick = () => { modal.style.display = 'none'; this._doGridSwitch(on, target); };
    no.onclick = () => { modal.style.display = 'none'; };
  }

  _doGridSwitch(wasOn, entityId) {
    const domain = entityId.split('.')[0];
    const service = (domain === 'button' || domain === 'input_button') ? 'press' : 'turn_on';
    this._gridPending = { wasOn, until: Date.now() + 30000 };
    this._hass.callService(domain, service, { entity_id: entityId })
      .catch(() => { this._gridPending = null; })
      .finally(() => this._updateDynamic());
    this._updateDynamic();
  }

  // ── v1.15.0: hot-surface effect on the producing roof slopes ──────────────────────────────
  _roofHeat(watts, half) {
    const root = this.shadowRoot;
    const st = this._heat || (this._heat = { L: { v: 0, t: 0 }, R: { v: 0, t: 3 } });
    ['L', 'R'].forEach(k => {
      const g = root.getElementById('roofHeat' + k); if (!g) { st[k].v = 0; return; }
      const w = watts[k], on = w > 10, v = on ? Math.min(1, w / half) : 0;
      st[k].v = v;
      if (g.style.display !== (on ? '' : 'none')) g.style.display = on ? '' : 'none';
      g.setAttribute('opacity', on ? (0.25 + 0.75 * v).toFixed(2) : '0');
      const d = root.getElementById('ffcDisp' + k); if (d) d.setAttribute('scale', on ? (1 + 4 * v).toFixed(1) : '0');
      // rising waves: positions are driven by the same low-rate loop as the shimmer (see _heatKick),
      // so the filtered slope is repainted ~20×/s instead of every frame
      if (!g._waves) g._waves = [...g.querySelectorAll('.heatWaves rect')];
    });
    this._heatKick();
  }
  // shimmer + waves: attribute updates on a small rAF loop (waves ~20 fps, turbulence ~10 fps), only
  // while a slope produces and the card is visible
  _heatKick() {
    if (this._heatRaf) return;
    let last = 0, n = 0;
    const step = (now) => {
      this._heatRaf = null;
      const st = this._heat, root = this.shadowRoot;
      if (!st || this._paused || document.hidden || !(st.L.v > 0 || st.R.v > 0)) return;
      if (now - last >= 50) {
        const dt = last ? Math.min(0.2, (now - last) / 1000) : 0; last = now; n++;
        let alive = false;
        ['L', 'R'].forEach(k => {
          const v = st[k].v, geo = this._heatGeo && this._heatGeo[k];
          if (!v || !root.getElementById('roofHeat' + k)) return;
          alive = true;
          st[k].t += dt * (0.4 + 1.6 * v);
          const t = st[k].t;
          if (n % 2 === 0) {          // shimmer at ~10 fps
            const tu = root.getElementById('ffcTurb' + k);
            if (tu) {
              tu.setAttribute('baseFrequency', `${(0.035 + Math.sin(t * 0.9) * 0.008).toFixed(4)} ${(0.16 + Math.sin(t * 1.3 + 1) * 0.04).toFixed(4)}`);
              tu.setAttribute('seed', String(Math.floor(t * 6) % 50));
            }
          }
          // three waves rising from the gutter to the ridge, faster with more power
          const g = root.getElementById('roofHeat' + k);
          if (g && g._waves && geo) {
            const { ang, mid, len } = geo;
            g._waves.forEach((r, i) => {
              const ph = ((t * 0.42 + i / 3) % 1 + 1) % 1, e = ph < .5 ? 2 * ph * ph : 1 - Math.pow(-2 * ph + 2, 2) / 2;
              const d = (len / 2 + 10) - e * (len + 20), op = ph < .3 ? ph / .3 * .6 : ph > .7 ? (1 - ph) / .3 * .5 : .6 - (ph - .3) * .25;
              r.setAttribute('transform', `translate(${mid[0].toFixed(1)},${mid[1].toFixed(1)}) rotate(${ang.toFixed(1)}) translate(${d.toFixed(1)},0)`);
              r.setAttribute('opacity', op.toFixed(2));
            });
          }
        });
        if (!alive) return;
      }
      this._heatRaf = requestAnimationFrame(step);
    };
    this._heatRaf = requestAnimationFrame(step);
  }

  // ── v1.16.0: home battery as "liquid in glass" (canvas under the SVG shell) ──────────────
  // Liquid up to the SOC with a moving surface, light swirls and fine bubbles; livelier while
  // charging (with the power), slow while discharging, calm at rest. ~30 fps, slower on weak
  // devices, stopped while paused/hidden; not used in light mode (the 10 segments stay).
  _battLiqKick() {
    if (this._blRaf) return;
    const P = [[0, [248, 81, 73]], [20, [248, 81, 73]], [40, [243, 156, 75]], [60, [63, 185, 80]], [80, [0, 200, 255]], [100, [0, 200, 255]]];
    const col = (v) => { v = Math.max(0, Math.min(100, v)); for (let i = 1; i < P.length; i++) if (v <= P[i][0]) { const [a, ca] = P[i - 1], [b, cb] = P[i], t = (v - a) / (b - a || 1); return ca.map((x, k) => Math.round(x + (cb[k] - x) * t)); } return P[P.length - 1][1]; };
    let last = 0;
    const step = (now) => {
      this._blRaf = null;
      const cv = this.shadowRoot.getElementById('mbLiquid'), b = this._bl;
      if (!cv || !b || !cv.isConnected || this._paused || document.hidden) return;
      const cw = cv.clientWidth; if (!cw) return;
      if (!b.gap) b.gap = 42;
      if (now - last < b.gap - 4) { this._blRaf = requestAnimationFrame(step); return; }
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now;
      const W = 46, H = 107, dpr = Math.min(3, (cw / W) * (window.devicePixelRatio || 1));
      if (b.cv !== cv || b.dpr !== dpr) {
        b.cv = cv; b.dpr = dpr; b.gk = null; b.side = null; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); b.g = cv.getContext('2d');
        if (!b.blobs) {
          b.blobs = Array.from({ length: 9 }, () => ({ x: Math.random() * W, y: H * (0.3 + Math.random() * 0.7), r: 7 + Math.random() * 10, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 8, a: 0.08 + Math.random() * 0.12 }));
          b.fizz = Array.from({ length: 34 }, () => ({ x: Math.random() * W, y: Math.random() * H, v: 8 + Math.random() * 18, r: 0.4 + Math.random() * 0.8, ph: Math.random() * 6.28 }));
          const sp = document.createElement('canvas'), R = 32; sp.width = sp.height = R * 2;
          const sg = sp.getContext('2d'), gr = sg.createRadialGradient(R, R, 0, R, R, R);
          gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); sg.fillStyle = gr; sg.fillRect(0, 0, R * 2, R * 2); b.swirl = sp;
        }
      }
      const c0t = performance.now();
      if (b.fill == null) b.fill = 0;
      b.fill += (b.soc - b.fill) * Math.min(1, dt * 2.5);
      const g = b.g, t = now / 1000, lvl = H - H * b.fill / 100, c0 = col(b.fill), c1 = col(Math.max(0, b.fill - 12));
      const live = b.pw > 50 ? 0.5 + Math.min(1, b.pw / 3000) : b.pw < -50 ? 0.25 : 0.12;
      const surf = (x) => lvl + Math.sin(x * 0.22 + t * 2.2) * 1.3 * (0.5 + live) + Math.sin(x * 0.5 - t * 3.1) * 0.5;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      if (b.fill > 0.3) {
        g.save();
        g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 2) g.lineTo(x, surf(x)); g.lineTo(W, H); g.closePath(); g.clip();
        const gk = Math.round(b.fill * 2);
        if (b.gk !== gk) {   // gradients rebuilt only when the level/colour changes
          b.gk = gk;
          b.body = g.createLinearGradient(0, lvl, 0, H); b.body.addColorStop(0, `rgba(${c0},.85)`); b.body.addColorStop(1, `rgba(${c1},.85)`);
          if (!b.side) { b.side = g.createLinearGradient(0, 0, W, 0); b.side.addColorStop(0, 'rgba(0,0,0,.25)'); b.side.addColorStop(0.5, 'rgba(0,0,0,0)'); b.side.addColorStop(1, 'rgba(0,0,0,.3)'); }
        }
        g.fillStyle = b.body; g.fillRect(0, lvl - 4, W, H - lvl + 4);
        g.globalCompositeOperation = 'lighter';
        for (const o of b.blobs) {
          o.x += o.vx * dt * (0.4 + live); o.y += o.vy * dt * (0.4 + live);
          if (o.x < -8 || o.x > W + 8) o.vx = -o.vx; if (o.y < lvl - 6 || o.y > H + 6) o.vy = -o.vy;
          g.globalAlpha = o.a; g.drawImage(b.swirl, o.x - o.r, o.y - o.r, o.r * 2, o.r * 2);
        }
        g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fff';
        for (const f of b.fizz) {
          f.y -= f.v * dt * (0.3 + live * 1.6); f.x += Math.sin(t * 4 + f.ph) * 0.12;
          if (f.y < lvl) { f.y = H; f.x = Math.random() * W; }
          g.globalAlpha = 0.3 + 0.45 * (1 - (f.y - lvl) / Math.max(1, H - lvl)); g.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
        }
        g.globalAlpha = 1;
        g.fillStyle = b.side; g.fillRect(0, 0, W, H);
        g.restore();
        g.beginPath(); for (let x = 0; x <= W; x += 2) { const y = surf(x); x ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 0.9; g.stroke();
      }
      // slow device: if a frame costs more than ~3 ms, draw less often (down to ~12 fps)
      b.cost = (b.cost || 0) * 0.9 + (performance.now() - c0t) * 0.1;
      if (b.cost > 3 && b.gap < 80) b.gap += 8; else if (b.cost < 1 && b.gap > 42) b.gap -= 4;
      this._blRaf = requestAnimationFrame(step);
    };
    this._blRaf = requestAnimationFrame(step);
  }

  _buildHouseSVG(pv1Show, pv2Show) {
    const cx = 260;
    const Lq = { a: [cx, 352], b: [184, 410], c: [197, 420], d: [cx, 373] };
    const mir = (p) => [2 * cx - p[0], p[1]];
    const Rq = { a: Lq.a, b: mir(Lq.b), c: mir(Lq.c), d: Lq.d };
    const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    const P = (Q, u, v) => lerp(lerp(Q.a, Q.b, u), lerp(Q.d, Q.c, u), v);
    const pt = (p) => p[0].toFixed(1) + ',' + p[1].toFixed(1);
    const quad = (Q) => [Q.a, Q.b, Q.c, Q.d].map(pt).join(' ');
    // 4 × 2 solar cells per slope
    const cells = (Q, side) => {
      let h = '';
      const cols = 4, rows = 2, u0 = 0.1, u1 = 0.94, v0 = 0.16, v1 = 0.86, gu = 0.018, gv = 0.07;
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const ua = u0 + (u1 - u0) * i / cols + gu, ub = u0 + (u1 - u0) * (i + 1) / cols - gu;
        const va = v0 + (v1 - v0) * j / rows + gv / 2, vb = v0 + (v1 - v0) * (j + 1) / rows - gv / 2;
        h += `<polygon points="${[P(Q, ua, va), P(Q, ub, va), P(Q, ub, vb), P(Q, ua, vb)].map(pt).join(' ')}"/>`;
      }
      return `<g fill="#123a6b" stroke="#2f6fb5" stroke-width=".5">${h}</g>
        <g id="hpGlow${side}" fill="#ffe83c" opacity="0" style="transition:opacity .6s">${h}</g>${heat(Q, side, h)}`;
    };
    // v1.15.0 "hot surface": the lit cells shimmer like air over hot asphalt (turbulence displacement)
    // and soft yellow heat waves rise from the gutter to the ridge; both scale with the slope's power.
    const heatOn = this.config.roof_heat !== false && !this._lite();
    const heat = (Q, side, h) => {
      if (!heatOn) return '';
      const ang = Math.atan2(Q.b[1] - Q.a[1], Q.b[0] - Q.a[0]) * 180 / Math.PI;
      const mid = lerp(Q.a, Q.c, 0.5), len = Math.hypot(Q.b[0] - Q.a[0], Q.b[1] - Q.a[1]);
      this._heatGeo = { ...(this._heatGeo || {}), [side]: { ang, mid, len } };
      return `<defs>
          <filter id="ffcHeat${side}" x="-10%" y="-40%" width="120%" height="180%">
            <feTurbulence id="ffcTurb${side}" type="fractalNoise" baseFrequency="0.035 0.16" numOctaves="1" seed="${side === 'L' ? 3 : 8}" result="n"/>
            <feDisplacementMap id="ffcDisp${side}" in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G"/>
          </filter>
          <clipPath id="ffcHeatClip${side}"><polygon points="${quad(Q)}"/></clipPath>
          <linearGradient id="ffcHeatWave${side}" gradientUnits="userSpaceOnUse" x1="-9" y1="0" x2="9" y2="0">
            <stop offset="0" stop-color="#ffe83c" stop-opacity="0"/><stop offset=".5" stop-color="#fff08a" stop-opacity=".9"/><stop offset="1" stop-color="#ffe83c" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <g id="roofHeat${side}" clip-path="url(#ffcHeatClip${side})" opacity="0" style="display:none">
          <g opacity=".8"><g fill="#ffe83c" filter="url(#ffcHeat${side})">${h}</g></g>
          <g class="heatWaves">${[0, 1, 2].map(() => `<rect x="-9" y="-40" width="18" height="80" fill="url(#ffcHeatWave${side})" opacity="0"/>`).join('')}</g>
        </g>`;
    };
    return `<g id="homeIconImg" data-modern="1" style="color:#8b949e;transition:color .5s">
      <ellipse cx="${cx}" cy="473" rx="82" ry="7" fill="currentColor" fill-opacity=".10" stroke="currentColor" stroke-opacity=".3" stroke-width="1.2"/>
      <ellipse id="homeRing" cx="${cx}" cy="473" rx="82" ry="7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="14 18" filter="url(#gridNeon)"/>
      <polygon points="${pt(Lq.d)} 206,414 314,414" fill="#0f141a"/>
      <rect x="204" y="412" width="112" height="58" rx="3" fill="#0f141a" stroke="currentColor" stroke-width="1.8" filter="url(#gridNeon)"/>
      <circle cx="${cx}" cy="397" r="6" fill="#0f141a" stroke="currentColor" stroke-width="1.4"/>
      <g id="homeWindows" fill="#1c2128" stroke="currentColor" stroke-width="1.2" style="transition:fill .5s">
        <rect x="215" y="425" width="24" height="18" rx="2"/><rect x="281" y="425" width="24" height="18" rx="2"/>
      </g>
      <path d="M227,425 V443 M215,434 H239 M293,425 V443 M281,434 H305" stroke="currentColor" stroke-width=".8" stroke-opacity=".6"/>
      <rect x="250" y="442" width="20" height="28" rx="2" fill="#161b22" stroke="currentColor" stroke-width="1.4"/>
      <circle cx="265" cy="457" r="1.3" fill="currentColor"/>
      <polygon id="roofL" points="${quad(Lq)}" fill="#1b2230" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" style="transition:stroke .5s,fill .5s"/>
      <polygon id="roofR" points="${quad(Rq)}" fill="#1b2230" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" style="transition:stroke .5s,fill .5s"/>
      ${cells(Lq, 'L')}${cells(Rq, 'R')}
    </g>
    ${pv1Show ? `<rect class="fpanel" x="114" y="346" width="100" height="40" rx="8" fill="rgba(22,27,34,.55)" stroke="rgba(139,148,158,.28)" stroke-width="1"/>
    <text class="sm" id="pv1label" x="164" y="359" text-anchor="middle" font-size="10.5" fill="#8b949e" letter-spacing="1">${this._pvName(1)}</text>
    ${this.config.pv1_voltage
      ? '<text x="164" y="378" text-anchor="middle" font-weight="700"><tspan id="pv1FlowVal" font-size="14.5" fill="#ffe83c">-- W</tspan><tspan id="pv1Volt" dx="5" font-size="10" font-weight="600" fill="#c9a227">-- V</tspan></text>'
      : '<text id="pv1FlowVal" x="164" y="378" text-anchor="middle" font-size="14.5" font-weight="700" fill="#ffe83c">-- W</text>'}` : ''}
    ${pv2Show ? `<rect class="fpanel" x="306" y="346" width="100" height="40" rx="8" fill="rgba(22,27,34,.55)" stroke="rgba(139,148,158,.28)" stroke-width="1"/>
    <text class="sm" id="pv2label" x="356" y="359" text-anchor="middle" font-size="10.5" fill="#8b949e" letter-spacing="1">${this._pvName(2)}</text>
    ${this.config.pv2_voltage
      ? '<text x="356" y="378" text-anchor="middle" font-weight="700"><tspan id="pv2FlowVal" font-size="14.5" fill="#ffe83c">-- W</tspan><tspan id="pv2Volt" dx="5" font-size="10" font-weight="600" fill="#c9a227">-- V</tspan></text>'
      : '<text id="pv2FlowVal" x="356" y="378" text-anchor="middle" font-size="14.5" font-weight="700" fill="#ffe83c">-- W</text>'}` : ''}
    ${(() => { const vf = this.config.load_voltage || this.config.load_frequency; return `<rect class="fpanel" x="${cx - 56}" y="483" width="112" height="${vf ? 33 : 22}" rx="8" fill="rgba(22,27,34,.55)" stroke="rgba(139,148,158,.28)" stroke-width="1"/>`; })()}
    <text id="fcLoadVal" x="${cx}" y="499" text-anchor="middle" font-size="15.5" font-weight="700" fill="#F7F6D3">-- W</text>
    ${this.config.load_voltage || this.config.load_frequency ? `<text class="lg" id="loadVF" x="${cx}" y="511" text-anchor="middle" font-size="9" font-weight="600" fill="#8b949e"><tspan id="loadV"></tspan><tspan id="loadSep">${this.config.load_voltage && this.config.load_frequency ? ' · ' : ''}</tspan><tspan id="loadF"></tspan></text>` : ''}`;
  }

  _buildStaticSVG() {
    // the DOM is rebuilt: force the next update to redraw cached parts (sun wave, PV blocks)
    this._prevPvTotal = -1; this._prevSunPos = { bx: -1, by: -1 }; this._prevPvBlocksTotal = -1; this._pvLblW = 0;
    const dual = !!(this.config._show_battery2);
    const showBatt1 = !!(this.config._show_battery !== false);
    const ev   = !!(this.config._show_ev);
    const showPvExtra = !!(this.config._show_pv_extra);
    const iconPath = '/local/community/f-flow-card';    // icons served from HACS community folder
    const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const cardTitle   = esc(this.config.card_title || 'Flusso Energia');
    // v1.11.0: card background opacity (0–100 %) and optional blur of what is behind it
    const bgPct = this.config.background_opacity === undefined || this.config.background_opacity === '' ? 100 : Number(this.config.background_opacity);
    const bgA = Math.max(0, Math.min(100, isFinite(bgPct) ? bgPct : 100)) / 100;
    const bgCss = `rgba(22,27,34,${bgA.toFixed(2)})`;
    const bgBlur = this.config.background_blur && bgA < 1 && !this._lite() ? 'backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);' : '';
    const invImage    = this.config.inverter_image ? esc(this.config.inverter_image) : '';
    const showSupply  = !!(this.config._show_energy_supply);
    const showBackup  = !!(this.config._show_backup_panel);
    const showBattStats = this.config._show_battery_stats !== false;
    const tiles6      = !!(this.config._daily_tiles_extended);
    const showGridStatus = !!(this.config.grid_status_entity);
    const showEms     = !!(this.config.ems_mode_entity);
    const invName = String(this.config.inverter_name || '').trim();
    const invSection  = esc(!invName ? 'Inverter' : /inverter/i.test(invName) ? invName : invName + ' Inverter');

    // Battery status badge under the battery icon (battery centre x ≈ 31 after transform)
    const battBadge = showBatt1 ? `<g id="battBadgeGroup">
      <rect id="battBadgeRect" x="-2" y="263" width="76" height="19" rx="9.5" fill="rgba(139,148,158,.10)" stroke="#8b949e" stroke-width="1.2"/>
      <circle id="battBadgeDot" cx="7" cy="272.5" r="3" fill="#8b949e"/>
      <text class="bd" id="battBadgeText" x="40" y="277" text-anchor="middle" font-size="10.5" font-weight="800" letter-spacing="1.2" fill="#8b949e">RIPOSO</text>
    </g>` : '';

    // Inverter: drawn box (default) or user-supplied picture
    const invBlock = invImage ? `
      <rect id="fcInvRect" x="205" y="155" width="110" height="110" rx="18" fill="none" stroke="none"/>
      <image id="invImg" href="${invImage}" x="200" y="140" width="120" height="130" preserveAspectRatio="xMidYMid meet"/>
      <text class="md" id="invTempFlow" x="322" y="238" font-size="13.5" font-weight="700" fill="#58a6ff">-- °C</text>
      <text class="md" id="invLoadPctFlow" x="322" y="257" font-size="14" font-weight="700" fill="#3ce878">--%</text>` : `
      <rect id="fcInvRect" x="205" y="155" width="110" height="110" rx="18" fill="${bgCss}" stroke="#f4a93b" stroke-width="4"/>
      <text id="invNameLabel" x="260" y="203" text-anchor="middle" font-size="14" font-weight="800" fill="#f4a93b" letter-spacing="1">INV</text>
      <text class="md" id="invTempFlow" x="260" y="224" text-anchor="middle" font-size="14" font-weight="700" fill="#58a6ff">-- °C</text>
      <text class="md" id="invLoadPctFlow" x="260" y="244" text-anchor="middle" font-size="14" font-weight="700" fill="#3ce878">--%</text>`;

    // Energy supply stacked bar (right side, between grid and EV/home row)
    const supDy = 21;   // below the framed grid box
    const showSelf = this.config._show_self_stats !== false;
    const supplyBlock = showSupply ? `<g id="supplyGroup" transform="translate(0,${supDy})">
      <rect class="fpanel" x="340" y="280" width="178" height="${showSelf ? 70 : 44}" rx="8" fill="rgba(22,27,34,.55)" stroke="rgba(139,148,158,.28)" stroke-width="1"/>
      <text class="sm" x="431" y="291" text-anchor="middle" font-size="10" fill="#8b949e" letter-spacing="1.2">FONTI ENERGIA</text>
      <text class="lg" x="364" y="305" text-anchor="middle" font-size="8.5" font-weight="700" fill="#f4d03f">SOLARE</text>
      <text class="lg" x="408" y="305" text-anchor="middle" font-size="8.5" font-weight="700" fill="#3fb950">CARICA</text>
      <text class="lg" x="452" y="305" text-anchor="middle" font-size="8.5" font-weight="700" fill="#58a6ff">SCARICA</text>
      <text class="lg" x="496" y="305" text-anchor="middle" font-size="8.5" font-weight="700" fill="#f85149">RETE</text>
      <rect x="352" y="311" width="158" height="7" rx="3.5" fill="#21262d"/>
      <rect id="supSolar" x="352" y="311" width="0" height="7" fill="#f4d03f"/>
      <rect id="supChg"   x="352" y="311" width="0" height="7" fill="#3fb950"/>
      <rect id="supDis"   x="352" y="311" width="0" height="7" fill="#2b59ff"/>
      <rect id="supGrid"  x="352" y="311" width="0" height="7" fill="#f85149"/>
      ${showSelf ? `<g id="selfGroup" style="display:none">
        <text id="selfSuff" x="391" y="334" text-anchor="middle" font-size="13" font-weight="800" fill="#3fb950">--</text>
        <text class="lg" x="391" y="346" text-anchor="middle" font-size="8" font-weight="600" fill="#8b949e" letter-spacing=".5">AUTOSUFF.</text>
        <text id="selfCons" x="471" y="334" text-anchor="middle" font-size="13" font-weight="800" fill="#f4d03f">--</text>
        <text class="lg" x="471" y="346" text-anchor="middle" font-size="8" font-weight="600" fill="#8b949e" letter-spacing=".5">AUTOCONS.</text>
      </g>` : ''}
    </g>` : '';

    // Backup panel (left side, above PV string labels)
    const backupBlock = showBackup ? `<g id="backupGroup">
      <text class="sm" id="backupTimeLbl" x="-1" y="297" font-size="10" fill="#8b949e" letter-spacing="1.2">AUTONOMIA</text>
      <text id="backupTimeVal" x="-1" y="317" font-size="18" font-weight="800" fill="#3fb950">--</text>
      <text class="sm" id="backupTimeSub" x="-1" y="329" font-size="9.5" fill="#3fb950" opacity=".85"></text>
      <text class="sm" x="-1" y="346" font-size="10" fill="#8b949e" letter-spacing="1.2">ENERGIA RESIDUA</text>
      <text id="backupRemVal" x="-1" y="366" font-size="18" font-weight="800" fill="#3fb950">-- kWh</text>
    </g>` : '';

    const pv1Show = !!this.config.pv1_power, pv2Show = !!this.config.pv2_power;
    const modernHome = this.config.home_icon_style !== 'classic';

    const modernHomeX = this.config.home_icon_style !== 'classic';
    const pv3txt = showPvExtra && modernHomeX ? `<text class="sm" id="pv3label" x="180" y="424" text-anchor="end" font-size="10.5" fill="#8b949e" letter-spacing="1">${this._pvName(3)}</text>` + (this.config.pv3_voltage
        ? '<text x="180" y="440" text-anchor="end" font-weight="700"><tspan id="pv3FlowVal" font-size="14" fill="#ffe83c">-- W</tspan><tspan id="pv3Volt" dx="5" font-size="10" font-weight="600" fill="#c9a227">-- V</tspan></text>'
        : '<text id="pv3FlowVal" x="180" y="440" text-anchor="end" font-size="14" font-weight="700" fill="#ffe83c">-- W</text>')
      : showPvExtra ? `<text id="pv3label" x="-1" y="450" font-size="11" fill="#8b949e" letter-spacing="1">FV3</text><text id="pv3FlowVal" x="-1" y="464" font-size="13.5" font-weight="700" fill="#ffe83c">-- W</text>` : '';
    const pv4txt = showPvExtra && modernHomeX ? `<text class="sm" id="pv4label" x="340" y="424" font-size="10.5" fill="#8b949e" letter-spacing="1">${this._pvName(4)}</text>` + (this.config.pv4_voltage
        ? '<text x="340" y="440" font-weight="700"><tspan id="pv4FlowVal" font-size="14" fill="#ffe83c">-- W</tspan><tspan id="pv4Volt" dx="5" font-size="10" font-weight="600" fill="#c9a227">-- V</tspan></text>'
        : '<text id="pv4FlowVal" x="340" y="440" font-size="14" font-weight="700" fill="#ffe83c">-- W</text>')
      : showPvExtra ? `<text id="pv4label" x="-1" y="480" font-size="11" fill="#8b949e" letter-spacing="1">FV4</text><text id="pv4FlowVal" x="-1" y="494" font-size="13.5" font-weight="700" fill="#ffe83c">-- W</text>` : '';

    // EV: SVG wallbox + car to the right of the house (x 344–514, y 330–480)
    const carBody = 'M2,34 Q2,24 12,22 L30,20 Q42,6 62,5 L80,5 Q94,6 104,18 L114,22 Q120,24 120,32 L120,38 Q120,40 117,40 L106,40 A11,11 0 0 0 84,40 L36,40 A11,11 0 0 0 14,40 L5,40 Q2,40 2,37 Z';
    // EV drawing: wallbox at x≈398–417, car at x≈420–514 (scaled), info right above the car
    const evtxt = ev ? `<g id="evGroup" style="color:#6e7681;transition:color .5s">
      <path d="M 316,452 C 352,452 362,466 398,466" fill="none" stroke="#6e7681" stroke-width="1.5" stroke-linecap="round" opacity="0.55"/>
      <path id="flowHomeEV" d="M 316,452 C 352,452 362,466 398,466" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="12 8" filter="url(#flowGlow)" opacity="0">
        <animate attributeName="stroke-dashoffset" from="20" to="0" dur="0.8s" repeatCount="indefinite"/>
      </path>
      <g id="evDevices" transform="translate(0,14)">
      <g transform="translate(398,430) scale(.8)">
        <ellipse cx="12" cy="56" rx="13" ry="2.6" fill="currentColor" fill-opacity=".25"/>
        <rect x="10" y="34" width="4" height="22" rx="1" fill="currentColor" fill-opacity=".55"/>
        <rect x="0" y="0" width="24" height="36" rx="5" fill="#0f141a" stroke="currentColor" stroke-width="2" filter="url(#gridNeon)"/>
        <rect x="4" y="5" width="16" height="9" rx="1.5" fill="currentColor" fill-opacity=".28"/>
        <path d="M12.5,6.5 L9.5,10.5 H12 L11,13 L14.5,8.5 H12 Z" fill="currentColor"/>
        <circle id="evLed" cx="12" cy="24" r="2.6" fill="currentColor"><animate attributeName="opacity" values="1;.25;1" dur="1.2s" repeatCount="indefinite"/></circle>
      </g>
      <path id="evCable" d="M407,458 C 412,474 418,472 424,462" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>
      <path id="evCableFlow" d="M407,458 C 412,474 418,472 424,462" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="2 6" opacity="0">
        <animate attributeName="stroke-dashoffset" from="8" to="0" dur="0.6s" repeatCount="indefinite"/></path>
      <g transform="translate(420,438) scale(.78)">
        <ellipse cx="61" cy="49" rx="62" ry="3.5" fill="currentColor" fill-opacity=".14"/>
        <path d="${carBody}" fill="#0f141a" stroke="currentColor" stroke-width="2" stroke-linejoin="round" filter="url(#gridNeon)"/>
        <path d="M36,19 Q46,9 62,9 L64,9 L64,19 Z M68,9 L80,9 Q92,10 99,19 L68,19 Z" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="1"/>
        <path d="M112,25 h5 M4,28 h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
        <g fill="#0f141a" stroke="currentColor" stroke-width="2"><circle cx="25" cy="40" r="8.5"/><circle cx="95" cy="40" r="8.5"/></g>
        <g fill="currentColor"><circle cx="25" cy="40" r="2.6"/><circle cx="95" cy="40" r="2.6"/></g>
      </g>
      <rect x="427" y="482" width="80" height="3.5" rx="1.75" fill="#21262d"/>
      <rect id="evSocBar" x="427" y="482" width="0" height="3.5" rx="1.75" fill="currentColor"/>
      </g>
      <rect class="fpanel" x="412" y="364" width="106" height="66" rx="8" fill="rgba(22,27,34,.55)" stroke="rgba(139,148,158,.28)" stroke-width="1"/>
      <text id="evPowerVal" x="465" y="382" text-anchor="middle" font-size="16" font-weight="800" fill="currentColor">-- W</text>
      <text class="sm" id="evStateVal" x="465" y="397" text-anchor="middle" font-size="10.5" font-weight="700" letter-spacing="1" fill="currentColor">--</text>
      <text class="md" id="evSocVal" x="465" y="413" text-anchor="middle" font-size="12.5" font-weight="700" fill="#e6edf3">-- %</text>
      <text class="lg" id="evEtaVal" x="465" y="425" text-anchor="middle" font-size="11" font-weight="600" fill="#c9d1d9"></text>
    </g>` : '';

    // Battery current/power placed OUTSIDE the transformed group, above/below the flow bar (center y=175)
    const battTextSingle = `
      <text class="md" id="battPwrFlow" x="75" y="164" font-size="13" font-weight="600" fill="#cde">-- W</text>
      <text class="md" id="battCurrFlow" x="75" y="198" font-size="13" font-weight="600" fill="#fff">-- A</text>
    `;
    const battTextDual = `
      <text id="battPwrFlow1" x="75" y="158" font-size="10" font-weight="600" fill="#cde">-- W</text>
      <text id="battPwrFlow2" x="75" y="171" font-size="10" font-weight="600" fill="#cde">-- W</text>
      <text id="battCurrFlow1" x="75" y="196" font-size="10" font-weight="600" fill="#fff">-- A</text>
      <text id="battCurrFlow2" x="75" y="209" font-size="10" font-weight="600" fill="#fff">-- A</text>
    `;

    const batteryTip = `<rect x="75" y="126" width="18" height="4" rx="2" fill="url(#battCapGrad)"/>`;

    // Battery visibility helpers – mirror EV charger pattern
    const battGhostPath = showBatt1
      ? `<path d="M 59,175 C 140,175 120,205 205,205" fill="none" stroke="#1e3a5f" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.5"/>`
      : '';
    const battFlowPaths = showBatt1 ? `
      <path id="flowBattIn"  d="M 59,175 C 140,175 120,205 205,205" fill="none" stroke="#8b949e" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="12 6" filter="url(#flowGlow)" opacity="0" style="display:none"><animate attributeName="stroke-dashoffset" from="-24" to="0"   dur="4.0s" repeatCount="indefinite"/></path>
      <path id="flowBattOut" d="M 59,175 C 140,175 120,205 205,205" fill="none" stroke="#8b949e" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="12 6" filter="url(#flowGlow)" opacity="0" style="display:none"><animate attributeName="stroke-dashoffset" from="0"   to="-24" dur="4.0s" repeatCount="indefinite"/></path>` : '';
    const modernBatt = showBatt1 && !dual && this.config.battery_style !== 'classic';
    // v1.16.0 "liquid in glass" battery: drawn on an HTML canvas laid under the SVG (not a
    // foreignObject: WebKit misplaces those in scaled SVGs); the shell gets a hole to show it.
    const battLiquid = modernBatt && this.config.battery_liquid !== false && !this._lite();
    const battLiquidHtml = battLiquid ? `<canvas id="mbLiquid" style="position:absolute;left:${(27 / 536 * 100).toFixed(3)}%;top:${(132 / 548 * 100).toFixed(3)}%;width:${(46 / 536 * 100).toFixed(3)}%;height:${(107 / 548 * 100).toFixed(3)}%;border-radius:21.7%/9.35%;background:#0b0f14;pointer-events:none"></canvas>` : '';
    const rrp = (x, y, w, h, r) => `M${x + r},${y}H${x + w - r}A${r},${r} 0 0 1 ${x + w},${y + r}V${y + h - r}A${r},${r} 0 0 1 ${x + w - r},${y + h}H${x + r}A${r},${r} 0 0 1 ${x},${y + h - r}V${y + r}A${r},${r} 0 0 1 ${x + r},${y}Z`;
    let mbSegs = '';
    for (let i = 0; i < 10; i++) {
      const y = (236 - (i + 1) * 8.6 - i * 1.6).toFixed(1);
      mbSegs += `<rect id="mbSeg${i}" x="14" y="${y}" width="40" height="8.6" rx="2.6" fill="#1c2128"/>`;
    }
    const battIconSection = !showBatt1 ? '' : modernBatt ? `
      <g id="battIconWrap">
        <rect x="24" y="123" width="20" height="8" rx="3" fill="url(#mbCapGrad)"/>
        ${battLiquid ? `<path d="${rrp(8, 129, 52, 113, 13)} ${rrp(11, 132, 46, 107, 10)}" fill-rule="evenodd" fill="url(#mbShellGrad)" stroke="#3a424d" stroke-width="1.5"/>
        <rect x="11" y="132" width="46" height="107" rx="10" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1"/>` : `<rect x="8" y="129" width="52" height="113" rx="13" fill="url(#mbShellGrad)" stroke="#3a424d" stroke-width="1.5"/>
        <rect x="11" y="132" width="46" height="107" rx="10" fill="#0b0f14"/>
        ${mbSegs}`}
        <g clip-path="url(#mbClip)">
          <rect id="mbSheenUp" x="11" y="240" width="46" height="26" fill="url(#mbSheenGrad)" opacity="0"><animate attributeName="y" from="240" to="106" dur="1.8s" repeatCount="indefinite"/></rect>
          <rect id="mbSheenDown" x="11" y="106" width="46" height="26" fill="url(#mbSheenGrad)" opacity="0"><animate attributeName="y" from="106" to="240" dur="1.8s" repeatCount="indefinite"/></rect>
        </g>
        <rect x="13" y="134" width="8" height="103" rx="4" fill="rgba(255,255,255,.07)" style="pointer-events:none"/>
        <text id="fcBattVal" x="34" y="188" text-anchor="middle" font-size="14.5" font-weight="900" fill="#fff" stroke="rgba(0,0,0,.65)" stroke-width="3" paint-order="stroke">--%</text>
        <g id="battBoltGroup" opacity="0"><polygon points="37,196 29,210 34,210 31,222 40,207 35,207 39,196" fill="#fff" stroke="rgba(0,0,0,.5)" stroke-width="0.8"><animate attributeName="opacity" values="0.55;1;0.55" dur="1.2s" repeatCount="indefinite"/></polygon></g>
      </g>
      <text class="md" id="battVoltageFlow" x="34" y="257" text-anchor="middle" font-size="12.5" font-weight="700" fill="#c9d1d9">-- V</text>` : (
      `<g transform="translate(-36.6, 25.4) scale(0.8)">
        <g id="battIconWrap">
          <rect x="49" y="135" width="70" height="132" rx="10" fill="url(#battShellGrad)"/>
          ${batteryTip}
          <rect x="51" y="258" width="66" height="9" rx="4" fill="url(#battCapGrad)"/>
          <rect x="51" y="137" width="66" height="7" rx="4" fill="url(#battCapGrad)"/>
          <rect x="49" y="135" width="70" height="132" rx="10" fill="url(#battGlassBody)" style="pointer-events:none"/>
          <rect x="53" y="145" width="62" height="118" rx="8" fill="#0f1214"/>` +
      (dual ? `
            <rect id="battFillBar1" x="53" y="263" width="30" height="0" rx="0" fill="#3fb950" clip-path="url(#battBodyClipLeft)"/>
            <rect id="battFillHL1" x="53" y="263" width="30" height="0" rx="0" fill="url(#battFillHighlight)" clip-path="url(#battBodyClipLeft)" style="pointer-events:none"/>
            <rect id="battFillBar2" x="85" y="263" width="30" height="0" rx="0" fill="#3fb950" clip-path="url(#battBodyClipRight)"/>
            <rect id="battFillHL2" x="85" y="263" width="30" height="0" rx="0" fill="url(#battFillHighlight)" clip-path="url(#battBodyClipRight)" style="pointer-events:none"/>
            <g id="battBoltGroup1" opacity="0"><polygon points="72,176 64,195 70,195 66,215 78,193 72,193 80,176" fill="#1a4aff" stroke="rgba(100,150,255,.5)" stroke-width="0.8" filter="url(#battGlowBolt)"><animate attributeName="opacity" values="0.5;1;0.5" dur="1.0s" repeatCount="indefinite"/></polygon></g>
            <g id="battBoltGroup2" opacity="0"><polygon points="104,176 96,195 102,195 98,215 110,193 104,193 112,176" fill="#1a4aff" stroke="rgba(100,150,255,.5)" stroke-width="0.8" filter="url(#battGlowBolt)"><animate attributeName="opacity" values="0.5;1;0.5" dur="1.0s" repeatCount="indefinite"/></polygon></g>
            <text id="fcBattVal1" x="68" y="208" text-anchor="middle" font-size="14" font-weight="900" fill="#fff">--%</text>
            <text id="fcBattVal2" x="100" y="208" text-anchor="middle" font-size="14" font-weight="900" fill="#fff">--%</text>
            <text id="battVoltageFlow1" x="68" y="278" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">-- V</text>
            <text id="battVoltageFlow2" x="100" y="278" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">-- V</text>
          ` : `
            <rect id="battFillBar" x="53" y="263" width="62" height="0" rx="0" fill="#3fb950" clip-path="url(#battBodyClip)"/>
            <rect id="battFillHL" x="53" y="263" width="62" height="0" rx="0" fill="url(#battFillHighlight)" clip-path="url(#battBodyClip)" style="pointer-events:none"/>
            <g id="battBoltGroup" opacity="0"><polygon points="86,176 74,199 82,199 77,223 93,195 85,195 97,176" fill="#1a4aff" stroke="rgba(100,150,255,.5)" stroke-width="0.8" filter="url(#battGlowBolt)"><animate attributeName="opacity" values="0.5;1;0.5" dur="1.0s" repeatCount="indefinite"/></polygon></g>
            <text id="fcBattVal" x="84" y="211" text-anchor="middle" font-size="18" font-weight="900" fill="#fff">--%</text>
            <text id="battVoltageFlow" x="84" y="285" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">-- V</text>
          `) +
      `</g>
      </g>`
    );

    this.shadowRoot.innerHTML = `<style>
      :host{display:block} @keyframes svgPulseOrange{0%,100%{filter:drop-shadow(0 0 5px #f39c4b)}50%{filter:drop-shadow(0 0 8px #f5b06a)}}
      .st{background:#0d1117;border:1px solid #21262d;border-radius:8px;padding:7px 9px}
      .st .l{font-size:.64rem;color:#8b949e;letter-spacing:1px;text-transform:uppercase;margin-bottom:2px}
      .st .v{font-size:.92rem;font-weight:600;color:#c9d1d9}
      .dv{height:1px;background:#21262d;margin:8px 0}
      .ct{font-size:.68rem;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#8b949e;margin-bottom:10px;display:flex;align-items:center;gap:7px}
      .ct::after{content:'';flex:1;height:1px;background:#21262d}
      .evh{--ec:#8b949e;background:linear-gradient(160deg,color-mix(in srgb,var(--ec) 12%,#0d1117),#0d1117 70%);border:1px solid color-mix(in srgb,var(--ec) 40%,#21262d);border-radius:14px;padding:11px 12px;transition:border-color .5s}
      .evh-top{display:flex;justify-content:space-between;align-items:flex-end;gap:8px}
      .evst{font-size:.76rem;font-weight:800;letter-spacing:.6px}
      .evsub{font-size:.62rem;letter-spacing:1px;color:#8b949e;text-transform:uppercase;margin-top:2px}
      .evsoc{font-size:1.9rem;font-weight:800;line-height:1;display:flex;align-items:baseline;gap:2px}
      .evsoc small{font-size:.8rem;color:#8b949e;font-weight:700}
      .evsoc #evcBolt{font-size:1.1rem;margin-right:2px}
      .evbar{position:relative;height:40px;margin:10px 0 9px;border-radius:10px;background:#0b0f14;border:1px solid #21262d;overflow:hidden}
      .evbar{box-shadow:inset 0 0 14px rgba(0,0,0,.55)}
      .evbar canvas{position:absolute;left:0;top:0;display:block}
      .evbar::after{content:'';position:absolute;inset:0;pointer-events:none;border-radius:inherit;
        background:linear-gradient(180deg,rgba(255,255,255,.22) 0,rgba(255,255,255,.06) 28%,rgba(255,255,255,0) 30%,rgba(255,255,255,0) 100%)}
      .evbar::before{content:'';position:absolute;left:8px;right:8px;top:4px;height:1.2px;background:rgba(255,255,255,.35);border-radius:1px;pointer-events:none;z-index:1}
      .eavail{display:inline-flex;align-items:center;gap:6px;margin-bottom:6px;font-size:.66rem;font-weight:700;letter-spacing:.3px;padding:3px 9px;border-radius:999px;border:1px solid}
      .eavail.free{color:#3fb950;background:rgba(63,185,80,.1);border-color:rgba(63,185,80,.4)}
      .eavail.busy{color:#f39c4b;background:rgba(243,156,75,.1);border-color:rgba(243,156,75,.4)}
      .eavail.na{color:#8b949e;background:rgba(139,148,158,.08);border-color:#30363d}
      .ekpi{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}
      .ek{background:#0d1117;border:1px solid #21262d;border-radius:9px;padding:6px 3px;text-align:center;min-width:0}
      .ek .v{font-size:.9rem;font-weight:800;color:#e6edf3;white-space:nowrap}.ek .v small{font-size:.62rem;color:#8b949e;margin-left:1px}
      .ek .l{font-size:.56rem;letter-spacing:1px;color:#8b949e;text-transform:uppercase;margin-top:1px}
      .esec{margin-top:9px;background:#0d1117;border:1px solid #21262d;border-radius:12px;padding:9px 11px}
      .est{font-size:.64rem;letter-spacing:1.4px;text-transform:uppercase;color:#8b949e;margin-bottom:7px;display:flex;justify-content:space-between;align-items:center}
      .es{font-size:.64rem;color:#8b949e;line-height:1.4}
      .ecmd{display:flex;align-items:center;gap:12px}
      .ebtn{position:relative;flex:0 0 auto;width:84px;height:84px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer;
            font:inherit;font-size:.68rem;font-weight:800;letter-spacing:.6px;color:#3fb950;background:radial-gradient(circle at 50% 35%,#1d3b2a,#0f1a14);border:1px solid rgba(63,185,80,.5);touch-action:none;user-select:none;-webkit-user-select:none}
      .ebtn.stop{color:#f39c4b;background:radial-gradient(circle at 50% 35%,#3a2a17,#1a130b);border-color:rgba(243,156,75,.5)}
      .ebtn:disabled{color:#6e7681;background:#161b22;border-color:#30363d;cursor:default}
      .ebtn .ering{position:absolute;inset:-5px;width:94px;height:94px}
      .ebtn #evcRing{transition:stroke-dasharray .1s}
      .ebtn.holding #evcRing{stroke-dasharray:283 283;transition:stroke-dasharray 1s linear}
      .ecmdtxt{font-size:.74rem;line-height:1.45;color:#c9d1d9}.ecmdtxt b{color:#e6edf3}
      .elock{display:inline-block;margin-top:6px;font-size:.66rem;color:#f4d03f;background:rgba(244,208,63,.1);border:1px solid rgba(244,208,63,.35);border-radius:8px;padding:3px 8px}
      .etog{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 0;border-top:1px solid #21262d;cursor:pointer;-webkit-tap-highlight-color:transparent}
      .etog:first-of-type{border-top:none}
      .etog .et{font-size:.78rem;color:#e6edf3}
      .esw{width:38px;height:21px;border-radius:11px;background:#30363d;position:relative;flex-shrink:0;transition:background .2s}
      .esw::after{content:'';position:absolute;top:3px;left:3px;width:15px;height:15px;border-radius:50%;background:#fff;transition:left .2s}
      .etog.on .esw{background:#3fb950}.etog.on .esw::after{left:20px}
      .etog.busy{opacity:.6;pointer-events:none}.etog.na{opacity:.45}
      .eshare{padding-top:7px;border-top:1px solid #21262d}
      .eshr{display:flex;justify-content:space-between;font-size:.78rem;color:#e6edf3}.eshr b{font-weight:700}
      .esplit{display:flex;height:10px;border-radius:5px;overflow:hidden;margin:6px 0 2px;background:#21262d}
      #evcShareCar{background:#29c4f6;transition:width .2s}#evcShareHome{background:#3fb950;transition:width .2s}
      .eshl{display:flex;justify-content:space-between;font-size:.62rem;color:#8b949e;margin-top:2px}
      .erange{width:100%;margin:6px 0 4px;accent-color:#3fb950;cursor:pointer}
      .erange:disabled{opacity:.45;cursor:not-allowed}
      .ecur{display:flex;justify-content:space-between;align-items:flex-end;gap:8px}
      .esub{font-size:.66rem;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#8b949e;margin:2px 0 2px}
      .erange.elim{accent-color:#f4d03f}
      .ebig{font-size:1.5rem;font-weight:800;color:#e6edf3}.ebig small{font-size:.8rem;color:#8b949e;margin-left:2px}.ebig span{font-size:.78rem;color:#8b949e;font-weight:600;margin-left:4px}
      .eunit{display:inline-flex;border:1px solid #30363d;border-radius:8px;overflow:hidden;font-size:.64rem;font-weight:700;letter-spacing:0}
      .eunit span{padding:2px 9px;color:#8b949e;cursor:pointer}.eunit span.on{background:#1f6feb;color:#fff}
      .echips{display:flex;flex-wrap:wrap;gap:5px;margin-top:4px}
      .echip{display:inline-flex;align-items:center;gap:4px;font-size:.64rem;padding:3px 8px;border-radius:8px;border:1px solid #30363d;background:#161b22;color:#c9d1d9}
      .echip .ld{width:10px;height:3px;background:#3fb950;border-radius:2px}.echip .ls{width:10px;border-top:2px dashed #e6edf3}
      .ehist div{display:flex;justify-content:space-between;gap:8px;font-size:.7rem;padding:5px 0;border-top:1px solid #21262d;color:#c9d1d9}
      .ehist div:first-child{border-top:none}.ehist b{color:#e6edf3;font-weight:600;text-align:right}
      .eacts{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:8px}
      .eact{font:inherit;font-size:.7rem;font-weight:700;padding:6px 11px;border-radius:9px;border:1px solid #30363d;background:#161b22;color:#c9d1d9;cursor:pointer;touch-action:none;user-select:none;position:relative;overflow:hidden}
      .eact::before{content:'';position:absolute;left:0;top:0;bottom:0;width:0;background:rgba(243,156,75,.3)}
      .eact.holding::before{width:100%;transition:width 1s linear}
      .eact:disabled{opacity:.45}
      .mi{cursor:pointer}
      svg .mi{pointer-events:bounding-box}
      .pvi.mi:hover,.st.mi:hover,.vk.mi:hover{border-color:#58a6ff}
      ha-icon.sico{--mdc-icon-size:16px;width:16px;height:16px;display:inline-flex}
      .sec-t ha-icon.sico{--mdc-icon-size:15px;width:15px;height:15px;color:#a8c1ff}
      .ffc.lite svg *{filter:none!important}
      .ffc.lite .tgoo{display:none}
      .ffc.lite #arcSunGlow1,.ffc.lite #arcSunGlow2{display:none}
      .ffc.lite .tab.on{background:rgba(76,98,217,.25);border-color:#a8c1ff;box-shadow:0 0 6px rgba(143,180,255,.45)}
      .ffc.lite .tab{transition:none}
      .ffc.lite .vico{animation:none!important}
      .tabs{position:relative;margin:2px -6px 4px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}
      .tabs::-webkit-scrollbar{display:none}
      .tabs.can{cursor:grab}.tabs.drag{cursor:grabbing;user-select:none}.tabs.drag .tab{pointer-events:none}
      .tabs{-webkit-mask-image:linear-gradient(to right,#000 0,#000 calc(100% - 22px),transparent);mask-image:linear-gradient(to right,#000 0,#000 calc(100% - 22px),transparent)}
      .ttrack{position:relative;display:inline-flex;gap:5px;padding:8px 6px;min-width:100%;box-sizing:border-box;justify-content:center}
      .tgoo{position:absolute;left:0;top:0;pointer-events:none;overflow:visible}
      .tab{position:relative;z-index:1;display:inline-flex;align-items:center;gap:4px;white-space:nowrap;font:inherit;font-size:.72rem;font-weight:700;letter-spacing:.2px;color:#8b949e;
           background:rgba(22,27,34,.75);border:1px solid #30363d;border-radius:999px;padding:7px 10px;cursor:pointer;transition:color .3s,background .3s,border-color .3s;-webkit-tap-highlight-color:transparent}
      .tab .ti{display:inline-flex;line-height:0}
      .tab .ti .sico{width:16px;height:16px}
      .tab.on .ti{color:#a8c1ff;filter:drop-shadow(0 0 4px rgba(143,180,255,.7))}
      .sec-t{display:inline-flex;align-items:center;gap:7px}
      .sec-t .sico{width:15px;height:15px;color:#a8c1ff}
      .tab.on{color:#e6edf3;background:transparent;border-color:transparent;text-shadow:0 0 8px rgba(143,180,255,.6)}
      .tpanels{overflow:hidden;transition:height .38s cubic-bezier(.2,.8,.2,1)}
      .tpanel{padding-top:6px}
      .sec-h{cursor:pointer;user-select:none;-webkit-user-select:none;margin-bottom:0}
      .sec-h::after{display:none}
      .sec-h .chev{display:inline-block;width:12px;transition:transform .2s;color:#8b949e}
      .sec.open .sec-h .chev{transform:rotate(90deg)}
      .sec-h .sec-t{white-space:nowrap}
      .sec-h .sec-sum{flex:1;min-width:0;text-align:right;text-transform:none;letter-spacing:0;font-weight:600;color:#c9d1d9;font-size:.74rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .sec.open .sec-h .sec-sum{visibility:hidden}
      .pin{display:inline-flex;align-items:center;gap:3px;padding:2px 7px 2px 5px;border-radius:10px;border:1px solid #30363d;cursor:pointer;opacity:.55;font-size:.72rem;letter-spacing:0}
      .pin.on{opacity:1;border-color:#58a6ff;background:rgba(88,166,255,.12)}
      .pin input{margin:0;width:12px;height:12px;accent-color:#58a6ff;cursor:pointer}
      .sec-b{display:none;padding-top:10px}
      .sec.open .sec-b{display:block}
      .cch-h .hsel{display:inline-flex;gap:3px}
      .hb{font:inherit;font-size:.68rem;font-weight:700;letter-spacing:0;padding:2px 7px;border-radius:8px;border:1px solid #30363d;background:#161b22;color:#8b949e;cursor:pointer}
      .hb.on{color:#0d1117;background:#58a6ff;border-color:#58a6ff}
      .cam{position:relative;border-radius:10px;overflow:hidden;background:#000;aspect-ratio:16/9;border:1px solid #21262d}
      .cam-v,.cam-v img,.cam-v ha-camera-stream{width:100%;height:100%;display:block}
      .cam-v img{object-fit:cover}
      .cam-off{display:none;position:absolute;inset:0;align-items:center;justify-content:center;color:#8b949e;font-size:.8rem}
      .ptz{position:absolute;right:10px;bottom:10px;width:108px;height:108px;border-radius:50%;background:rgba(13,17,23,.45);backdrop-filter:blur(3px);border:1px solid rgba(255,255,255,.12)}
      .pz{position:absolute;width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:rgba(22,27,34,.75);color:#e6edf3;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;touch-action:none;user-select:none;-webkit-user-select:none;transition:background .15s,transform .1s}
      .pz.on,.pz:active{background:#1f6feb;transform:scale(.92)}
      .pz.up{left:36px;top:2px}.pz.down{left:36px;bottom:2px}.pz.left{left:2px;top:36px}.pz.right{right:2px;top:36px}
      .pz.home{left:36px;top:36px}.pz.dot{width:12px;height:12px;left:48px;top:48px;background:rgba(255,255,255,.25);border:none;cursor:default}
      .stc{background:#0d1117;border:1px solid #21262d;border-radius:10px;padding:8px 8px 6px;margin-bottom:8px}
      .st-info{text-transform:none;letter-spacing:0;color:#c9d1d9;font-weight:600}
      .cch-info{font-size:.7rem;color:#8b949e;text-align:right;margin-top:3px}
      .pvf{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-bottom:2px}
      .pvi{text-align:center;background:#0d1117;border:1px solid #21262d;border-radius:8px;padding:6px 2px}
      .pvi .ico{font-size:.95rem;margin-bottom:2px}
      .pvi .lbl{font-size:.6rem;color:#8b949e;letter-spacing:1px;text-transform:uppercase;margin-bottom:2px}
      .pvi .val{font-size:.88rem;font-weight:700;color:#c9d1d9}
      .pvi .val.yw{color:#f4d03f} text{font-family:'Segoe UI',Arial,sans-serif}
      .pvi .val.gn{color:#3fb950}
      .pvf.six{grid-template-columns:repeat(6,1fr)}
      .pvi{min-width:0}
      .ffc{container-type:inline-size;container-name:ffc}
      /* narrow card (phones, narrow dashboard columns): fewer columns, bigger SVG labels */
      @container ffc (max-width:440px){
        .pvf.six{grid-template-columns:repeat(3,1fr)}
        svg text.sm{font-size:13.5px}
        svg text.md{font-size:15.5px}
        svg text.lg{font-size:10px}
        svg text.bd{font-size:11.5px}
      }
      .hdr .pill{display:inline-flex;align-items:center;gap:6px;font-size:.64rem;font-weight:700;letter-spacing:1.5px;padding:2px 9px;border-radius:10px;border:1px solid #3fb950;color:#3fb950;background:rgba(63,185,80,.08)}
      .hdr .pill{position:relative;overflow:hidden;user-select:none;-webkit-user-select:none}
      .hdr .pill .hold{position:absolute;left:0;top:0;bottom:0;width:0;background:currentColor;opacity:.25;transition:width .1s}
      .hdr .pill.holding .hold{width:100%;transition:width .8s linear}
      .hdr .pill > span:not(.hold){position:relative}
      .hdr .pill.pending{animation:gpend 1s ease-in-out infinite}
      @keyframes gpend{50%{opacity:.45}}
      .gmodal{display:none;position:absolute;inset:0;z-index:20;align-items:flex-start;justify-content:center;padding-top:70px;box-sizing:border-box;background:rgba(1,4,9,.72);border-radius:12px;backdrop-filter:blur(2px)}
      .gbox{width:min(320px,86%);background:#161b22;border:1px solid #30363d;border-radius:14px;padding:16px;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.6)}
      .gmodal[data-mode=off] .gbox{color:#f39c4b;border-color:rgba(243,156,75,.45)}
      .gmodal[data-mode=on] .gbox{color:#3fb950;border-color:rgba(63,185,80,.45)}
      .gmodal[data-mode=on] .gx{display:none}
      .gmodal[data-mode=ems] .gbox{color:#3fb950;border-color:rgba(63,185,80,.45)}
      .gmodal[data-mode=ems] .gbtns button.ok{background:#3fb950;color:#0d1117}
      .gbtns button:disabled{opacity:.4;cursor:default}
      .ems-opts{display:flex;flex-direction:column;gap:6px;margin-top:8px;max-height:260px;overflow:auto}
      .eo{font:inherit;font-size:.82rem;font-weight:600;text-align:left;padding:9px 12px;border-radius:9px;border:1px solid #30363d;background:#0d1117;color:#c9d1d9;cursor:pointer}
      .eo small{font-size:.66rem;color:#8b949e;margin-left:6px;font-weight:500}
      .eo.on{border-color:#3fb950;background:rgba(63,185,80,.12);color:#e6edf3}
      .hdr .pill.emsp{text-transform:none;letter-spacing:.3px;font-size:.66rem;cursor:pointer;white-space:nowrap;max-width:60%;overflow:hidden;text-overflow:ellipsis}
      .hdr .pill.emsp .emsk{font-size:.56rem;letter-spacing:1px;color:#8b949e;font-weight:700}
      .ct.hdr{flex-wrap:wrap;row-gap:5px}
      .gtitle{font-size:.74rem;letter-spacing:1.5px;text-transform:uppercase;color:#8b949e;margin:6px 0 4px}
      .gtext{font-size:.92rem;font-weight:600;color:#e6edf3;line-height:1.4}
      .gbtns{display:flex;gap:8px;margin-top:14px}
      .gbtns button{flex:1;padding:8px;border-radius:9px;border:1px solid #30363d;background:#0d1117;color:#c9d1d9;font-weight:700;font-size:.88rem;cursor:pointer;font-family:inherit}
      .gbtns button.ok{background:currentColor;border-color:transparent}
      .gmodal[data-mode=off] .gbtns button.ok{background:#f39c4b;color:#0d1117}
      .gmodal[data-mode=on] .gbtns button.ok{background:#3fb950;color:#0d1117}
      .hdr .pill .dot{width:6px;height:6px;border-radius:50%;background:currentColor;box-shadow:0 0 6px currentColor}
      .ems{display:inline-flex;align-items:center;gap:9px;background:#0d1117;border:1px solid #21262d;border-radius:10px;padding:6px 12px 6px 7px;margin:-2px 0 6px}
      .ems-ico{width:26px;height:26px;border-radius:7px;background:rgba(63,185,80,.12);color:#3fb950;display:flex;align-items:center;justify-content:center;font-size:.9rem}
      .ems-l{font-size:.58rem;color:#8b949e;letter-spacing:1.5px;text-transform:uppercase}
      .ems-v{font-size:.8rem;font-weight:700;color:#3fb950}
      .cons{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px}
      .cn{--c:#58a6ff;position:relative;cursor:pointer;border-radius:16px;padding:12px 8px 10px;text-align:center;
          background:linear-gradient(160deg,color-mix(in srgb,var(--c) 14%,#161b22),#0d1117 75%);
          border:1px solid color-mix(in srgb,var(--c) 22%,#21262d);transition:border-color .4s,box-shadow .4s}
      .cn.on{border-color:color-mix(in srgb,var(--c) 70%,transparent);box-shadow:0 0 14px color-mix(in srgb,var(--c) 30%,transparent)}
      .cn ha-icon{--mdc-icon-size:24px;color:var(--c);display:block;margin:0 auto 6px;height:24px}
      .cn .nm{font-size:.8rem;font-weight:700;color:#e6edf3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .cn .pw{font-size:.78rem;color:#c9d1d9;margin-top:2px;font-variant-numeric:tabular-nums}
      .meter{position:relative;height:8px;margin:9px auto 0;width:78%;border-radius:4px;overflow:hidden;
             background:linear-gradient(180deg,#05070a,#1b2027 45%,#2e353e 50%,#1b2027 55%,#05070a);border:1px solid #2a313a}
      .meter .mk{position:absolute;top:1px;bottom:1px;width:4px;margin-left:-2px;left:50%;border-radius:1px;background:var(--c);box-shadow:0 0 6px var(--c)}
      .cch{margin-top:10px;background:#0d1117;border:1px solid #21262d;border-radius:10px;padding:8px 8px 6px}
      .cch-h{display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;font-size:.64rem;letter-spacing:1px;text-transform:uppercase;color:#8b949e;margin-bottom:4px}
      .cch-h #cChartInfo{text-transform:none;letter-spacing:0}
      .cch-w{position:relative;touch-action:pan-y}
      .cch-tip{display:none;position:absolute;top:4px;pointer-events:none;background:rgba(22,27,34,.95);border:1px solid #30363d;border-radius:8px;padding:6px 8px;font-size:.72rem;color:#c9d1d9;min-width:110px;box-shadow:0 4px 14px rgba(0,0,0,.5);z-index:2}
      .cch-tip .tt{font-weight:800;color:#e6edf3;margin-bottom:3px}
      .cch-tip div{display:flex;align-items:center;gap:5px;white-space:nowrap}
      .cch-tip b{margin-left:auto;padding-left:8px;font-variant-numeric:tabular-nums}
      .cch-tip i,.cch-leg i{display:inline-block;width:8px;height:8px;border-radius:2px;flex-shrink:0}
      .cch-tip i.tot,.cch-leg i.tot{background:none;border-top:2px dashed #e6edf3;height:0;border-radius:0;margin-top:2px}
      .cch-leg{display:flex;flex-wrap:wrap;gap:4px 10px;margin-top:5px;font-size:.68rem;color:#8b949e}
      .cch-leg span{display:inline-flex;align-items:center;gap:4px}
      .cch-leg b{color:#c9d1d9;font-weight:600}
      .vent{--vc:#8b949e;background:linear-gradient(160deg,color-mix(in srgb,var(--vc) 10%,#0d1117),#0d1117 70%);border:1px solid color-mix(in srgb,var(--vc) 35%,#21262d);border-radius:10px;padding:9px;transition:border-color .5s,background .5s}
      .vrow{display:flex;align-items:center;gap:10px;margin-bottom:8px}
      .vico{position:relative;width:40px;height:40px;flex-shrink:0;border-radius:10px;display:flex;align-items:center;justify-content:center;color:var(--vc);
            background:color-mix(in srgb,var(--vc) 14%,#161b22);border:1px solid color-mix(in srgb,var(--vc) 30%,#21262d)}
      .vico .vslash{position:absolute;inset:0;margin:auto}
      .vico.vpCool{animation:vpulse 2s ease-in-out infinite}.vico.vpWarm{animation:vpulse 1.6s ease-in-out infinite}.vico.vpHot{animation:vpulse 1.1s ease-in-out infinite}
      @keyframes vpulse{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--vc) 35%,transparent)}70%{box-shadow:0 0 0 10px transparent}100%{box-shadow:0 0 0 0 transparent}}
      .vtxt{min-width:0;flex:1}
      .vsub{font-size:.78rem;font-weight:700;color:color-mix(in srgb,var(--vc) 55%,#e6edf3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .vtmp{font-size:.68rem;color:#8b949e;margin-top:2px}
      .vpill{font-size:.64rem;font-weight:800;letter-spacing:1px;text-transform:uppercase;padding:2px 9px;border-radius:10px;color:var(--vc);border:1px solid color-mix(in srgb,var(--vc) 55%,transparent);background:color-mix(in srgb,var(--vc) 10%,transparent);white-space:nowrap}
      .vgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(58px,1fr));gap:4px}
      .vk{text-align:center;background:#0d1117;border:1px solid #21262d;border-radius:8px;padding:5px 2px}
      .vk .v{font-size:.86rem;font-weight:700;color:#c9d1d9;font-variant-numeric:tabular-nums}
      .vk .v small{font-size:.64rem;color:#8b949e;margin-left:1px}
      .vk .l{font-size:.6rem;color:#8b949e;letter-spacing:1px;text-transform:uppercase;margin-top:1px}
      .vfi{display:flex;align-items:center;justify-content:center;gap:3px;color:#8b949e}
    </style>
    <div class="ffc${this._lite() ? ' lite' : ''}" style="position:relative;background:${bgCss};${bgBlur}border:1px solid rgba(48,54,61,${Math.max(0.25, bgA).toFixed(2)});border-radius:12px;padding:13px;box-shadow:0 4px 20px rgba(0,0,0,${(0.4 * bgA).toFixed(2)});width:100%;box-sizing:border-box;">
      ${this._gridSwitchEnabled() ? `<div class="gmodal" id="gridModal">
        <div class="gbox">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14,36 L18.5,10 L20,4 L21.5,10 L26,36"/><path d="M8,12 H32 M11,19 H29"/><path class="gx" d="M6,6 L34,34"/></svg>
          <div class="gtitle">Modalità impianto</div>
          <div class="gtext" id="gridModalText"></div>
          <div class="gbtns"><button id="gridModalNo">Annulla</button><button id="gridModalOk" class="ok">Procedi</button></div>
        </div>
      </div>` : ''}
      <div class="ct hdr">⚡ <span id="cardTitle">${cardTitle}</span>
        ${showGridStatus ? `<span id="gridStatusPill" class="pill"><span class="hold"></span><span class="dot"></span><span id="gridStatusText">--</span></span>` : ''}
        ${showEms ? `<span id="emsBadge" class="pill emsp"><span class="hold"></span><span>☆ <b class="emsk">EMS</b> <span id="emsModeVal">--</span></span></span>` : ''}
        <span id="battStatusBadge" style="margin-left:auto;font-size:.64rem;font-weight:700;letter-spacing:1.5px;padding:1px 8px;border-radius:8px;background:#21262d;color:#8b949e;text-transform:uppercase">RIPOSO</span></div>
      ${showEms ? `<div class="gmodal" id="emsModal"><div class="gbox ems-box">
          <div class="gtitle">Modalità EMS</div>
          <div class="ems-opts" id="emsOpts"></div>
          <div class="gbtns"><button id="emsNo">Annulla</button><button id="emsOk" class="ok">Applica</button></div>
        </div></div>` : ''}
      <div style="width:100%;max-width:520px;margin:0 auto;position:relative">${battLiquidHtml}<svg id="flowSvg" viewBox="-16 0 536 548" style="width:100%;display:block;position:relative">
      <defs>
        <filter id="arcSunF" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="7"/></filter>
        <filter id="arcSunF2" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="3"/></filter>
        <filter id="moonF"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <radialGradient id="dynAuraG" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="rgba(30,100,200,.28)"/><stop offset="55%" stop-color="rgba(30,80,160,.10)"/><stop offset="100%" stop-color="rgba(0,0,0,0)"/></radialGradient>
        <radialGradient id="sunCG" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="rgba(255,255,220,.98)"/><stop offset="40%" stop-color="rgb(255,125,10)"/><stop offset="100%" stop-color="rgba(255,130,10,.6)"/></radialGradient>
        <linearGradient id="arcDayGrad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="rgba(255,180,50,0)"/><stop offset="20%" stop-color="rgba(255,200,70,.5)"/><stop offset="50%" stop-color="rgba(255,228,110,.92)"/><stop offset="80%" stop-color="rgba(255,200,70,.5)"/><stop offset="100%" stop-color="rgba(255,180,50,0)"/></linearGradient>
        <linearGradient id="arcNightGrad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="rgba(140,170,255,0)"/><stop offset="30%" stop-color="rgba(155,185,255,.35)"/><stop offset="50%" stop-color="rgba(200,215,255,.7)"/><stop offset="70%" stop-color="rgba(155,185,255,.35)"/><stop offset="100%" stop-color="rgba(140,170,255,0)"/></linearGradient>
        <linearGradient id="battCapGrad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#2d2d2d"/><stop offset="18%" stop-color="#8f8f8f"/><stop offset="50%" stop-color="#ececec"/><stop offset="82%" stop-color="#7a7a7a"/><stop offset="100%" stop-color="#242424"/></linearGradient>
        <linearGradient id="battShellGrad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#050505"/><stop offset="18%" stop-color="#111"/><stop offset="50%" stop-color="#080808"/><stop offset="82%" stop-color="#111"/><stop offset="100%" stop-color="#030303"/></linearGradient>
        <linearGradient id="battGlassBody" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="rgba(255,255,255,0.03)"/><stop offset="15%" stop-color="rgba(255,255,255,0.22)"/><stop offset="33%" stop-color="rgba(255,255,255,0.05)"/><stop offset="50%" stop-color="rgba(255,255,255,0)"/><stop offset="67%" stop-color="rgba(255,255,255,0.05)"/><stop offset="85%" stop-color="rgba(255,255,255,0.18)"/><stop offset="100%" stop-color="rgba(255,255,255,0.03)"/></linearGradient>
        <linearGradient id="battFillHighlight" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="rgba(255,255,255,0.02)"/><stop offset="20%" stop-color="rgba(255,255,255,0.22)"/><stop offset="48%" stop-color="rgba(255,255,255,0.44)"/><stop offset="60%" stop-color="rgba(255,255,255,0.12)"/><stop offset="100%" stop-color="rgba(255,255,255,0)"/></linearGradient>
        ${dual?`<clipPath id="battBodyClipLeft"><rect x="53" y="145" width="30" height="118" rx="6"/></clipPath><clipPath id="battBodyClipRight"><rect x="85" y="145" width="30" height="118" rx="6"/></clipPath>`:`<clipPath id="battBodyClip"><rect x="53" y="145" width="62" height="118" rx="8"/></clipPath>`}
        <filter id="battGlowRed"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="battGlowOrange"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="battGlowGreen"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="battGlowCyan"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <linearGradient id="mbShellGrad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#1b2027"/><stop offset="45%" stop-color="#2a313a"/><stop offset="100%" stop-color="#14181d"/></linearGradient>
        <linearGradient id="mbCapGrad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#2d333b"/><stop offset="50%" stop-color="#8b949e"/><stop offset="100%" stop-color="#2d333b"/></linearGradient>
        <linearGradient id="mbSheenGrad" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="rgba(255,255,255,0)"/><stop offset="50%" stop-color="rgba(255,255,255,.35)"/><stop offset="100%" stop-color="rgba(255,255,255,0)"/></linearGradient>
        <clipPath id="mbClip"><rect x="11" y="132" width="46" height="107" rx="10"/></clipPath>
        <clipPath id="skyClip"><rect x="-16" y="-26" width="536" height="126"/></clipPath>
        <linearGradient id="shootGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>
        <linearGradient id="cloudGrad" x1="0" y1="0" x2="0" y2="1"><stop id="cloudGradTop" offset="0" stop-color="#e6edf3"/><stop id="cloudGradBot" offset="1" stop-color="#9aa7b8"/></linearGradient>
 <filter id="flowGlow" filterUnits="userSpaceOnUse" x="-20" y="0" width="560" height="520"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="gridNeon" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="battGlowBolt"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="iconGlowOrange" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" result="b"/><feFlood flood-color="rgba(255,140,0,0.6)" result="c"/><feComposite in="c" in2="b" operator="in" result="d"/><feMerge><feMergeNode in="d"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="iconGlowBlue" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" result="b"/><feFlood flood-color="rgba(30,144,255,0.6)" result="c"/><feComposite in="c" in2="b" operator="in" result="d"/><feMerge><feMergeNode in="d"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="iconGlowGreen" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" result="b"/><feFlood flood-color="rgba(46,204,113,0.6)" result="c"/><feComposite in="c" in2="b" operator="in" result="d"/><feMerge><feMergeNode in="d"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="iconGlowYellow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" result="b"/><feFlood flood-color="rgba(255,230,0,0.7)" result="c"/><feComposite in="c" in2="b" operator="in" result="d"/><feMerge><feMergeNode in="d"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <ellipse id="skyAura" cx="260" cy="84" rx="230" ry="110" fill="url(#dynAuraG)"/>
      ${this._buildSkySVG()}
      <path d="M 35,78 Q 260,-45 485,78 Z" fill="rgba(30,100,200,.05)"/>
      <line x1="8" y1="78" x2="512" y2="78" stroke="rgba(255,255,255,.12)" stroke-width="1" stroke-dasharray="3,8"/>
      <circle cx="35" cy="78" r="3.5" fill="rgba(255,200,80,.7)"/>
      <circle cx="260" cy="78" r="2.5" fill="rgba(255,255,255,.25)"/>
      <circle cx="485" cy="78" r="3.5" fill="rgba(255,110,55,.7)"/>
      <text class="sm" id="arcRiseLabel" x="35" y="95" fill="rgba(255,255,255,.6)" font-size="12.5" text-anchor="middle">06:00</text>
      <text class="sm" x="260" y="95" fill="rgba(255,255,255,.35)" font-size="12.5" text-anchor="middle">12:00</text>
      <text class="sm" id="arcSetLabel" x="485" y="95" fill="rgba(255,255,255,.6)" font-size="12.5" text-anchor="middle">18:00</text>
      <path d="M 35,78 Q 260,-45 485,78" fill="none" stroke="url(#arcDayGrad)" stroke-width="2.2"/>
      <path d="M 485,78 Q 260,158 35,78" fill="none" stroke="url(#arcNightGrad)" stroke-width="1.5" stroke-dasharray="4,5" opacity=".35"/>
      <g id="arcSunGroup" opacity="1">
        <circle id="arcSunGlow2" cx="260" cy="35" r="28" fill="rgba(255,200,60,.12)" filter="url(#arcSunF)"><animate attributeName="r" values="28;34;28" dur="2.2s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.55;0.9;0.55" dur="2.2s" repeatCount="indefinite"/></circle>
        <circle id="arcSunGlow1" cx="260" cy="35" r="14" fill="rgba(255,200,60,.5)" filter="url(#arcSunF2)"><animate attributeName="r" values="14;17;14" dur="2.2s" repeatCount="indefinite"/></circle>
        <circle id="arcSunDot" cx="260" cy="35" r="7" fill="url(#sunCG)" stroke="rgba(255,255,200,.85)" stroke-width="1.2"><animate attributeName="r" values="7;8;7" dur="2.2s" repeatCount="indefinite"/></circle>
      </g>
      <g id="moonGroup" opacity="0" filter="url(#moonF)">
        <circle id="moonGlow" cx="260" cy="72" r="12" fill="rgba(180,205,255,.18)"/>
        <circle id="moonDot" cx="260" cy="72" r="6" fill="rgba(220,235,255,.92)" stroke="rgba(240,248,255,.9)" stroke-width="1.2"/>
      </g>
      <rect id="arcPvLabelRect" x="162" y="22" width="100" height="28" rx="14" fill="rgba(255,200,50,.22)" stroke="rgba(255,210,60,.5)" stroke-width="1.2"/>
      <text id="arcPvLabelText" x="210" y="36" text-anchor="middle" dominant-baseline="central" fill="rgba(255,235,110,.98)" font-size="15" font-weight="800">0 W ⚡</text>
      <g id="pvFlowGroup"></g>

      ${battGhostPath}
      <path d="M 399,175 C 350,175 375,202 315,202" fill="none" stroke="#1e3a5f" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.5"/>
      <path d="M 260,265 V 388" fill="none" stroke="#1e3a5f" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>

      <path id="flowGridIn" d="M 432,175 C 350,175 375,202 315,202" fill="none" stroke="#FF2929" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="12 6" filter="url(#flowGlow)" opacity="0" style="display:none"><animate attributeName="stroke-dashoffset" from="0" to="-24" dur="0.8s" repeatCount="indefinite"/></path>
      <path id="flowGridOut" d="M 432,175 C 350,175 375,202 315,202" fill="none" stroke="#2ecc71" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="12 6" filter="url(#flowGlow)" opacity="0" style="display:none"><animate attributeName="stroke-dashoffset" from="-24" to="0" dur="0.8s" repeatCount="indefinite"/></path>

      ${battFlowPaths}

      <path id="flowInvLoad" d="M 260,388 V 265" fill="none" stroke="#29c4f6" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="12 6" filter="url(#flowGlow)" opacity="0" style="display:none"><animate attributeName="stroke-dashoffset" from="-24" to="0" dur="0.8s" repeatCount="indefinite"/></path>

      <!-- Battery current/power placed above/below flow bar -->
      ${showBatt1 ? (dual ? battTextDual : battTextSingle) : ''}

      ${battIconSection}

      ${this.config.grid_icon_style === 'classic'
        ? `<g id="gridIconImg" transform="translate(399,133)" style="opacity:1"><image href="${iconPath}/grid-icon.png" x="0" y="0" width="121" height="121" preserveAspectRatio="xMidYMid meet"/></g>`
        : `<g id="gridIconImg" data-modern="1" transform="translate(399,133)" style="color:#8b949e;transition:color .5s">
        <ellipse cx="61" cy="111" rx="42" ry="7" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-width="1.2"/>
        <ellipse cx="61" cy="111" rx="26" ry="4" fill="currentColor" fill-opacity=".14"/>
        <ellipse cx="61" cy="111" rx="42" ry="7" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="6 10" opacity=".8">
          <animate attributeName="stroke-dashoffset" from="0" to="-32" dur="3s" repeatCount="indefinite"/></ellipse>
        <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" filter="url(#gridNeon)">
          <path d="M45,108 L57,26 L61,10 L65,26 L77,108" stroke-width="2.2"/>
          <path d="M28,34 H94 M36,54 H86" stroke-width="2.2"/>
          <path d="M53,40 L69,54 M69,40 L53,54 M51,62 L71,80 M71,62 L51,80 M48,86 L74,106 M74,86 L48,106 M51,62 H71 M48,86 H74" stroke-width="1.1" stroke-opacity=".75"/>
        </g>
        <g fill="currentColor"><circle cx="30" cy="39" r="2.2"/><circle cx="92" cy="39" r="2.2"/><circle cx="38" cy="59" r="2"/><circle cx="84" cy="59" r="2"/>
          <circle cx="61" cy="10" r="2.4"><animate attributeName="opacity" values="1;.3;1" dur="1.6s" repeatCount="indefinite"/></circle></g>
        <g fill="none" stroke="currentColor" stroke-width="1" stroke-opacity=".55">
          <path d="M92,39 Q106,48 119,43"/><path d="M84,59 Q102,68 119,63"/>
        </g>
        <g id="gridOffMark" style="display:none"><circle cx="61" cy="60" r="34" fill="none" stroke="#f85149" stroke-width="2.5" opacity=".85"/><path d="M37,84 L85,36" stroke="#f85149" stroke-width="2.5" stroke-linecap="round" opacity=".85"/></g>
        <g id="gridWires" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="3 14" opacity="0">
          <path d="M92,39 Q106,48 119,43"><animate attributeName="stroke-dashoffset" from="0" to="-34" dur="1.2s" repeatCount="indefinite"/></path>
          <path d="M84,59 Q102,68 119,63"><animate attributeName="stroke-dashoffset" from="0" to="-34" dur="1.2s" repeatCount="indefinite"/></path>
        </g>
      </g>`}
      <rect class="fpanel" x="413" y="255" width="94" height="${this.config.grid_voltage || this.config.grid_frequency ? 36 : 24}" rx="8" fill="rgba(22,27,34,.55)" stroke="rgba(139,148,158,.28)" stroke-width="1"/>
      <text id="fcGridVal" x="460" y="272" text-anchor="middle" font-size="15" font-weight="700" fill="#e05c00">-- W</text>
      ${this.config.grid_voltage || this.config.grid_frequency ? '<text class="lg" id="gridVF" x="460" y="285" text-anchor="middle" font-size="9" font-weight="600" fill="#8b949e">--</text>' : ''}
      <text class="md" id="gridImportVal" x="393" y="164" text-anchor="middle" font-size="12" font-weight="600" fill="#cde">-- kWh</text>
      <text class="md" id="gridExportVal" x="396" y="207" text-anchor="middle" font-size="12" font-weight="600" fill="#cde" style="display:none">-- kWh</text>

      ${invBlock}

      ${!modernHome && pv1Show ? `<text id="pv1label" x="-1" y="390" font-size="11" fill="#8b949e" letter-spacing="1">FV1</text>
      <text id="pv1FlowVal" x="-1" y="404" font-size="13.5" font-weight="700" fill="#ffe83c">-- W</text>` : ''}
      ${!modernHome && pv2Show ? `<text id="pv2label" x="-1" y="420" font-size="11" fill="#8b949e" letter-spacing="1">FV2</text>
      <text id="pv2FlowVal" x="-1" y="434" font-size="13.5" font-weight="700" fill="#ffe83c">-- W</text>` : ''}
      ${battBadge}
      ${supplyBlock}
      ${backupBlock}
      <g id="houseRow" transform="translate(0,30)">
      ${pv3txt}
      ${pv4txt}

      ${modernHome ? this._buildHouseSVG(pv1Show, pv2Show) : `<g id="homeIconImg" transform="translate(179,339)" style="opacity:1"><image href="${iconPath}/home-icon.png" x="0" y="0" width="160" height="160" preserveAspectRatio="xMidYMid meet"/></g>
      <text id="fcLoadVal" x="174" y="420" text-anchor="end" font-size="13" font-weight="700" fill="#F7F6D3">-- W</text>`}
      ${evtxt}
      </g>
      </svg></div>`+

      `<div style="display:flex;gap:8px;align-items:center;margin-top:10px">
        <div style="flex:1;display:flex;align-items:center;gap:4px"><span style="font-size:.58rem;color:#8b949e;letter-spacing:1px;text-transform:uppercase">FV</span><div style="flex:1;display:flex;gap:2px;align-items:flex-end;height:10px" id="pvBlocks"></div></div>
        <div style="flex:1;display:flex;align-items:center;gap:4px"><span style="font-size:.58rem;color:#8b949e;letter-spacing:1px;text-transform:uppercase">Pot</span><div style="flex:1;background:#21262d;border-radius:20px;height:9px;overflow:hidden;position:relative"><div id="pwrBar" style="position:absolute;inset:0;right:auto;width:0%;border-radius:20px;background:#3fb950;transition:width .4s,background .4s"></div></div></div>
      </div>
      <div class="dv"></div>
      ${this._orderSections({ bms: !showBattStats ? '' : `<div id="battStatsWrap">
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;margin-top:5px">
        <div class="st"><div class="l">${this._esc(this.config.label_cell_temp_minmax || 'TEMP CELLE MIN/MAX')}</div><div class="v" id="bTemp1">-- °C</div></div>
        <div class="st"><div class="l">${this._esc(this.config.label_bms_temp || 'TEMP BMS')}</div><div class="v" id="bTemp2">-- °C</div></div>
        <div class="st"><div class="l">${this._esc(this.config.label_total_pv_gen || 'PRODUZIONE FV TOT.')}</div><div class="v" id="bTotalPvGen">-- kWh</div></div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;margin-top:4px">
        <div class="st"><div class="l">${this._esc(this.config.label_min_cell || 'Cella Min')}</div><div class="v" id="bMinCell">-- V</div></div>
        <div class="st"><div class="l">${this._esc(this.config.label_max_cell || 'Cella Max')}</div><div class="v" id="bMaxCell">-- V</div></div>
        <div class="st"><div class="l">${this._esc(this.config.label_batt_dis || 'Scarica Batt.')}</div><div class="v" id="bBattDis">-- kWh</div></div>
      </div>
      ${(this.config._labels_custom_entities && (this.config.label_entity_custom1 || this.config.label_entity_custom2)) ? `<div style="display:grid;grid-template-columns:repeat(${this.config.label_entity_custom1 && this.config.label_entity_custom2 ? 2 : 1},1fr);gap:4px;margin-top:4px">
        ${[1, 2].filter(i => this.config['label_entity_custom' + i]).map(i => `<div class="st"><div class="l">${this._esc(this.config['label_custom' + i] || 'CAMPO ' + i)}</div><div class="v" id="bCustom${i}">--</div></div>`).join('')}
      </div>` : ''}
      <div style="margin-top:4px">
        <div class="st" style="display:flex;flex-direction:row;align-items:flex-end;justify-content:space-between;gap:8px;padding:4px 9px 5px;width:100%;box-sizing:border-box">
          <div class="l" id="bEnduStatLbl" style="margin-bottom:0;white-space:nowrap;line-height:1.4">${this._esc(this.config.label_endurance || 'AUTONOMIA')}</div>
          <div style="display:flex;align-items:flex-end;gap:10px;flex-shrink:0">
            <div class="v" id="bEnduranceStat" style="font-size:.88rem;line-height:1.2">--</div>
            <div id="bEnduranceTime" style="font-size:.7rem;color:#8b949e;letter-spacing:.3px;white-space:nowrap;line-height:1.4">Fino a --</div>
          </div>
        </div>
      </div>
      </div>`,
      inv: this._secHTML('inv', this._secTitle('inv', invSection), tiles6 ? `<div class="pvf six">
        <div class="pvi"><div class="ico">☀️</div><div class="lbl">FV Oggi</div><div class="val yw" id="invTodayPv">-- kWh</div></div>
        <div class="pvi"><div class="ico">🔋</div><div class="lbl">Carica Batt</div><div class="val" id="invTodayBattChg">-- kWh</div></div>
        <div class="pvi"><div class="ico">⚡</div><div class="lbl">Scarica Batt</div><div class="val" id="invTodayBattDis">-- kWh</div></div>
        <div class="pvi"><div class="ico">🗼</div><div class="lbl">Prelievo Rete</div><div class="val" id="invTodayGridImp">-- kWh</div></div>
        <div class="pvi"><div class="ico">📤</div><div class="lbl">Immissione</div><div class="val gn" id="invTodayGridExp">-- kWh</div></div>
        <div class="pvi"><div class="ico">🏡</div><div class="lbl">Consumo Oggi</div><div class="val" id="invTodayLoad">-- kWh</div></div>
      </div>` : `<div class="pvf">
        <div class="pvi"><div class="ico">☀️</div><div class="lbl">FV Oggi</div><div class="val yw" id="invTodayPv">-- kWh</div></div>
        <div class="pvi"><div class="ico">🔋</div><div class="lbl">Carica / Scarica</div><div class="val" id="invTodayBattChg">-- kWh</div><div class="val" id="invTodayBattDis" style="font-size:.74rem;color:#8b949e;margin-top:1px">-- kWh</div></div>
        <div class="pvi"><div class="ico">⚡</div><div class="lbl">Residua</div><div class="val" id="invRemCap">-- Ah</div><div class="val" id="invRemKwh" style="font-size:.74rem;color:#8b949e;margin-top:1px">-- kWh</div></div>
        <div class="pvi"><div class="ico">🏡</div><div class="lbl">Consumo Oggi</div><div class="val" id="invTodayLoad">-- kWh</div></div>
      </div>`),
      cons: this._buildConsumersHTML(esc), evc: this._buildEvcHTML(esc), vent: this._buildVentHTML(esc), stats: this._buildStatsHTML(esc), cam: this._buildCameraHTML(esc) })}
    </div>`;
    this._bindExtraSections();
    this._bindGridSwitch();
    this._bindEms();
    this._bindSections();
    this._bindTabs();
    this._bindMoreInfo();
    this._bindEvc();
    if (this._lite()) {
      const keep = '#flowBattIn,#flowBattOut,#flowGridIn,#flowGridOut,#flowInvLoad,#flowHomeEV,#pvFlowGroup';
      this.shadowRoot.querySelectorAll('animate,animateTransform,animateMotion').forEach(a => { if (!a.closest(keep)) a.remove(); });
    }
    this._smilToWaapi(this.shadowRoot);
    if (this._paused) this._setPaused(true);   // keep a rebuilt DOM paused while hidden
    this._bindChartHours();
    this._bindCamera();
  }

  _updateDynamic() {
    if (!this._hass || !this.config) return;
    const root = this.shadowRoot;
    const getEl = (id) => root.getElementById(id);
    const setText = (id, txt) => { const el = getEl(id); if (el) el.textContent = txt; };
    const setAttr = (id, attr, val) => { const el = getEl(id); if (el) el.setAttribute(attr, val); };
    const setDisplay = (id, visible) => { const el = getEl(id); if (!el) return; el.style.display = visible ? '' : 'none'; };

    // Fix #4: use null-aware helper so unavailable/unknown sensors show '--' not '0'
    const _n = (v, fallback = 0) => (v !== null && !isNaN(v)) ? v : fallback;
    const _nullOr0 = (v) => (v !== null && !isNaN(v)) ? v : 0; // for flow/direction values where 0 is valid

    const pv1 = _n(this._val(this.config.pv1_power, true));
    const pv2 = _n(this._val(this.config.pv2_power, true));
    const pv3 = this.config._show_pv_extra ? _n(this._val(this.config.pv3_power, true)) : 0;
    const pv4 = this.config._show_pv_extra ? _n(this._val(this.config.pv4_power, true)) : 0;
    const totalPvSensor = this._val(this.config.pv_total_power, true);
    const pvTotal = (totalPvSensor !== null && !isNaN(totalPvSensor) && totalPvSensor > 0) ? totalPvSensor : pv1 + pv2 + pv3 + pv4;
    const _gridPrimary = this._val(this.config.grid_active_power, true);
    let gridActive = _gridPrimary !== null ? _gridPrimary : _nullOr0(this._val(this.config.grid_power_alt, true));
    if (this.config.invert_grid_power) gridActive = -gridActive;
    const gridImport = _n(this._val(this.config.grid_import_energy));
    const gridExport = _n(this._val(this.config.grid_export_energy));
    const load = _n(this._val(this.config.consump, true));
    // Fix #9: store raw null so we can show '--' and use toFixed(2) to avoid float artefacts
    const _todayPvRaw = this._val(this.config.today_pv);
    const _todayBattChgRaw = this._val(this.config.today_batt_chg);
    const _todayLoadRaw = this._val(this.config.today_load);
    const todayPv = _n(_todayPvRaw);
    const todayBattChg = _n(_todayBattChgRaw);
    const todayLoad = _n(_todayLoadRaw);
    const battSoc1 = _n(this._val(this.config.battery_soc) ?? this._val(this.config.goodwe_battery_soc));
    let battPwr1 = _nullOr0(this._val(this.config.battery_power, true));
    if (this.config.invert_battery_power) battPwr1 = -battPwr1;
    let battCurr1 = _nullOr0(this._val(this.config.battery_current) ?? this._val(this.config.goodwe_battery_curr));
    if (this.config.invert_battery_power) battCurr1 = -battCurr1;
    const battVolt1 = _n(this._val(this.config.battery_voltage));
    const temp1_1 = _n(this._val(this.config.battery_temp1));
    const temp2_1 = _n(this._val(this.config.battery_temp2));
    const mos1 = _n(this._val(this.config.battery_mos));
    const minCell1 = _n(this._val(this.config.battery_min_cell));
    const maxCell1 = _n(this._val(this.config.battery_max_cell));
    const battDis1Raw = this._val(this.config.batt_dis);
    const battDis1 = _n(battDis1Raw);
    const invTemp = _n(this._val(this.config.inv_temp));

    // System limits – direct numbers
    // battery_cap_unit: 'ah' uses battery_full_ah; 'kwh' uses battery_full_wh (stored as kWh, converted to Wh internally)
    const capUnit = this.config.battery_cap_unit || 'ah';
    const fullAh  = capUnit === 'ah'  ? (Number(this.config.battery_full_ah)  || 0) : 0;
    // battery_full_wh entered in kWh (×1000 for internal Wh). In Ah mode, derive Wh from Ah × live voltage.
    // battVolt1 is read below — forward-declare safe because JS hoists var, but we use const so we
    // must read voltage first. We re-read it inline here before battVolt1 is const-declared.
    const _voltForCap = _n(this._val(this.config.battery_voltage));
    const fullWh  = capUnit === 'kwh' ? (Number(this.config.battery_full_wh) || 0) * 1000
                                      : (fullAh > 0 && _voltForCap > 0 ? fullAh * _voltForCap : 0);
    const invMax = Number(this.config.inverter_max_power) || 6000;
    const pvMax  = Number(this.config.pv_max_power)       || 7500;

    const remCap1 = fullAh > 0 ? (battSoc1 / 100) * fullAh : 0;
    // Fix #14: dual-battery charging ETA — battery2_full_wh entered in kWh, ×1000 for internal Wh
    const fullWh2 = Number(this.config.battery2_full_wh) > 0 ? Number(this.config.battery2_full_wh) * 1000 : fullWh;

    const dual = !!(this.config._show_battery2);
    const battSoc2 = dual ? _n(this._val(this.config.battery2_soc)) : 0;
    let battPwr2 = dual ? _nullOr0(this._val(this.config.battery2_power, true)) : 0;
    let battCurr2 = dual ? _nullOr0(this._val(this.config.battery2_current)) : 0;
    if (dual && this.config.invert_battery_power) { battPwr2 = -battPwr2; battCurr2 = -battCurr2; }
    const battVolt2 = dual ? _n(this._val(this.config.battery2_voltage)) : 0;
    const mos2 = dual ? _n(this._val(this.config.battery2_mos)) : 0;

    const chargerPower = _n(this._val(this.config.charger_power, true));
    const chargerCurrent = _n(this._val(this.config.charger_current));
    const chargerSoc = _n(this._val(this.config.charger_soc));
    const chargerEtaSensor = this._val(this.config.charger_eta);
    const chargerBattCapWh = Number(this.config.charger_battery_capacity_wh) || 0;
    const chargerStateStr = this._strVal(this.config.charger_state);

    const sun = this._sunData();
    const auraEl = getEl('skyAura');
    if (auraEl) auraEl.setAttribute('cy', (94 - Math.round((sun.bell || 0.5) * 22)).toString());
    ['arcSunDot', 'arcSunGlow1', 'arcSunGlow2'].forEach(id => { const e = getEl(id); if (e) { e.setAttribute('cx', sun.bx); e.setAttribute('cy', sun.by); } });
    getEl('arcSunGroup')?.setAttribute('opacity', sun.night ? '0' : '1');
    this._updateSky(sun);
    const moonGroup = getEl('moonGroup');
    if (sun.night) {
      ['moonGlow', 'moonDot'].forEach(id => { const e = getEl(id); if (e) { e.setAttribute('cx', sun.mx || 260); e.setAttribute('cy', sun.my || 72); } });
      if (moonGroup) moonGroup.setAttribute('opacity', '1');
    } else { if (moonGroup) moonGroup.setAttribute('opacity', '0'); }

    const pvTxt = (pvTotal >= 1000 ? (pvTotal / 1000).toFixed(2) + ' kW' : pvTotal.toFixed(0) + ' W') + ' ⚡';
    const pvLabelRect = getEl('arcPvLabelRect');
    const pvLabelText = getEl('arcPvLabelText');
    // production bubble: sized to its text and the text centred inside it (both ways)
    if (pvLabelRect && pvLabelText) {
      if (pvLabelText.textContent !== pvTxt || !this._pvLblW) {
        pvLabelText.textContent = pvTxt;
        try { this._pvLblW = Math.max(60, pvLabelText.getComputedTextLength() + 26); } catch (e) { this._pvLblW = 100; }
      }
      const w = this._pvLblW, h = 28;
      const cx = sun.t < 0.5 ? Math.max(4 + w / 2, sun.bx - 8 - w / 2) : Math.min(sun.bx + 14 + w / 2, 516 - w / 2);
      const top = Math.max(2, sun.by - 28);
      pvLabelRect.setAttribute('x', (cx - w / 2).toFixed(1)); pvLabelRect.setAttribute('y', top); pvLabelRect.setAttribute('width', w.toFixed(1));
      pvLabelText.setAttribute('x', cx.toFixed(1)); pvLabelText.setAttribute('y', (top + h / 2).toFixed(1));
    }
    setText('arcRiseLabel', sun.rise);
    setText('arcSetLabel', sun.set);

    if (pvTotal !== this._prevPvTotal || sun.bx !== this._prevSunPos.bx || sun.by !== this._prevSunPos.by) {
      this._prevPvTotal = pvTotal; this._prevSunPos = { bx: sun.bx, by: sun.by };
      const pvGroup = getEl('pvFlowGroup');
      if (pvGroup) { pvGroup.innerHTML = this._buildPvWaveHTML(sun.bx, sun.by, pvTotal); this._smilToWaapi(pvGroup); }
    }

    const flowDur = (w) => Math.max(0.5, 3.0 - (Math.min(Math.abs(w), 8000) / 8000) * 2.5).toFixed(2) + 's';
    const setFlow = (id, show, watts, durStr, color) => {
      const el = getEl(id); if (!el) return;
      el.setAttribute('opacity', show ? '1' : '0'); el.style.display = show ? '' : 'none';
      if (show && durStr !== undefined) this._setAnimDur(el, parseFloat(durStr));
      if (color !== undefined) el.setAttribute('stroke', color);
    };

    const absPwr1 = Math.abs(battPwr1);
    const isCharging1 = battPwr1 > 10;
    const showBattIn = battPwr1 > 10;
    const showBattOut = battPwr1 < -10;
    let battLineColor = '#8b949e', battDur = '4.0s', battShowIn = false, battShowOut = false;
    if (absPwr1 < 10) { battShowIn = false; battShowOut = false; }
    else if (absPwr1 < 50) { battShowIn = showBattIn; battShowOut = showBattOut; battLineColor = '#8b949e'; }
    else { battShowIn = showBattIn; battShowOut = showBattOut; battDur = flowDur(absPwr1);
      battLineColor = '#00c8ff'; }  // v1.8.0: battery flow always in the battery blue
    setFlow('flowBattIn', battShowIn, absPwr1, battDur, battLineColor);
    setFlow('flowBattOut', battShowOut, absPwr1, battDur, battLineColor);
    setFlow('flowGridIn', gridActive > 10, gridActive, flowDur(gridActive), '#FF2929');
    setFlow('flowGridOut', gridActive < -10, Math.abs(gridActive), flowDur(Math.abs(gridActive)), '#2ecc71');

    // flowInvLoad color — matches the dominant source feeding the home load
    // PV    → #ffe83c  (yellow,  matches PV flow lines)
    // Batt  → #f39c4b / #e67e22 / #f85149  (orange→red, matches battLineColor)
    // Grid  → #FF2929  (red,     matches flowGridIn)
    const absGrid = Math.abs(gridActive > 10 ? gridActive : 0);  // only count grid import
    const absBattOut = battPwr1 < -10 ? Math.abs(battPwr1) : 0;  // only count discharge
    const absPvLoad = pvTotal > 10 ? pvTotal : 0;
    // v1.9.0: house colour = mix of its sources, weighted by how much each one supplies:
    //   solar  = PV left after charging the battery and exporting  → yellow
    //   battery = discharge power                                  → battery blue
    //   grid    = import power                                     → red
    const pvToLoad = Math.max(0, absPvLoad - Math.max(0, battPwr1 + battPwr2) - (gridActive < -10 ? -gridActive : 0));
    const battToLoad = Math.max(0, -(battPwr1 + battPwr2));
    const srcSum = pvToLoad + battToLoad + absGrid;
    const SRC = { pv: [255, 232, 60], batt: [0, 200, 255], grid: [255, 41, 41] };
    let loadFlowColor = '#ffe83c';
    this._loadMix = { pv: 1, batt: 0, grid: 0 };
    if (srcSum > 10) {
      const w = { pv: pvToLoad / srcSum, batt: battToLoad / srcSum, grid: absGrid / srcSum };
      const rgb = [0, 1, 2].map(k => Math.round(w.pv * SRC.pv[k] + w.batt * SRC.batt[k] + w.grid * SRC.grid[k]));
      // keep mixes bright: scale up so the strongest channel reaches at least 230
      const mx = Math.max(...rgb), f = mx > 0 && mx < 230 ? 230 / mx : 1;
      loadFlowColor = '#' + rgb.map(v => Math.min(255, Math.round(v * f)).toString(16).padStart(2, '0')).join('');
      this._loadMix = w;
    }
    setFlow('flowInvLoad', load > 10, load, flowDur(load), loadFlowColor);

    // Icon glows
    const battIconWrap = getEl('battIconWrap');
    if (battIconWrap) { battIconWrap.setAttribute('filter', absPwr1 >= 50 ? 'url(#iconGlowBlue)' : ''); }
    const gridImg = getEl('gridIconImg');
    if (gridImg && gridImg.dataset.modern) {
      const offGrid = this._gridOnState() === false;
      const gCol = offGrid ? '#6e7681' : gridActive > 10 ? '#FF2929' : gridActive < -10 ? '#2ecc71' : '#8b949e';
      gridImg.style.color = gCol;
      const offMark = getEl('gridOffMark'); if (offMark) offMark.style.display = offGrid ? '' : 'none';
      const wires = getEl('gridWires');
      if (wires) {
        wires.setAttribute('opacity', Math.abs(gridActive) > 10 ? '1' : '0');
        // dots run toward the tower when importing, away from it when exporting
        wires.querySelectorAll('path').forEach(pth => {
          if (pth._ffcAnims) pth._ffcAnims.forEach(an => { an.playbackRate = gridActive > 10 ? -1 : 1; });
          else pth.querySelectorAll('animate').forEach(a => { a.setAttribute('from', gridActive > 10 ? '-34' : '0'); a.setAttribute('to', gridActive > 10 ? '0' : '-34'); });
        });
      }
    } else if (gridImg) { gridImg.style.opacity = Math.abs(gridActive) < 10 ? '0.4' : '1'; gridImg.setAttribute('filter', Math.abs(gridActive) >= 50 ? 'url(#iconGlowOrange)' : ''); }
    const homeImg = getEl('homeIconImg');
    if (homeImg && homeImg.dataset.modern) {
      homeImg.style.color = load > 10 ? loadFlowColor : '#8b949e';
      const win = getEl('homeWindows'); if (win) win.setAttribute('fill', load > 10 ? 'rgba(255,214,102,.55)' : '#1c2128');
      // each slope glows with its own string: full glow at half of the PV array max
      const half = Math.max(100, pvMax / 2);
      // ring under the house: ~25 px/s per kW of load, stopped below 10 W
      if (this._spin) {
        if (!this._spin.rings) this._spin.rings = {};
        if (!this._spin.rings.homeRing) this._spin.rings.homeRing = { off: 0, pps: 0 };
        this._spin.rings.homeRing.pps = load > 10 ? Math.min(180, 8 + load / 1000 * 25) : 0;
      }
      const gl = getEl('hpGlowL'), gr = getEl('hpGlowR');
      const glow = (w) => w > 10 ? (0.25 + 0.65 * Math.min(1, w / half)).toFixed(2) : '0';
      if (gl) gl.setAttribute('opacity', glow(pv1 + pv3));   // left slope: FV1 (+ FV3)
      if (gr) gr.setAttribute('opacity', glow(pv2 + pv4));   // right slope: FV2 (+ FV4)
      this._roofHeat({ L: pv1 + pv3, R: pv2 + pv4 }, half);
      // v1.9.0: a producing slope turns PV-yellow, like the sun → inverter flow
      [['roofL', pv1 + pv3], ['roofR', pv2 + pv4]].forEach(([id, w]) => {
        const r = getEl(id); if (!r) return;
        const on = w > 10;
        r.setAttribute('stroke', on ? '#ffe83c' : 'currentColor');
        r.setAttribute('fill', on ? 'rgba(255,232,60,.18)' : '#1b2230');
        r.setAttribute('filter', on ? 'url(#gridNeon)' : '');
      });
    } else if (homeImg) { homeImg.style.opacity = load > 10 ? '1' : '0.7'; homeImg.setAttribute('filter', load > 10 ? 'url(#iconGlowOrange)' : ''); }

    // Battery fill & stats
    if (dual) {
      const fill1 = this._battFill(battSoc1); const fill2 = this._battFill(battSoc2);
      const bf1 = getEl('battFillBar1'); if (bf1) { bf1.setAttribute('y', fill1.y); bf1.setAttribute('height', fill1.height); bf1.setAttribute('fill', fill1.color); bf1.setAttribute('filter', fill1.filter); }
      const bh1 = getEl('battFillHL1'); if (bh1) { bh1.setAttribute('y', fill1.y); bh1.setAttribute('height', fill1.height); }
      const bf2 = getEl('battFillBar2'); if (bf2) { bf2.setAttribute('y', fill2.y); bf2.setAttribute('height', fill2.height); bf2.setAttribute('fill', fill2.color); bf2.setAttribute('filter', fill2.filter); }
      const bh2 = getEl('battFillHL2'); if (bh2) { bh2.setAttribute('y', fill2.y); bh2.setAttribute('height', fill2.height); }
      setText('fcBattVal1', battSoc1 + '%'); setAttr('fcBattVal1', 'fill', fill1.textColor);
      setText('fcBattVal2', battSoc2 + '%'); setAttr('fcBattVal2', 'fill', fill2.textColor);
      setText('battVoltageFlow1', battVolt1.toFixed(1) + ' V'); setText('battVoltageFlow2', battVolt2.toFixed(1) + ' V');
      // Current & power placed outside battery group
      setText('battPwrFlow1', Math.abs(battPwr1).toFixed(0) + ' W');
      setText('battCurrFlow1', battCurr1.toFixed(1) + ' A');
      setText('battPwrFlow2', Math.abs(battPwr2).toFixed(0) + ' W');
      setText('battCurrFlow2', battCurr2.toFixed(1) + ' A');
      const bolt1 = getEl('battBoltGroup1'), bolt2 = getEl('battBoltGroup2');
      if (bolt1) bolt1.setAttribute('opacity', battPwr1 > 10 ? '1' : '0');
      if (bolt2) bolt2.setAttribute('opacity', battPwr2 > 10 ? '1' : '0');
      // Fix #16: bTemp1/bTemp2 written once below in the label override block — skip early write
      // bMinCell, bMaxCell, bBattDis handled by label override block below
    } else {
      const fill = this._battFill(battSoc1);
      const bf = getEl('battFillBar'); if (bf) { bf.setAttribute('y', fill.y); bf.setAttribute('height', fill.height); bf.setAttribute('fill', fill.color); bf.setAttribute('filter', fill.filter); }
      const bh = getEl('battFillHL'); if (bh) { bh.setAttribute('y', fill.y); bh.setAttribute('height', fill.height); }
      setText('fcBattVal', battSoc1 + '%'); setAttr('fcBattVal', 'fill', fill.textColor);
      setText('battVoltageFlow', battVolt1.toFixed(1) + ' V');
      setText('battPwrFlow', absPwr1.toFixed(0) + ' W');
      setText('battCurrFlow', battCurr1.toFixed(1) + ' A');
      const bolt = getEl('battBoltGroup'); if (bolt) bolt.setAttribute('opacity', battPwr1 > 10 ? '1' : '0');
      if (getEl('mbLiquid')) {
        setAttr('fcBattVal', 'fill', '#fff');
        this._bl = { ...(this._bl || { fill: null }), soc: Math.max(0, Math.min(100, battSoc1)), pw: battPwr1 };
        this._battLiqKick();
        // the light sheen still runs up while charging and down while discharging, over the liquid
        setAttr('mbSheenUp', 'opacity', battPwr1 >= 50 ? '1' : '0');
        setAttr('mbSheenDown', 'opacity', battPwr1 <= -50 ? '1' : '0');
      } else if (getEl('mbSeg0')) {
        const soc = Math.max(0, Math.min(100, battSoc1));
        const col = soc <= 20 ? '#f85149' : soc <= 40 ? '#f39c4b' : soc <= 75 ? '#3fb950' : '#00c8ff';
        for (let i = 0; i < 10; i++) {
          const frac = Math.max(0, Math.min(1, soc / 10 - i));
          const seg = getEl('mbSeg' + i);
          if (!seg) continue;
          seg.setAttribute('fill', frac > 0 ? col : '#1c2128');
          seg.setAttribute('opacity', frac > 0 ? (0.35 + 0.65 * frac).toFixed(2) : '1');
        }
        setAttr('fcBattVal', 'fill', '#fff');
        // sheen runs upward while charging (filling) and downward while discharging (draining)
        setAttr('mbSheenUp', 'opacity', battPwr1 >= 50 ? '1' : '0');
        setAttr('mbSheenDown', 'opacity', battPwr1 <= -50 ? '1' : '0');
      }
      // Fix #16: bTemp1/bTemp2 written once below in the label override block — skip early write
      // bMinCell, bMaxCell, bBattDis handled by label override block below
    }

    // Color and value for cell tiles — handled by label override block below

    // Endurance — works in both Ah mode (needs voltage to get Wh) and kWh mode (direct)
    let endHours = null, endText = '--', endColor = '#8b949e', isETA = false;
    const _socPct = battSoc1;  // use SOC directly for colour
    // v1.7.0: autonomy down to a reserve SOC, charge time up to a target SOC
    const socMin = Math.max(0, Math.min(95, Number(this.config.battery_reserve_soc) || 0));
    const socMax = Math.max(socMin + 5, Math.min(100, Number(this.config.battery_target_soc) || 100));
    const usable = (soc) => Math.max(0, soc - socMin) / 100;   // fraction above the reserve
    const missing = (soc) => Math.max(0, socMax - soc) / 100;  // fraction up to the target
    if (dual) {
      const totalRemWh = usable(battSoc1) * fullWh + usable(battSoc2) * fullWh2;
      const totalCapWh = fullWh + fullWh2;
      const totalPower = battPwr1 + battPwr2;
      if (totalCapWh > 0) {
        if (totalPower < -10) {
          endHours = totalRemWh / Math.abs(totalPower);
          endText = this._fmtEndurance(endHours); endColor = this._remCapColor(_socPct);
        } else if (totalPower > 10) {
          const missingWh = missing(battSoc1) * fullWh + missing(battSoc2) * fullWh2;
          endHours = Math.max(0, missingWh / totalPower);
          endText = this._fmtEndurance(endHours); endColor = '#00d7ff'; isETA = true;
        }
      }
    } else {
      // simpler: remWh from SOC × fullWh; if fullWh=0 (not configured), try Ah×V fallback
      const capWh = fullWh > 0 ? fullWh : (fullAh > 0 && battVolt1 > 0 ? fullAh * battVolt1 : 0);
      const remWhFinal = usable(battSoc1) * capWh;
      if (battPwr1 < -10 && capWh > 0) {
        endHours = remWhFinal / Math.abs(battPwr1);
        endText = this._fmtEndurance(endHours); endColor = this._remCapColor(_socPct);
      } else if (battPwr1 > 10) {
        if (capWh > 0) {
          const missingWh = missing(battSoc1) * capWh;
          endHours = Math.max(0, missingWh / Math.abs(battPwr1));
          endText = this._fmtEndurance(endHours); endColor = '#00d7ff'; isETA = true;
        }
      }
    }
    // Total PV Generation stat tile
    const _totalPvGenEl = getEl('bTotalPvGen');
    if (_totalPvGenEl) {
      const totalPvGenEntity = this.config.total_pv_gen_entity || 'sensor.goodwe_total_pv_generation';
      const totalPvGenState = this._hass && this._hass.states[totalPvGenEntity];
      if (totalPvGenState && totalPvGenState.state !== 'unavailable' && totalPvGenState.state !== 'unknown') {
        const val = parseFloat(totalPvGenState.state);
        const unit = totalPvGenState.attributes?.unit_of_measurement || 'kWh';
        _totalPvGenEl.textContent = isNaN(val) ? '--' : val.toFixed(2) + ' ' + unit;
        _totalPvGenEl.style.color = '#f4d03f';
      } else {
        _totalPvGenEl.textContent = '-- kWh';
        _totalPvGenEl.style.color = '#8b949e';
      }
    }
    const pwrBar = getEl('pwrBar');
    if (pwrBar) {
      pwrBar.style.width = Math.min(absPwr1 / invMax * 100, 100).toFixed(1) + '%';
      pwrBar.style.background = absPwr1 < 50 ? '#8b949e' : isCharging1 ? '#2b59ff' :
        'linear-gradient(to right, #f4d03f, #f39c4b ' + ((absPwr1 / invMax * 100) * 0.5).toFixed(0) + '%, #f85149)';
    }
    const badge = getEl('battStatusBadge');
    if (badge) { badge.textContent = absPwr1 < 50 ? 'RIPOSO' : isCharging1 ? 'CARICA' : 'SCARICA'; badge.style.color = absPwr1 < 50 ? '#8b949e' : isCharging1 ? '#00d7ff' : '#3ce878'; }

    // ── v1.2.0: battery badge under the battery icon ──
    const _bState = absPwr1 < 50 ? 'RIPOSO' : isCharging1 ? 'CARICA' : 'SCARICA';
    const _bCol = absPwr1 < 50 ? '#8b949e' : isCharging1 ? '#00d7ff' : '#3ce878';
    setText('battBadgeText', _bState); setAttr('battBadgeText', 'fill', _bCol);
    setAttr('battBadgeRect', 'stroke', _bCol); setAttr('battBadgeDot', 'fill', _bCol);
    // When the battery badge is drawn, the header badge is redundant
    if (badge && getEl('battBadgeGroup')) badge.style.display = 'none';

    // ── v1.2.0: grid status pill ──
    const gsPill = getEl('gridStatusPill');
    if (gsPill) {
      const raw = this._strVal(this.config.grid_status_entity);
      let txt, col;
      if (!raw || raw === 'unavailable' || raw === 'unknown') { txt = '--'; col = '#8b949e'; }
      else if (/on.?grid|connected|grid.?tied/.test(raw) && !/dis/.test(raw)) { txt = 'IN RETE'; col = '#3fb950'; }
      else if (/off|island|disconnect|fault|backup|outage/.test(raw)) { txt = 'FUORI RETE'; col = '#f85149'; }
      else if (raw === 'on' || raw === 'true' || raw === '1') { txt = 'IN RETE'; col = '#3fb950'; }
      else { txt = raw.toUpperCase(); col = '#f39c4b'; }
      const gOn = this._gridOnState();
      if (this._gridPending && (gOn !== this._gridPending.wasOn || Date.now() > this._gridPending.until)) this._gridPending = null;
      if (this._gridPending) { txt = 'COMMUTAZIONE…'; col = '#f39c4b'; }
      gsPill.classList.toggle('pending', !!this._gridPending);
      if (this._gridSwitchEnabled()) gsPill.title = gOn === true ? 'Tieni premuto per passare FUORI RETE (OFF GRID)' : gOn === false ? 'Tieni premuto per tornare IN RETE (ON GRID)' : '';
      setText('gridStatusText', txt);
      gsPill.style.color = col; gsPill.style.borderColor = col;
      gsPill.style.background = col === '#3fb950' ? 'rgba(63,185,80,.08)' : col === '#f85149' ? 'rgba(248,81,73,.08)' : 'rgba(139,148,158,.08)';
    }

    // ── v1.2.0: EMS mode chip (keeps original casing of the state) ──
    if (getEl('emsModeVal')) {
      const st = this._hass.states[this.config.ems_mode_entity];
      const v = st && st.state !== 'unavailable' && st.state !== 'unknown' ? String(st.state) : '--';
      setText('emsModeVal', this._emsLabel(v));
    }

    // ── v1.2.0: energy supply bar — share of current power by source/sink ──
    if (getEl('supplyGroup')) {
      const sSolar = Math.max(0, pvTotal);
      const bSum = battPwr1 + battPwr2;
      const sChg = bSum > 10 ? bSum : 0;
      const sDis = bSum < -10 ? -bSum : 0;
      const sGrid = gridActive > 10 ? gridActive : 0;
      // v1.15.4: the bar shares out the real SOURCES only (solar + battery discharge + grid import).
      // Battery charging is not a source: it is the part of those sources going into the battery,
      // taken from solar first and then from the grid (it used to be added on top, so 2.3 kW of sun
      // with 1.9 kW of charge showed as ~55 % solar / 45 % charge).
      const tot = sSolar + sDis + sGrid;
      const chgSolar = Math.min(sChg, sSolar), chgGrid = Math.min(Math.max(0, sChg - sSolar), sGrid);
      const segSolar = sSolar - chgSolar, segChg = chgSolar + chgGrid, segGrid = sGrid - chgGrid;
      let x = 352; const W = 158;
      [['supSolar', segSolar], ['supChg', segChg], ['supDis', sDis], ['supGrid', segGrid]].forEach(([id, v]) => {
        const w = tot > 0 ? (v / tot) * W : 0;
        setAttr(id, 'x', x.toFixed(1)); setAttr(id, 'width', w.toFixed(1)); x += w;
      });
    }

    setText('invTempFlow', invTemp.toFixed(1) + ' °C');
    setText('invNameLabel', this.config.inverter_name || 'INV');
    setAttr('invTempFlow', 'fill', invTemp <= 45 ? '#58a6ff' : invTemp <= 55 ? '#f39c4b' : '#f85149');
    const invLoadPct = Math.min(load / invMax * 100, 100).toFixed(0);
    // Fix #8: toFixed() returns a string; use Number() for the colour comparison
    setText('invLoadPctFlow', invLoadPct + '%'); setAttr('invLoadPctFlow', 'fill', Number(invLoadPct) <= 50 ? '#3fb950' : '#f39c4b');

    const gridDir = gridActive > 10 ? '▼ ' : gridActive < -10 ? '▲ ' : '';
    // Fix #7: grid power now auto-switches to kW like load/PV (was always showing W)
    const absGrid2 = Math.abs(gridActive);
    setText('fcGridVal', gridDir + (absGrid2 >= 1000 ? (absGrid2 / 1000).toFixed(2) + ' kW' : absGrid2.toFixed(0) + ' W'));
    setAttr('fcGridVal', 'fill', gridActive > 10 ? '#FF2929' : gridActive < -10 ? '#2ecc71' : '#8b949e');
    setText('gridImportVal', '▼ ' + gridImport.toFixed(2) + ' kWh');
    setDisplay('gridExportVal', gridExport > 0);
    if (gridExport > 0) setText('gridExportVal', '▲ ' + gridExport.toFixed(2) + ' kWh');

    setText('fcLoadVal', load >= 1000 ? (load / 1000).toFixed(2) + ' kW' : load.toFixed(0) + ' W');
    setAttr('fcLoadVal', 'fill', load > 10 ? loadFlowColor : '#8b949e');
    // voltage / frequency next to the house and under the grid, string voltages under FV1–FV4
    const fmtV = (id) => { const v = this._val(this.config[id]); return v === null ? '-- V' : (v >= 100 ? v.toFixed(0) : v.toFixed(1)) + ' V'; };
    const fmtF = (id) => { const v = this._val(this.config[id]); return v === null ? '-- Hz' : v.toFixed(2) + ' Hz'; };
    if (this.config.load_voltage || this.config.load_frequency) {
      setText('loadV', this.config.load_voltage ? fmtV('load_voltage') : '');
      setText('loadF', this.config.load_frequency ? fmtF('load_frequency') : '');
    }
    if (this.config.grid_voltage || this.config.grid_frequency) {
      setText('gridVF', [this.config.grid_voltage ? fmtV('grid_voltage') : '', this.config.grid_frequency ? fmtF('grid_frequency') : ''].filter(Boolean).join(' · '));
    }
    [1, 2, 3, 4].forEach(i => { if (this.config['pv' + i + '_voltage']) setText('pv' + i + 'Volt', fmtV('pv' + i + '_voltage')); });
    // self-sufficiency / self-consumption of today (own sensors win, otherwise from today's energies)
    if (this.config._show_self_stats !== false && this.config._show_energy_supply) {
      const pct = (v) => v === null || !isFinite(v) ? null : Math.max(0, Math.min(100, v));
      let ss = pct(this._val(this.config.self_sufficiency_entity)), sc = pct(this._val(this.config.self_consumption_entity));
      if (ss === null && _todayLoadRaw !== null && this.config.grid_import_energy && todayLoad > 0.05) ss = pct((todayLoad - gridImport) / todayLoad * 100);
      if (sc === null && _todayPvRaw !== null && this.config.grid_export_energy && todayPv > 0.05) sc = pct((todayPv - gridExport) / todayPv * 100);
      setDisplay('selfGroup', ss !== null || sc !== null);
      setText('selfSuff', ss === null ? '--' : Math.round(ss) + '%');
      setText('selfCons', sc === null ? '--' : Math.round(sc) + '%');
      setAttr('selfSuff', 'fill', ss === null ? '#8b949e' : ss >= 70 ? '#3fb950' : ss >= 40 ? '#f39c4b' : '#f85149');
    }

    setText('pv1FlowVal', pv1 >= 1000 ? (pv1 / 1000).toFixed(2) + ' kW' : pv1.toFixed(0) + ' W');
    setText('pv2FlowVal', pv2 >= 1000 ? (pv2 / 1000).toFixed(2) + ' kW' : pv2.toFixed(0) + ' W');
    setDisplay('pv3label', this.config._show_pv_extra);
    setDisplay('pv3FlowVal', this.config._show_pv_extra);
    if (this.config._show_pv_extra) setText('pv3FlowVal', pv3 >= 1000 ? (pv3 / 1000).toFixed(2) + ' kW' : pv3.toFixed(0) + ' W');
    setDisplay('pv4label', this.config._show_pv_extra);
    setDisplay('pv4FlowVal', this.config._show_pv_extra);
    if (this.config._show_pv_extra) setText('pv4FlowVal', pv4 >= 1000 ? (pv4 / 1000).toFixed(2) + ' kW' : pv4.toFixed(0) + ' W');

    // Fix #9: use toFixed(2) to prevent floating-point artefacts; show '--' when sensor unavailable
    setText('invTodayPv',      _todayPvRaw      !== null ? todayPv.toFixed(2)      + ' kWh' : '-- kWh');
    setText('invTodayBattChg', _todayBattChgRaw !== null ? todayBattChg.toFixed(2) + ' kWh' : '-- kWh');
    setText('invTodayBattDis', battDis1Raw      !== null ? battDis1.toFixed(2)     + ' kWh' : '-- kWh');
    setText('invTodayLoad',    _todayLoadRaw    !== null ? todayLoad.toFixed(2)    + ' kWh' : '-- kWh');
    setText('sum_inv', 'FV ' + (_todayPvRaw !== null ? todayPv.toFixed(1) : '--') + ' · Consumo ' + (_todayLoadRaw !== null ? todayLoad.toFixed(1) : '--') + ' kWh');
    if (getEl('invTodayGridImp')) {
      const gi = this._val(this.config.grid_import_energy), ge = this._val(this.config.grid_export_energy);
      setText('invTodayGridImp', gi !== null ? gi.toFixed(2) + ' kWh' : '-- kWh');
      setText('invTodayGridExp', ge !== null ? ge.toFixed(2) + ' kWh' : '-- kWh');
    }
    // ── Remaining Ah + kWh ──
    // Each battery uses its OWN Ah capacity; battery2_full_ah defaults to fullAh if not set
    const fullAh2 = capUnit === 'ah'
      ? (Number(this.config.battery2_full_ah) > 0 ? Number(this.config.battery2_full_ah) : fullAh)
      : 0;
    const remCap2 = fullAh2 > 0 ? (battSoc2 / 100) * fullAh2 : 0;
    const totalRemAh = fullAh > 0 ? remCap1 + (dual ? remCap2 : 0) : null;
    // kWh remaining: always SOC-based from configured capacity — never voltage-dependent
    const totalRemKwh = fullWh > 0
      ? ((battSoc1 / 100) * fullWh + (dual ? (battSoc2 / 100) * fullWh2 : 0)) / 1000
      : null;
    const invRemCapEl = getEl('invRemCap');
    const invRemKwhEl = getEl('invRemKwh');
    const remColor = this._remCapColor(battSoc1);
    if (capUnit === 'ah') {
      // Ah mode: integer, no decimal, left-padded with plain spaces to 3 chars wide
      if (invRemCapEl) {
        const ahInt = totalRemAh !== null ? Math.round(totalRemAh) : null;
        invRemCapEl.textContent = ahInt !== null ? String(ahInt).padStart(3, ' ') + ' Ah' : '-- Ah';
        invRemCapEl.style.color = remColor;
        invRemCapEl.style.display = '';
        invRemCapEl.style.fontVariantNumeric = 'tabular-nums';
      }
      if (invRemKwhEl) invRemKwhEl.style.display = 'none';
    } else {
      // kWh mode: always 2 decimal places, e.g. "15.92 kWh"
      if (invRemCapEl) invRemCapEl.style.display = 'none';
      if (invRemKwhEl) {
        invRemKwhEl.textContent = totalRemKwh !== null ? totalRemKwh.toFixed(2) + ' kWh' : '-- kWh';
        invRemKwhEl.style.color = remColor;
        invRemKwhEl.style.display = '';
        invRemKwhEl.style.fontSize = '.88rem';
        invRemKwhEl.style.fontWeight = '700';
        invRemKwhEl.style.marginTop = '0';
      }
    }

    // ── Label entity overrides for stat tiles ──
    // Per-row: override active only when global gate ON AND label text ≠ its default
    const labelsOn = !!(this.config._labels_custom_entities);
    const _rowActive = (labelKey, def) => labelsOn && (this.config[labelKey] || def) !== def;

    // Read value from a custom entity key.
    // Returns {val: number, text: string, isText: false} for numeric entities.
    // Returns {val: null, text: stateString, isText: true} for text-state entities (e.g. "idle", "charging").
    // Returns null when entity is unavailable/unknown/missing.
    const _readVal = (entityKey) => {
      const eid = this.config[entityKey];
      if (!eid) return null;
      const s = this._hass && this._hass.states[eid];
      if (!s || s.state === 'unavailable' || s.state === 'unknown') return null;
      const v = parseFloat(s.state);
      if (!isNaN(v)) return { val: v, text: null, isText: false };
      // Non-numeric state (e.g. "idle", "charging", "on grid backup mode")
      return { val: null, text: String(s.state), isText: true };
    };
    // Keep _readNum as numeric-only shortcut (returns number or null)
    const _readNum = (entityKey) => {
      const r = _readVal(entityKey);
      return (r && !r.isText) ? r.val : null;
    };

    // Read the HA unit_of_measurement for a custom entity key.
    const _readUnit = (entityKey) =>
      this._hass?.states[this.config[entityKey]]?.attributes?.unit_of_measurement || '';

    // Smart value formatter: respects the entity's own unit.
    //   W / kW  → auto-range to kW at ≥1000 W
    //   V       → 3 decimal places
    //   °C / °F → 1 decimal place
    //   %       → 1 decimal place
    //   kWh / Wh / MWh → 2 decimal places
    //   anything else  → 2 decimal places
    // Also returns a colour appropriate for the unit.
    const _fmtCustom = (val, unit) => {
      const u = (unit || '').trim();
      let text, color;
      if (u === 'W') {
        if (Math.abs(val) >= 1000) { text = (val / 1000).toFixed(2) + ' kW'; }
        else                        { text = val.toFixed(0) + ' W'; }
        color = '#58a6ff';
      } else if (u === 'kW') {
        text = val.toFixed(2) + ' kW';
        color = '#58a6ff';
      } else if (u === 'V') {
        text = val.toFixed(3) + ' V';
        color = this._cellVoltColor(val);
      } else if (u === '°C' || u === '°F' || u === 'C' || u === 'F') {
        text = val.toFixed(1) + ' ' + (u.startsWith('°') ? u : '°' + u);
        color = this._cellTempColor(val);
      } else if (u === '%') {
        text = val.toFixed(1) + ' %';
        color = this._socColor(val);
      } else if (u === 'kWh' || u === 'Wh' || u === 'MWh') {
        text = val.toFixed(2) + ' ' + u;
        color = '#f4d03f';
      } else if (u === 'A') {
        text = val.toFixed(1) + ' A';
        color = '#cde';
      } else {
        // Unknown unit — show value + unit as-is
        text = val.toFixed(2) + (u ? ' ' + u : '');
        color = '#cde';
      }
      return { text, color };
    };

    // Cell temp tile
    const cellTempCustom = _rowActive('label_cell_temp_minmax', 'TEMP CELLE MIN/MAX') && this.config.label_entity_cell_temp;
    const _cellTempRaw = cellTempCustom ? _readVal('label_entity_cell_temp') : null;
    const temp1Final = (_cellTempRaw && !_cellTempRaw.isText) ? _cellTempRaw.val : temp1_1;
    const cellTempUnit = cellTempCustom ? _readUnit('label_entity_cell_temp') : '°C';

    // BMS temp tile
    const bmsTempCustom = _rowActive('label_bms_temp', 'TEMP BMS') && this.config.label_entity_bms_temp;
    const _bmsTempRaw = bmsTempCustom ? _readVal('label_entity_bms_temp') : null;
    const mosFinal = (_bmsTempRaw && !_bmsTempRaw.isText) ? _bmsTempRaw.val : mos1;
    const bmsTempUnit = bmsTempCustom ? _readUnit('label_entity_bms_temp') : '°C';

    // Min cell tile
    const minCellCustom = _rowActive('label_min_cell', 'Cella Min') && this.config.label_entity_min_cell;
    const _minCellRaw = minCellCustom ? _readVal('label_entity_min_cell') : null;
    const minCellFinal = (_minCellRaw && !_minCellRaw.isText) ? _minCellRaw.val : minCell1;
    const minCellUnit  = minCellCustom ? _readUnit('label_entity_min_cell') : 'V';

    // Max cell tile
    const maxCellCustom = _rowActive('label_max_cell', 'Cella Max') && this.config.label_entity_max_cell;
    const _maxCellRaw = maxCellCustom ? _readVal('label_entity_max_cell') : null;
    const maxCellFinal = (_maxCellRaw && !_maxCellRaw.isText) ? _maxCellRaw.val : maxCell1;
    const maxCellUnit  = maxCellCustom ? _readUnit('label_entity_max_cell') : 'V';

    // Batt dis tile
    const battDisCustom = _rowActive('label_batt_dis', 'Scarica Batt.') && this.config.label_entity_batt_dis;
    const _battDisRaw = battDisCustom ? _readVal('label_entity_batt_dis') : null;
    const battDisFinal = (_battDisRaw && !_battDisRaw.isText) ? _battDisRaw.val : battDis1;
    const battDisUnit  = battDisCustom ? _readUnit('label_entity_batt_dis') : 'kWh';

    // ── v1.15.0: two free tiles (label + any entity) ──
    [1, 2].forEach(i => {
      const el = getEl('bCustom' + i), key = 'label_entity_custom' + i;
      if (!el || !this.config[key]) return;
      const raw = _readVal(key);
      if (!raw) { el.textContent = '--'; el.style.color = '#8b949e'; }
      else if (raw.isText) { el.textContent = raw.text; el.style.color = '#c9d1d9'; }
      else {
        const u = _readUnit(key), fmt = _fmtCustom(raw.val, u);
        el.textContent = (Number.isInteger(raw.val) ? raw.val : +raw.val.toFixed(2)) + (u ? ' ' + u : ''); el.style.color = fmt.color;
      }
    });

    // ── Apply overrides to stat tiles ──
    const _bT1o = getEl('bTemp1');
    if (_bT1o) {
      if (cellTempCustom) {
        if (!_cellTempRaw) { _bT1o.textContent = '--'; _bT1o.style.color = '#8b949e'; }
        else if (_cellTempRaw.isText) { _bT1o.textContent = _cellTempRaw.text; _bT1o.style.color = '#c9d1d9'; }
        else { const fmt = _fmtCustom(_cellTempRaw.val, cellTempUnit); _bT1o.textContent = fmt.text; _bT1o.style.color = fmt.color; }
      } else {
        const t1 = this._val(this.config.battery_temp1), t2 = this._val(this.config.battery_temp2);
        const okT = [t1, t2].filter(v => v !== null);
        _bT1o.textContent = okT.length ? [t1, t2].map(v => v === null ? '--' : v.toFixed(1)).join(' / ') + ' °C' : '-- °C';
        _bT1o.style.color = okT.length ? this._cellTempColor(Math.max(...okT)) : '#8b949e';
      }
    }
    const _bT2o = getEl('bTemp2');
    if (_bT2o) {
      if (bmsTempCustom) {
        if (!_bmsTempRaw) { _bT2o.textContent = '--'; _bT2o.style.color = '#8b949e'; }
        else if (_bmsTempRaw.isText) { _bT2o.textContent = _bmsTempRaw.text; _bT2o.style.color = '#c9d1d9'; }
        else { const fmt = _fmtCustom(_bmsTempRaw.val, bmsTempUnit); _bT2o.textContent = fmt.text; _bT2o.style.color = fmt.color; }
      } else {
        const m1 = this._val(this.config.battery_mos);
        _bT2o.textContent = m1 === null ? '-- °C' : m1.toFixed(1) + (dual ? ' / ' + mos2.toFixed(1) : '') + ' °C';
        _bT2o.style.color = m1 === null ? '#8b949e' : this._cellTempColor(dual ? Math.max(mos1, mos2) : mos1);
      }
    }
    const _bMno = getEl('bMinCell');
    if (_bMno) {
      if (minCellCustom) {
        if (!_minCellRaw) { _bMno.textContent = '--'; _bMno.style.color = '#8b949e'; }
        else if (_minCellRaw.isText) { _bMno.textContent = _minCellRaw.text; _bMno.style.color = '#c9d1d9'; }
        else { const fmt = _fmtCustom(_minCellRaw.val, minCellUnit); _bMno.textContent = fmt.text; _bMno.style.color = fmt.color; }
      } else {
        const cMin = this._val(this.config.battery_min_cell);
        _bMno.textContent = cMin === null ? '-- V' : cMin.toFixed(3) + ' V';
        _bMno.style.color = cMin === null ? '#8b949e' : this._cellVoltColor(cMin);
      }
    }
    const _bMxo = getEl('bMaxCell');
    if (_bMxo) {
      if (maxCellCustom) {
        if (!_maxCellRaw) { _bMxo.textContent = '--'; _bMxo.style.color = '#8b949e'; }
        else if (_maxCellRaw.isText) { _bMxo.textContent = _maxCellRaw.text; _bMxo.style.color = '#c9d1d9'; }
        else { const fmt = _fmtCustom(_maxCellRaw.val, maxCellUnit); _bMxo.textContent = fmt.text; _bMxo.style.color = fmt.color; }
      } else {
        const cMax = this._val(this.config.battery_max_cell);
        _bMxo.textContent = cMax === null ? '-- V' : cMax.toFixed(3) + ' V';
        _bMxo.style.color = cMax === null ? '#8b949e' : this._cellVoltColor(cMax);
      }
    }
    const _bDiso = getEl('bBattDis');
    if (_bDiso) {
      if (battDisCustom) {
        if (!_battDisRaw) { _bDiso.textContent = '--'; _bDiso.style.color = '#8b949e'; }
        else if (_battDisRaw.isText) { _bDiso.textContent = _battDisRaw.text; _bDiso.style.color = '#c9d1d9'; }
        else { const fmt = _fmtCustom(_battDisRaw.val, battDisUnit); _bDiso.textContent = fmt.text; _bDiso.style.color = fmt.color; }
      } else {
        _bDiso.textContent = battDis1Raw !== null ? battDis1.toFixed(2) + ' kWh' : '-- kWh';
        _bDiso.style.color = '';
      }
    }

    // ── HTML stat tile — endurance ──
    // Fix #13: remove ETA duplication — label says ETA, value shows only the duration
    const _tillStr = this._fmtTill(endHours);
    const _bEnduStat = getEl('bEnduranceStat');
    if (_bEnduStat) { _bEnduStat.textContent = endText; _bEnduStat.style.color = endColor; }
    const _bEnduStatLbl = getEl('bEnduStatLbl');
    if (_bEnduStatLbl) _bEnduStatLbl.textContent = isETA ? 'TEMPO ALLA RICARICA' : (this.config.label_endurance || 'AUTONOMIA');
    const _bEnduTimeEl = getEl('bEnduranceTime');
    if (_bEnduTimeEl) { _bEnduTimeEl.textContent = _tillStr; _bEnduTimeEl.style.color = endHours !== null ? endColor : '#8b949e'; }

    // ── v1.2.0: backup panel (time + remaining energy) ──
    if (getEl('backupGroup')) {
      setText('backupTimeVal', endHours !== null ? endText : '--');
      setAttr('backupTimeVal', 'fill', endHours !== null ? endColor : '#8b949e');
      // discharging → autonomy down to the reserve; charging → time to the target SOC
      setText('backupTimeLbl', isETA ? 'TEMPO ALLA RICARICA' : 'AUTONOMIA');
      setText('backupTimeSub', endHours === null ? (Math.abs(battPwr1) < 10 ? 'batteria a riposo' : '')
        : isETA ? 'fino al ' + socMax + '%' : 'fino al ' + socMin + '%');
      setAttr('backupTimeSub', 'fill', endHours !== null ? endColor : '#8b949e');
      let remKwh = totalRemKwh;
      if (remKwh === null && fullAh > 0 && battVolt1 > 0) remKwh = (totalRemAh * battVolt1) / 1000;
      setText('backupRemVal', remKwh !== null ? remKwh.toFixed(1) + ' kWh' : '-- kWh');
      setAttr('backupRemVal', 'fill', remKwh !== null ? this._remCapColor(battSoc1) : '#8b949e');
    }

    const pvBlocks = getEl('pvBlocks');
    // Fix #11: guard pvBlocks rebuild (was regenerating 20 divs on every state update)
    if (pvBlocks && pvTotal !== this._prevPvBlocksTotal) {
      this._prevPvBlocksTotal = pvTotal;
      const lit = Math.round((pvTotal / pvMax) * 20); const heights = [20, 35, 50, 60, 70, 80, 90, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100]; let html = ''; for (let i = 0; i < 20; i++) html += `<div style="flex:1;background:${i < lit ? 'rgba(255,255,255,0.55)' : '#21262d'};height:${i < lit ? heights[i] : 100}%;opacity:${i < lit ? 1 : 0.35};border-radius:2px;"></div>`; pvBlocks.innerHTML = html;
    }

    // EV (v1.6.0): state from the charger entity, or from the power when no state entity is set
    const evGroup = getEl('evGroup');
    if (evGroup) {
      const evRaw = chargerStateStr;
      const hasEvState = !!this.config.charger_state && evRaw && evRaw !== 'unavailable' && evRaw !== 'unknown';
      const pRaw = this._val(this.config.charger_power, true);
      let mode;
      if (hasEvState) {
        if (/complet|finish|full|termin|piena/.test(evRaw)) mode = 'done';
        else if (/charg|ricaric|in carica/.test(evRaw) && !/dis|not|non |no_|stop|unplug/.test(evRaw)) mode = 'charging';
        else if (evRaw === 'on' || evRaw === 'true') mode = chargerPower > 50 ? 'charging' : 'connected';
        else if (/connect|plug|wait|ready|paus|suspend|collegat|attesa/.test(evRaw) && !/disconn|unplug|scollegat|not_conn/.test(evRaw)) mode = 'connected';
        else mode = 'idle';
      } else mode = chargerPower > 50 ? 'charging' : 'idle';
      const EVM = {
        charging:  { c: '#29c4f6', t: 'IN CARICA' },
        done:      { c: '#3fb950', t: 'CARICA COMPLETA' },
        connected: { c: '#f4d03f', t: 'COLLEGATA' },
        idle:      { c: '#6e7681', t: hasEvState ? 'SCOLLEGATA' : 'IN ATTESA' },
      };
      const m = EVM[mode];
      evGroup.style.color = m.c;
      const evFlow = getEl('flowHomeEV');
      if (evFlow) evFlow.setAttribute('opacity', mode === 'charging' ? '0.9' : '0');
      setAttr('evCable', 'opacity', mode === 'idle' && hasEvState ? '0' : '.7');
      setAttr('evCableFlow', 'opacity', mode === 'charging' ? '.9' : '0');
      setText('evPowerVal', pRaw === null ? '-- W' : (chargerPower >= 1000 ? (chargerPower / 1000).toFixed(2) + ' kW' : chargerPower.toFixed(0) + ' W'));
      setText('evStateVal', m.t);
      const socRaw = this._val(this.config.charger_soc);
      const curRaw = this._val(this.config.charger_current);
      const socTxt = socRaw === null ? '' : 'SOC ' + socRaw.toFixed(0) + '%';
      const curTxt = curRaw === null || mode !== 'charging' ? '' : chargerCurrent.toFixed(1) + ' A';
      setText('evSocVal', [socTxt, curTxt].filter(Boolean).join('  ·  ') || ' ');
      setAttr('evSocBar', 'width', socRaw === null ? '0' : (Math.max(0, Math.min(100, socRaw)) / 100 * 80).toFixed(1));
      let evEta = '';
      if (mode === 'charging') {
        if (chargerEtaSensor !== null && !isNaN(chargerEtaSensor)) evEta = 'piena tra ' + this._fmtTime(chargerEtaSensor / 60);
        else if (chargerBattCapWh && socRaw !== null && chargerPower > 0) evEta = 'piena tra ' + this._fmtTime(chargerBattCapWh * (100 - chargerSoc) / 100 / chargerPower);
      } else if (mode === 'done') evEta = 'Auto carica';
      setText('evEtaVal', evEta);
    }
  }
}
console.info('%c F-FLOW-CARD %c v' + FFC_VERSION + ' ', 'color:#0d1117;background:#f4d03f;font-weight:700', 'color:#f4d03f;background:#161b22;font-weight:700');
window.customCards = window.customCards || [];
window.customCards.push({
  type: 'f-flow-card',
  name: 'F-Flow Card',
  description: 'Card dei flussi energetici in tempo reale (fotovoltaico, batteria, rete) con percorsi animati, doppia batteria, wallbox per auto elettrica ed etichette personalizzabili.',
  preview: true,
  version: FFC_VERSION,
});
customElements.define('f-flow-card', FFlowCard);