# Contracts MQTT - IoT Svelte

## Prefix Global
```
classroom/<deviceId>/
flipper/<deviceId>/
```

## Topics Télémétrie
Prefix: `classroom/<deviceId>/`

### telemetry
Topic complet: `classroom/<deviceId>/telemetry`

Payload JSON:
```json
{
  "temperature": 22.5,
  "humidity": 65.0,
  "battery": 85,
  "timestamp": 1704634200000
}
```

### events
Topic complet: `classroom/<deviceId>/events`

Payload JSON:
```json
{
  "eventType": "motion_detected",
  "severity": "info",
  "timestamp": 1704634200000
}
```

### cmd
Topic complet: `classroom/<deviceId>/cmd`

Payload JSON:
```json
{
  "command": "reset",
  "parameters": {
    "hard": false
  }
}
```

### status
Topic complet: `classroom/<deviceId>/status`

Payload JSON:
```json
{
  "uptime": 3600000,
  "version": "1.0.0",
  "ipAddress": "192.168.1.100",
  "signal": -45
}
```

## Topics Flipper (Bonus)
Prefix: `flipper/<deviceId>/`

### Events
Topic complet: `flipper/<deviceId>/<thingName>`

Payload JSON:
```json
{
  "button": "A",
  "value": 1,
  "timestamp": 1704634200000
}
```

## Device IDs
- `device1` : Salon
- `device2` : Cuisine
- `device3` : Chambre
- `device4` : Bureau
- `device5` : Terrasse
