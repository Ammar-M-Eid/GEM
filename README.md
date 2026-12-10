# HORUS · GEM visitor companion

Open **GEM8.html** for the eight-slide pitch and embedded mobile walkthrough. Press **P** for speaker notes. Keep the folder together so the app, video and images can load.

## Try the web app

Run a static server from the HORUS folder. There is no build step.

```powershell
python -m http.server 8000 --bind 0.0.0.0
```

Open `http://localhost:8000/mvp/` on the computer. On a phone connected to the same Wi-Fi, use `http://<computer-LAN-IP>:8000/mvp/`. Use a trusted network. The desktop app and deck also open directly from their HTML files in Chrome. Use HTTPS on your phone for camera access. To try the moving map immediately, open `/mvp/?navigation=demo`. This uses a separate demo visit.

1. Enter your email address or choose **Use demo email**. Answer one question at a time about available time, a must-see, interests, motivation and who is visiting. The itinerary appears after question five. Use **Back** to revisit an answer. **Accessibility** is optional, including wheelchair access, reduced walking, read-aloud and larger text. Voice recognition depends on the browser; all choices also work by touch or keyboard.
2. Open **Journey Passport** and select **Enter During Visit**. Choose **Classic Map**, **Solo Adventure**, or **Social Competition**. **Follow my itinerary** opens the planned route and its original visit controls.
3. Search for a gallery or landmark, or tap a building on the campus map and open its detail view. Pinch or use **+ / −** to reveal smaller landmarks and facilities. **Directions** routes to mapped destinations.
4. In **Route options**, select **Simulate busy passages**. When there is a useful alternative, **Take quieter path** keeps your destination and access preference. **Find nearest exit** routes through the closest modeled indoor checkpoint and then to a mapped external exit.
5. Open **AR view** for camera guidance. Start the camera and face the signed next checkpoint before aligning the arrow. The camera feed stays local. The overlay uses checkpoint confirmation and optional phone rotation.
6. Tap **Ask Horus** for context-specific guidance. **Pharaoh twin** uses the inferred visit style. **Generate photo** creates a PNG using an optional visitor photo and the illustrated twin. The visitor photo stays on the device. The pharaoh matches are playful interpretations.

## Pre-visit plans, groups and Egyptian Twin

HORUS ranks demo stops using the visitor’s time, must-sees, interests, motivation, group type and accessibility choices. Enter any positive whole number of minutes or choose **No fixed time** for an open-ended starter itinerary. Both options show estimated walking, visits and exit time. Select multiple must-sees, subjects, motivations and companions. Solo is an exclusive choice. Plan B uses a different set of stops when available. Each plan lists any must-see that couldn’t fit. **Customize plan** adjusts the exact budget, arrival point, pace and optional exclusions. Unhurried pacing adds 25% to modeled visit time. Attraction names come from the supplied GEM material. Estimated durations, step-free links and suggested activities use demonstration data.

**Plan as a group** lets the host add demo guests directly or share an invitation link. Links work in another tab of the same browser on the same site. Guests can choose interests and a must-see, and the host’s route updates from the shared local preferences.

The optional **Egyptian Twin quiz** matches Explorer with Khufu, Facilitator with Hapi, Experience Seeker with Tutankhamun, Professional / Hobbyist with Merenptah, and Recharger with Sekhmet. Save an identity on the device or share it from the reveal card. Saved member identities can be seen together inside the group. Portraits are artistic interpretations.

## Pre-visit source

The short profiling flow and itinerary review follow the supplied *GEM Personalized Visitor Experience Handoff*, sections 1.2–1.3. Email entry follows the latest project direction.

## During Visit and Journey Passport

- **Classic Map** uses the existing 2D atlas and routing. Search or tap a facility to highlight it. The kiosk is a demonstration location. **Start demo walk** animates the blue marker, and **Confirm next checkpoint** or **Route options** lets you update the marker manually.
- **Solo Adventure** prioritizes your itinerary, interests, and Egyptian Twin recommendations. Step-free preferences filter the eligible stops. Complete map questions and discovery tasks for points and badges.
- **Social Competition** lets you create a session, open a sample nearby game, or join a code like **GEM2026**. The roster and rival progress are simulated on this device. Pre-visit group preferences can influence the shared challenges.
- You can switch modes at any time. The Journey Passport shows completed challenges and badges. **Finish visit** saves them in the visit journal.
- **Add a stop** is available during a started visit. It shows the additional time and any overrun before you confirm, then inserts the attraction while preserving the order of the remaining stops. You can also add eligible attractions from either map.

## How the blue marker gets its position

The WebApp places the visitor marker at a known map node when the visitor confirms a checkpoint. A link such as `/mvp/?checkpoint=gate2` opens the confirmation screen. Approved on-site QR signs could point to the same links. The moving dot between checkpoints is simulated.

The pilot proposal uses surveyed **Ultra-Wideband (UWB)** anchors and native ranging on compatible phones. The app would match estimates to a surveyed floor and a walkable corridor, returning to confirmed checkpoints when the fix becomes uncertain. Proposed pilot targets are ≤1 m for 95% of fixes and ≥99% correct-floor fixes. Test accuracy, coverage and device support at GEM before making performance claims. QR and manual confirmation remain available in the browser. [Apple UWB](https://developer.apple.com/documentation/nearbyinteraction/dl-tdoa-ranging) · [Android UWB](https://developer.android.com/develop/connectivity/uwb) · [Android Wi-Fi RTT](https://developer.android.com/develop/connectivity/wifi/wifi-rtt)

## Navigate from the discovery map

Open the circular map. Numbered badges show the current itinerary. The blue marker shows the selected arrival point before the visit or the latest confirmed checkpoint during the visit. Tap the position label to return to the current map level.

- **Navigate here** on a mapped place opens a detour in the overlay. **Start demo walk** animates progress and **Confirm checkpoint** advances one leg. You can also explicitly set a mapped place as your checkpoint.
- **Explore freely** opens navigation without selecting an itinerary destination. It can be used without entering an email or building a plan. Choose **Back to my itinerary** or **Back to planning** to return.
- Before the visit, **Add as must-see** adds a mapped itinerary stop to the visitor’s priorities. A saved itinerary is recalculated immediately.

## Map sources and scope

The custom maps are redrawn schematic vectors from the supplied references. Zones and landmark positions follow the source drawings. Route connectors, timing and step-free links are modeled for the demo.

| Layer | Source and detail |
| --- | --- |
| Campus | GEM Digital Map page 1 and CamScanner pages 7–9. Buildings, gardens, arrival gates and external exits. |
| Main Building | GEM Digital Map page 2. Grand Hall, Grand Stairs, Glass Hall, landmark statues, facilities, shops and cafés. Floors 1 and 2 are listed where the source gives names only. |
| Main Galleries | GEM Digital Map page 3 and CamScanner pages 5–6. All 12 numbered galleries, grouped by period, with entrance and exit. |
| Tutankhamun galleries | GEM Digital Map page 4 and CamScanner pages 1–2. Lifestyle, Discovery, Reception, Identity and Funeral. |
| Khufu’s Boats Museum | CamScanner page 3 and GEM Digital Map page 1. Entrance, exit, boat exhibits and thematic zones. |

The Stage 1 findings report informed the fidelity limits. The drawings are schematic and independently scaled. Door-level geometry, upstairs connections and public accessibility need venue verification. The moving marker demonstrates the modeled route. During an on-site walk, it advances when you confirm a checkpoint.

## Venue crowd feed

The `occupancy` option reads a timestamped aggregate snapshot from a same-origin HTTPS endpoint, such as `/mvp/?occupancy=/venue/occupancy.json`. For local testing it can also use an HTTP server. The app refreshes every 30 seconds and treats readings older than 90 seconds as unavailable. Example payload with an illustrative timestamp:

```json
{
  "updatedAt": "2026-12-10T09:30:00Z",
  "zones": { "campus": "busy", "concourse": "busy", "galleries": "moderate" }
}
```

Replace the timestamp with the service’s current UTC timestamp. Supported levels are `quiet`, `moderate` and `busy`. A venue service needs to translate authorized aggregate Wi-Fi occupancy into these zones. **Simulate busy passages** provides sample signals, including the campus entrance approach. **Take quieter path** switches to an available alternative. **Auto-reroute** applies the same rule whenever a current signal makes the alternate path preferable. Both keep the active destination and step-free preference. Live GEM data requires a connected venue feed.

## Design references

[Rijksmuseum gallery navigation](https://www.rijksmuseum.nl/en/whats-on/app), [Google Maps camera guidance](https://support.google.com/maps/answer/9332056/use), and [GEM visual identity](https://www.atrissi.com/grand-egyptian-museum-branding/). The falcon and pharaoh portraits are generated illustrations.
