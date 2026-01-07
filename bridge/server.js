import mqtt from 'mqtt';
import { WebSocketServer } from 'ws';
import { createServer } from 'http';

// Configuration
const MQTT_BROKER = 'mqtt://captain.dev0.pandor.cloud:1884';
const WS_PORT = 8080;
const TELEMETRY_TOPIC = 'classroom/+/telemetry';
const FLIPPER_TOPIC = 'flipper/+/+';

// Créer un serveur HTTP pour les WebSockets
const httpServer = createServer();
const wss = new WebSocketServer({ server: httpServer });

// Stocker les clients WebSocket connectés
const connectedClients = new Set();

// Connexion au broker MQTT
console.log(`Connexion au broker MQTT: ${MQTT_BROKER}`);
const mqttClient = mqtt.connect(MQTT_BROKER, {
	reconnectPeriod: 5000,
	clientId: 'bridge_' + Math.random().toString(16).slice(2, 8)
});

// Événements MQTT
mqttClient.on('connect', () => {
	console.log('✅ Connecté au broker MQTT');

	// S'abonner aux topics de télémétrie
	mqttClient.subscribe(TELEMETRY_TOPIC, (err) => {
		if (err) {
			console.error('❌ Erreur abonnement télémétrie:', err);
		} else {
			console.log(`📡 Abonné au topic: ${TELEMETRY_TOPIC}`);
		}
	});

	// S'abonner aux events flipper
	mqttClient.subscribe(FLIPPER_TOPIC, (err) => {
		if (err) {
			console.error('❌ Erreur abonnement flipper:', err);
		} else {
			console.log(`📡 Abonné au topic: ${FLIPPER_TOPIC}`);
		}
	});
});

mqttClient.on('message', (topic, message) => {
	try {
		const payload = JSON.parse(message.toString());

		// Parser le topic pour extraire deviceId
		const topicParts = topic.split('/');
		let deviceId = null;
		let eventType = null;

		if (topic.includes('classroom/')) {
			// Format: classroom/{deviceId}/telemetry
			deviceId = topicParts[1];
			eventType = 'telemetry';
		} else if (topic.includes('flipper/')) {
			// Format: flipper/{deviceId}/{thing}
			deviceId = topicParts[1];
			eventType = 'flipper';
		}

		const messageToSend = {
			topic,
			deviceId,
			eventType,
			timestamp: Date.now(),
			...payload
		};

		// Envoyer à tous les clients WebSocket
		wss.clients.forEach((client) => {
			if (client.readyState === client.OPEN) {
				client.send(JSON.stringify(messageToSend));
			}
		});

		console.log(`📨 Message relayé (${eventType}): ${deviceId}`);
	} catch (error) {
		console.error('❌ Erreur parsing message:', error.message);
	}
});

mqttClient.on('error', (error) => {
	console.error('❌ Erreur MQTT:', error);
});

mqttClient.on('disconnect', () => {
	console.log('⚠️ Déconnecté du broker MQTT');
});

// Événements WebSocket
wss.on('connection', (ws) => {
	console.log(`🔗 Client WebSocket connecté (total: ${wss.clients.size})`);
	connectedClients.add(ws);

	// Envoyer un message de bienvenue
	ws.send(
		JSON.stringify({
			type: 'connection',
			message: 'Connecté au bridge MQTT',
			timestamp: Date.now()
		})
	);

	ws.on('message', (data) => {
		try {
			const message = JSON.parse(data.toString());
			console.log('📥 Message reçu du client:', message);
			// Traiter les messages du client si nécessaire
		} catch (error) {
			console.error('❌ Erreur parsing message client:', error.message);
		}
	});

	ws.on('close', () => {
		connectedClients.delete(ws);
		console.log(`🔌 Client WebSocket déconnecté (total: ${wss.clients.size})`);
	});

	ws.on('error', (error) => {
		console.error('❌ Erreur WebSocket:', error.message);
	});
});

// Démarrer le serveur
httpServer.listen(WS_PORT, () => {
	console.log(`🚀 Bridge WebSocket écoutant sur ws://localhost:${WS_PORT}`);
	console.log('================================================');
	console.log('Bridge MQTT → WebSocket actif');
	console.log(`MQTT Broker: ${MQTT_BROKER}`);
	console.log(`WebSocket: ws://localhost:${WS_PORT}`);
	console.log('================================================');
});

// Gestion des signaux d'arrêt
process.on('SIGINT', () => {
	console.log('\n🛑 Arrêt du bridge...');
	mqttClient.end();
	httpServer.close(() => {
		console.log('✅ Bridge arrêté');
		process.exit(0);
	});
});
