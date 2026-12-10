<a href="https://gem-mvp.vercel.app"><img align="right" width="144" alt="Scan to open the GEM Vercel deployment" src="media/horus-vercel-qr.png"></a>

# HORUS · GEM visitor companion

Horus helps solo visitors, families, and groups make a visit plan, explore GEM, and save a plan for next time.

## GitHub Pages deployment

Every push to `main` runs the browser tests and deploys the static site to [https://ammar-m-eid.github.io/GEM/](https://ammar-m-eid.github.io/GEM/). Pull requests run the tests without deploying. The deployment includes the pitch and visitor app; server-backed shared games, community listings, and automatic group syncing require the Node.js server. Static invitation responses can still be shared manually.

For the first deployment, either add a repository secret named `PAGES_TOKEN` with Pages write permission so the workflow can enable Pages, or enable Pages manually in Settings > Pages with GitHub Actions as the source. Once Pages is enabled, the workflow can use the built-in token.

## Run the app and pitch

From this folder, run Node.js 22 or later:

```powershell
npm start
```

- [Visitor app](http://127.0.0.1:8000/mvp/)
- [Five-minute pitch](http://127.0.0.1:8000/GEM8.html)
- [Two-minute portrait MP4](media/demo.mp4)

On the pitch, press **P** for notes and the rehearsal timer, **F** for fullscreen, and the arrow keys to advance. Start the embedded video at **1:15**, then move to the route decision slide at **3:15**. The **Business Model Canvas** starts at **4:20** and the pitch ends at **5:00**. Keep the HTML and media folder together when presenting offline.

To invite someone on another device, both visitors need access to the same instance of the app. On a trusted local network, set `GEM_HOST=0.0.0.0`, open the app at the computer’s network address, and copy the invitation from there. The Node server stores group responses in `.group-data/` by default. Set `GEM_GROUP_DATA` to select a different persistent directory. The host’s browser stores the private token needed to read the group roster. Nicknames and preferences are shared with the host. The itinerary and personal profile stay in the visitor’s browser.

On static hosting, open the invitation in any browser and send the generated response link back to the host to import it. With the Node service, preferences arrive automatically.

## Try the demonstrated route

1. From the sample ticket confirmation, choose **With friends or a group** and share an invitation. In a separate browser session, join as a guest, select **Objects & materials**, and choose **Tutankhamun Galleries** as a must-see.
2. In the host’s planner, add children ages **6–12**, allow about **150 minutes**, and choose the **Craft & Materials Trail** and a **step-free route**. Preview the blend, move the craft stop to the top, then save and select **View my visit plan**.
3. Select **Begin my visit**, choose **Standard tour**, and select **Grand Hall** as the starting point. Open **3D floors** and switch between Floor 2 and Floor 3. The initial step-free route uses Elevator A.
4. Open **Crowd information** and select **Simulate busy passages**. Take the quieter path. The demo avoids the main concourse via Elevator B and keeps the Craft & Materials Trail as the next stop.

## Tours and Profile

- **Standard tour** follows the saved itinerary or lets visitors find places and inspect routes across floors.
- **Solo game** offers museum clues with checkpoint confirmation. Visitors can submit a short observation or photo as evidence.
- **Group & community game** shares a session link and leaderboard across connected browsers. Hosts choose whether to list a session in Community. The server stores nicknames and completion counts. Challenge answers and evidence are checked by the app. Photos and notes stay on the player’s device.
- **Finish visit** opens the feedback form and the next-visit planner. Feedback, history, and a saved next visit are available in **Profile** on the same browser. Choose **Start this visit** to activate the saved itinerary.

Use the Node server for shared games. Community lists sessions with activity within the past four hours. Private session links work for participants with the code.

## Cave Quest and rewards

**Cave Quest: Tomb Detectives** is available in Solo Game and Group & Community Game. Its three clues use the Discovery, Identity and Funeral displays in the public Tutankhamun Galleries. Each completed challenge earns 15 quest points. The first completed quest earns a Field Notes badge. Exploring all three cave-quest exhibits earns the Tomb Detective badge. Progress and rewards appear in Profile. [GEM gallery guide](https://gem.eg/collection/tutankhamun-galleries/)

The supplied Business Model Canvas proposes free access for visitors. The workbook models institutional agreements and mission or badge sponsorship slots. Game rewards are digital achievements. Any future sponsorship requires GEM approval.

## Museum data and positioning

| Input | Prototype | Venue integration |
| --- | --- | --- |
| Indoor position | Starting landmark or confirmed checkpoint link such as `/mvp/?checkpoint=atrium`. Before confirmation the planned arrival is shown as approximate. The demo walk animates progress. | Surveyed checkpoint signs could open the same links. Native UWB ranging would need supported devices, surveyed anchors and a validated floor estimate. |
| Floor map and access | Named floors and places from the supplied visitor maps. Added rooms, routes, elevators and ramps are schematic. Step-free search excludes stair edges. | Survey geometry, entrances, accessible links and elevator availability with GEM. |
| Crowd estimates | Simulated zones by default. A same-origin aggregate JSON endpoint can supply current readings through `?occupancy=/mvp/occupancy.json`. | A venue-side WiFi Radar pilot could include people who never open Horus. Signal coverage, obstructions and either device or person-counting bias require evaluation against independent counts in quiet and busy periods. |
| Routing | Weighted graph search compares walking time and the penalty for busy zones. A reroute keeps the destination and the access constraint. | Validate route choices with GEM staff and visitors before a public wayfinding deployment. |

An occupancy snapshot contains an ISO 8601 UTC `updatedAt` and a `zones` object. Supported zones are `campus`, `concourse`, and `galleries`. Values are `quiet`, `moderate`, or `busy`. Values older than 90 seconds expire.

The supplied GEM Digital Map identifies the Children’s Museum on Floor 2 and the Main Galleries on Floor 3. GEM publishes accessibility facilities and recommends its Children’s Museum especially for ages 6–12. Check current programming and access with the museum. [GEM accessibility](https://gem.eg/visit/accessibility/) · [GEM Children’s Museum](https://gem.eg/en/gem-experience/children-museum/about-the-museum/) · [GEM visitor map](https://www.gem-pulse.com/gemdc/GEM_Digital_Map_English.pdf)

For the WiFi Radar proposal, see the experimental passive radar approach and the research on estimating occupancy with venue-side Wi-Fi infrastructure. [Passive WiFi radar people counting](https://discovery.ucl.ac.uk/id/eprint/10157000/) · [Server-side occupancy research](https://www.sciencedirect.com/science/article/pii/S1570870521000202)

## Browser checks

Install the development dependency with `npm ci`, then run `npx playwright install chromium` and `npm test`. Set `CHROMIUM_PATH` to use an existing Chrome or Chromium executable.
