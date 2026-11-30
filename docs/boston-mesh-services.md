---
id: boston-mesh-services
title: Boston Mesh Services
sidebar_label: Boston Mesh Services
---

# Boston Mesh Services

This page lists the core websites and services run by **Greater Boston Mesh**.

## MeshCore

### Live Packet Map

Live MeshCore traffic map that renders nodes, routes, and activity in real time on a Leaflet map.
Made by local resident [Yellowcooln](https://github.com/yellowcooln).

- https://live.bostonme.sh/

### MeshCore Health Check

MeshCore observer coverage app that generates test codes, watches MQTT observer receipts, and scores real-world message reachability with per-observer path details.

- https://healthcheck.bostonme.sh/

### Boston Analyzer

Our CoreScope packet analyzer for Boston Mesh traffic with a 30-minute live window.

- https://analyzer.bostonme.sh/#/packets?timeWindow=30

#### NodeScope mobile app

[NodeScope](https://nodescope.app/) is an independent iOS and Android app for viewing CoreScope-compatible MeshCore analyzers. **Greater Boston Mesh** is now listed as one of its community sources, so you can view our analyzer's data in the app.

Open **Settings** in NodeScope, choose **Greater Boston Mesh** as the analyzer source, then open the map or packet feed.

- App details and downloads: https://nodescope.app/
- Connection guide: https://nodescope.app/support/#connect

### MQTT

- MQTT broker: `mqttmc01.bostonme.sh` (WebSockets/TLS, port `443`)
- MeshCore MQTT setup: https://bostonme.sh/docs/MeshCore/meshcore-mqtt

### MQTT Dashboard

Live MQTT dashboard for node presence, roles, traffic stats, and broker telemetry.
Made by local resident [Yellowcooln](https://github.com/yellowcooln).

- https://mcmqttdashboard.bostonme.sh/

## Meshtastic

> **Meshtastic services decommissioned**
>
> Following the community's migration to **MeshCore**, our Meshtastic MQTT service had not been used for several months. The Meshtastic MQTT broker and Malla map have therefore been **decommissioned**. Greater Boston Mesh no longer hosts either service.
>
> If you'd like to see the Meshtastic MQTT service or Malla map return, request it on our [Discord](https://discord.gg/MUVASVEEES) or [open a GitHub issue](https://github.com/bostonmesh/bostonmesh/issues).

### Meshtastic Malla

**Decommissioned.** The former Boston-hosted Malla map is no longer hosted.

### MQTT

**Decommissioned.** The local Meshtastic MQTT broker is no longer hosted. See the [decommissioning notice](/docs/Meshtastic/meshtastic-mqtt).

## Notes

- MeshMapper and LetsMesh links are used by the community but are external services.
