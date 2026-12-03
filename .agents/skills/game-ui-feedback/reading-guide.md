# Game UI design references

Use references that put players in a comparable situation. Match the decision or activity, available time, and input before borrowing a layout.

## Composition and information

- Alice at Mobius Digital shows several *Outer Wilds* HUD drafts. A large body diagram competed with oxygen, fuel, and boost, so she reduced health to a percentage. The draft shows what stands out when the elements share a frame. She reserves judgments about play for tests in the game. [Concepting UI](https://www.mobiusdigitalgames.com/news/concepting-ui)
- Bungie's David Candland describes a *Destiny* Director prototype where destinations looked equally important and players had to dig through them. A later revision made choices easier to find and lost the sense of travel through a solar system. Study both revisions for the trade-off between navigation and the experience of choosing a destination. [Tenacious Design and The Interface of Destiny, slides 65 to 72](https://media.gdcvault.com/gdc2016/Presentations/Candland_David_Tenacious_Design_and.pdf#page=65)
- *Victoria 3* art director Max describes making the map and text-heavy menus work together and giving important decisions visual emphasis. UX designer Henrik shows a construction table with comparable labor and infrastructure columns. A nested tooltip gives the player more detail about one state before they build. [Art direction](https://www.paradoxinteractive.com/games/victoria-3/news/dev-diary-49-graphic-overview) · [UX improvements](https://www.paradoxinteractive.com/games/victoria-3/news/dev-diary-74-ux-improvements)
- In Gabi Kirilloff's Twine tutorial, links below a conversation are the player's responses. The section on fair choices asks whether the reader can connect an outcome to that choice. The same page structure can support a game when choosing what to say changes the story. [Creating and developing choices](https://programminghistorian.org/en/lessons/interactive-text-games-using-twine#creating-your-first-choice)

## Where information lives

- *Dead Space* producer Chuck Beaver explains why the suit shows health on Isaac's back and why the over-the-shoulder frame leaves room for a projected inventory. Compare the fit between camera, fiction, and task before adapting an in-world display. [Dead Space producer on story and UI](https://arstechnica.com/gaming/2008/05/guest-writer-dead-space-producer-chuck-beaver-on-story-ui/)
- In *Hypnospace Outlaw*, reading email and investigating websites are the player's work. A desktop and browser are appropriate reference points for this premise. [Publisher's description](https://store.steampowered.com/app/844590/Hypnospace_Outlaw/)

## Feedback and transitions

- Celia Hodent explains how cues teach rules and why the intended challenge differs between *Fortnite* and *Monument Valley*. Ask which difficulty belongs to the game and which comes from deciphering the interface. [Games, psychology, and UX](https://gdconf.com/article/games-psychology-and-ux-with-celia-hodent-gdc-podcast-ep-8/)
- The *Victoria 3* UX diary describes tuning notification importance, changing the feed animation, and letting players configure the fade between map modes. Watch repeated actions at play speed to see which transitions help players track a change and which interrupt them. [Message settings and map modes](https://www.paradoxinteractive.com/games/victoria-3/news/dev-diary-74-ux-improvements)
- Xbox's accessibility examples show both linear menus and tile grids with predictable focus. Play through an open, action, and return with the intended input before judging navigation from the layout alone. [Xbox Accessibility Guideline 112](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/112)

## Phone play

- Chrome's Device Mode approximates a mobile viewport and can simulate touch events on a desktop. Use it to find layout problems quickly. Run the flow on a phone to verify actual browser and hardware behavior. [Chrome DevTools limitations](https://developer.chrome.com/docs/devtools/device-mode/#limitations)
- Apple's examples show how a visible press state can confirm a tap when a finger covers the center of a control. WebKit shows how sensor housings and rounded corners can obscure edge controls, and Chrome explains how the software keyboard can shrink the visible area. [Apple game controls](https://developer.apple.com/design/human-interface-guidelines/game-controls) · [WebKit safe areas](https://webkit.org/blog/7929/designing-websites-for-iphone-x/) · [Chrome keyboard behavior](https://developer.chrome.com/blog/viewport-resize-behavior/)
- The GOV.UK service manual advises setting a goal without giving away the steps, watching the participant attempt it, and following up on what they did or said. Use the same approach when you need evidence of how a new player takes a turn. [Moderated usability testing](https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing)
- Xbox's motion guidance gives examples of moving backgrounds behind text and controls for screen shake and blur. Use it to choose effects to inspect when a player says a transition was hard to follow. [Xbox Accessibility Guideline 117](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-117-visual-distractions-motion)
