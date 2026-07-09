// SPDX-FileCopyrightText: 2026 Mehmet Nuri Öztürk <info@mehmetnuri.net>
// SPDX-License-Identifier: GPL-3.0-or-later

/* Audio Output Switcher — preferences window (GTK4)
 *
 * NOTE: GNOME 40+ extension preferences run under GTK4. This file deliberately
 * uses the GTK4 API (append, margin-top, add_css_class); the GTK3-only
 * border_width, container.add(), show_all() do not exist in GTK4.
 */

const { Gdk, Gtk, GLib } = imports.gi;
const ExtensionUtils = imports.misc.extensionUtils;

const _ = ExtensionUtils.gettext;

const SCHEMA_ID = 'org.gnome.shell.extensions.audio-output-switcher';
const KEY = 'toggle-shortcut';
const DEFAULT_SHORTCUT = '<Super><Alt>o';

function init() {
    ExtensionUtils.initTranslations();
}

function _currentAccel(settings) {
    const list = settings.get_strv(KEY);
    return list.length > 0 ? list[0] : '';
}

function _accelLabel(accel) {
    if (!accel)
        return _('Not assigned');
    const [ok, keyval, mods] = Gtk.accelerator_parse(accel);
    if (!ok || keyval === 0)
        return accel; // show the raw text even if invalid
    return Gtk.accelerator_get_label(keyval, mods);
}

function buildPrefsWidget() {
    const settings = ExtensionUtils.getSettings(SCHEMA_ID);

    const page = new Gtk.Box({
        orientation: Gtk.Orientation.VERTICAL,
        spacing: 12,
        margin_top: 24,
        margin_bottom: 24,
        margin_start: 24,
        margin_end: 24,
    });

    const title = new Gtk.Label({
        label: '<b>Audio Output Switcher</b>',
        use_markup: true,
        xalign: 0,
    });
    page.append(title);

    const subtitle = new Gtk.Label({
        label: _('Keyboard shortcut to open the audio output switcher.'),
        xalign: 0,
        wrap: true,
    });
    subtitle.add_css_class('dim-label');
    page.append(subtitle);

    // --- Shortcut row ---
    const row = new Gtk.Box({
        orientation: Gtk.Orientation.HORIZONTAL,
        spacing: 8,
        margin_top: 8,
    });

    const rowLabel = new Gtk.Label({
        label: _('Shortcut'),
        xalign: 0,
        hexpand: true,
    });
    row.append(rowLabel);

    // Button that shows the current shortcut / enters capture mode.
    const captureButton = new Gtk.ToggleButton({
        label: _accelLabel(_currentAccel(settings)),
    });
    captureButton.set_size_request(200, -1);
    row.append(captureButton);

    // Clear button.
    const clearButton = new Gtk.Button({
        icon_name: 'edit-clear-symbolic',
        tooltip_text: _('Remove shortcut'),
    });
    row.append(clearButton);

    page.append(row);

    const hint = new Gtk.Label({
        label: _('Click the button and press a new key combination (e.g. Super+A, Ctrl+Alt+S). Press Esc to cancel, Backspace to remove.'),
        xalign: 0,
        wrap: true,
    });
    hint.add_css_class('dim-label');
    page.append(hint);

    // Reset to default.
    const resetButton = new Gtk.Button({
        label: _('Reset to default (Super+Alt+O)'),
        halign: Gtk.Align.START,
        margin_top: 8,
    });
    page.append(resetButton);

    // --- Behaviour ---
    let capturing = false;

    const refreshLabel = () => {
        captureButton.set_label(
            capturing ? _('Press a key combination…') : _accelLabel(_currentAccel(settings))
        );
    };

    const stopCapturing = () => {
        capturing = false;
        if (captureButton.active)
            captureButton.set_active(false);
        refreshLabel();
    };

    const keyController = new Gtk.EventControllerKey();
    captureButton.add_controller(keyController);

    keyController.connect('key-pressed', (_controller, keyval, _keycode, state) => {
        if (!capturing)
            return Gdk.EVENT_PROPAGATE;

        // Cancel.
        if (keyval === Gdk.KEY_Escape) {
            stopCapturing();
            return Gdk.EVENT_STOP;
        }
        // Remove.
        if (keyval === Gdk.KEY_BackSpace || keyval === Gdk.KEY_Delete) {
            settings.set_strv(KEY, []);
            stopCapturing();
            return Gdk.EVENT_STOP;
        }

        const mods = state & Gtk.accelerator_get_default_mod_mask();

        // Ignore lone modifier (Ctrl/Alt/Super/Shift) keys; wait for a combo.
        if (!Gtk.accelerator_valid(keyval, mods))
            return Gdk.EVENT_STOP;

        const accel = Gtk.accelerator_name(keyval, mods);
        if (accel && accel.length > 0)
            settings.set_strv(KEY, [accel]);

        stopCapturing();
        return Gdk.EVENT_STOP;
    });

    captureButton.connect('toggled', button => {
        capturing = button.active;
        refreshLabel();
        if (capturing)
            button.grab_focus();
    });

    clearButton.connect('clicked', () => {
        settings.set_strv(KEY, []);
        stopCapturing();
    });

    resetButton.connect('clicked', () => {
        settings.set_strv(KEY, [DEFAULT_SHORTCUT]);
        stopCapturing();
    });

    // Keep the label in sync if the setting changes elsewhere.
    const changedId = settings.connect(`changed::${KEY}`, () => refreshLabel());
    page.connect('destroy', () => {
        if (changedId)
            settings.disconnect(changedId);
    });

    return page;
}
