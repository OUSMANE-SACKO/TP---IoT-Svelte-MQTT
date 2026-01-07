<script lang="ts">
	export interface WeatherData {
		deviceId: string;
		temperature: number;
		humidity: number;
		battery: number;
		timestamp: number;
		location: string;
		isOnline: boolean;
	}

	export let data: WeatherData;

	function getStatusColor(): string {
		if (!data.isOnline) return '#ef4444';
		if (data.battery < 20) return '#f59e0b';
		return '#10b981';
	}

	function getStatusText(): string {
		if (!data.isOnline) return 'Hors ligne';
		if (data.battery < 20) return 'Batterie faible';
		return 'En ligne';
	}

	function getTimeAgo(timestamp: number): string {
		const seconds = Math.floor((Date.now() - timestamp) / 1000);
		if (seconds < 60) return 'À l\'instant';
		if (seconds < 3600) return `Il y a ${Math.floor(seconds / 60)}m`;
		if (seconds < 86400) return `Il y a ${Math.floor(seconds / 3600)}h`;
		return `Il y a ${Math.floor(seconds / 86400)}j`;
	}
</script>

<div class="card" class:offline={!data.isOnline}>
	<div class="header">
		<h2>{data.location}</h2>
		<div class="status" style="--status-color: {getStatusColor()}">
			<span class="dot"></span>
			{getStatusText()}
		</div>
	</div>

	<div class="content">
		<div class="metric">
			<div class="icon">🌡️</div>
			<div class="details">
				<span class="label">Température</span>
				<span class="value">{data.temperature.toFixed(1)}°C</span>
			</div>
		</div>

		<div class="metric">
			<div class="icon">💧</div>
			<div class="details">
				<span class="label">Humidité</span>
				<span class="value">{data.humidity.toFixed(1)}%</span>
			</div>
		</div>

		<div class="metric">
			<div class="icon">🔋</div>
			<div class="details">
				<span class="label">Batterie</span>
				<span class="value">{data.battery.toFixed(0)}%</span>
			</div>
		</div>
	</div>

	<div class="footer">
		<span class="timestamp">{getTimeAgo(data.timestamp)}</span>
	</div>
</div>

<style>
	.card {
		background: var(--surface);
		border-radius: 12px;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
		overflow: hidden;
		transition: all 0.3s ease;
	}

	.card:hover {
		box-shadow: 0 10px 15px rgba(0, 0, 0, 0.1);
		transform: translateY(-2px);
	}

	.card.offline {
		opacity: 0.6;
	}

	.header {
		padding: 1.5rem;
		border-bottom: 1px solid #e5e7eb;
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.header h2 {
		margin: 0;
		font-size: 1.5rem;
	}

	.status {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.875rem;
		font-weight: 600;
		color: var(--status-color);
	}

	.dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--status-color);
		animation: pulse 2s infinite;
	}

	@keyframes pulse {
		0%,
		100% {
			opacity: 1;
		}
		50% {
			opacity: 0.5;
		}
	}

	.content {
		padding: 1.5rem;
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.metric {
		display: flex;
		align-items: center;
		gap: 1rem;
	}

	.icon {
		font-size: 2rem;
	}

	.details {
		display: flex;
		flex-direction: column;
		flex: 1;
	}

	.label {
		font-size: 0.875rem;
		color: #6b7280;
		font-weight: 500;
	}

	.value {
		font-size: 1.5rem;
		font-weight: 700;
		color: var(--text);
	}

	.footer {
		padding: 1rem 1.5rem;
		background: #f9fafb;
		text-align: right;
		border-top: 1px solid #e5e7eb;
	}

	.timestamp {
		font-size: 0.8rem;
		color: #9ca3af;
	}
</style>
