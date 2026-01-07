# Guide de démarrage - TP IoT Svelte MQTT

## 📋 Setup complété

- ✅ Arborescence (front, bridge, contracts)
- ✅ Svelte library frontend
- ✅ Bridge MQTT → WebSocket
- ✅ Contracts (topics & examples)
- ✅ Interface meteorologique + Flipper bonus
- ✅ Git commit

## 🚀 Démarrer le projet

### Terminal 1 - Bridge MQTT

```bash
cd bridge
npm start
```

Expected output:
```
🚀 Bridge WebSocket écoutant sur ws://localhost:8080
================================================
Bridge MQTT → WebSocket actif
MQTT Broker: mqtt://captain.dev0.pandor.cloud:1884
WebSocket: ws://localhost:8080
================================================
```

### Terminal 2 - Svelte Frontend

```bash
cd front
npm run dev
```

Expected output:
```
VITE v... ready in ... ms

➜  Local:   http://localhost:5173/
➜  press h to show help
```

### Accéder l'application

- **Météo**: http://localhost:5173/
- **Flipper**: http://localhost:5173/flipper

## 📡 Test du bridge MQTT

Pour tester sans attendre les vrais devices, utilisez **MQTT Explorer**:

1. Connexion:
   - Broker: `captain.dev0.pandor.cloud`
   - Port: `1884`

2. Publier un message de test:
   ```
   Topic: classroom/device1/telemetry
   Payload: {"temperature": 22.5, "humidity": 65.0, "battery": 85, "timestamp": 1704634200000}
   ```

3. Vérifier dans le navigateur:
   - Le message apparaît dans l'UI

## 🎯 Architecture

```
Browser (Svelte UI)
        ↓
  WebSocket :8080
        ↓
  Bridge Node.js
        ↓
  MQTT Broker
        ↓
  5× ESP32 (Real devices)
```

## 📁 Structure

```
front/
  ├── src/
  │   ├── routes/
  │   │   ├── +page.svelte        # Météo
  │   │   └── flipper/+page.svelte # Flipper
  │   └── lib/
  │       ├── WeatherCard.svelte
  │       └── FlipperEvent.svelte
  └── package.json

bridge/
  ├── server.js     # Node.js bridge
  └── package.json

contracts/
  ├── topics.md     # Documentation MQTT
  └── examples.json # Payloads d'exemple
```

## 🔧 Configuration

### Broker MQTT
- **Host**: captain.dev0.pandor.cloud
- **Port**: 1884
- **Credentials**: Public (TP scolaire)

### WebSocket
- **Port**: 8080
- **Path**: /
- **Format**: JSON

### Device IDs
| ID | Lieu |
|---|---|
| device1 | Salon |
| device2 | Cuisine |
| device3 | Chambre |
| device4 | Bureau |
| device5 | Terrasse |

## 🎮 Fonctionnalités

### Page Météo
- 🌡️ Température en temps réel
- 💧 Humidité
- 🔋 Batterie + Alerte batterie faible
- 📡 Statut Online/Offline (pulse animation)
- ⏰ Timestamp relatif
- 📊 Moyennes globales
- 📱 Design responsive

### Page Flipper (Bonus)
- 🎮 Timeline des événements
- 📈 Compteurs par bouton
- ⏱️ Timestamps relatifs
- 🎯 Support accéléromètre

## ✨ Prochaines étapes

1. **Vérifier** le bridge reçoit les messages MQTT
2. **Tester** avec MQTT Explorer
3. **Publier** messages de test
4. **Valider** affichage dans l'UI
5. **Bonus**: Implémenter les filtres par lieu & moyennes globales

## 📝 Notes

- Le statut "offline" est basé sur fraîcheur des données (5 min)
- Les données sont stockées par deviceId
- WebSocket reconnecte automatiquement si déconnexion
- Le bridge relaie les messages de façon transparente

## 🔗 Lien du projet

À envoyer à: **sean@pandor.media**

Repository: [https://github.com/...](https://github.com/)
