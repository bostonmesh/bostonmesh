---
id: meshcore-letsmesh-observer
title: "Observer Firmware: Boston MQTT + MeshMapper"
sidebar_label: Observer Firmware How-To
---

# Observer Firmware: Boston MQTT + MeshMapper

This guide uses the dedicated **MQTT Observer Firmware** to upload the packets your radio hears to **Boston MQTT** and **MeshMapper**. It does not require a separate Raspberry Pi or computer running an uploader.

For broker settings, accepted uploader codes, or other observer software, see the [MeshCore MQTT page](meshcore-mqtt.md).

## Before You Start

You need:

- A device supported by the [Observer Firmware flasher](https://observer.gessaman.com/?config=mqtt-observer), with Wi-Fi or a supported Ethernet connection.
- Chrome or Edge for browser flashing, and a USB data connection to the radio.
- A reliable network connection and radio settings that match the [Greater Boston Mesh conventions](meshcore-getting-started.md#greater-boston-mesh-conventions-and-guidance).

This setup uses **two secure MQTT connections**. Low-memory boards, especially classic ESP32 devices without PSRAM such as the Heltec V2, may not have enough memory to keep both connected. Check the firmware's [slots and memory limits](https://observer.gessaman.com/docs#slots-and-memory-limits) when choosing hardware.

## 1. Flash Observer Firmware

Open the **[Observer Firmware flasher](https://observer.gessaman.com/?config=mqtt-observer)**, select **MQTT Observer Firmware**, select your exact device, and install the current production build.

Follow the flasher's device-specific instructions. Changing firmware or partition layouts can reset saved settings; do not select a full erase merely to update an existing observer.

## 2. Configure the Radio and Network

Match the radio settings to the local mesh using the [Boston radio guidance](meshcore-getting-started.md#greater-boston-mesh-conventions-and-guidance). Do not copy another region's example radio settings from a firmware guide.

Open the **Observer Firmware console**. USB serial uses **115200 baud**. These are device commands, not commands for your computer's shell.

Replace the example name and Wi-Fi placeholders with your own values. Wi-Fi values are the rest of the line, so **do not wrap them in quotes**:

```text
set name BostonObserver
set wifi.ssid YOUR_WIFI_NETWORK
set wifi.pwd YOUR_WIFI_PASSWORD
```

For a dedicated **receive-only** observer, use `set repeat off`. If the device also serves as an intentional repeater, review its forwarding role before changing that setting. MQTT reporting itself does not extend RF coverage.

## 3. Select Boston MQTT and MeshMapper

Use the built-in presets rather than entering custom broker credentials:

- **Slot 1:** `bostonmesh` — Boston MQTT.
- **Slot 2:** `meshmapper` — MeshMapper.
- **Slots 3–6:** `none` — disabled.

For the Boston example, both slots use **`BOS`**:

```text
set mqtt.iata BOS
set mqtt1.iata
set mqtt2.iata
set mqtt1.preset bostonmesh
set mqtt2.preset meshmapper
set mqtt3.preset none
set mqtt4.preset none
set mqtt5.preset none
set mqtt6.preset none
set mqtt1.filter all
set mqtt2.filter all
set mqtt.status on
set mqtt.packets on
set mqtt.rx on
set bridge.enabled on
reboot
```

The bare `set mqtt1.iata` and `set mqtt2.iata` commands clear any saved per-slot IATA overrides so both slots follow `mqtt.iata`. The explicit presets replace any defaults in slots 1 and 2; disabling the unused slots prevents unintended additional upload destinations.

The presets supply each broker's address, secure WebSocket transport, and JWT authentication settings. You do not need to copy a broker password or configure a custom broker.

**Outside the Boston example:** use a code accepted by [Boston MQTT's allowlist](meshcore-mqtt.md#allowed-iata-codes) for slot 1, and your actual **MeshMapper region code** for slot 2. Those lists are not interchangeable. If they differ, set `mqtt1.iata` and `mqtt2.iata` separately as described in the firmware's [per-slot region-code documentation](https://observer.gessaman.com/docs#per-slot-region-codes).

## 4. Verify Both Connections

After reboot, reconnect to the console and run:

```text
get link.status
get mqtt.status
get mqtt1.diag
get mqtt2.diag
```

Confirm that the network connection is up and **both** the `bostonmesh` and `meshmapper` slots connect.

Then check the individual observer at each destination:

- **Boston MQTT:** find your node in the [MQTT Dashboard](https://mcmqttdashboard.bostonme.sh/) or [Boston CoreScope observer list](https://analyzer.bostonme.sh/#/observers), and check its IATA code and recent activity. A green MQTT source indicator alone does not prove your own node is reporting.
- **MeshMapper:** open the [Boston map](https://bos.meshmapper.net/), then **Region → Observers**. After MeshMapper receives packets, look for your observer with the MeshMapper broker badge.

If only one destination connects, check that slot's diagnostic output and region code. Authentication can also fail when the device's clock is wrong. The [Observer Firmware documentation](https://observer.gessaman.com/docs) covers network, NTP, and MQTT troubleshooting.

## Further Reading

- [Boston MQTT details and accepted codes](meshcore-mqtt.md)
- [MeshMapper native-firmware guide](https://wiki.meshmapper.net/mqtt-firmware/)
- [MeshMapper + Wardriving](meshcore-wardrive.md) for the separate mobile mapping workflow
