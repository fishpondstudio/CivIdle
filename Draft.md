## Year in Review

CivIdle left Early Access and reached 1.0 last December. Since then, I've released five major content updates. It's also been a challenging year. Running a large online game on my own has always been a lot to handle, and this year tested me more than once.

This summer, our hosting company nearly tripled the price. That would have meant the end of our server if it hadn't been for the Keepers of Our Server. Your support was a much-needed lifeline for the game. To everyone who bought the "Keep Our Server On" pack: thank you.

Then in November, we came under attack. We saw firsthand how advances in AI are making cybersecurity more challenging. It would have been much worse if our chat moderators hadn't stepped in so quickly. To our moderators: thank you. I know you have to make hard decisions, and not every decision will please everyone. But you're essential to keeping our community safe and healthy. Since the game is open source, several community members offered to run a security audit using frontier AI models I can't afford myself. I've since gone through their report and manually patched and hardened the game.

With money getting tighter and security threats getting worse, it's the community that keeps me going. It's why I still maintain the game and keep the server running even though it no longer makes financial sense to do so. Reading [xkcd 3338: Internet Friends](https://xkcd.com/3338/) reminded me of the good ol' days of the internet, when you could strike up a conversation with a stranger and find out they were nice! That's how I see our community: a place where people can chill, build an empire and chat with some nice strangers. I mostly lurk in chat these days, but when I spot a familiar handle, I often say, "Hey, I remember you! You were here when the game first came out!" And for a moment, I'm a kid again, sitting in front of a CRT monitor, browsing bulletin boards and chatting on IRC.

On a personal note, I've been spending more of my time on Restitutor: Empire Restored. The game will leave Early Access on January 4, 2027, and a free DLC (Restitutor: Three Kingdoms) will come out on the same day. Working on a single-player game feels like a breath of fresh air: no more worrying about server bills, no more dealing with cheaters, bots, spammers and hackers. I can just focus on making content and supporting modders on the Steam Workshop. I still enjoy making multiplayer games, but I'll probably focus on single-player games from now on.

During the holidays, I've also been toying with the idea of reviving Spaceship Idle, a game I had to put on hold because of multiplayer problems. This time I want to reimagine it as a single-player incremental space 4X game. Kind of like CivIdle, but with a galaxy of planets: you extract resources to build a powerful spaceship, send it out to explore, defeat enemy ships to expand to more planets, and then use the resources there to build an even more powerful spaceship. It's just an idea at this stage, but I'm excited about it, and I might explore it more in the coming year.

None of this means I've forgotten about CivIdle. Next February will be the game's third anniversary. To celebrate, I went through all the ideas I've jotted down since Patch 1.5 and put together a surprise update. The update significantly expands the late game with a new prestige layer (Timeless Wisdom) and more endgame research (Scientific Problems). The patch is now available on beta (Patch 1.6) - I hope an extended testing period allows me to polish the patch as much as possible for the anniversary.

Lastly, if you've made it this far, remember that the game runs in the background and generates warp even when it's closed. Over the holidays, take a break from your screen, talk to your loved ones and show them you care. The game can wait.

Here are the draft patch notes:

## Timeless Wisdom

Timeless Wisdom is a new permanent upgrade, one step above Age Wisdom. You can find it in the Manage Age Wisdom window.

- Each level of Timeless Wisdom gives **+1 Age Wisdom level in every age**, from the Bronze Age to the Information Age
- Like Age Wisdom, it is paid with the unspent shards of the great people eligible for Age Wisdom - except this time, **all 96 of them across all ages** are needed at once
- Level N costs each eligible great person the total of Age Wisdom levels 1 to N: 1, 4, 11, 26 and 57 shards for levels 1 to 5 (Fibonacci: 1, 4, 10, 21 and 40)
- Timeless Wisdom counts toward effective great people level, including rank requirements, Mount Ararat and Civilization unlocks
- Wonders that scale with Age Wisdom include Timeless Wisdom: Niagara Falls, Dune of Pilat, Ganges River, Sundarbans, Sputnik 1, Habitat 67, Midsummer and the Cothon of Carthage upgrades (Berber Alliance, Pincer Movement and Mediterranean Trades)
- The Wise One and The Genius achievements count Timeless Wisdom
- Its bonus shows up as a separate "Timeless Wisdom" entry in tooltips, so you can tell it apart from Age Wisdom
- Each Age Wisdom and the Timeless Wisdom now have an Undo button: undoing one level gives back every shard spent on it. Like undoing permanent great people, this requires Quaestor rank or above
- Like Age Wisdom, Timeless Wisdom **does not carry over** when upgrading from Tribune to Quaestor

## Superintelligence

Superintelligence now lets you solve 20 Scientific Problems instead of paying a single Science cost to carry Science over to your next run. Every civilization can research Future, build Superintelligence and open the Scientific Problems tree.

- There are four chains of five problems. Start with any chain and switch between them whenever you like. Within each chain, solve the problems in order.
- Science depends on how many problems you've solved across all chains. The first costs X, the second costs 2X and so on, up to 20X. X is the total Science to unlock the whole tech tree (about 3.875 Qa)
- Happiness depends on the problem's position in its chain. The first costs 1 Happiness, the second costs 2 and so on, up to 5.
- For example, solving the first problem in all four chains costs 10X Science (about 38.75 Qa) and 4 Happiness. Finishing one chain first costs 15X Science (about 58.13 Qa) and 15 Happiness. Solving all 20 costs 210X Science (about 813.8 Qa) and 60 Happiness

If you've already researched Superintelligence in an existing save, you'll need to solve the Alignment Problem to carry Science over to your next run. The old research no longer counts, and there's no longer a warning at rebirth.

### Scientific Problems

Here are the four chains from left to right. Production, Storage and Building Level bonuses apply to all buildings unless otherwise noted.

#### Numbers

1. Four Color Theorem: +10 Building Level Boost
2. Fermat's Last Theorem: Unlock Tiangong Space Station (Same as International Space Station: +5 Storage Multiplier, plus +1 per upgrade. William Shepherd boosts both stations)
3. Poincare Conjecture: Buildings get +X Building Level Boost, X = Age Wisdom of their age
4. Goldbach Conjecture: +20 Production Multiplier
5. Riemann Hypothesis: Generate one-time Koti equal to 100% of the total empire value

#### Universe

1. Nuclear Fusion: Refill all Warp storage
2. Room-Temperature Superconductor: +5X Storage Multiplier, X = Timeless Wisdom
3. Navier-Stokes: +20 Building Level Boost
4. Dark Matter: Unlock Stellar Engine (Same as Dyson Sphere: +5 Production Multiplier, plus +1 per upgrade. Freeman Dyson boosts both wonders)
5. Quantum Gravity: -1 Warp cost per speed (2x is free)

#### Mind

1. Turing Test: +50 Storage Multiplier
2. Quantum Computing: Unlock Port of Rotterdam (Same as Port of Singapore: Each level adds +1 to both the Production and Storage Multipliers of Markets, Warehouses and Caravansaries. The Production Multiplier increases resource transport capacity)
3. P vs NP: +X Production Multiplier, X = Timeless Wisdom
4. Consciousness: Unlock Future Circular Collider (Same as Large Hadron Collider: Information Age great people get +2 levels for this run, plus +1 per upgrade. This excludes great people who provide level boosts)
5. Alignment Problem: Carry over Science equal to the cost of the whole tech tree to the next run

#### Life

1. Protein Folding: +10 Production Multiplier
2. Antibiotic Resistance: +X Building Level Boost, X = Timeless Wisdom
3. Cancer: +100 Storage Multiplier
4. Aging: Unlock O'Neill Cylinder (Same as Alderson Disk: +25 Happiness, plus +5 per upgrade. Dan Alderson boosts both wonders)
5. Origin of Life: Great People equal to 20% of Extra Great People at Rebirth are born this run

## Bugfixes

- Fixed Age Wisdom shards being miscounted when comparing a server backup with your local save during recovery
- The "Upgradeable Age Wisdom" todo tab never showed up before - it now appears when any age has enough shards for an upgrade. A new "Upgradeable Timeless Wisdom" todo tab has been added too. Both can be turned off in Options -> Gameplay
