# LearnMon Restoration City

Restoration City is a debugging game for up to four players. Repair the systems in your own home, then work on the shared city. Refine a repair by running inputs, looking at evidence, changing one setting, and checking the result. The whole town sees what a repair brings back into service.

This build is a playtest. The release notes list the verified setups and the remaining playtest questions.

## Play in your browser

Open the private playtest link you received on your phone or computer. Sign in with the account that has access, then enter a name and join. See [how to play and reconnect](#play-and-reconnect).

<a name="run-the-linux-host"></a>

## Self-host v0.3.0 on Linux

The v0.3.0 release has an AppImage and a portable archive if you want to run this older build on your own Linux host.

### Use the AppImage

Download the Linux x86-64 AppImage and its matching `.sha256` file from the [release](https://github.com/RishavT/LearnMon/releases/tag/city-v0.3.0). In your download folder:

```sh
sha256sum -c LearnMon-City-v0.3.0-linux-x64.AppImage.sha256
chmod +x LearnMon-City-v0.3.0-linux-x64.AppImage
```

Double-click the AppImage or run it with no arguments in a terminal. Choose local play or a trusted private-network address. The launcher opens the join link in your browser. Keep the host terminal open during the match and press Ctrl+C there to stop it. If your system cannot mount the AppImage with FUSE, run:

```sh
./LearnMon-City-v0.3.0-linux-x64.AppImage --appimage-extract-and-run
```

You can also pass the host options shown below directly to the AppImage. Add `--help` to see them.

### Use the tar archive

Download the Linux x86-64 archive and `SHA256SUMS` from the same [release](https://github.com/RishavT/LearnMon/releases/tag/city-v0.3.0). From the download folder:

```sh
sha256sum -c SHA256SUMS
tar -xzf LearnMon-City-v0.3.0-linux-x64.tar.gz
cd LearnMon-City-v0.3.0-linux-x64
./start-city
```

Open the address printed by the host. The bundle includes the Node runtime for the host. Everyone plays in a browser. Keep the terminal open while the match is running.

<a name="play-on-your-phone"></a>

### Join your Linux host from a phone

1. Connect the laptop and phone to the same trusted Wi-Fi network.
2. On the laptop, run `./LearnMon-City-v0.3.0-linux-x64.AppImage` in a terminal. In the chooser, pick **Host on** beside the laptop's Wi-Fi address. Keep the terminal open.
3. Open the full **Join at** link from the terminal in your phone's browser. It includes the room code. Enter a name and join. You can play solo on the phone.

With the tar archive, run `./start-city --host 0.0.0.0` on the laptop and choose the printed link that uses its Wi-Fi address. The `127.0.0.1` link is for the laptop. To listen on just the Wi-Fi interface, pass its address to `--host`. If the phone cannot connect, check that the Wi-Fi lets devices reach each other and that the laptop firewall permits TCP 27643 on its Wi-Fi interface.

<a name="invite-friends"></a>

### Invite friends to your Linux host

Send the same join link to up to three friends on your network. Each player joins from their own browser and gets a corner home. The host can play from a browser too.

For friends in other locations, use the host's address on a private VPN or overlay network. Bind the host to that address and invite friends who can reach it. A private VPN lets friends join without forwarding a router port. The package serves HTTP and is intended for trusted private connections. Keep the room code private. [Example private-network setup](https://tailscale.com/docs/features/sharing)

## Play and reconnect

- Fix your appliance, room, and whole-house jobs. Your ten home repairs are worth 15 points.
- Select a broken fixture to open its workbench. Choose **Run a test**, **Inspect the system**, or **Change a setting** to see that repair's choices. **Back** returns to the main actions and keeps your latest result. After changing a setting, you can retest the same input and compare the results before choosing **Verify repair**.
- Once repaired, select the porch lamp to turn it on or off. Select the porch chime to ring it. On a keyboard, focus the fixture and press Enter or Space.
- When your home is ready, travel to a shared site and select a public job. The other players can keep working at home. Run inputs, inspect the results, change what the evidence points to, and verify. A failed check gives you another chance to investigate.
- A verified public job awards its points once to the player who holds its claim. The same repair advances the city total. Keep an eye on new routes and restored services other players open.
- If your browser drops, return to the same address and port in the same browser profile to reclaim your seat.
- Before changing browsers, open **Settings → Show recovery code** and copy your private code. At the join screen on the new browser, choose **Recover a seat**, enter the room code and your private code, then choose **Recover seat**. Share the room code with friends and keep your own recovery code private.
- If the host stops, restart it using the same save file, address, and port. The default file is `$XDG_STATE_HOME/learnmon-city/city.json` when `XDG_STATE_HOME` is set, or `~/.local/state/learnmon-city/city.json` otherwise. Use `--save /path/to/match.json` to keep a particular match in its own file. A fresh match uses a different save path.
- To move a match to another Linux host, stop the first host and copy the save file privately. Start the new host with `--save /path/to/copied-match.json` and its private network address. Send the new join link to all players. Players use **Recover a seat** with their own codes because the address changed.

A full city has 56 public jobs and 296 public points in addition to the four homes. The match ends after the city is restored. The joined player with the most total points wins. Ties share first place.

## If joining fails

| What you see | What to check |
| --- | --- |
| A friend’s browser cannot reach the city | Keep the host terminal open. Send the host’s LAN or private VPN address. A link with `127.0.0.1` works on the host itself. |
| The room code is rejected | Compare the link with the host's latest output. Starting with a new save makes a different room. |
| Your old seat is unavailable | Refresh at the original address in the original browser profile, or use your saved recovery code on the join screen. A room code alone gives access to available seats. |
| Public jobs are locked | Check your own home for unfinished repairs. |

## Run from source

Use Node.js 24 and run these commands inside the `restoration-city` directory of a repository checkout.

```sh
node --test
node host.mjs --host 127.0.0.1 --port 27643
```
