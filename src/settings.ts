import { PluginSettingTab, type SettingDefinitionItem, type Setting } from 'obsidian';
import { sponsorUrl } from './license/index';
import { sponsorsSettingItems, proNoticeKind, renderProValueCard } from './license/github-obsidian';
import type VaultPathPortabilityPlugin from './main';
import { PRO_UI, SPONSORS } from './pro';
import { helloSettingItems } from './hello/settings';

export interface VaultPathPortabilitySettings { autoScan: boolean }
export const DEFAULT_SETTINGS: VaultPathPortabilitySettings = { autoScan: false };
export function normalizeSettings(saved: unknown): VaultPathPortabilitySettings {
	return { autoScan: !!saved && typeof saved === 'object' && 'autoScan' in saved && saved.autoScan === true };
}
export class VaultPathPortabilitySettingTab extends PluginSettingTab {
	declare plugin: VaultPathPortabilityPlugin;
	getSettingDefinitions(): SettingDefinitionItem[] {
		// The product rows, then the "More from NoteMods" card (packages/hello).
		return [...this.productSettingDefinitions(), ...helloSettingItems()];
	}

	productSettingDefinitions(): SettingDefinitionItem[] {
		return [
			{ name: 'Scan when paths change (Pro)', desc: 'Scan after file or folder creation, rename or deletion. Show a count in the desktop status bar.', control: { type: 'toggle', key: 'autoScan', defaultValue: false } },
			{ name: 'Pro catalog value', visible: () => !this.plugin.pro || proNoticeKind(this.plugin.pro) === 'pitch', render: (setting: Setting) => { setting.settingEl.empty(); renderProValueCard(setting.settingEl, { pluginId: 'vault-path-portability', surface: 'settings', detail: PRO_UI.proSummary, proFeatures: ['Apply one-click safe renames to fix non-portable vault paths', 'Run automatic background scans on file changes with a status bar issue count', 'Save structured Markdown portability report notes directly inside your vault'] }); } }, ...(this.plugin.pro ? sponsorsSettingItems(this.plugin.pro, PRO_UI) : []),
			{ name: 'One-time offer', visible: () => !this.plugin.pro?.isPro(), render: setting => { setting.descEl.createEl('a', { text: 'Pro: $29 once or $9 a month', href: sponsorUrl({ ...SPONSORS, source: 'vault-path-portability' }) }); } },
		];
	}
	async setControlValue(key: string, value: unknown): Promise<void> {
		await super.setControlValue(key, value);
		this.plugin.updateAutoScan();
	}
}
