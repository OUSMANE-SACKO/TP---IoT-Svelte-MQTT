<script lang="ts">
	export interface FlipperEvent {
		topic: string;
		deviceId: string;
		timestamp: number;
		button?: string;
		value?: number;
		x?: number;
		y?: number;
		z?: number;
	}

	export let event: FlipperEvent;
	export let buttonCount: Record<string, number> = {};

	function getIcon(): string {
		if (event.button) {
			return `🔘`;
		}
		if (event.x !== undefined) {
			return `📱`;
		}
		return `⚡`;
	}

	function getEventLabel(): string {
		if (event.button) {
			return `Bouton ${event.button}`;
		}
		if (event.x !== undefined) {
			return `Accélération`;
		}
		return 'Événement';
	}

	function getTimeAgo(timestamp: number): string {
		const seconds = Math.floor((Date.now() - timestamp) / 1000);
		if (seconds < 60) return 'À l\'instant';
		if (seconds < 3600) return `Il y a ${Math.floor(seconds / 60)}m`;
		return `Il y a ${Math.floor(seconds / 3600)}h`;
	}
</script>

<div class="event-item">
	<div class="icon">{getIcon()}</div>
	<div class="content">
		<div class="label">{getEventLabel()}</div>
		{#if event.button}
			<div class="value">Bouton {event.button} - {event.value === 1 ? 'Appuyé' : 'Relâché'}</div>
			<div class="count">Appuis: {buttonCount[event.button] || 0}</div>
		{:else if event.x !== undefined}
			<div class="value">X: {event.x.toFixed(2)}, Y: {event.y.toFixed(2)}, Z: {event.z.toFixed(2)}</div>
		{/if}
		<div class="timestamp">{getTimeAgo(event.timestamp)}</div>
	</div>
</div>

<style>
	.event-item {
		display: flex;
		gap: 1rem;
		padding: 1rem;
		background: #f9fafb;
		border-left: 4px solid #3b82f6;
		border-radius: 4px;
		transition: all 0.2s ease;
	}

	.event-item:hover {
		background: #f3f4f6;
		border-left-color: #2563eb;
	}

	.icon {
		font-size: 1.5rem;
		min-width: 2rem;
	}

	.content {
		flex: 1;
	}

	.label {
		font-weight: 600;
		color: var(--text);
		margin-bottom: 0.25rem;
	}

	.value {
		font-size: 0.875rem;
		color: #6b7280;
		margin-bottom: 0.25rem;
	}

	.count {
		font-size: 0.8rem;
		font-weight: 700;
		color: #3b82f6;
	}

	.timestamp {
		font-size: 0.75rem;
		color: #9ca3af;
		margin-top: 0.5rem;
	}
</style>
