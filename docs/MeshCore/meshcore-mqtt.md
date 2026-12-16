---
id: meshcore-mqtt
title: MeshCore MQTT Server
sidebar_label: Meshcore MQTT
---
# MeshCore MQTT Server

Greater Boston Mesh runs its own MQTT server using [Bjorkan's MeshCore MQTT Broker](https://github.com/Bjorkan/meshcore-mqtt-broker). It feeds our **[Live Packet Map](https://live.bostonme.sh/)** plus local packet visibility tools.

## MeshCore.io map uploads

Our broker also uploads eligible, cryptographically verified repeater, room server, and sensor node advertisements to [MeshCore.io](https://meshcore.io/), contributing to the [public MeshCore node map](https://map.meshcore.io/).

Uploads are handled by our broker, so observers already connected to it can keep using the settings below without configuring a separate MeshCore.io uploader. This integration shares node advertisements, not all MQTT traffic or chat messages.

## MeshMapper

**For Greater Boston (`BOS`), upload to Boston MQTT using the `bostonmesh` preset.** MeshMapper subscribes to Boston MQTT, so a second connection using the `meshmapper` preset is optional.

To verify delivery, open **Region → Observers** on the [Boston map](https://bos.meshmapper.net/) and check the last report for your observer under the green **MA** badge. Use `BOS` on your radio, not `MA`.

MeshMapper has read-only access to uploads for the [21 Massachusetts IATA codes](#allowed-iata-codes), but [each region subscribes only to its own codes](https://wiki.meshmapper.net/mqtt-main/#common-observer-questions). Outside Greater Boston, check whether your region uses Boston MQTT before disabling direct uploads.

## Allowed IATA codes

Our broker currently accepts observer uploads for **55 uploader/IATA codes**. The code is the `<IATA>` part of a topic such as `meshcore/<IATA>/<observer-id>/<message-type>`.

- **Massachusetts:** `ACK`, `BAF`, `BED`, `BNH`, `BOS`, `BVY`, `CEF`, `EWB`, `FMH`, `GBR`, `GDM`, `HYA`, `LWM`, `MMN`, `MVY`, `ORH`, `OWD`, `PSF`, `PVC`, `PYM`, `UWA`.
- **Maine:** `AUG`, `BGR`, `BHB`, `CAR`, `FRY`, `HUL`, `ISS`, `LEW`, `LIZ`, `MLT`, `NHZ`, `OLD`, `OWK`, `PNN`, `PQI`, `PWM`, `RKD`, `SFM`, `WFK`, `WVL`.
- **Rhode Island:** `BID`, `NCO`, `NPT`, `PVD`, `SFZ`, `WST`.
- **Other accepted codes:** `ALB`, `BDL`, `CNJ`, `CON`, `JAX`, `NYC`, `PHL`, `XYZ`.

Codes not listed above are not currently accepted. If you need another code, [ask in the Greater Boston Mesh Discord](https://discord.gg/MUVASVEEES).

This is the broker's upload allowlist, not a list of active feeds or MeshCore RF forwarding scopes. Subscriber accounts may have access to a narrower set of codes.

## Connecting an observer

Our recommended observer software is the dedicated **[MQTT Observer Firmware](https://observer.gessaman.com/)**, which includes the **`bostonmesh`** broker preset.

Follow the **[Observer Firmware how-to](meshcore-letsmesh-observer.md)** for setup, optional direct MeshMapper uploads, and New England Mesh Beacon polling.

Other observer software is available for setups that use a separate host, companion firmware, or Home Assistant:

- [MeshCore-to-MQTT (Repeater/Room Server):](https://github.com/Cisien/meshcoretomqtt)
- [MeshCore Packet Capture (Companion):](https://github.com/agessaman/meshcore-packet-capture)
- [MeshCore HA Add-on (Companion via Home Assistant):](https://meshcore-dev.github.io/meshcore-ha/docs/ha/mqtt)

Use these broker settings:

- **Broker:** `mqttmc01.bostonme.sh`  
- **Port:** `443`
- **TLS:** `true`
- **Verify TLS Certificate:** `true`
- **Transport:** WebSockets  
- **Authentication:** Auth token enabled  - [Meshcore-decoder](https://github.com/michaelhart/meshcore-decoder)
- **Token audience:** `mqttmc01.bostonme.sh`

You can confirm whether your node is showing up on our MQTT infrastructure here:

- **MQTT Dashboard:** https://mcmqttdashboard.bostonme.sh/
