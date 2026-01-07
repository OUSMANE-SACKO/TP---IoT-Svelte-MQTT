<script lang="ts">
	import { onMount } from 'svelte';
	import FlipperEvent from '$lib/FlipperEvent.svelte';

	interface FlipperEventData {
		topic: string;
		deviceId: string;
		timestamp: number;
		button?: string;
		value?: number;
		x?: number;
		y?: number;
		z?: number;
	}

	let events: FlipperEventData[] = [];
	let buttonCounts: Record<string, number> = {};
	let ws: WebSocket | null = null;
	const MAX_EVENTS = 20;

	onMount(() => {
		ws = new WebSocket('ws://localhost:8080');

		ws.onopen = () => {
			console.log('Connecté au bridge pour flipper events');
		};

		ws.onmessage = (event) => {
			try {
				const data = JSON.parse(event.data);

				// Filtrer seulement les flipper events
				if (data.eventType === 'flipper' && data.deviceId) {
					const flipperEvent: FlipperEventData = {
						topic: data.topic,
						deviceId: data.deviceId,
						timestamp: data.timestamp,
						button: data.button,
						value: data.value,
						x: data.x,
						y: data.y,
						z: data.z
					};

					// Ajouter l'événement au début de la liste
					events = [flipperEvent, ...events].slice(0, MAX_EVENTS);

					// Compter les appuis de boutons
					if (data.button && data.value === 1) {
						buttonCounts[data.button] = (buttonCounts[data.button] || 0) + 1;
						buttonCounts = buttonCounts; // Trigger reactivity
					}
				}
			} catch (error) {
				console.error('Erreur parsing:', error);
			}
		};

		return () => {
			if (ws) ws.close();
		};
	});

	function getTotalClicks(): number {
		return Object.values(buttonCounts).reduce((sum, count) => sum + count, 0);
	}
</script>

<div class="container">
	<header>
		<h1>🎮 Interface Flipper</h1>
		<p>Événements des boutons et capteurs en temps réel</p>
	</header>

	<div class="stats">
		<div class="stat-card">
			<div class="stat-value">{getTotalClicks()}</div>
			<div class="stat-label">Clics totaux</div>
		</div>
		{#each Object.entries(buttonCounts) as [button, count]}
			<div class="stat-card">
				<div class="stat-value">{count}</div>
				<div class="stat-label">Bouton {button}</div>
			</div>
		{/each}
	</div>

	<div class="timeline">
		<h2>📋 Derniers événements ({events.length}/{MAX_EVENTS})</h2>

		{#if events.length === 0}
			<div class="empty">
				<p>En attente d'événements flipper...</p>
			</div>
		{:else}
			<div class="events-list">
				{#each events as event, idx (idx)}
					<FlipperEvent {event} buttonCount={buttonCounts} />
				{/each}
			</div>
		{/if}
	</div>

	<div class="back-link">
		<a href="/">← Retour à la météo</a>
	</div>
</div>

<style>
	.container {
		max-width: 900px;
		margin: 0 auto;
		padding: 2rem;
	}

	header {
		text-align: center;
		margin-bottom: 3rem;
	}

	header h1 {
		margin: 0;
		font-size: 2.5rem;
		font-weight: 700;
	}

	header p {
		margin: 0.5rem 0 0 0;
		color: #6b7280;
	}

	.stats {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
		gap: 1rem;
		margin-bottom: 2rem;
	}

	.stat-card {
		background: var(--surface);
		padding: 1.5rem;
		border-radius: 8px;
		text-align: center;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
	}

	.stat-value {
		font-size: 2rem;
		font-weight: 700;
		color: var(--primary);
	}

	.stat-label {
		font-size: 0.875rem;
		color: #6b7280;
		margin-top: 0.5rem;
	}

	.timeline {
		background: var(--surface);
		border-radius: 8px;
		padding: 1.5rem;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
		margin-bottom: 2rem;
	}

	.timeline h2 {
		margin: 0 0 1rem 0;
		font-size: 1.25rem;
	}

	.empty {
		text-align: center;
		padding: 2rem;
		color: #9ca3af;
	}

	.events-list {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.back-link {
		text-align: center;
	}

	.back-link a {
		color: var(--primary);
		text-decoration: none;
		font-weight: 600;
		transition: color 0.2s ease;
	}

	.back-link a:hover {
		color: #1d4ed8;
	}
</style>
