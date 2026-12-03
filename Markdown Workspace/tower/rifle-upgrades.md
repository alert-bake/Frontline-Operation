# Rifle Upgrades

Working balance-design notes for the Rifle tower.

## Provisional pricing

All 20 Rifle upgrades currently cost **67 supply each**. These are placeholder prices for implementation and balance testing, not final balance decisions.

## Path A

### A:1 — Sharper Bullets

**Description:** Improved ammunition deals more damage and travels farther.

**Effects:**
- +1 damage
- +15% range

**Status:** Defined

### A:2 — Barrel Refinement

**Description:** Apparently, our old barrels were crooked. These ones are straighter, smoother, and let bullets punch through armor.

**Effects:**
- +1 damage
- +15% range
- 50% armor piercing. Armor is treated as half its normal value when calculating damage reduction.

**Status:** Defined

### A:3 — Four Inches of Metal

**Description:** 65% more bullet per bullet! We even started shooting the casing. That's 65% more bullet, right?

**Effects:**
- +3 damage
- +20% range
- +30 percentage points armor piercing (80% total)

**Status:** Defined

### A:4 — Huntersturret

**Description:** The entire rifle platform has been upgraded for devastating firepower, although firing speed takes a hit.

**Effects:**
- +5 damage
- +20% range
- +20 percentage points armor piercing (90% total)
- 10% slower fire rate

**Status:** Defined

### A:5 — Longshot

**Description:** The enemy will not see it coming.

**Effects:**
- +50% range
- +33% damage
- +5 flat damage
- +5 damage against boss-type enemies
- 100% armor penetration
- **Armor Shatter:** Every third hit from an A5 Longshot permanently shatters that enemy's armor for the rest of its life. The effect applies to all allied turrets, not just Longshot.

**Armor Shatter rules:**
- Each hit from an A5 Longshot adds to that enemy's hit counter.
- Hit progress is shared between A5 Longshots.
- The counter does not decay or reset when Longshot stops attacking.
- On the third hit, the enemy receives a debuff that removes 100% of its armor for damage calculations.
- The debuff lasts until the enemy dies.
- All allied turrets benefit from the armor removal.

**Status:** Defined

Range bonuses stack additively. Armor-piercing bonuses are percentage-point increases. Longshot's 100% armor penetration is the final total, not an additional 100 percentage points. Armor Shatter is a separate team-wide debuff; Longshot already ignores armor with its own 100% armor penetration.

## Path B

### B:1 — Faster Mechanism

**Description:** Faster Mechanism is faster but shittier.

**Effects:**
- +25% fire rate
- -8% accuracy

**Status:** Defined

### B:2 — Iron Sight

**Description:** Why is a sight making a TURRET accurate, whatever.

**Effects:**
- +15% range
- +4% accuracy

**Status:** Defined

### B:3 — Advanced Circuits

**Description:** Bigger turret brain = better targeting!

**Effects:**
- Unlocks the Advanced Targeting setting.

**Status:** Defined

### B:4 — Double Magazine

**Description:** WHY ARE WE DOUBLING THAT

**Effects:**
- +100% fire rate
- -6% accuracy
- +1 damage
- +3 damage against Armored enemies
- +5 damage against Cloaked enemies
- Grants full Cloaked detection.

**Status:** Defined

### B:5 — Splintershot

**Description:** enemies wish it never befell them.

**Effects:**
- +45% fire rate
- +33% damage
- +15% range
- Each bullet splits into two additional bullets when it hits an enemy. The split bullets can only target enemies behind the original target, usually spreading in a V or // pattern. Each split bullet deals 44% of the original bullet's damage.
- Nearby Rifle turrets gain Advanced Targeting.
- Nearby T0–T4 turrets gain +30% range.
- Instantly kills enemies below 22% health. This does not affect Officers, Juggernauts, or any boss enemy.
- Hitting a Cloaked enemy permanently removes its Cloak property, making it detectable by all turrets.

**Status:** Defined

### Advanced Targeting

Advanced Targeting is a selectable, context-aware targeting mode unlocked by Advanced Circuits. Rather than following one fixed priority, it can change targets when the situation makes another enemy a more urgent threat.

For example, it may target a Juggernaut, but switch to an enemy that has moved behind the Rifle and is now farther along the track, especially if that enemy is approaching the HQ and could damage it.

## Path C — Ricochet

The C path focuses on ricocheting bullets and critical-hit scaling.

### C:1 — Actual Coolant

**Description:** Who guessed cooling the turret makes it better

**Effects:**
- +20% range
- +20% fire rate
- +5 percentage points critical-hit chance

**Status:** Defined

### C:2 — Mini Refrigerator

**Description:** We attached the internals of a refrigerator to the turret, obviously it made it better

**Effects:**
- +7 percentage points critical-hit chance
- +30 percentage points critical-hit severity

**Status:** Defined

### C:3 — Bullet Ricochet

**Description:** Who made them to bounce like that

**Effects:**
- +1 bullet bounce
- +7 percentage points critical-hit chance
- +20 percentage points critical-hit severity

**Status:** Defined

### C:4 — Bounce Town

**Description:** OH GOD WHY IS IT BOUNCING SO MUCH

**Effects:**
- +2 bullet bounces
- +40 percentage points critical-hit severity

**Status:** Defined

### C:5 — Everywhere All At Once

**Description:** OH GOD.

**Effects:**
- +3 bullet bounces
- +6 percentage points critical-hit chance
- +110 percentage points critical-hit severity
- +30% range
- **Ricochet vulnerability:** Enemies hit by a bounced Rifle bullet become vulnerable to 1.5× damage from the next Rifle hit for a few seconds. The vulnerability is Rifle-only: non-Rifle turrets do not trigger, consume, or benefit from this damage multiplier. Bounced bullets count as Rifle hits and can benefit from the multiplier.

**Status:** Defined

### Critical-hit and ricochet notes

- Critical hits normally deal 200% damage (2.0×).
- Critical-hit severity bonuses are additive percentage-point increases to that multiplier.
- Critical-hit chance bonuses from C1, C2, C3, and C5 total +25 percentage points.
- Critical-hit severity bonuses from C2, C3, C4, and C5 total +200 percentage points, raising critical damage from 2.0× to 4.0×.
- C1 and C5 provide a combined +50% range.
- C1 provides +20% fire rate.
- The path provides up to 6 additional bullet bounces in total: +1 from C3, +2 from C4, and +3 from C5.
- The 1.5× ricochet vulnerability is a temporary mark consumed by the next Rifle hit. A bounced bullet is eligible to consume and benefit from it.
- C-path ricochet upgrades also affect D-path fragments while D2 fragmentation is active. Fragments can bounce using the C-path bounce bonuses.
- While D2 fragmentation is active, if one fragment from a fragmentation event scores a critical hit, the other fragments from that same event are guaranteed to crit as well.
- D3 Buckshot replaces fragmentation, so these fragment-specific interactions no longer apply after D3 is purchased.

## Path D — Shotgun

The D path develops the Rifle into a close-range shotgun, trading accuracy and range for multiple projectiles and rapid fire.

### D:1 — Better Platform

**Description:** Clunkier Internals make it more stable but slower

**Effects:**
- +5% accuracy
- -5% fire rate

**Status:** Defined

### D:2 — Fragmentations

**Description:** Why is our munitions unstable

**Effects:**
- Bullets have a base 10% chance to shatter into 3 fragments.
- Each fragment deals 33% of the original bullet's damage.
- -5% fire rate.
- Fragments can bounce when combined with C-path ricochet upgrades.

**Fragmentation chance and crosspath interactions:**
- Base fragmentation chance is 10%.
- With Path A, fragmentation chance is halved.
- With Path B before B5, fragmentation chance is halved; successful procs still produce normal fragmentation.
- With B5 Splintershot, fragmentation is replaced by Splintershot's additional-bullet behavior rather than producing normal fragments. The B5 interaction produces three bullets instead of one.
- With Path C, fragmentation chance is 15%. Fragments inherit the C-path bouncing behavior.
- With Path C, if one fragment from a fragmentation event scores a critical hit, the other fragments from that same event are guaranteed to crit as well.
- D3 Buckshot replaces the fragmentation mechanic entirely. Fragmentation and its crosspath interactions are no longer active after D3 is purchased.

**Status:** Defined

### D:3 — Buckshot

**Description:** Some kind of Buckshot Roulette

**Effects:**
- Replaces D2's fragmentation behavior with 5 bullets fired simultaneously.
- -12% damage
- +4 projectiles
- -30% accuracy
- -10% range
- **Shotgun flash:** A very short-range muzzle flash attack that hits nearby enemies and applies Burn.
- Burn lasts 2.5 seconds and deals 5 total damage.
- Cloaked is removed after an enemy has been burning for 1.5 seconds.
- If Burn is removed before the 1.5-second mark, Cloaked is removed immediately instead.

**Status:** Defined

### D:4 — Double Barrel

**Description:** Ah yes the nifty double barrel shotgun

**Effects:**
- +100% attack speed
- +3 projectiles
- -15% accuracy

**Status:** Defined

### D:5 — AA-88

**Description:** <INITIATIVE>DESTROY ALL ENEMIES<INITIATIVE/>

**Effects:**
- +50% attack speed
- +130% damage
- +3 projectiles
- +10% accuracy
- +50% range
- +3 damage
- +20 percentage points armor piercing

**Status:** Defined

### Shotgun accuracy calculation

Accuracy modifiers are additive and the raw accuracy stat is not clamped. Only the accuracy value used by the firing calculation is clamped to 0–100%. This means values above 100% remain visible in the raw stat but behave as 100% accuracy when firing; values below 0% behave as 0%.

With the D path alone, the raw accuracy values are:
- D1 Better Platform: 105% (effective firing accuracy: 100%)
- D2 Fragmentations: 105% (effective firing accuracy: 100%)
- D3 Buckshot: 75%
- D4 Double Barrel: 60%
- D5 AA-88: 70%

## Path D

| Tier | Upgrade | Description | Effects | Status |
|---|---|---|---|---|
| D:1 | Better Platform | Clunkier Internals make it more stable but slower | +5% accuracy; -5% fire rate | Defined |
| D:2 | Fragmentations | Why is our munitions unstable | 10% base chance to fragment into 3 projectiles dealing 33% damage each; -5% fire rate. Replaced entirely by D3. | Defined |
| D:3 | Buckshot | Some kind of Buckshot Roulette | Replaces fragmentation with 5 simultaneous bullets; -12% damage; +4 projectiles; -30% accuracy; -10% range; short-range shotgun flash applies Burn (2.5 seconds, 5 total damage) and removes Cloaked after 1.5 seconds or immediately if Burn is removed. | Defined |
| D:4 | Double Barrel | Ah yes the nifty double barrel shotgun | +100% attack speed; +3 projectiles; -15% accuracy | Defined |
| D:5 | AA-88 | <INITIATIVE>DESTROY ALL ENEMIES<INITIATIVE/> | +50% attack speed; +130% damage; +3 projectiles; +10% accuracy; +50% range; +3 damage; +20 percentage points armor piercing | Defined |
