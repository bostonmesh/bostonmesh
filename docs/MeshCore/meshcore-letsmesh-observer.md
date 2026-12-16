---
id: meshcore-letsmesh-observer
title: "Observer Firmware: Boston MQTT + MeshMapper"
sidebar_label: Observer Firmware How-To
---

# Observer Firmware: Boston MQTT + MeshMapper

Use **Observer Firmware** to send the packets your radio hears to **Boston MQTT** and **MeshMapper**. Setup is done in the browser; you do not need a separate computer running an uploader.

For broker details, accepted IATA codes, or other observer software, see the [MeshCore MQTT page](meshcore-mqtt.md).

## 1. Flash the Firmware

1. Connect your supported board with a **USB data cable**.
2. Open the **[Observer Firmware flasher](https://observer.gessaman.com/)** and choose your board.
3. Choose **Repeater** (recommended). Choose **Room Server** only if you also want the node to host a chat room.
4. For Boston MQTT and MeshMapper, choose the stable version (no `-dev` or `-poll` suffix). For [New England Mesh Beacon polling](#new-england-mesh-beacon-polling), choose the **`-poll` test build** instead. It's available only for supported **Repeater** boards.
5. Click **Flash!**, grant serial access, and wait for **Flashing complete**.

Flashing requires **Chrome or Edge**. Chrome on Android can also flash over USB; Safari cannot.

> **Updating an existing observer?** Leave **Erase device** unchecked to preserve its identity and settings.

## 2. Configure Your Observer

Click **Console** in the flasher's header. Replace the example name and Wi-Fi values below with your own; **do not wrap Wi-Fi values in quotes**.

This example uses the [Greater Boston Mesh radio settings](meshcore-getting-started.md#greater-boston-mesh-conventions-and-guidance) and the **`BOS`** region code:

```text
set radio 910.525,62.5,7,5
set tx 22
set name BostonObserver
set mqtt.iata BOS
set wifi.ssid YourWiFiNetwork
set wifi.pwd YourWiFiPassword
set mqtt1.preset bostonmesh
set mqtt2.preset meshmapper
reboot
```

**Slot 1** uses Boston MQTT; **slot 2** uses MeshMapper. The presets supply the broker addresses, transport, and authentication settings — no custom broker credentials are needed.

Outside Boston, use your local mesh's radio settings and check both [Boston MQTT's accepted codes](meshcore-mqtt.md#allowed-iata-codes) and your [MeshMapper region](https://wiki.meshmapper.net/mqtt-firmware/) before replacing `BOS`.

## 3. Check That It Is Working

After reboot, reconnect to **Console** and run `get mqtt.status`. Confirm that both broker slots connect, then check your observer at each destination:

- **Boston MQTT:** find your node and its recent activity in the [MQTT Dashboard](https://mcmqttdashboard.bostonme.sh/) or [Boston CoreScope observer list](https://analyzer.bostonme.sh/#/observers).
- **MeshMapper:** open the [Boston map](https://bos.meshmapper.net/), then **Region → Observers**. Once MeshMapper receives packets, look for your observer with the MeshMapper broker badge.

For additional settings and troubleshooting, see the [Observer Firmware documentation](https://observer.gessaman.com/docs) and [MeshMapper's firmware guide](https://wiki.meshmapper.net/mqtt-firmware/).

## New England Mesh Beacon polling

This optional setup lets [New England Mesh's Beacon server](https://beacon.newenglandme.sh) ask your observer to poll nearby repeaters for telemetry such as battery voltage and temperature. The observer sends the readings through Boston MQTT.

With both MQTT presets above enabled, use a **Repeater with PSRAM**. On boards without PSRAM, the `-poll` firmware pauses HTTPS polling while both secure broker connections are active.

On the `-poll` build, run these commands in **Console**:

```text
set poll.url https://beacon.newenglandme.sh
set poll.requests on
set poll on
```

Once the observer has fetched Beacon's policy, run `get poll`. Look for `telemetry` mode and the Boston MQTT slot (`1` in this example).
