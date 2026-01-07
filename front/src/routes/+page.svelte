<script lang="ts">
	import { onMount } from 'svelte';
	import WeatherCard from '$lib/WeatherCard.svelte';

	interface WeatherData {
		deviceId: string;
		temperature: number;
		humidity: number;
		battery: number;
		timestamp: number;
	}

	interface LocationData extends WeatherData {
		location: string;
		isOnline: boolean;
	}

	const locations: Record<string, string> = {
		'device1': 'Salon',
		'device2': 'Cuisine',
		'device3': 'Chambre',
		'device4': 'Bureau',
		'device5': 'Terrasse'
	};

	let weatherData: Map<string, LocationData> = new Map();
	let ws: WebSocket | null = null;

	onMount(() => {
		// Connexion au WebSocket du bridge
		ws = new WebSocket('ws://localhost:8080');

		ws.onopen = () => {
			console.log('Connecté au bridge WebSocket');
		};

		ws.onmessage = (event) => {
			try {
				const data = JSON.parse(event.data);
				console.log('Données reçues:', data);

				const deviceId = data.deviceId || extractDeviceId(data);
				if (deviceId) {
					const locationData: LocationData = {
						...data,
						deviceId,
						location: locations[deviceId] || deviceId,
						isOnline: true
					};
					weatherData.set(deviceId, locationData);
					weatherData = weatherData; // Trigger reactivity
				}
			} catch (error) {
				console.error('Erreur parsing JSON:', error);
			}
		};

		ws.onerror = (error) => {
			console.error('Erreur WebSocket:', error);
		};

		ws.onclose = () => {
			console.log('Connexion WebSocket fermée');
		};

		return () => {
			if (ws) {
				ws.close();
			}
		};
	});

	function extractDeviceId(data: any): string | null {
		// Le deviceId peut venir du payload ou du topic
		return data.deviceId || null;
	}

	function getOnlineStatus(timestamp: number): boolean {
		// Considère un device offline s'il n'a pas envoyé de données depuis 5 minutes
		const fiveMinutes = 5 * 60 * 1000;
		return Date.now() - timestamp < fiveMinutes;
	}

	function getAverageTemperature(): number {
		const values = Array.from(weatherData.values()).filter((d) => d.isOnline);
		if (values.length === 0) return 0;
		return values.reduce((sum, d) => sum + d.temperature, 0) / values.length;
	}

	function getAverageHumidity(): number {
		const values = Array.from(weatherData.values()).filter((d) => d.isOnline);
		if (values.length === 0) return 0;
		return values.reduce((sum, d) => sum + d.humidity, 0) / values.length;
	}

	function getOnlineCount(): number {
		return Array.from(weatherData.values()).filter((d) => d.isOnline).length;
	}

	$effect(() => {
		// Mettre à jour le statut online/offline toutes les secondes
		const interval = setInterval(() => {
			weatherData.forEach((data) => {
				data.isOnline = getOnlineStatus(data.timestamp);
			});
			weatherData = weatherData;
		}, 1000);

		return () => clearInterval(interval);
	});
</script>

<div class="container">
	<header>
		<h1>🌤️ Météo IoT</h1>
		<p>Surveillance des 5 stations</p>
		<nav class="nav">
			<a href="/" class="nav-link active">Météo</a>
			<a href="/flipper" class="nav-link">🎮 Flipper</a>
		</nav>
	</header>

	<div class="metrics">
		<div class="metric-card">
			<span class="metric-label">Température moy.</span>
			<span class="metric-value">{getAverageTemperature().toFixed(1)}°C</span>
		</div>
		<div class="metric-card">
			<span class="metric-label">Humidité moy.</span>
			<span class="metric-value">{getAverageHumidity().toFixed(1)}%</span>
		</div>
		<div class="metric-card">
			<span class="metric-label">En ligne</span>
			<span class="metric-value">{getOnlineCount()} / {weatherData.size}</span>
		</div>
	</div>

	<div class="grid">
		{#each Array.from(weatherData.values()) as data (data.deviceId)}
			<WeatherCard {data} />
		{/each}
	</div>

	{#if weatherData.size === 0}
		<div class="empty-state">
			<p>En attente de connexion au bridge...</p>
		</div>
	{/if}
</div>

<style>
	:global(:root) {
		--primary: #3b82f6;
		--success: #10b981;
		--warning: #f59e0b;
		--danger: #ef4444;
		--bg: #f9fafb;
		--surface: #ffffff;
		--text: #1f2937;
	}

	:global(body) {
		margin: 0;
		padding: 0;
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu',
			'Cantarell', sans-serif;
		background: var(--bg);
		color: var(--text);
	}

	.container {
		max-width: 1200px;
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
		font-size: 1.1rem;
		color: #6b7280;
	}

	.nav {
		display: flex;
		justify-content: center;
		gap: 1rem;
		margin-top: 1.5rem;
	}

	.nav-link {
		padding: 0.5rem 1.5rem;
		border-radius: 6px;
		text-decoration: none;
		font-weight: 600;
		transition: all 0.3s ease;
		color: #6b7280;
		border: 2px solid transparent;
	}

	.nav-link:hover {
		color: var(--primary);
		border-color: var(--primary);
	}

	.nav-link.active {
		color: white;
		background: var(--primary);
		border-color: var(--primary);
	}

	.metrics {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
		gap: 1rem;
		margin-bottom: 2rem;
	}

	.metric-card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		padding: 1.5rem;
		background: var(--surface);
		border-radius: 8px;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
	}

	.metric-label {
		font-size: 0.875rem;
		color: #6b7280;
		font-weight: 600;
	}

	.metric-value {
		font-size: 1.5rem;
		font-weight: 700;
		color: var(--primary);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
		gap: 1.5rem;
	}

	.empty-state {
		text-align: center;
		padding: 3rem;
		color: #9ca3af;
	}
</style>
